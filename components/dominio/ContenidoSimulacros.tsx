import {entradasCurso,preguntasPreparadas} from "@/lib/banco-tecsup-preparado";
import {GUIAS,refuerzoCurso} from "@/lib/aula-tecsup-kcj";
import {FormAccionSegura} from "@/components/ui/FormAccionSegura";
import {notaVisible} from "@/lib/notas-vigesimales";
import Link from "next/link";
import {randomUUID} from "node:crypto";
import {versionSimulacro} from "@/lib/version-simulacro";
import {SimulacroPractica} from "./SimulacroPractica";
import {SimulacroInteractivo} from "./SimulacroInteractivo";
import {ImportarPreguntas} from "./ImportarPreguntas";
import {BancoPreguntasVista} from "./BancoPreguntasVista";
import {Prisma} from "@prisma/client";
import {prisma} from "@/lib/prisma";
import type {requireUser} from "@/lib/auth";
import {rolesActivos} from "@/lib/permisos-kcj";
import {RecordForm,InlineAction,DataTable,type FieldSpec} from "@/components/ui/fields";
import {TEMAS_TECSUP,TEMA_MMG,TEMAS_SIMULACROS,PRACTICO_TECSUP,esEditorSimulacros,puedePracticar} from "@/lib/simulacros-kcj";
import * as acciones from "@/app/actions-simulacros";

type Usuario=Awaited<ReturnType<typeof requireUser>>;
type Modulo="simulacros-tecsup"|"simulacros-mmg";
const opcionesCorrectas=[{value:"A",label:"A"},{value:"B",label:"B"},{value:"C",label:"C"},{value:"D",label:"D"}];
const hidden=(name:string,value:string):FieldSpec=>({name,label:name,type:"hidden",value});
const formatoFecha=(d:Date)=>new Intl.DateTimeFormat("es-PE",{timeZone:"America/Lima",dateStyle:"short",timeStyle:"short"}).format(d);

export async function ContenidoSimulacros({modulo,user,curso,vista}:{modulo:Modulo;user:Usuario;curso?:string;vista?:string}){
 const esTecsup=modulo==="simulacros-tecsup";
 const temas=esTecsup?[...TEMAS_TECSUP]:[TEMA_MMG];
 const codigos=temas.map(t=>t.code);
 const roles=rolesActivos(user),editor=esEditorSimulacros(roles);
 // Nunca leer otros bancos ni resultados fuera del catálogo de este módulo.
 let preguntas:Awaited<ReturnType<typeof prisma.practiceQuestion.findMany>>;
 let estados:Awaited<ReturnType<typeof prisma.practiceTopicState.findMany>>;
 let materiales:Awaited<ReturnType<typeof prisma.practiceMaterial.findMany>>;
 let intentos:Awaited<ReturnType<typeof prisma.practiceAttempt.findMany>>;
 try {
 [preguntas,estados,materiales,intentos]=await Promise.all([
  prisma.practiceQuestion.findMany({where:{topicCode:{in:codigos}},orderBy:{createdAt:"asc"}}),
  prisma.practiceTopicState.findMany({where:{code:{in:codigos}}}),
  prisma.practiceMaterial.findMany({where:{topicCode:{in:esTecsup?[...codigos,PRACTICO_TECSUP]:codigos}},orderBy:{createdAt:"asc"}}),
  (editor||user.workerId)?prisma.practiceAttempt.findMany({where:{...(editor?{}:{workerId:user.workerId!}),topicCode:{in:curso&&codigos.some(c=>c===curso)?[curso]:codigos}},orderBy:{createdAt:"desc"},take:60}):Promise.resolve([]),
 ]);
 } catch(error:unknown){
  if(error instanceof Prisma.PrismaClientKnownRequestError && (error.code==="P2021"||error.code==="P2022")){
   console.error("[KCJ_SIMULACROS_MIGRACION_PENDIENTE]",{code:error.code});
   return <section role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-5 space-y-2 text-amber-950"><h2 className="font-bold">Simulacros pendientes de activación técnica</h2><p className="text-sm">Los dos módulos y sus formularios están incorporados, pero falta aplicar la migración de tablas de simulacros en PostgreSQL. TI debe revisar primero las migraciones anteriores, respaldar la base y validar en ensayo. No se ha eliminado ningún registro.</p></section>;
  }
  throw error;
 }
 const published=new Set(estados.filter(x=>x.published).map(x=>x.code));
 const visibles=temas.filter(t=>editor||puedePracticar(roles,t.code));
 const selected=visibles.find(t=>t.code===curso);
 const href=(code:string,view?:string)=>`/dashboard/${modulo}?curso=${encodeURIComponent(code)}${view?`&vista=${view}`:""}`;
 const adminBanco=editor&&roles.includes("ADMIN");
 const allActive=adminBanco&&esTecsup&&!selected?await prisma.practiceQuestion.findMany({where:{topicCode:{in:TEMAS_SIMULACROS.map(t=>t.code)},active:true}}):[];
 const activeCounts=new Map(TEMAS_SIMULACROS.map(t=>[t.code,allActive.filter(q=>q.topicCode===t.code).length] as const));
 if(!selected)return <section className="card space-y-4"><h2 className="kcj-card-heading">{editor?"Administración de simulacros":"Selecciona tu curso"}</h2><p className="text-sm text-kcj-muted">Preparación interna KCJ, no acreditación oficial. {editor?"Abre el curso que deseas administrar.":"Estudia y practica cuando estés fuera de conducción."}</p>{adminBanco&&esTecsup&&<details className="rounded-xl border border-kcj-border p-4"><summary className="cursor-pointer font-semibold">Preparar los siete cursos KCJ (TECSUP y MMG)</summary><div className="mt-3 space-y-3"><p className="text-sm">Instala el contenido preparado con una sola confirmación. Las preguntas incompletas del documento quedan solo como referencia. Las nuevas preguntas internas no son oficiales. Los cursos afectados quedan en borrador para revisión.</p><div className="space-y-2">{TEMAS_SIMULACROS.map(t=><div key={t.code} className="border-b border-kcj-border py-2 text-sm"><strong>{t.title}</strong><p>{activeCounts.get(t.code)??0} activas actualmente · {preguntasPreparadas(t.code).length+refuerzoCurso(t.code).length} preparadas · {GUIAS[t.code]?.length??0} lecciones</p></div>)}</div><FormAccionSegura action={acciones.instalarBancoTecsupSeguro} className="space-y-3"><input type="hidden" name="scope" value="all"/>{TEMAS_SIMULACROS.map(t=><div key={t.code} hidden><input type="hidden" name={`expected_${t.code}`} value={activeCounts.get(t.code)??0}/><input type="hidden" name={`version_${t.code}`} value={versionSimulacro(user.passwordHash,t.code,allActive.filter(q=>q.topicCode===t.code))}/></div>)}<label className="block text-sm font-medium">Modalidad<select name="mode" defaultValue="agregar" className="input mt-1"><option value="agregar">Complementar los siete bancos (recomendado)</option><option value="reemplazar">Reemplazar los siete bancos activos</option></select></label><label className="flex gap-2 items-start text-sm"><input type="checkbox" name="confirmar" required/>Confirmo preparar los siete cursos y revisarlos antes de publicar.</label><label className="flex gap-2 items-start text-sm"><input type="checkbox" name="confirmarArchivo"/>Solo si seleccioné reemplazar: confirmo archivar todos los bancos activos. Los intentos sin finalizar deberán reiniciarse; los resultados históricos se mantienen.</label><button className="btn" type="submit">Preparar los siete cursos</button></FormAccionSegura></div></details>}<div className="grid gap-3 sm:grid-cols-2">{visibles.map(t=><Link key={t.code} href={href(t.code)} className="rounded-xl border border-kcj-border p-4 space-y-2 hover:border-kcj-red"><h3 className="font-bold">{t.title}</h3><p className="text-sm">{published.has(t.code)?"Disponible":"Pendiente de publicación"} · {preguntas.filter(q=>q.topicCode===t.code&&q.active).length} preguntas</p><span className="text-sm font-semibold">{editor?"Administrar curso":"Ingresar al curso"} →</span></Link>)}</div></section>;
 const nombres=new Map(editor&&vista==="resultados"?(await prisma.worker.findMany({where:{id:{in:[...new Set(intentos.map(i=>i.workerId))]}},select:{id:true,name:true}})).map(w=>[w.id,w.name] as const):[]);
 const currentView=editor?(["material","resultados"].includes(vista??"")?vista:"banco"):(["examen","historial","practica"].includes(vista??"")?vista:"material");
 
 return <div className="space-y-5">
  <section className="card space-y-2">
   <h2 className="kcj-card-heading">{esTecsup?"Simulacros de preparación TECSUP":"Simulacro MMG – Manejo a la Izquierda"}</h2>
   <p className="text-sm text-kcj-muted">Son <strong>simulacros internos de KCJ PERÚ S.A.C.</strong>, no exámenes oficiales, certificados, notas de homologación ni habilitaciones mineras. </p>
   <p className="text-sm text-kcj-muted">{esTecsup?"Preparación teórica por curso. Realiza las actividades únicamente cuando no estés conduciendo.":"Esta práctica teórica es exclusiva de conductores; las funciones ADMIN/INSTRUCTOR pueden preparar su banco de preguntas."}</p>
  </section>
  <Link className="btn-secondary inline-block" href={`/dashboard/${modulo}`}>← Volver a cursos</Link>
  <nav className="flex flex-wrap gap-2" aria-label="Opciones del curso">{(editor?[["banco","Banco de preguntas"],["material","Material de estudio"],["resultados","Resultados"]]:[["material","Material de estudio"],["practica","Modo práctica"],["examen","Simulacro"],["historial","Mis intentos"]]).map(([v,label])=><Link key={v} href={href(selected.code,v)} className={currentView===v?"btn":"btn-secondary"}>{label}</Link>)}</nav>
  {editor&&currentView!=="resultados"&&<section className="space-y-4">
    <h2 className="text-lg font-bold text-kcj-charcoal">Administración de contenido — KCJ</h2>
    <p className="text-sm text-kcj-muted">Los temas ya están creados. Primero registra preguntas y alternativas, luego publica el simulacro. Retira la publicación si necesitas modificar el banco de preguntas.</p>
    <div className="space-y-3">
     {currentView==="banco"&&!published.has(selected.code)&&<ImportarPreguntas topic={selected.code}/>}
     {currentView==="banco"&&!published.has(selected.code)&&<details className="card"><summary className="cursor-pointer font-bold">+ Nueva pregunta</summary><div className="mt-3">
     <RecordForm title="Agregar pregunta y respuesta correcta" action={acciones.agregarPreguntaSimulacro} safeAction={acciones.agregarPreguntaSegura} resetOnSuccess submit="Guardar pregunta" fields={[
      hidden("topicCode",selected.code),
      {name:"statement",label:"Pregunta",type:"textarea",required:true},
      ...(["A","B","C","D"] as const).map(letter=>({name:`option${letter}`,label:`Alternativa ${letter}`,type:"text" as const,required:true})),
      {name:"correctOption",label:"Alternativa correcta",type:"select",required:true,options:opcionesCorrectas},
     ]}/></div></details>}
     {currentView==="material"&&<details className="card"><summary className="cursor-pointer font-bold">+ Añadir material de preparación</summary><div className="mt-3"><RecordForm title="Añadir material de preparación (opcional)" action={acciones.agregarMaterialSimulacro} safeAction={acciones.agregarMaterialSeguro} resetOnSuccess submit="Guardar material" fields={[
      hidden("topicCode",selected.code),
      {name:"title",label:"Título del material",type:"text",required:true},
      {name:"content",label:"Explicación o instrucciones",type:"textarea",required:false},
      {name:"url",label:"Enlace HTTPS (si aplica)",type:"text",required:false,placeholder:"https://..."},
      {name:"evidenceKey",label:"Archivo de estudio PDF o imagen (opcional)",type:"evidence",required:false,evidencePurpose:"AULA"},
     ]}/></div></details>}
    </div>
   </section>}
  {[selected].map(tema=>{
   const qTema=preguntas.filter(x=>x.topicCode===tema.code),qActivas=qTema.filter(x=>x.active),publicado=published.has(tema.code);
   const materialesTema=materiales.filter(m=>m.topicCode===tema.code);
   const puedeResolver=Boolean(user.workerId)&&puedePracticar(roles,tema.code);
   const misIntentos=intentos.filter(x=>x.topicCode===tema.code);
   return <section key={tema.code} className="card space-y-4">
    <header className="flex flex-wrap items-start justify-between gap-3">
     <div className="space-y-1"><h2 className="kcj-card-heading">{tema.title}</h2><p className="text-xs text-kcj-muted">{qActivas.length} preguntas activas · {materialesTema.length} materiales · {publicado?"Publicado":"Borrador — aún no disponible para rendir"}</p></div>
     {editor&&<InlineAction label={publicado?"Despublicar para editar":"Publicar simulacro"} action={acciones.cambiarPublicacionSimulacro} safeAction={acciones.publicacionSimulacroSegura} fields={[{name:"topicCode",value:tema.code},{name:"published",value:publicado?"false":"true"}]}/>}
    </header>
    {currentView==="material"&&materialesTema.length>0&&(editor||publicado)&&<div className="space-y-2 rounded-xl bg-slate-50 p-4"><h3 className="font-semibold">Material de estudio</h3>{materialesTema.map(m=><div key={m.id} className="rounded-lg border border-kcj-border bg-white p-3"><p className="font-semibold">{m.title}</p>{m.content&&<p className="mt-1 whitespace-pre-wrap text-sm">{m.content}</p>}{m.url&&<Link href={m.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-blue-800 underline">Abrir material externo</Link>}{m.evidenceKey&&<p><Link className="text-sm font-semibold text-blue-800 underline" href={`/api/evidencias/descargar?key=${encodeURIComponent(m.evidenceKey)}`} target="_blank">Abrir archivo de estudio</Link></p>}</div>)}</div>}
    {adminBanco&&currentView==="banco"&&<details className="rounded-xl border border-kcj-border p-4"><summary className="cursor-pointer font-semibold">Contenido KCJ preparado para este curso</summary><div className="mt-3 space-y-3"><p className="text-sm">{preguntasPreparadas(tema.code).length} preguntas del documento con alternativas preparadas · {refuerzoCurso(tema.code).length} preguntas de refuerzo interno · {GUIAS[tema.code]?.length??0} lecciones. Las referencias pendientes no se evalúan. El material no equivale a un examen oficial.</p><p className="text-sm">Actualmente: {qActivas.length} preguntas activas. Se conserva el historial de intentos y el material anterior. La instalación deja el curso en borrador si incorpora contenido nuevo.</p><FormAccionSegura action={acciones.instalarBancoTecsupSeguro} className="space-y-3"><input type="hidden" name="topicCode" value={tema.code}/><input type="hidden" name="expectedActive" value={qActivas.length}/><input type="hidden" name="expectedVersion" value={versionSimulacro(user.passwordHash,tema.code,qActivas)}/><label className="block text-sm font-medium">Modalidad<select className="input mt-1" name="mode" defaultValue="agregar"><option value="agregar">Complementar sin retirar preguntas anteriores</option><option value="reemplazar">Reemplazar el banco activo (archivar el anterior)</option></select></label><label className="flex gap-2 items-start text-sm"><input type="checkbox" name="confirmar" required/>Confirmo preparar este curso para revisión y publicación posterior.</label><label className="flex gap-2 items-start text-sm"><input type="checkbox" name="confirmarArchivo"/>Solo si elijo reemplazar: confirmo archivar el banco activo, incluidos los registros manuales; los intentos sin finalizar deberán reiniciarse.</label><button type="submit" className="btn">Preparar contenido del curso</button></FormAccionSegura></div></details>}
    {editor&&currentView==="banco"&&<div className="space-y-3">
     <h3 className="font-semibold">Banco de preguntas — edición</h3>
     {entradasCurso(tema.code).length>0?<details className="rounded-lg border border-kcj-border p-3"><summary className="cursor-pointer font-semibold">Fuente y revisión pendiente ({entradasCurso(tema.code).filter(r=>!r.question).length})</summary><p className="text-sm text-kcj-muted mt-2">Estas entradas no se incluyen automáticamente en los exámenes: faltan alternativas o se requiere validación técnica. Las claves se muestran tal como constan en el documento.</p>{entradasCurso(tema.code).filter(r=>!r.question).map(r=><div key={r.id} className="border-t py-2 text-sm"><p className="font-semibold">{r.id} · {r.statement}</p><p>Respuesta del PDF: {r.answer||"No disponible"}</p><p className="text-kcj-muted">{r.status}</p></div>)}</details>:<p className="text-sm text-kcj-muted">El documento recuperado no contiene un cuestionario independiente para este curso. El refuerzo interno preparado es una propuesta diferenciada y requiere aprobación del instructor.</p>}
     <BancoPreguntasVista topic={tema.code} published={publicado} items={qTema.map(q=>({id:q.id,statement:q.statement,active:q.active,editor:publicado?<p className="text-sm">Despublica el curso antes de modificar su banco.</p>:<div className="space-y-3"><RecordForm title="Editar pregunta" submit="Guardar cambios" action={acciones.editarPreguntaSimulacro} safeAction={acciones.editarPreguntaSegura} fields={[
        hidden("questionId",q.id),{name:"statement",label:"Pregunta",type:"textarea",required:true,value:q.statement},
        {name:"optionA",label:"Alternativa A",required:true,value:q.optionA},{name:"optionB",label:"Alternativa B",required:true,value:q.optionB},
        {name:"optionC",label:"Alternativa C",required:true,value:q.optionC},{name:"optionD",label:"Alternativa D",required:true,value:q.optionD},
        {name:"correctOption",label:"Respuesta correcta",type:"select",required:true,options:opcionesCorrectas,value:q.correctOption},
       ]}/><InlineAction action={acciones.cambiarEstadoPreguntaSimulacro} safeAction={acciones.estadoPreguntaSeguro} label={q.active?"Archivar y retirar del listado":"Reactivar pregunta"} fields={[{name:"questionId",value:q.id}]}/></div>}))}/>
    </div>}
    {!editor&&currentView==="practica"&&puedeResolver&&publicado&&<SimulacroPractica key={tema.code} topic={tema.code} version={versionSimulacro(user.passwordHash,tema.code,qActivas)} questions={qActivas.map(({id,statement,optionA,optionB,optionC,optionD})=>({id,statement,optionA,optionB,optionC,optionD}))}/>}
    {!editor&&currentView==="examen"&&puedeResolver&&publicado&&qActivas.length>0&&<SimulacroInteractivo key={tema.code} topic={tema.code} workerId={user.workerId!} version={versionSimulacro(user.passwordHash,tema.code,qActivas)} eventId={randomUUID()} questions={qActivas.map(({id,statement,optionA,optionB,optionC,optionD})=>({id,statement,optionA,optionB,optionC,optionD}))}/>}
    {currentView==="material"&&(!materialesTema.length||(!editor&&!publicado))&&<p>No hay material de preparación registrado para este curso.</p>}
    {!publicado&&!editor&&<p role="status" className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">Aún no hay cuestionario publicado para este tema. KCJ cargará sus preguntas y respuestas posteriormente.</p>}
    {publicado&&!puedeResolver&&!editor&&<p className="text-sm text-slate-600">Este tema no corresponde a tu perfil o tu cuenta todavía no está vinculada a una ficha laboral activa.</p>}
    {!editor&&currentView==="historial"&&puedeResolver&&<DataTable title="Mis intentos de práctica" emptyMessage="Todavía no tienes intentos guardados." rows={misIntentos.map(i=>({id:i.id,data:{Fecha:formatoFecha(i.createdAt),Aciertos:`${i.correctCount} / ${i.totalQuestions}`,Nota:notaVisible(i.score)}}))}/>}
    {!editor&&currentView==="historial"&&misIntentos.map(i=>{const data=i.answers as Record<string,unknown>;const snapshot=Array.isArray(data?.__snapshot)?data.__snapshot as {id:string;statement:string;correctOption:string;optionA:string;optionB:string;optionC:string;optionD:string}[]:[];return snapshot.length>0&&<details key={i.id} className="border rounded p-3"><summary className="cursor-pointer">Retroalimentación · {formatoFecha(i.createdAt)} · {notaVisible(i.score)}</summary>{snapshot.map(q=><p key={q.id} className="border-t py-2 text-sm"><strong>{q.statement}</strong><br/>Tu respuesta: {String(data[q.id]??"—")} · Correcta: {q.correctOption}. {q[`option${q.correctOption}` as "optionA"|"optionB"|"optionC"|"optionD"]}</p>)}</details>})}
    {editor&&currentView==="resultados"&&<DataTable title="Intentos del curso (últimos 60)" rows={misIntentos.map(i=>({id:i.id,data:{Colaborador:nombres.get(i.workerId)??"Ficha no disponible",Fecha:formatoFecha(i.createdAt),Aciertos:`${i.correctCount} / ${i.totalQuestions}`,Nota:notaVisible(i.score)}}))}/>}
   </section>;
  })}
 </div>;
}
