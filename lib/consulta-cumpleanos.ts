import 'server-only';
import {prisma} from '@/lib/prisma';
import {fechaAnual,hoyPeru,proximoCumple,diasHasta} from '@/lib/cumpleanos-kcj';
export async function listadoCumpleanos(year:number,now=new Date()){
 const today=hoyPeru(now);const workers=await prisma.worker.findMany({where:{active:true},select:{id:true,name:true,area:true,secondaryArea:true,birthDate:true},orderBy:{name:'asc'}});
 const rows=workers.map(w=>{const fecha=w.birthDate?fechaAnual(w.birthDate,year):null;const prox=w.birthDate?proximoCumple(w.birthDate,today):null;return {id:w.id,name:w.name,area:w.area,secondaryArea:w.secondaryArea,fecha,prox,dias:prox?diasHasta(prox,today):null};});
 const start=new Date(`${year}-01-01T00:00:00-05:00`),end=new Date(`${year+1}-01-01T00:00:00-05:00`);
 const roster=await prisma.roster.findMany({where:{workerId:{in:rows.filter(r=>r.fecha).map(r=>r.id)},status:'PUBLICADO',startsAt:{lt:end},endsAt:{gt:start}},select:{workerId:true,kind:true,startsAt:true,endsAt:true,plannedCivilDay:true}});
 return rows.map(r=>{const a=r.fecha?Date.parse(r.fecha+'T00:00:00-05:00'):0;const kinds=r.fecha?[...new Set(roster.filter(x=>x.workerId===r.id&&(x.plannedCivilDay?x.plannedCivilDay===r.fecha:+x.startsAt<a+86400000&&+x.endsAt>a)).map(x=>x.kind))]:[];return {...r,estado:kinds.length?kinds.join(' / '):'Sin programación publicada'};}).sort((a,b)=>(a.fecha??'9999').localeCompare(b.fecha??'9999')||a.name.localeCompare(b.name));
}
