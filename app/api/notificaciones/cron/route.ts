import {timingSafeEqual} from 'node:crypto';
import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {isTalkVisible,peruDay} from '@/lib/charlas-seguridad';
import {publicarCharlaDelDia} from '@/lib/publicacion-charlas';
import {upcomingGuard} from '@/lib/notificaciones-reglas';
import {sendWakeup,vapidConfig} from '@/lib/notificaciones-vapid';
export const runtime='nodejs';export const dynamic='force-dynamic';export const maxDuration=60;
export async function GET(req:Request){
 const secret=process.env.CRON_SECRET??'',auth=req.headers.get('authorization')??'';const a=Buffer.from(auth),b=Buffer.from('Bearer '+secret);
 if(secret.length<32||a.length!==b.length||!timingSafeEqual(a,b))return NextResponse.json({error:'No autorizado'},{status:401});
 const config=vapidConfig(),now=new Date();let created=0,attempted=0,accepted=0;
 try{
  // No enviamos si no hay una charla efectivamente publicada y vigente para hoy.
  await publicarCharlaDelDia(now);
  const talk=await prisma.safetyTalk.findUnique({where:{day:peruDay(now)},select:{id:true,day:true,approvedAt:true,withdrawnAt:true,publicationAuthorizedAt:true,publicationMode:true}});
  if(talk&&isTalkVisible(talk,now)){
   const guards=await prisma.roster.findMany({where:{kind:'GUARDIA',status:'PUBLICADO',startsAt:{gt:now,lte:new Date(now.getTime()+30*60000)},worker:{active:true,user:{is:{active:true}}}},select:{id:true,workerId:true,startsAt:true,endsAt:true,worker:{select:{user:{select:{id:true}}}}}});
   for(const g of guards){const userId=g.worker.user?.id;if(!userId||!upcomingGuard(now,g.startsAt,g.endsAt)||peruDay(g.startsAt)!==talk.day)continue;
    const [conflict,reading]=await Promise.all([prisma.roster.findFirst({where:{workerId:g.workerId,status:'PUBLICADO',id:{not:g.id},startsAt:{lt:g.endsAt},endsAt:{gt:now}},select:{id:true}}),prisma.safetyTalkReading.findUnique({where:{talkId_workerId:{talkId:talk.id,workerId:g.workerId}},select:{id:true}})]);
    if(conflict||reading)continue;
    const row=await prisma.kcjNotice.createMany({data:{userId,eventKey:'charla:'+talk.day,category:'CHARLA',talkId:talk.id,rosterId:g.id,expiresAt:g.startsAt},skipDuplicates:true});created+=row.count;
   }
  }
  if(!config)return NextResponse.json({created,attempted,accepted,push:'DESACTIVADO'});
  // Aviso genérico por dispositivo. Registro previo al envío: nunca repetir ante resultado incierto.
  const devices=await prisma.kcjPushDevice.findMany({where:{active:true,user:{active:true,worker:{is:{active:true}},notices:{some:{readAt:null,expiresAt:{gt:now}}}}},select:{id:true,userId:true,endpoint:true,sessionHash:true,user:{select:{workerId:true}}},orderBy:{updatedAt:'asc'}});
  const deadline=Date.now()+40000;
  for(const d of devices){if(attempted>=20||Date.now()>deadline)break;
   const session=await prisma.session.findUnique({where:{tokenHash:d.sessionHash},select:{userId:true,revokedAt:true}});if(!session||session.userId!==d.userId||session.revokedAt)continue;
   const notices=await prisma.kcjNotice.findMany({where:{userId:d.userId,readAt:null,expiresAt:{gt:new Date()},deliveries:{none:{deviceId:d.id}}},orderBy:{createdAt:'asc'},take:20});
   for(const n of notices){if(attempted>=20||Date.now()>deadline)break;
    if(n.category==='CHARLA'){
     if(!n.talkId||!n.rosterId||!d.user.workerId)continue;
     const [t,g,reading]=await Promise.all([prisma.safetyTalk.findUnique({where:{id:n.talkId}}),prisma.roster.findUnique({where:{id:n.rosterId}}),prisma.safetyTalkReading.findUnique({where:{talkId_workerId:{talkId:n.talkId,workerId:d.user.workerId}},select:{id:true}})]);
     if(!t||!isTalkVisible(t,new Date())||t.day!==peruDay(new Date())||reading||!g||g.workerId!==d.user.workerId||g.kind!=='GUARDIA'||g.status!=='PUBLICADO'||!upcomingGuard(new Date(),g.startsAt,g.endsAt))continue;
     const conflict=await prisma.roster.findFirst({where:{workerId:g.workerId,status:'PUBLICADO',id:{not:g.id},startsAt:{lt:g.endsAt},endsAt:{gt:new Date()}},select:{id:true}});if(conflict)continue;
    }
    // Confirmar asociación actual antes de entregar (navegador compartido / cierre de sesión).
    const live=await prisma.kcjPushDevice.findFirst({where:{id:d.id,active:true,userId:d.userId,sessionHash:d.sessionHash,user:{active:true,worker:{is:{active:true}}}},select:{id:true}});if(!live)break;
    const claim=await prisma.kcjPushDelivery.createMany({data:{noticeId:n.id,deviceId:d.id,state:'INTENTO'},skipDuplicates:true});if(!claim.count)continue;attempted++;
    let status:number|undefined;let state='RESULTADO_INCIERTO';
    try{status=await sendWakeup(d.endpoint,config,(n.expiresAt.getTime()-Date.now())/1000);state=status>=200&&status<300?'ACEPTADO_SERVICIO_PUSH':'RECHAZADO';if(state==='ACEPTADO_SERVICIO_PUSH')accepted++;}catch{/* El servicio podría haber aceptado antes del timeout; no duplicar. */}
    await prisma.kcjPushDelivery.updateMany({where:{noticeId:n.id,deviceId:d.id},data:{state,httpStatus:status}});
    if(status===404||status===410){await prisma.kcjPushDevice.updateMany({where:{id:d.id,userId:d.userId,sessionHash:d.sessionHash},data:{active:false}});break;}
   }
  }
  return NextResponse.json({created,attempted,accepted,push:'CONFIGURADO'});
 }catch(e){console.error('[KCJ] Cron de notificaciones',e instanceof Error?e.name:'Error');return NextResponse.json({error:'Proceso no completado',created,attempted,accepted},{status:503});}
}
