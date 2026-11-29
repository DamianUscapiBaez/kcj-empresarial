import 'server-only';
import type {Role} from '@prisma/client';
import {prisma} from '@/lib/prisma';
/** Monitoreo es un área registrada, no un rol nuevo ni permiso general COLABORADOR. */
export async function consultaMonitoreo(roles:Role[],workerId:string|null){
 if(!roles.includes('COLABORADOR')||!workerId)return false;
 const w=await prisma.worker.findUnique({where:{id:workerId},select:{area:true,secondaryArea:true,active:true}});
 return !!w?.active&&[w.area,w.secondaryArea].some(a=>a?.trim().toUpperCase()==='MONITOREO');
}

import {canReadPersonalTalk,classifyTalkParticipation} from '@/lib/charlas-seguridad';
import {requireUser} from '@/lib/auth';
import {rolesSesion} from '@/lib/roles-sesion';
export async function requireTalkParticipant(){
 const u=await requireUser();const roles=await rolesSesion(u);
 if(!canReadPersonalTalk(u.workerId,roles))throw new Error('La lectura personal requiere una ficha laboral activa y un panel de trabajo autorizado.');
 return u;
}
export async function personalTalkContext(workerId:string,now:Date){
 const start=new Date(new Date(now.getTime()-5*3600000).toISOString().slice(0,10)+'T00:00:00-05:00');const end=new Date(start.getTime()+86400000);
 const [rosters,timesheets]=await Promise.all([
  prisma.roster.findMany({where:{workerId,status:'PUBLICADO',startsAt:{lt:end},endsAt:{gt:start}},select:{id:true,kind:true,startsAt:true,endsAt:true},orderBy:{startsAt:'desc'}}),
  prisma.timesheet.findMany({where:{workerId,status:'VALIDADO',hours:{gt:0},startsAt:{lte:now},endsAt:{gt:now}},select:{id:true,startsAt:true,endsAt:true},orderBy:{startsAt:'desc'}})
 ]);return classifyTalkParticipation(now,rosters,timesheets);
}
