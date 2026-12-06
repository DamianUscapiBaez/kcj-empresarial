import Link from 'next/link';
import {requireUser} from '@/lib/auth';
import {rolesSesion} from '@/lib/roles-sesion';
import {prisma} from '@/lib/prisma';
import {mesPeru,mesActualPeru,descripcionDiaRoster} from '@/lib/calendario-roster';
import {fechaPersonal,horasNominalesMineria,rosterEnDia,codigoPersonal} from '@/lib/connect-vistas';
import {ExportarControlGuardias} from '@/components/dominio/ExportarControlGuardias';
import {DataTable} from '@/components/ui/fields';
import type {Cell,Sheet} from '@/lib/xlsx-inventario';
import {notFound} from 'next/navigation';
const fmt=(date:Date)=>new Intl.DateTimeFormat('es-PE',{timeZone:'America/Lima',dateStyle:'short',timeStyle:'short'}).format(date);
export default async function ControlGuardias({searchParams}:{searchParams:Promise<{mes?:string;worker?:string;vista?:string}>}){
 const u=await requireUser();const roles=await rolesSesion(u);
 if(!roles.some(r=>['ADMIN','OPERACIONES','JEFE_OPERACIONES','RRHH','GERENCIA'].includes(r)))notFound();
 const q=await searchParams;let mes=q.mes??mesActualPeru();let limits;try{limits=mesPeru(mes)}catch{mes=mesActualPeru();limits=mesPeru(mes)}
 const {inicio,fin,dias}=limits;const view=q.vista==='mina'?'mina':'interno';
 const workers=await prisma.worker.findMany({select:{id:true,name:true,area:true,secondaryArea:true,active:true},orderBy:{name:'asc'}});
 const worker=workers.find(w=>w.id===q.worker);const url=(vista:string)=>`?mes=${mes}&vista=${vista}${worker?`&worker=${encodeURIComponent(worker.id)}`:''}`;
 const header=<header className="card space-y-3"><Link href="/dashboard/calendario-roster" className="btn-secondary inline-flex">← ROSTER general</Link><h1 className="text-2xl font-bold">Control de guardias y movimientos</h1><p className="text-sm">Una fuente de datos: programación publicada y registros reales se consultan por separado.</p><form method="get" className="grid gap-2 sm:grid-cols-[1fr_180px_auto] items-end"><input type="hidden" name="vista" value={view}/><label>Colaborador<select className="input" name="worker" defaultValue={worker?.id??''} required><option value="">Seleccionar colaborador</option>{workers.map(w=><option key={w.id} value={w.id}>{w.name}{w.active?'':' (inactivo)'}</option>)}</select></label><label>Mes<input className="input" type="month" name="mes" defaultValue={mes} required/></label><button className="btn">Consultar</button></form><nav className="flex flex-wrap gap-2"><Link className={view==='interno'?'btn':'btn-secondary'} href={url('interno')}>Control interno KCJ</Link><Link className={view==='mina'?'btn':'btn-secondary'} href={url('mina')}>Programación para mina</Link></nav></header>;
 if(!worker)return <div className="space-y-3">{header}<p className="card">Selecciona un colaborador para consultar su programación y movimientos. No se requiere volver a registrar sus datos.</p></div>;
 const workerId=worker.id;
 const overlap={startsAt:{lt:fin},endsAt:{gt:inicio}};const period={gte:inicio,lt:fin};
 const [rosters,services,tareos]=await Promise.all([
  prisma.roster.findMany({where:{workerId,...overlap,...(view==='mina'?{status:'PUBLICADO' as const}:{})},orderBy:{startsAt:'asc'}}),
  view==='interno'?prisma.service.findMany({where:{workerId,OR:[overlap,{startedAt:period},{endedAt:period},{events:{some:{occurredAt:period}}}]},include:{vehicle:{select:{plate:true,mineCode:true}},events:{where:{occurredAt:period},orderBy:{occurredAt:'asc'}}},orderBy:{startsAt:'asc'}}):Promise.resolve([]),
  view==='interno'?prisma.timesheet.findMany({where:{workerId,...overlap},include:{service:{select:{code:true}}},orderBy:{startsAt:'asc'}}):Promise.resolve([])
 ]);
 const plan=rosters.filter(r=>r.status==='PUBLICADO');
 const planRows:Cell[][]=Array.from({length:dias},(_,i)=>`${mes}-${String(i+1).padStart(2,'0')}`).flatMap(day=>{
  const items=plan.filter(r=>rosterEnDia(r,day));
  const nominal=items.length===1&&items[0].plannedCivilDay===day?horasNominalesMineria(items[0]):null;
  return [[worker.name,day,items.map(r=>view==='mina'&&!['GUARDIA','DESCANSO','TRASLADO'].includes(r.kind)?'NO PROGRAMADO':codigoPersonal(r)).join(' / ')||'SIN REGISTRO',nominal??'',items.length>1?'Revisar registros coincidentes':items.length===1&&nominal===null&&items[0].kind==='GUARDIA'?'Turno o fecha civil sin confirmar':'']];
 });
 const planSheet:Sheet={name:'Programación nominal',rows:[['Colaborador','Fecha Perú','ROSTER publicado','Horas nominales (no HHT)','Observación'],...planRows]};
 if(view==='mina')return <div className="space-y-4">{header}<section className="card space-y-3"><h2 className="text-xl font-bold">Programación nominal · {worker.name}</h2><p className="text-sm">Referencia de programación: 12 h para turnos diurnos/nocturnos publicados con día civil confirmado. No representa horas efectivamente trabajadas ni el formato oficial de Las Bambas. No contiene motivos personales de ausencia. Verifica el formato exigido antes de presentar.</p><ExportarControlGuardias sheets={[planSheet]} filename={`KCJ-programacion-nominal-${mes}.xlsx`}/></section><DataTable title="Turnos publicados" rows={planRows.map((r,i)=>({id:String(i),data:{Fecha:fechaPersonal(String(r[1])),Código:String(r[2]),'Horas nominales':r[3]===''?'—':String(r[3]),Observación:String(r[4])}}))}/></div>;
 const [inspections,pauses,cases,relevos,readings]=await Promise.all([
  prisma.inspection.findMany({where:{workerId,occurredAt:period},select:{id:true,occurredAt:true,receivedAt:true,result:true,vehicle:{select:{plate:true}},service:{select:{code:true}}}}),
  prisma.activePause.findMany({where:{workerId,OR:[{createdAt:period},{startedAt:period},{completedAt:period}]},select:{id:true,createdAt:true,startedAt:true,completedAt:true,status:true,plate:true,serviceCode:true}}),
  prisma.safetyCase.findMany({where:{workerId,createdAt:period},select:{id:true,createdAt:true,reference:true,category:true,status:true}}),
  prisma.rosterCoverage.findMany({where:{OR:[{titularId:workerId},{cubreId:workerId}],...overlap},select:{id:true,startsAt:true,endsAt:true,status:true,titular:{select:{name:true}},cubre:{select:{name:true}},service:{select:{code:true}}}}),
  prisma.safetyTalkReading.findMany({where:{workerId,submittedAt:period},select:{id:true,submittedAt:true,participation:true}})
 ]);
 type Movement={id:string;at:Date;type:string;detail:string;state:string};
 const movements:Movement[]=[
  ...rosters.map(r=>({id:'r-'+r.id,at:r.startsAt,type:'Programación ROSTER',detail:`${descripcionDiaRoster(r)} · hasta ${fmt(r.endsAt)} · versión ${r.version}`,state:r.status})),
  ...services.map(s=>({id:'s-'+s.id,at:s.startsAt,type:'Servicio programado',detail:`${s.code} · ${s.customer} · ${s.route} · unidad actualmente vinculada: ${s.vehicle?.plate??'—'} · hasta ${fmt(s.endsAt)}`,state:s.status})),
  ...services.flatMap(s=>s.events.map(e=>({id:'e-'+e.id,at:e.occurredAt,type:'Evento de servicio',detail:`${s.code} · ${e.type}${e.description?' · '+e.description:''}`,state:'Vinculado al servicio'}))),
  ...tareos.map(t=>({id:'t-'+t.id,at:t.startsAt,type:'Tareo',detail:`${t.hours.toFixed(2)} h totales del registro · hasta ${fmt(t.endsAt)} · ${t.service?.code??t.source}`,state:t.status})),
  ...inspections.map(i=>({id:'i-'+i.id,at:i.occurredAt,type:'Inspección',detail:`${i.vehicle.plate} · ${i.service?.code??'Sin servicio'} · recibido ${fmt(i.receivedAt)}`,state:i.result})),
  ...pauses.map(p=>({id:'p-'+p.id,at:p.startedAt??p.createdAt,type:'Pausa activa',detail:`${p.serviceCode??'Sin servicio'} · ${p.plate??'Sin placa'}${p.completedAt?' · cierre '+fmt(p.completedAt):''}`,state:p.status})),
  ...cases.map(c=>({id:'c-'+c.id,at:c.createdAt,type:'Reporte de seguridad',detail:`${c.reference} · ${c.category}`,state:c.status})),
  ...relevos.map(r=>({id:'v-'+r.id,at:r.startsAt,type:'Relevo',detail:`${r.titular.name} → ${r.cubre?.name??'Pendiente'} · ${r.service.code} · hasta ${fmt(r.endsAt)}`,state:r.status})),
  ...readings.map(r=>({id:'l-'+r.id,at:r.submittedAt,type:'Charla de seguridad',detail:'Comprensión registrada',state:r.participation}))
 ].sort((a,b)=>a.at.getTime()-b.at.getTime());
 const realSheet:Sheet={name:'Tareo registrado',rows:[['Colaborador','Inicio Perú','Fin Perú','Horas del registro completo','Estado','Origen'],...tareos.map(t=>[worker.name,fmt(t.startsAt),fmt(t.endsAt),t.hours,t.status,t.service?.code??t.source])]};
 const moveSheet:Sheet={name:'Movimientos internos',rows:[['Fecha y hora Perú','Tipo','Detalle','Estado'],...movements.map(m=>[fmt(m.at),m.type,m.detail,m.state])]};
 return <div className="space-y-4">{header}<section className="card space-y-3"><h2 className="text-xl font-bold">Bitácora de {worker.name}</h2><p className="text-sm">{worker.area} {worker.secondaryArea?' · '+worker.secondaryArea:''} · {mes}</p><div className="grid gap-2 sm:grid-cols-3"><div className="border rounded-xl p-3"><p className="text-sm">Guardias publicadas</p><strong className="text-2xl">{plan.filter(r=>r.kind==='GUARDIA').length}</strong></div><div className="border rounded-xl p-3"><p className="text-sm">Tareos validados coincidentes</p><strong className="text-2xl">{tareos.filter(t=>t.status==='VALIDADO').length}</strong></div><div className="border rounded-xl p-3"><p className="text-sm">Movimientos vinculados</p><strong className="text-2xl">{movements.length}</strong></div></div><p className="text-sm text-kcj-muted">La bitácora integra registros existentes, incluidos borradores y versiones anteriores. Los eventos de servicio corresponden a los servicios actualmente vinculados al colaborador; no se atribuyen cambios históricos de conductor sin evidencia. Las horas de un tareo corresponden a su intervalo completo, no se suman por día ni se duplican al cruzar medianoche.</p><div className="flex flex-wrap gap-2"><ExportarControlGuardias sheets={[planSheet,realSheet,moveSheet]} filename={`KCJ-control-interno-${mes}.xlsx`}/>{roles.some(r=>['ADMIN','OPERACIONES','JEFE_OPERACIONES','RRHH'].includes(r))&&<Link className="btn-secondary" href={`/dashboard/calendario-roster?mes=${mes}`}>Rectificar programación</Link>}<Link className="btn-secondary" href="/dashboard/tareo">Consultar tareo</Link></div></section><DataTable title="Historial de movimientos y programación" rows={movements.map(m=>({id:m.id,data:{Fecha:fmt(m.at),Tipo:m.type,Detalle:m.detail,Estado:m.state}}))}/></div>;
}
