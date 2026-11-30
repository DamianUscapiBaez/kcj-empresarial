import 'server-only';
import {Prisma} from '@prisma/client';
import {prisma} from '@/lib/prisma';
import {classifyTalkParticipation,gradeTalk,isTalkVisible,peruDay,questionsFrom} from '@/lib/charlas-seguridad';
/** Llamar únicamente después de autenticar al colaborador. La identidad nunca procede del formulario.
 * La restricción única y el reintento de conflictos protegen ante doble pulsación y concurrencia.
 */
export async function registrarRespuestaCharla({userId,workerId,id,version,answers,now}:{userId:string;workerId:string;id:string;version:number;answers:number[];now:Date}){
 for(let attempt=0;attempt<4;attempt++){
  try{return await prisma.$transaction(async tx=>{
  const row=await tx.safetyTalk.findUniqueOrThrow({where:{id}});
  if(!isTalkVisible(row,now)||row.day!==peruDay(now)||row.version!==version)throw new Error('Charla no vigente o no publicada.');
  const account=await tx.user.findUniqueOrThrow({where:{id:userId},select:{active:true,workerId:true}});
  if(!account.active||account.workerId!==workerId)throw new Error('Cuenta laboral no activa o no vinculada al colaborador.');
  const worker=await tx.worker.findUniqueOrThrow({where:{id:workerId},select:{active:true,area:true}});
  if(!worker.active)throw new Error('Colaborador no activo.');
  const prior=await tx.safetyTalkReading.findUnique({where:{talkId_workerId:{talkId:id,workerId}}});if(prior)return prior;
  const start=new Date(peruDay(now)+'T00:00:00-05:00'),end=new Date(start.getTime()+86400000);
  const rosters=await tx.roster.findMany({where:{workerId,status:'PUBLICADO',startsAt:{lt:end},endsAt:{gt:start}},select:{id:true,kind:true,startsAt:true,endsAt:true},orderBy:{startsAt:'desc'}});
  const timesheets=await tx.timesheet.findMany({where:{workerId,status:'VALIDADO',hours:{gt:0},startsAt:{lte:now},endsAt:{gt:now}},select:{id:true,startsAt:true,endsAt:true},orderBy:{startsAt:'desc'}});
  const context=classifyTalkParticipation(now,rosters,timesheets);
  const score=gradeTalk(questionsFrom(row.questions),answers);
  const reading=await tx.safetyTalkReading.create({data:{talkId:id,workerId,...context,areaAtReading:worker.area,userId,version,answers,score,submittedAt:now}});
  await tx.auditLog.create({data:{userId,entity:'SafetyTalkReading',entityId:reading.id,action:'LECTURA_INDIVIDUAL',payload:{talkId:id,workerId,...context,areaAtReading:worker.area,version,score}}});
  return reading;
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});}
 catch(error){if(attempt===3||!(error instanceof Prisma.PrismaClientKnownRequestError)||!['P2034','P2002'].includes(error.code))throw error;}
 }
 throw new Error('No se pudo registrar la lectura. Intente nuevamente.');
}
