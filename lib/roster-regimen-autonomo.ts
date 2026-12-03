import 'server-only';
import {prisma} from '@/lib/prisma';
import {Prisma} from '@prisma/client';
import {fechaPeruDia,sumarDiaCivilRoster,proyectarSegmentoKCJ} from '@/lib/relevos-roster';
import {tieneAreaConductor} from '@/lib/acceso-conductor-laboral';
/** Extiende solo borradores futuros. Los días editados/anulados no se recrean. */
export async function extenderRegimenesRoster(now=new Date()){
 const today=fechaPeruDia(now.toISOString()),target=sumarDiaCivilRoster(today,89),tomorrow=sumarDiaCivilRoster(today,1);
 const configs=await prisma.rosterRegimen.findMany({where:{active:true,projectedThrough:{lt:target},worker:{active:true}},orderBy:{projectedThrough:'asc'},take:100,select:{workerId:true}});
 let created=0,blocked=0;const deadline=Date.now()+35000;
 for(const {workerId} of configs){if(Date.now()>deadline)break;
 try{created+=await prisma.$transaction(async tx=>{
  const c=await tx.rosterRegimen.findUnique({where:{workerId},include:{worker:{select:{active:true,area:true,secondaryArea:true}}}});if(!c?.active||!c.worker.active||!tieneAreaConductor(c.worker)||c.projectedThrough>=target)return 0;
  const next=sumarDiaCivilRoster(c.projectedThrough,1),desde=next<tomorrow?tomorrow:next;
  if(desde>target)return 0;
  const rows=proyectarSegmentoKCJ(c,desde,target);
  const existing=await tx.roster.findMany({where:{workerId,OR:[{plannedCivilDay:{gte:desde,lte:target}},{startsAt:{lt:rows.at(-1)!.endsAt},endsAt:{gt:rows[0].startsAt}}]},select:{plannedCivilDay:true,startsAt:true,endsAt:true,status:true}});
  const fresh=rows.filter(r=>!existing.some(x=>x.plannedCivilDay===r.plannedCivilDay||(x.startsAt<r.endsAt&&x.endsAt>r.startsAt)));
  // No proyectar descanso donde existe un servicio; dejarlo pendiente de revisión manual.
  const conflicts=await tx.service.findMany({where:{workerId,status:{in:['ASIGNADO','EN_CURSO']},startsAt:{lt:rows.at(-1)!.endsAt},endsAt:{gt:rows[0].startsAt}},select:{startsAt:true,endsAt:true}});
  if(fresh.some(r=>r.kind!=='GUARDIA'&&conflicts.some(s=>s.startsAt<r.endsAt&&s.endsAt>r.startsAt)))throw new Error('Conflicto de cobertura');
  if(fresh.length)await tx.roster.createMany({data:fresh.map(r=>({...r,workerId,createdBy:c.createdBy}))});
  await tx.rosterRegimen.update({where:{workerId},data:{projectedThrough:target}});
  await tx.auditLog.create({data:{userId:c.createdBy,entity:'RosterRegimen',entityId:workerId,action:'EXTENDER_BORRADORES_AUTOMATICOS',payload:{desde,hasta:target,count:fresh.length,omitidos:rows.length-fresh.length}}});return fresh.length;
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable,timeout:10000});}catch(e){blocked++;console.error('[KCJ_REGIMEN]',e instanceof Error?e.name:'Error');}
 }
 return {created,blocked};
}
