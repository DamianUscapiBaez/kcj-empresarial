import {LecturaEducativa} from '@/components/dominio/LecturaEducativa';
import {intentarPublicacionDesdePantalla} from '@/lib/publicacion-charlas';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {requireUser} from '@/lib/auth';
import {rolesSesion} from '@/lib/roles-sesion';
import {personalTalkContext} from '@/lib/acceso-charlas';
import {prisma} from '@/lib/prisma';
import {canReadPersonalTalk,peruDay,validTalkDay,questionsFrom,participationLabel,isTalkVisible} from '@/lib/charlas-seguridad';
import {responderCharla} from '@/app/actions-charlas';
import {VisualCharla} from '@/components/dominio/VisualCharla';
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
 return <div className="space-y-4"><h1 className="text-2xl font-bold">Mi charla de seguridad · KCJ</h1>{automatic.status==='ERROR_PUBLICACION'&&<p role="alert" className="card border-l-4 !border-l-kcj-red">No se pudo completar la publicación automática de hoy. TI debe revisar el servidor. Puedes consultar el contenido ya publicado y tu historial si están disponibles. Si la charla no está publicada, no se registra incumplimiento.</p>}<p>Para todos los colaboradores. Los controles técnicos se aplican según el área, las tareas y las autorizaciones de cada persona; leer una charla no habilita a realizar una tarea especializada. Realiza la evaluación durante tu jornada, en un lugar seguro; nunca mientras conduces ni operas equipos. No acredita reunión grupal ni capacitación certificada.</p><section className="card space-y-2"><h2 className="font-bold">{today} · {participationLabel(mode)}</h2><p>{mode==='OBLIGATORIA'?'Lectura y dos respuestas durante la jornada.':mode==='VOLUNTARIA'?'Participación voluntaria, sin penalización por no responder.':'No hay jornada vigente verificable o existe una inconsistencia. Puedes responder; no se presumirá asistencia ni incumplimiento. Coordina con tu responsable si corresponde.'}</p><form method="get" className="flex flex-wrap gap-2 items-end"><label>Consultar fecha<input type="date" name="fecha" min="2026-11-26" max={today<'2027-12-31'?today:'2027-12-31'} defaultValue={selected} className="block rounded border p-2" required/></label><button className="btn-secondary">Consultar</button><Link className="btn-secondary" href="/dashboard/charlas-seguridad/mi-charla">Hoy</Link></form></section>
 {!talk?<p>{automatic.status==='ERROR_PUBLICACION'&&selected===today?'Publicación de hoy pendiente por error del sistema. No se registra incumplimiento.':'No hay contenido publicado para esta fecha. No se registra incumplimiento por falta de publicación.'}</p>:<section className="card space-y-4"><h2 className="text-xl font-bold">{talk.title}</h2>{!talk.approvedAt&&<p className="rounded-lg border border-kcj-border p-3 text-sm">Revisión SSOMA pendiente. Sigue siempre los procedimientos vigentes y consulta a tu responsable si tienes dudas.</p>}<VisualCharla talk={talk}/><LecturaEducativa content={talk.content} references={talk.references}/>{prior?<div className="space-y-2"><p className="font-bold">Resultado: {String(prior.score).padStart(2,'0')}/20 · {participationLabel(prior.participation)}</p>{questionsFrom(talk.questions).map((q,i)=><p key={i}>{q.statement} — {q.options[q.correct]}. {q.explanation}</p>)}</div>:selected!==today?<p>Consulta histórica: no se generan evaluaciones retroactivas.</p>:<form action={responderCharla} className="space-y-4"><input type="hidden" name="id" value={talk.id}/><input type="hidden" name="version" value={talk.version}/>{questionsFrom(talk.questions).map((q,i)=><fieldset key={i}><legend className="font-semibold">{q.statement}</legend>{q.options.map((o,j)=><label key={j} className="kcj-answer"><input type="radio" name={`q${i}`} value={j} required/> {o}</label>)}</fieldset>)}<label className="block"><input type="checkbox" name="confirmed" required/> Confirmo que leí el contenido y respondí personalmente.</label><button className="btn">Registrar comprensión</button></form>}</section>}
 <h2 className="font-bold">Mis lecturas</h2>{history.length===0?<p>Sin lecturas registradas.</p>:history.map(r=><p key={r.id}><Link className="underline" href={`?fecha=${r.talk.day}`}>{r.talk.day} · {r.talk.title}</Link> · {String(r.score).padStart(2,'0')}/20 · {participationLabel(r.participation)}</p>)}</div>;
}
