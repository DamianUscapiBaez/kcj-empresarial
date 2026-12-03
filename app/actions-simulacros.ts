"use server";
import {revalidatePath} from "next/cache";
import {Prisma} from "@prisma/client";
import {requireRole, requireUser} from "@/lib/auth";
import {rolesSesion} from "@/lib/roles-sesion";
import {leerPreguntasTSV,clavePregunta} from "@/lib/importar-preguntas";
import {preguntasPreparadas} from "@/lib/banco-tecsup-preparado";
import {AULA_VERSION,GUIAS,refuerzoCurso} from "@/lib/aula-tecsup-kcj";
import {planBanco} from "@/lib/plan-banco-kcj";
import {notaVisible} from "@/lib/notas-vigesimales";
import {versionSimulacro} from "@/lib/version-simulacro";
import {codigoOperacion,mensajeOperacion,type EstadoAlta} from "@/lib/errores-operacion";
import {randomUUID} from "node:crypto";
import {field,optionalField} from "@/lib/form";
import {requireEvidenceOwned} from "@/lib/evidencias";
import {prisma} from "@/lib/prisma";
import {calificarSimulacro,esTema,esMaterial,puedePracticar,validarRespuesta,PRACTICO_TECSUP,TIPOS_PRACTICOS,TEMAS_SIMULACROS} from "@/lib/simulacros-kcj";

const refrescar=()=>{revalidatePath("/dashboard/simulacros-tecsup");revalidatePath("/dashboard/simulacros-mmg");};
const editor=()=>requireRole("ADMIN","INSTRUCTOR");
function codigoTema(form:FormData){const code=field(form,"topicCode",3,80);if(!esTema(code))throw new Error("Tema de simulacro no autorizado");return code;}
function codigoMaterial(form:FormData){const code=field(form,"topicCode",3,80);if(code!==PRACTICO_TECSUP&&!esTema(code))throw new Error("Tema de material no válido");return code;}
function urlValida(url:string|null){if(!url)return null;let parsed:URL;try{parsed=new URL(url);}catch{throw new Error("Utiliza una dirección https:// válida");}if(parsed.protocol!=="https:"||!parsed.hostname)throw new Error("El enlace debe usar HTTPS");return parsed.toString();}

export async function agregarPreguntaSimulacro(form:FormData){
 const u=await editor(),topicCode=codigoTema(form);
 const statement=field(form,"statement",8,1500);
 const options=["optionA","optionB","optionC","optionD"].map(x=>field(form,x,1,700));
 const correctOption=field(form,"correctOption",1,1);
 validarRespuesta(options,correctOption);
 await prisma.$transaction(async tx=>{
  const state=await tx.practiceTopicState.findUnique({where:{code:topicCode}});
  if(state?.published)throw new Error("Despublica el simulacro antes de modificar preguntas");
  const existing=await tx.practiceQuestion.findMany({where:{topicCode},select:{statement:true}});if(existing.some(q=>clavePregunta(q.statement)===clavePregunta(statement)))throw new Error("La pregunta ya existe en este curso.");
  const q=await tx.practiceQuestion.create({data:{topicCode,statement,optionA:options[0],optionB:options[1],optionC:options[2],optionD:options[3],correctOption,createdBy:u.id}});
  await tx.auditLog.create({data:{userId:u.id,entity:"PracticeQuestion",entityId:q.id,action:"CREAR_BANCO_SIMULACROS",payload:{topicCode}}});
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});refrescar();
}
export async function editarPreguntaSimulacro(form:FormData){
 const u=await editor(),id=field(form,"questionId"),statement=field(form,"statement",8,1500);
 const options=["optionA","optionB","optionC","optionD"].map(x=>field(form,x,1,700));
 const correctOption=field(form,"correctOption",1,1);validarRespuesta(options,correctOption);
 await prisma.$transaction(async tx=>{
  const previous=await tx.practiceQuestion.findUniqueOrThrow({where:{id}});
  const state=await tx.practiceTopicState.findUnique({where:{code:previous.topicCode}});
  if(state?.published)throw new Error("Despublica antes de editar preguntas");
  const existing=await tx.practiceQuestion.findMany({where:{topicCode:previous.topicCode,id:{not:id}},select:{statement:true}});if(clavePregunta(previous.statement)!==clavePregunta(statement)&&existing.some(q=>clavePregunta(q.statement)===clavePregunta(statement)))throw new Error("La pregunta ya existe en este curso.");
  await tx.practiceQuestion.update({where:{id},data:{statement,optionA:options[0],optionB:options[1],optionC:options[2],optionD:options[3],correctOption}});
  await tx.auditLog.create({data:{userId:u.id,entity:"PracticeQuestion",entityId:id,action:"EDITAR_PREGUNTA_SIMULACRO",payload:{topicCode:previous.topicCode}}});
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});refrescar();
}
export async function cambiarEstadoPreguntaSimulacro(form:FormData){
 const u=await editor(),id=field(form,"questionId");
 await prisma.$transaction(async tx=>{
  const old=await tx.practiceQuestion.findUniqueOrThrow({where:{id}});
  const state=await tx.practiceTopicState.findUnique({where:{code:old.topicCode}});
  if(state?.published)throw new Error("Despublica el simulacro antes de modificar preguntas");
  await tx.practiceQuestion.update({where:{id},data:{active:!old.active}});
  await tx.auditLog.create({data:{userId:u.id,entity:"PracticeQuestion",entityId:id,action:old.active?"DESACTIVAR_PREGUNTA":"REACTIVAR_PREGUNTA"}});
 });refrescar();
}
export async function agregarMaterialSimulacro(form:FormData){
 const u=await editor(),topicCode=codigoMaterial(form);
 const title=field(form,"title",4,180),content=optionalField(form,"content",6000),url=urlValida(optionalField(form,"url",1000));
 const evidenceKey=optionalField(form,"evidenceKey",400);
 if(!content&&!url&&!evidenceKey)throw new Error("Agrega texto, enlace o archivo de estudio");
 const vehicleType=topicCode===PRACTICO_TECSUP?field(form,"vehicleType",3,60):null;
 if(vehicleType&&!TIPOS_PRACTICOS.includes(vehicleType as typeof TIPOS_PRACTICOS[number]))throw new Error("Categoría de vehículo no válida");
 if(evidenceKey)await requireEvidenceOwned(evidenceKey,"AULA",u.id);
 await prisma.$transaction(async tx=>{
  const m=await tx.practiceMaterial.create({data:{topicCode,title,content,url,evidenceKey,vehicleType,createdBy:u.id}});
  await tx.auditLog.create({data:{userId:u.id,entity:"PracticeMaterial",entityId:m.id,action:"AGREGAR_MATERIAL_SIMULACRO",payload:{topicCode,vehicleType}}});
 });refrescar();
}
export async function cambiarPublicacionSimulacro(form:FormData){
 const u=await editor(),code=codigoTema(form),value=field(form,"published");
 if(value!=="true"&&value!=="false")throw new Error("Acción no válida");
 const published=value==="true";
 await prisma.$transaction(async tx=>{
  if(published){const n=await tx.practiceQuestion.count({where:{topicCode:code,active:true}});if(n<1)throw new Error("Agrega al menos una pregunta completa antes de publicar el simulacro");}
  await tx.practiceTopicState.upsert({where:{code},create:{code,published,publishedAt:published?new Date():null},update:{published,publishedAt:published?new Date():null}});
  await tx.auditLog.create({data:{userId:u.id,entity:"PracticeTopicState",entityId:code,action:published?"PUBLICAR_SIMULACRO":"DESPUBLICAR_SIMULACRO"}});
 });refrescar();
}
export async function responderSimulacro(form:FormData){
 const u=await requireUser(),topicCode=codigoTema(form),clientEventId=field(form,"clientEventId",20,80);
 if(!u.workerId||!u.worker?.active||!puedePracticar(await rolesSesion(u),topicCode))throw new Error("Tu perfil no está autorizado para este simulacro");
 return await prisma.$transaction(async tx=>{
  const prior=await tx.practiceAttempt.findUnique({where:{clientEventId}});
  if(prior){if(prior.workerId!==u.workerId||prior.topicCode!==topicCode)throw new Error("Identificador de intento en conflicto");return {correctCount:prior.correctCount,totalQuestions:prior.totalQuestions,score:prior.score};}
  const state=await tx.practiceTopicState.findUnique({where:{code:topicCode}});
  if(!state?.published)throw new Error("El simulacro aún no ha sido publicado");
  const preguntas=await tx.practiceQuestion.findMany({where:{topicCode,active:true},select:{id:true,statement:true,optionA:true,optionB:true,optionC:true,optionD:true,correctOption:true}});
  if(field(form,"version",64,64)!==versionSimulacro(u.passwordHash,topicCode,preguntas))throw new Error("El cuestionario cambió. Vuelve a iniciar el simulacro actualizado.");
  const answers:Record<string,string>={};
  for(const q of preguntas)answers[q.id]=String(form.get(`answer_${q.id}`)??"");
  const result=calificarSimulacro(preguntas,answers);
  const intento=await tx.practiceAttempt.create({data:{clientEventId,topicCode,workerId:u.workerId!,answers:{...answers,__snapshot:preguntas} as Prisma.InputJsonObject,correctCount:result.aciertos,totalQuestions:result.total,score:result.porcentaje}});
  await tx.auditLog.create({data:{userId:u.id,entity:"PracticeAttempt",entityId:intento.id,action:"SIMULACRO_PRACTICA",payload:{topicCode,score:result.porcentaje,total:result.total}}});
  return {correctCount:intento.correctCount,totalQuestions:intento.totalQuestions,score:intento.score};
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
}

export async function archivarPreguntasSeguro(form:FormData):Promise<EstadoAlta>{
 try{const u=await editor(),topicCode=codigoTema(form),ids=[...new Set(form.getAll('ids').map(String))];if(!ids.length||ids.length>1000)throw new Error('Selecciona de 1 a 1000 preguntas.');
 await prisma.$transaction(async tx=>{const state=await tx.practiceTopicState.findUnique({where:{code:topicCode}});if(state?.published)throw new Error('Despublica el simulacro antes de modificar preguntas');const qs=await tx.practiceQuestion.findMany({where:{id:{in:ids},topicCode,active:true}});if(qs.length!==ids.length)throw new Error('La selección cambió. Actualiza el banco de preguntas.');await tx.practiceQuestion.updateMany({where:{id:{in:ids},topicCode,active:true},data:{active:false}});await tx.auditLog.create({data:{userId:u.id,entity:'PracticeQuestion',entityId:topicCode,action:'ARCHIVAR_LOTE_PREGUNTAS',payload:{ids}}});},{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});refrescar();return {ok:true,message:'Preguntas archivadas. Se conservaron los resultados anteriores.'};
 }catch(e){const reference=randomUUID();console.error('[KCJ_SIMULACRO_ARCHIVO]',{reference,codigo:codigoOperacion(e)});return {ok:false,message:mensajeOperacion(e),reference};}
}
export async function responderSimulacroSeguro(form:FormData):Promise<EstadoAlta>{
 try{const result=await responderSimulacro(form);refrescar();return {ok:true,message:`Simulacro guardado. Nota: ${notaVisible(result.score)} · ${result.correctCount} de ${result.totalQuestions} respuestas correctas. Consulta la retroalimentación en Mis intentos.`};}
 catch(e){const reference=randomUUID();console.error('[KCJ_SIMULACRO_RESPUESTA]',{reference,codigo:codigoOperacion(e)});return {ok:false,message:mensajeOperacion(e),reference};}
}
/** Práctica formativa separada del examen; no crea nota ni intento oficial. */
export async function comprobarRespuestaPractica(input:{topicCode:string;questionId:string;answer:string;version:string}){
 const u=await requireUser();const {topicCode,questionId,answer,version}=input;
 if(!u.workerId||!u.worker?.active||!puedePracticar(await rolesSesion(u),topicCode)||!['A','B','C','D'].includes(answer))throw new Error('Práctica no autorizada');
 const state=await prisma.practiceTopicState.findUnique({where:{code:topicCode}});if(!state?.published)throw new Error('Simulacro no disponible');
 const qs=await prisma.practiceQuestion.findMany({where:{topicCode,active:true}});if(version!==versionSimulacro(u.passwordHash,topicCode,qs))throw new Error('Banco actualizado');
 const q=qs.find(x=>x.id===questionId);if(!q)throw new Error('Pregunta no disponible');
 const authored=refuerzoCurso(topicCode).find(r=>r.statement===q.statement&&r.correctOption===q.correctOption&&r.optionA===q.optionA&&r.optionB===q.optionB&&r.optionC===q.optionC&&r.optionD===q.optionD);
 return {correct:answer===q.correctOption,letter:q.correctOption,text:q[`option${q.correctOption}` as 'optionA'|'optionB'|'optionC'|'optionD'],explanation:authored?.explanation??null};
}

export async function importarPreguntasSeguro(form:FormData):Promise<EstadoAlta>{
 try{const u=await editor(),topicCode=codigoTema(form);let rows:ReturnType<typeof leerPreguntasTSV>;try{rows=leerPreguntasTSV(String(form.get('tsv')??''));}catch(e){return {ok:false,message:e instanceof Error?e.message:'Formato no válido'};}
 await prisma.$transaction(async tx=>{const state=await tx.practiceTopicState.findUnique({where:{code:topicCode}});if(state?.published)throw new Error('Despublica el simulacro antes de modificar preguntas');const existing=await tx.practiceQuestion.findMany({where:{topicCode},select:{statement:true}});const keys=new Set(existing.map(q=>clavePregunta(q.statement)));if(rows.some(r=>keys.has(clavePregunta(r.statement))))throw new Error('El lote contiene preguntas que ya existen, incluso archivadas. No se importó ninguna.');await tx.practiceQuestion.createMany({data:rows.map(r=>({...r,topicCode,createdBy:u.id}))});await tx.auditLog.create({data:{userId:u.id,entity:'PracticeQuestion',entityId:topicCode,action:'IMPORTAR_PREGUNTAS',payload:{count:rows.length}}});},{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});refrescar();return {ok:true,message:`${rows.length} preguntas importadas correctamente.`};
 }catch(e){const reference=randomUUID();console.error('[KCJ_SIMULACRO_IMPORTACION]',{reference,codigo:codigoOperacion(e)});return {ok:false,message:mensajeOperacion(e),reference};}
}

/** Las acciones individuales devuelven validaciones comprensibles y una referencia segura. */
async function ejecutarEdicionSegura(action:()=>Promise<void>,message:string):Promise<EstadoAlta>{
 try{await action();return {ok:true,message};}catch(error){const reference=randomUUID();console.error('[KCJ_SIMULACRO_EDICION]',{reference,codigo:codigoOperacion(error)});return {ok:false,message:mensajeOperacion(error),reference};}
}
export async function agregarPreguntaSegura(form:FormData):Promise<EstadoAlta>{return ejecutarEdicionSegura(()=>agregarPreguntaSimulacro(form),'Pregunta registrada correctamente.');}
export async function editarPreguntaSegura(form:FormData):Promise<EstadoAlta>{return ejecutarEdicionSegura(()=>editarPreguntaSimulacro(form),'Pregunta actualizada.');}
export async function estadoPreguntaSeguro(form:FormData):Promise<EstadoAlta>{return ejecutarEdicionSegura(()=>cambiarEstadoPreguntaSimulacro(form),'Estado de la pregunta actualizado.');}
export async function agregarMaterialSeguro(form:FormData):Promise<EstadoAlta>{return ejecutarEdicionSegura(()=>agregarMaterialSimulacro(form),'Material de preparación registrado.');}
export async function publicacionSimulacroSegura(form:FormData):Promise<EstadoAlta>{return ejecutarEdicionSegura(()=>cambiarPublicacionSimulacro(form),'Estado de publicación actualizado.');}

/** Instalación por curso o lote de siete. Preserva intentos y contenido previo. */
async function instalarCursoTx(tx:Prisma.TransactionClient,topicCode:string,mode:"agregar"|"reemplazar",expected:number,expectedVersion:string,userId:string,secret:string){
 const source=preguntasPreparadas(topicCode),internal=refuerzoCurso(topicCode).map(({explanation,...q})=>q),rows=[...source,...internal],guides=GUIAS[topicCode]??[];
 if(!rows.length||!guides.length)throw new Error("No hay contenido preparado para este curso.");
 for(const r of rows)validarRespuesta([r.optionA,r.optionB,r.optionC,r.optionD],r.correctOption);
 const key=`${AULA_VERSION}_${topicCode}_${mode}`;
 const prior=await tx.auditLog.findFirst({where:{entity:"PracticeQuestion",entityId:key,action:"INSTALAR_BANCO_TECSUP"}});
 if(prior)return {already:true,added:0,archived:0,materials:0};
 const existing=await tx.practiceQuestion.findMany({where:{topicCode}}),active=existing.filter(q=>q.active);
 if(!Number.isInteger(expected)||expected!==active.length||expectedVersion!==versionSimulacro(secret,topicCode,active))throw new Error("La selección cambió. Actualiza el banco de preguntas.");
 const plan=planBanco(AULA_VERSION,rows,existing,mode);
 if(mode==="reemplazar"&&!plan.create.length&&!plan.reactivate.length)throw new Error("No hay contenido preparado para este curso.");
 let archived=0,added=0,materials=0;
 if(plan.archive.length)archived=(await tx.practiceQuestion.updateMany({where:{id:{in:plan.archive},topicCode,active:true},data:{active:false}})).count;
 if(plan.reactivate.length)added+=(await tx.practiceQuestion.updateMany({where:{id:{in:plan.reactivate},topicCode,active:false},data:{active:true}})).count;
 if(plan.create.length)added+=(await tx.practiceQuestion.createMany({data:plan.create.map(r=>({...r,topicCode,active:true,createdBy:userId}))})).count;
 for(const [i,m] of guides.entries()){
  const id=`${AULA_VERSION}_${topicCode}_M${i+1}`;
  if(await tx.practiceMaterial.findUnique({where:{id}}))continue;
  await tx.practiceMaterial.create({data:{id,topicCode,title:`KCJ · ${m.title}`,content:m.content,createdBy:userId}});materials++;
 }
 if(added||archived||materials)await tx.practiceTopicState.upsert({where:{code:topicCode},create:{code:topicCode,published:false},update:{published:false,publishedAt:null}});
 await tx.auditLog.create({data:{userId,entity:"PracticeQuestion",entityId:key,action:"INSTALAR_BANCO_TECSUP",payload:{version:AULA_VERSION,topicCode,mode,added,archived,materials,previousActive:active.map(q=>q.id),archivedIds:plan.archive,newIds:plan.create.map(q=>q.id),reactivatedIds:plan.reactivate}}});
 return {already:false,added,archived,materials};
}
export async function instalarBancoTecsupSeguro(form:FormData):Promise<EstadoAlta>{
 try{
  const u=await requireRole("ADMIN"),mode=String(form.get("mode")??"");
  if(form.get("confirmar")!=="on"||(mode!=="agregar"&&mode!=="reemplazar"))return {ok:false,message:"Selecciona el modo y confirma la revisión del curso."};
  if(mode==="reemplazar"&&form.get("confirmarArchivo")!=="on")return {ok:false,message:"Confirma el archivado de las preguntas actuales del curso."};
  const all=form.get("scope")==="all";
  const codes=all?TEMAS_SIMULACROS.map(t=>t.code):[codigoTema(form)];
  const result=await prisma.$transaction(async tx=>{
   let added=0,archived=0,materials=0,already=0;
   for(const code of codes){
    const raw=form.get(all?`expected_${code}`:"expectedActive");
    if(typeof raw!=="string"||!/^\d+$/.test(raw))throw new Error("La selección cambió. Actualiza el banco de preguntas.");
    const expectedVersion=String(form.get(all?`version_${code}`:"expectedVersion")??"");
    const r=await instalarCursoTx(tx,code,mode,Number(raw),expectedVersion,u.id,u.passwordHash);added+=r.added;archived+=r.archived;materials+=r.materials;if(r.already)already++;
   }
   return {added,archived,materials,already};
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable,timeout:60000});
  refrescar();return {ok:true,message:result.already===codes.length?"Esta operación ya fue aplicada. No se modificó ningún registro.":`${codes.length} curso(s) revisados: ${result.added} preguntas incorporadas o recuperadas, ${result.archived} archivadas y ${result.materials} lecciones nuevas. Publica después de la revisión. Se conservaron los intentos anteriores.`};
 }catch(e){const reference=randomUUID();console.error("[KCJ_BANCO_TECSUP]",{reference,codigo:codigoOperacion(e)});return {ok:false,message:mensajeOperacion(e),reference};}
}
