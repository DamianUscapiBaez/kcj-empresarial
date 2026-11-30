import 'server-only';
import {Prisma} from '@prisma/client';
import {prisma} from '@/lib/prisma';
import banco from '@/datos_iniciales/charlas_originales_401.json';
import loteAnterior from '@/datos_iniciales/charlas_originales_lote_01.json';
import edicion01 from '@/datos_iniciales/charlas_edicion01_revisadas.json';
import {canAutoPublishTalk,isAutoTalkDay,isTalkVisible,peruDay,questionsFrom,sameTalkContent,TALK_AUTO_MODE} from '@/lib/charlas-seguridad';

/** Publicación por fecha, idempotente y sin aprobación técnica inventada. No crea lecturas.
 * Puede activarse por cron de TI o por la primera consulta autenticada del día.
 */
export async function publicarCharlaDelDia(now=new Date()){
 const day=peruDay(now);if(!isAutoTalkDay(day))return {status:'FUERA_DE_PERIODO',day};
 const draft=banco.find(r=>r.day===day);if(!draft)throw new Error('Fecha ausente en banco educativo: '+day);
 const data={title:draft.title,content:draft.content,references:draft.references,questions:questionsFrom(draft.questions)};
 for(let attempt=0;attempt<4;attempt++){
  try{return await prisma.$transaction(async tx=>{
   let row=await tx.safetyTalk.findUnique({where:{day}});
   if(row?.withdrawnAt)return {status:'RETIRADA',day};
   if(isTalkVisible(row,now))return {status:'YA_PUBLICADA',day};
   // Reemplaza únicamente material del lote anterior identificado exactamente, nunca ediciones humanas.
   if(row&&!row.approvedAt&&!row.publicationAuthorizedAt&&!sameTalkContent(row,data)){
    const old=[...loteAnterior,...edicion01].find(r=>r.day===day&&sameTalkContent(row!,r));
    if(!old||!sameTalkContent(row,old)||await tx.safetyTalkReading.count({where:{talkId:row.id}}))return {status:'BORRADOR_DISTINTO_REQUIERE_REVISION',day};
    await tx.auditLog.create({data:{entity:'SafetyTalk',entityId:row.id,action:'RESGUARDO_BORRADOR_ANTERIOR',payload:{day,version:row.version,title:row.title,content:row.content,references:row.references,questions:questionsFrom(row.questions),source:'REVISION_EDUCATIVA_BANCO'}}});
    row=await tx.safetyTalk.update({where:{id:row.id},data:{...data,version:{increment:1}}});
   }
   if(!canAutoPublishTalk(day,peruDay(now),row,!row||sameTalkContent(row,data)))return {status:'BLOQUEADA_REQUIERE_REVISION',day};
   const publication={publicationMode:TALK_AUTO_MODE,publicationAuthorizedAt:now,publicationAuthorizedBy:null};
   const saved=row?await tx.safetyTalk.update({where:{id:row.id},data:publication}):await tx.safetyTalk.create({data:{day,...data,...publication,createdBy:'SISTEMA_BANCO_EDUCATIVO'}});
   await tx.auditLog.create({data:{entity:'SafetyTalk',entityId:saved.id,action:'PUBLICACION_AUTOMATICA_BANCO',payload:{day,version:saved.version,source:'BANCO_EDUCATIVO_401',approvedBySSOMA:!!saved.approvedAt,actualPublishedAt:now.toISOString()}}});
   return {status:'PUBLICADA',day};
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});}
  catch(e){if(attempt===3||!(e instanceof Prisma.PrismaClientKnownRequestError)||!['P2034','P2002'].includes(e.code))throw e;}
 }
 throw new Error('No se pudo publicar la charla.');
}

/** La consulta no debe caer solo por un fallo de escritura de la publicación.
 * El cron mantiene el error real y las lecturas siguen exigiendo una charla persistida.
 */
export async function intentarPublicacionDesdePantalla(now:Date,source:'personal'|'gestion'|'reporte'){
 try{return await publicarCharlaDelDia(now);}
 catch(error){
  console.error('[KCJ] Fallo de publicación diaria desde pantalla',{day:peruDay(now),source,name:error instanceof Error?error.name:'Error desconocido',code:error instanceof Prisma.PrismaClientKnownRequestError?error.code:undefined});
  return {status:'ERROR_PUBLICACION',day:peruDay(now)} as const;
 }
}
