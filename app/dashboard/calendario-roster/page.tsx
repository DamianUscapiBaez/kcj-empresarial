import Link from 'next/link';
import {requireRole} from '@/lib/auth';
import {rolesSesion} from '@/lib/roles-sesion';
import {prisma} from '@/lib/prisma';
import {mesPeru,mesActualPeru,desplazarMes} from '@/lib/calendario-roster';
import {CalendarioRosterVista} from '@/components/dominio/CalendarioRosterVista';
export default async function CalendarioRoster({searchParams}:{searchParams:Promise<{mes?:string;periodo?:string}>}){
 const user=await requireRole('ADMIN','OPERACIONES','JEFE_OPERACIONES','RRHH','SSOMA','MANTENIMIENTO','GERENCIA','SALUD');
 const roles=await rolesSesion(user);const canManage=roles.some(r=>['OPERACIONES','JEFE_OPERACIONES','RRHH','ADMIN'].includes(r));
 const q=await searchParams;let mes=q.mes??mesActualPeru();let limites;try{limites=mesPeru(mes)}catch{mes=mesActualPeru();limites=mesPeru(mes);}
 const periodo=[1,3,6,12].includes(Number(q.periodo))?Number(q.periodo):1;
 const meses=Array.from({length:periodo},(_,i)=>desplazarMes(mes,i));
 const {inicio}=limites,fin=mesPeru(meses.at(-1)!).fin;
 const [registros,servicios,tareos,relevos]=await Promise.all([
  prisma.roster.findMany({where:{status:{not:"SUPERADO"},startsAt:{lt:fin},endsAt:{gt:inicio}},select:{id:true,workerId:true,kind:true,status:true,shift:true,startsAt:true,endsAt:true,version:true,publishedAt:true,reviewedAtHR:true,plannedCivilDay:true,cycleDay:true,descentOnLastWorkDay:true,ascentOnLastRestDay:true},orderBy:{startsAt:'asc'}}),
  prisma.service.findMany({where:{status:{not:'CANCELADO'},startsAt:{lt:fin},endsAt:{gt:inicio}},select:{id:true,workerId:true,code:true,customer:true,route:true,supervisor:true,startsAt:true,endsAt:true,status:true,vehicle:{select:{plate:true,code:true}}},orderBy:{startsAt:'asc'}}),
  prisma.timesheet.findMany({where:{status:'VALIDADO',startsAt:{lt:fin},endsAt:{gt:inicio}},select:{id:true,workerId:true,hours:true,startsAt:true,endsAt:true,source:true}}),
  prisma.rosterCoverage.findMany({where:{startsAt:{lt:fin},endsAt:{gt:inicio}},include:{titular:{select:{name:true}},cubre:{select:{name:true}}},orderBy:{startsAt:'asc'}})
 ]);
 const personal=await prisma.worker.findMany({where:{OR:[{active:true},{id:{in:[...new Set([...registros.map(r=>r.workerId),...servicios.flatMap(s=>s.workerId?[s.workerId]:[]),...tareos.map(t=>t.workerId)])]}}]},select:{id:true,name:true,area:true,secondaryArea:true,active:true},orderBy:{name:'asc'}});
 return <main className="space-y-4"><header className="card space-y-2">{canManage&&<Link className="btn-secondary inline-block" href="/dashboard/roster">Gestionar programación ROSTER</Link>}<h1 className="text-2xl font-black">Calendario ROSTER · Guardias, turnos y ausencias</h1><p>Operaciones programa; Jefatura publica. Consulta fechas, colaborador, guardias y servicios reales. No genera tareo ni crea guardias automáticamente.</p></header>
 <CalendarioRosterVista canPlan={roles.some(r=>['OPERACIONES','JEFE_OPERACIONES'].includes(r))} canHR={roles.includes('RRHH')} canPublish={roles.includes('JEFE_OPERACIONES')} relevos={relevos.map(r=>({id:r.id,serviceId:r.serviceId,titularId:r.titularId,titular:r.titular.name,cubreId:r.cubreId,cubre:r.cubre?.name??null,status:r.status,kind:r.kind,approvedAt:r.approvedAt?.toISOString()??null,startsAt:r.startsAt.toISOString(),endsAt:r.endsAt.toISOString()}))} mes={mes} periodo={periodo} meses={meses} tareos={tareos.map(t=>({...t,startsAt:t.startsAt.toISOString(),endsAt:t.endsAt.toISOString()}))} workers={personal} rosters={registros.map(r=>({...r,startsAt:r.startsAt.toISOString(),endsAt:r.endsAt.toISOString(),publishedAt:r.publishedAt?.toISOString()??null,reviewedAtHR:r.reviewedAtHR?.toISOString()??null}))} services={servicios.map(s=>({...s,startsAt:s.startsAt.toISOString(),endsAt:s.endsAt.toISOString(),plate:s.vehicle?.plate??null,vehicleCode:s.vehicle?.code??null}))}/></main>;
}
