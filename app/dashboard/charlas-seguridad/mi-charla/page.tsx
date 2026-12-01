import {ActualizarAlertaCharla} from '@/components/dominio/AlertaCharlaDiaria';
import {LecturaEducativa} from '@/components/dominio/LecturaEducativa';
import {AvisoLecturaCharla,FechaLecturaCharla} from '@/components/dominio/ControlesLecturaCharla';
import {intentarPublicacionDesdePantalla} from '@/lib/publicacion-charlas';
import {nombreAprobadorCharla} from '@/lib/aprobacion-charlas';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {requireUser} from '@/lib/auth';
import {rolesSesion} from '@/lib/roles-sesion';
import {personalTalkContext} from '@/lib/acceso-charlas';
import {prisma} from '@/lib/prisma';
import {canReadPersonalTalk,peruDay,validTalkDay,questionsFrom,participationLabel,isTalkVisible} from '@/lib/charlas-seguridad';
import {responderCharla} from '@/app/actions-charlas';
import {VisualCharla} from '@/components/dominio/VisualCharla';

function fechaLarga(day:string){return new Intl.DateTimeFormat('es-PE',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));}
export default async function MiCharla({searchParams}:{searchParams:Promise<{fecha?:string}>}){
 const u=await requireUser(),roles=await rolesSesion(u),workerId=u.workerId;
 if(!workerId||!canReadPersonalTalk(workerId,roles))notFound();
 const now=new Date(),today=peruDay(now),qs=await searchParams;
 const selected=qs.fecha&&validTalkDay(qs.fecha)&&qs.fecha<=today?qs.fecha:today;
 const automatic=await intentarPublicacionDesdePantalla(now,'personal');
 const [context,row,history]=await Promise.all([
  personalTalkContext(workerId,now),
  prisma.safetyTalk.findUnique({where:{day:selected}}),
  prisma.safetyTalkReading.findMany({where:{workerId},include:{talk:{select:{day:true,title:true}}},orderBy:{submittedAt:'desc'},take:401})
 ]);
 const talk=isTalkVisible(row,now)?row:null;
 const prior=history.find(r=>r.talkId===talk?.id);const mode=context.participation;
 const questionList=talk?questionsFrom(talk.questions):[];
 const approver=talk?.approvedAt?await nombreAprobadorCharla(talk).catch(()=>null):null;
 const status=selected!==today?'Consulta histórica':prior?'Charla completada':mode==='OBLIGATORIA'?'Charla pendiente':mode==='VOLUNTARIA'?'Lectura voluntaria':'Jornada por confirmar';
 return <div className="kcj-talk-page">
  <ActualizarAlertaCharla readingId={history.find(r=>r.talk.day===today)?.id}/>
  <header className="kcj-talk-header"><h1>Mi charla de seguridad</h1><AvisoLecturaCharla day={today} workerId={workerId}/></header>
  <FechaLecturaCharla selected={selected} today={today} min="2026-11-26" max={today<'2027-12-31'?today:'2027-12-31'}/>
  {automatic.status==='ERROR_PUBLICACION'&&<p role="alert" className="card border-l-4 !border-l-kcj-red">No se pudo completar la publicación automática de hoy. Puedes consultar lo ya publicado. No se registra incumplimiento si falta la publicación.</p>}
  {!talk?<section className="card"><p>{automatic.status==='ERROR_PUBLICACION'&&selected===today?'Publicación de hoy pendiente por error del sistema. No se registra incumplimiento.':'No hay contenido publicado para esta fecha. No se registra incumplimiento por falta de publicación.'}</p></section>:<article className="kcj-talk-article card">
   <header className="kcj-talk-topic"><p className="kcj-talk-kicker">{selected===today?'Charla del día':'Charla anterior'} · {fechaLarga(selected)}</p><h2>{talk.title}</h2>
    <p className="kcj-talk-status" data-status={prior?'completed':selected===today&&mode==='OBLIGATORIA'?'pending':'neutral'}>{status}</p>
    {selected===today&&!prior&&<p className="kcj-talk-meta">{mode==='OBLIGATORIA'?'Lee y responde durante tu jornada.':mode==='VOLUNTARIA'?'Puedes participar de forma voluntaria.':'Puedes responder. No se presume asistencia ni incumplimiento.'}</p>}
    {talk.approvedAt?<p className="kcj-talk-meta">Aprobado por: {approver??'Nombre histórico no disponible'}</p>:<p className="kcj-talk-meta">Publicación automática · revisión técnica pendiente</p>}
   </header>
   <VisualCharla talk={talk} personal/>
   <LecturaEducativa content={talk.content} references={talk.references}/>
   {prior?<section className="kcj-talk-evaluation"><h3>Resultado de mi charla</h3><p className="kcj-talk-score">{String(prior.score).padStart(2,'0')}/20</p><p className="kcj-talk-meta">{participationLabel(prior.participation)}</p>{questionList.map((q,i)=><div className="kcj-talk-feedback" key={i}><h4>Pregunta {i+1}. {q.statement}</h4><p><strong>Respuesta correcta:</strong> {q.options[q.correct]}</p><p>{q.explanation}</p></div>)}</section>:selected!==today?<p className="kcj-talk-meta">Consulta histórica: no se generan evaluaciones retroactivas.</p>:<section className="kcj-talk-evaluation" aria-labelledby="kcj-evaluation-heading"><h3 id="kcj-evaluation-heading">Preguntas de comprensión</h3><p className="kcj-talk-meta">Selecciona una respuesta por pregunta.</p>
    <form action={responderCharla} className="kcj-talk-questions"><input type="hidden" name="id" value={talk.id}/><input type="hidden" name="version" value={talk.version}/>
     {questionList.map((q,i)=><fieldset className="kcj-talk-question" key={i}><legend><span>Pregunta {i+1} de {questionList.length}</span><strong>{q.statement}</strong></legend>{q.options.map((o,j)=><label key={j} className="kcj-answer"><input type="radio" name={`q${i}`} value={j} required/><span className="kcj-talk-option-letter">{String.fromCharCode(65+j)}.</span><span>{o}</span></label>)}</fieldset>)}
     <label className="kcj-talk-confirm"><input type="checkbox" name="confirmed" required/><span>Confirmo que leí el contenido y respondí personalmente.</span></label><button className="btn kcj-talk-submit" type="submit">Finalizar charla</button>
    </form></section>}
  </article>}
  <details className="card kcj-talk-history"><summary>Mi historial de charlas ({history.length})</summary>{history.length===0?<p>Sin charlas completadas.</p>:history.map(r=><p key={r.id}><Link className="underline" href={`?fecha=${r.talk.day}`}>{r.talk.day.split('-').reverse().join('/')} · {r.talk.title}</Link> · {String(r.score).padStart(2,'0')}/20 · {participationLabel(r.participation)}</p>)}</details>
 </div>;
}
