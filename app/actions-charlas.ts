"use server";
import {Prisma} from "@prisma/client";
import {revalidatePath} from "next/cache";
import {requireRole} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
import {requireTalkParticipant} from "@/lib/acceso-charlas";
import {classifyTalkParticipation} from "@/lib/charlas-seguridad";
import {field,instant} from "@/lib/form";
import {requireEvidenceOwned} from "@/lib/evidencias";
import {validTalkDay,peruDay,questionsFrom,gradeTalk,sameTalkContent,checkDraftVersion,checkTalkPublicationRange,isTalkVisible} from "@/lib/charlas-seguridad";
const route='/dashboard/charlas-seguridad';
export async function guardarCharla(form:FormData){
 const u=await requireRole('SSOMA'); const day=field(form,'day',10,10);
 if(!validTalkDay(day))throw new Error('Fecha fuera del calendario autorizado.');
 const expectedVersion=Number(field(form,'expectedVersion'));
 const data={title:field(form,'title',8,180),content:field(form,'content',250,12000),references:field(form,'references',20,4000),questions:questionsFrom([0,1].map(i=>({statement:field(form,`statement${i}`,12,1000),options:[0,1,2].map(j=>field(form,`option${i}_${j}`,3,500)),correct:Number(field(form,`correct${i}`)),explanation:field(form,`explanation${i}`,15,2000)})))};
 await prisma.$transaction(async tx=>{
  const old=await tx.safetyTalk.findUnique({where:{day}});
  checkDraftVersion(old,expectedVersion);
  if(old&&await tx.safetyTalkReading.count({where:{talkId:old.id}}))throw new Error('No se modifica una charla con lecturas registradas.');
  if(old&&sameTalkContent(old,data))return;
  if(old)await tx.auditLog.create({data:{userId:u.id,entity:'SafetyTalk',entityId:old.id,action:'RESGUARDO_BORRADOR_ANTERIOR',payload:{day,version:old.version,title:old.title,content:old.content,references:old.references,questions:questionsFrom(old.questions)}}});
  const row=old?await tx.safetyTalk.update({where:{id:old.id},data:{...data,version:{increment:1}}}):await tx.safetyTalk.create({data:{...data,day,createdBy:u.id}});
  await tx.auditLog.create({data:{userId:u.id,entity:'SafetyTalk',entityId:row.id,action:'BORRADOR',payload:{day,version:row.version}}});
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable}); revalidatePath(route);
}
export async function aprobarCharla(form:FormData){
 const u=await requireRole('SSOMA');const id=field(form,'id');const evidence=field(form,'evidence',30,4000);const version=Number(field(form,'version'));
 if(form.get('confirmed')!=='on')throw new Error('Confirme revisión técnica y documental.');
 await prisma.$transaction(async tx=>{
  const row=await tx.safetyTalk.findUniqueOrThrow({where:{id}});
  if(row.approvedAt||row.withdrawnAt||row.version!==version)throw new Error('No se permite aprobar una versión distinta o retirada. La fecha de revisión es la real.');questionsFrom(row.questions);
  await tx.safetyTalk.update({where:{id},data:{approvedAt:new Date(),approvedBy:u.id,approvalEvidence:evidence}});
  await tx.auditLog.create({data:{userId:u.id,entity:'SafetyTalk',entityId:id,action:'APROBAR',payload:{version,evidence}}});
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});revalidatePath(route);
}
export async function retirarCharla(form:FormData){
 const u=await requireRole('SSOMA');const id=field(form,'id');const reason=field(form,'reason',10,1000);
 await prisma.$transaction(async tx=>{const row=await tx.safetyTalk.findUniqueOrThrow({where:{id}});if(row.withdrawnAt)throw new Error('No se puede retirar nuevamente.');await tx.safetyTalk.update({where:{id},data:{withdrawnAt:new Date()}});await tx.auditLog.create({data:{userId:u.id,entity:'SafetyTalk',entityId:id,action:'RETIRAR',payload:{reason}}});},{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});revalidatePath(route);
}
export async function responderCharla(form:FormData){
 const u=await requireTalkParticipant();const workerId=u.workerId;if(!workerId)throw new Error('Sin ficha de colaborador.');const id=field(form,'id');const version=Number(field(form,'version'));
 if(form.get('confirmed')!=='on')throw new Error('Confirme la lectura individual.');
 const answers=[Number(field(form,'q0')),Number(field(form,'q1'))];const now=new Date();
 await prisma.$transaction(async tx=>{
  const row=await tx.safetyTalk.findUniqueOrThrow({where:{id}});
  if(!isTalkVisible(row,now)||row.day!==peruDay(now)||row.version!==version)throw new Error('Charla no vigente o no publicada.');
  const worker=await tx.worker.findUniqueOrThrow({where:{id:workerId},select:{active:true,area:true}});
  if(!worker.active)throw new Error('Colaborador no activo.');
  const prior=await tx.safetyTalkReading.findUnique({where:{talkId_workerId:{talkId:id,workerId}}});if(prior)return;
  const start=new Date(peruDay(now)+'T00:00:00-05:00'),end=new Date(start.getTime()+86400000);
  const rosters=await tx.roster.findMany({where:{workerId,status:'PUBLICADO',startsAt:{lt:end},endsAt:{gt:start}},select:{id:true,kind:true,startsAt:true,endsAt:true},orderBy:{startsAt:'desc'}});
  const timesheets=await tx.timesheet.findMany({where:{workerId,status:'VALIDADO',hours:{gt:0},startsAt:{lte:now},endsAt:{gt:now}},select:{id:true,startsAt:true,endsAt:true},orderBy:{startsAt:'desc'}});
  const context=classifyTalkParticipation(now,rosters,timesheets);
  const score=gradeTalk(questionsFrom(row.questions),answers);
  const reading=await tx.safetyTalkReading.create({data:{talkId:id,workerId,...context,areaAtReading:worker.area,userId:u.id,version,answers,score,submittedAt:now}});
  await tx.auditLog.create({data:{userId:u.id,entity:'SafetyTalkReading',entityId:reading.id,action:'LECTURA_INDIVIDUAL',payload:{talkId:id,workerId,...context,areaAtReading:worker.area,version,score}}});
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});revalidatePath(route);revalidatePath(route+'/mi-charla');
}

/** Operaciones autoriza la publicación únicamente después de aprobación SSOMA. */
export async function publicarCharla(form:FormData){
 const u=await requireRole('OPERACIONES','JEFE_OPERACIONES');const id=field(form,'id'),mode=field(form,'mode'),version=Number(field(form,'version'));
 if(!['MANUAL','AUTOMATICA'].includes(mode))throw new Error('Modalidad inválida.');
 await prisma.$transaction(async tx=>{const row=await tx.safetyTalk.findUniqueOrThrow({where:{id}});
 if(!row.approvedAt||row.withdrawnAt||row.publicationAuthorizedAt||row.version!==version)throw new Error('La charla no está disponible para publicación.');
 const today=peruDay(new Date());if(row.day<today||(mode==='MANUAL'&&row.day!==today))throw new Error('No se publica retroactivamente; manual solo en fecha vigente.');
 await tx.safetyTalk.update({where:{id},data:{publicationMode:mode,publicationAuthorizedAt:new Date(),publicationAuthorizedBy:u.id}});
 await tx.auditLog.create({data:{userId:u.id,entity:'SafetyTalk',entityId:id,action:'AUTORIZAR_PUBLICACION',payload:{mode,day:row.day,version}}});
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});revalidatePath(route);
}
/** Autoriza en bloque únicamente versiones ya aprobadas por SSOMA y no retiradas. */
export async function programarCharlasAprobadas(form:FormData){
 const u=await requireRole('OPERACIONES','JEFE_OPERACIONES');
 const from=field(form,'from',10,10),to=field(form,'to',10,10),now=new Date();checkTalkPublicationRange(from,to,peruDay(now));
 if(form.get('confirmed')!=='on')throw new Error('Confirme la autorización de publicación por periodo.');
 await prisma.$transaction(async tx=>{
  const rows=await tx.safetyTalk.findMany({where:{day:{gte:from,lte:to},approvedAt:{not:null},withdrawnAt:null,publicationAuthorizedAt:null},select:{id:true,day:true,version:true,questions:true},orderBy:{day:'asc'}});
  if(!rows.length)throw new Error('No hay charlas aprobadas pendientes de autorización en este periodo.');
  for(const row of rows)questionsFrom(row.questions);
  const result=await tx.safetyTalk.updateMany({where:{id:{in:rows.map(r=>r.id)},approvedAt:{not:null},withdrawnAt:null,publicationAuthorizedAt:null},data:{publicationMode:'AUTOMATICA',publicationAuthorizedAt:now,publicationAuthorizedBy:u.id}});
  if(result.count!==rows.length)throw new Error('El periodo cambió. Actualice la pantalla e intente nuevamente.');
  await tx.auditLog.createMany({data:rows.map(row=>({userId:u.id,entity:'SafetyTalk',entityId:row.id,action:'AUTORIZAR_PUBLICACION',payload:{mode:'AUTOMATICA',day:row.day,version:row.version,from,to,source:'LOTE_APROBADO'}}))});
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});revalidatePath(route);
}

/** Importa material de trabajo local: no publica, no sobrescribe, no crea asistencias. */
export async function importarBorradoresCharlas(){
 const u=await requireRole('SSOMA');
 const {default:bundle}=await import('@/datos_iniciales/charlas_originales_401.json');
 if(bundle.length!==401||new Set(bundle.map(x=>x.day)).size!==401)throw new Error('Calendario de borradores inválido.');
 const rows=bundle.map(x=>{if(!validTalkDay(x.day)||x.content.length<250||x.references.length<20||x.title.length<8)throw new Error('Borrador incompleto: '+x.day);return {day:x.day,title:x.title,content:x.content,references:x.references,questions:questionsFrom(x.questions),createdBy:u.id};});
 await prisma.$transaction(async tx=>{const result=await tx.safetyTalk.createMany({data:rows,skipDuplicates:true});await tx.auditLog.create({data:{userId:u.id,entity:'SafetyTalk',entityId:'CALENDARIO_2026_2027',action:'IMPORTAR_BORRADORES_NO_APROBADOS',payload:{insertados:result.count,fuente:'Banco educativo 401, edición 01, sin adaptación del libro de cinco minutos',existentes:401-result.count}}});});
 revalidatePath(route);
}

/** Sustitución explícita de un borrador anterior por el material del banco. No autoriza publicación. */
export async function sustituirBorradorPorBanco(form:FormData){
 const u=await requireRole('SSOMA');const day=field(form,'day',10,10),id=field(form,'id'),expectedVersion=Number(field(form,'expectedVersion'));
 const reason=field(form,'reason',15,1000);
 if(!validTalkDay(day)||form.get('confirmed')!=='on')throw new Error('Confirme la sustitución del borrador.');
 const {default:bundle}=await import('@/datos_iniciales/charlas_originales_401.json');const draft=bundle.find(x=>x.day===day);
 if(!draft)throw new Error('No existe contenido en el banco para la fecha.');
 const data={title:draft.title,content:draft.content,references:draft.references,questions:questionsFrom(draft.questions)};
 await prisma.$transaction(async tx=>{
  const old=await tx.safetyTalk.findUniqueOrThrow({where:{id}});
  if(old.day!==day)throw new Error('Fecha e identificador no coinciden.');
  checkDraftVersion(old,expectedVersion);
  if(await tx.safetyTalkReading.count({where:{talkId:id}}))throw new Error('No se modifica una charla con lecturas registradas.');
  if(sameTalkContent(old,data))return;
  await tx.auditLog.create({data:{userId:u.id,entity:'SafetyTalk',entityId:id,action:'RESGUARDO_BORRADOR_ANTERIOR',payload:{day,version:old.version,title:old.title,content:old.content,references:old.references,questions:questionsFrom(old.questions)}}});
  const saved=await tx.safetyTalk.update({where:{id},data:{...data,version:{increment:1}}});
  await tx.auditLog.create({data:{userId:u.id,entity:'SafetyTalk',entityId:id,action:'SUSTITUIR_BORRADOR_POR_BANCO',payload:{day,previousVersion:old.version,version:saved.version,reason,source:'Banco educativo 401, edición 01'}}});
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});revalidatePath(route);
}

/** Sólo registro de una reunión realmente realizada, respaldada por lista firmada. */
export async function registrarReunionSeguridad(form:FormData){
 const u=await requireRole('SSOMA');
 const day=field(form,'day',10,10),clientEventId=field(form,'clientEventId',10,100),topic=field(form,'topic',5,180),location=field(form,'location',3,160),summary=field(form,'summary',30,5000),facilitatorId=field(form,'facilitatorId'),evidenceKey=field(form,'evidenceKey',5,400);
 const startsAt=instant(form,'startsAt'),endsAt=instant(form,'endsAt');
 if(!validTalkDay(day)||peruDay(startsAt)!==day||endsAt<=startsAt||endsAt>new Date()||form.get('confirmed')!=='on')throw new Error('Verifica las horas reales y confirma la reunión realizada.');
 const participantIds=[...new Set(form.getAll('participant').map(String))];if(!participantIds.length||participantIds.length>500)throw new Error('Selecciona los participantes que asistieron realmente.');
 await requireEvidenceOwned(evidenceKey,'SSOMA',u.id);
 const asset=await prisma.evidenceAsset.findUniqueOrThrow({where:{key:evidenceKey}});if(asset.contentType!=='application/pdf'&&!asset.contentType.startsWith('image/'))throw new Error('Adjunta la lista firmada en PDF o imagen.');
 await prisma.$transaction(async tx=>{
  const prior=await tx.safetyBriefing.findUnique({where:{clientEventId}});if(prior){if(prior.recordedBy!==u.id)throw new Error('Identificador en conflicto');return;}
  const facilitator=await tx.worker.findUniqueOrThrow({where:{id:facilitatorId},select:{id:true,name:true,active:true}});if(!facilitator.active)throw new Error('Facilitador no activo: requiere revisión de SSOMA.');
  const people=await tx.worker.findMany({where:{id:{in:participantIds}},select:{id:true,name:true,document:true,rosters:{where:{status:'PUBLICADO',kind:'GUARDIA',startsAt:{lt:endsAt},endsAt:{gt:startsAt}},select:{id:true,startsAt:true,endsAt:true}}}});
  if(people.length!==participantIds.length)throw new Error('Participante inexistente.');
  // La asistencia real no se inventa a partir del ROSTER. Si no coincide, requiere justificación explícita.
  const unplanned=people.filter(x=>!x.rosters.length);const exception=String(form.get('exception')??'').trim();if(unplanned.length&&exception.length<15)throw new Error('Justifica la participación de personas sin guardia publicada coincidente.');
  const participants=people.map(p=>({workerId:p.id,name:p.name,document:p.document,rosterIds:p.rosters.map(r=>r.id),exception:p.rosters.length?null:exception.slice(0,1000)}));
  const record=await tx.safetyBriefing.create({data:{clientEventId,day,topic,location,startsAt,endsAt,facilitatorId,facilitatorName:facilitator.name,participants,summary,evidenceKey,recordedBy:u.id}});
  await tx.auditLog.create({data:{userId:u.id,entity:'SafetyBriefing',entityId:record.id,action:'REGISTRAR_REUNION_REAL',payload:{day,participantCount:participants.length,facilitatorId}}});
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});revalidatePath(route);
}
