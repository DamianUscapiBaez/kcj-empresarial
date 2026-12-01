import {NextResponse} from 'next/server';
import {cookies} from 'next/headers';
import {COOKIE,currentUser} from '@/lib/auth';
import {rolesSesion} from '@/lib/roles-sesion';
import {consultaMonitoreo} from '@/lib/acceso-charlas';
import {prisma} from '@/lib/prisma';
import {tokenHash} from '@/lib/crypto';
import {categoriesFor,noticeText,pushEndpoint,type Category} from '@/lib/notificaciones-reglas';
import {vapidConfig} from '@/lib/notificaciones-vapid';
export const runtime='nodejs';export const dynamic='force-dynamic';
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
async function context(){const u=await currentUser();if(!u)return null;const roles=await rolesSesion(u);if(!roles.some(r=>r!=='PROPIETARIO'))return null;const allowed=categoriesFor(roles,await consultaMonitoreo(roles,u.workerId));if(!u.workerId&&!allowed.length)return null;return {u,roles,allowed};}
export async function GET(){try{
 const ctx=await context();if(!ctx)return reply({error:'Acceso laboral requerido'},403);
 const {u,roles,allowed}=ctx;const now=new Date();
 const [notices,deviceCount,recipients]=await Promise.all([
  prisma.kcjNotice.findMany({where:{userId:u.id},orderBy:{createdAt:'desc'},take:100,select:{id:true,category:true,createdAt:true,expiresAt:true,readAt:true,senderId:true,deliveries:{select:{state:true}}}}),
  prisma.kcjPushDevice.count({where:{userId:u.id,active:true}}),
  allowed.length?prisma.user.findMany({where:{active:true,worker:{is:{active:true}}},select:{id:true,displayName:true},orderBy:[{displayName:'asc'},{id:'asc'}],take:500}):Promise.resolve([])
 ]);
 const senderIds=[...new Set(notices.flatMap(n=>n.senderId?[n.senderId]:[]))];const senders=senderIds.length?await prisma.user.findMany({where:{id:{in:senderIds}},select:{id:true,displayName:true}}):[];
 const sent=allowed.length?await prisma.kcjNotice.findMany({where:{senderId:u.id},orderBy:{createdAt:'desc'},take:50,select:{id:true,category:true,createdAt:true,readAt:true,user:{select:{displayName:true}},deliveries:{select:{state:true}}}}):[];
 const stats=roles.some(r=>r==='SSOMA'||r==='ADMIN')?await Promise.all([prisma.kcjNotice.count({where:{category:'CHARLA',createdAt:{gte:new Date(new Date(now.getTime()-5*3600000).toISOString().slice(0,10)+'T00:00:00-05:00')}}}),prisma.kcjPushDelivery.count({where:{notice:{category:'CHARLA'},attemptedAt:{gte:new Date(new Date(now.getTime()-5*3600000).toISOString().slice(0,10)+'T00:00:00-05:00')},state:'ACEPTADO_SERVICIO_PUSH'}}),prisma.kcjPushDevice.count({where:{active:true,user:{active:true,worker:{is:{active:true}}}}})]):null;
 const config=vapidConfig();return reply({publicKey:u.workerId?config?.publicKey??null:null,stats,deviceCount,allowed,recipients,sent,notices:notices.map(({senderId,deliveries,...n})=>({...n,text:noticeText(n.category),sender:senders.find(s=>s.id===senderId)?.displayName??(senderId?'Usuario registrado':'Sistema KCJ'),expired:n.expiresAt<=now,states:deliveries.map(d=>d.state)}))});
 }catch(e){console.error('[KCJ] Centro de notificaciones no disponible',e instanceof Error?e.name:'Error');return reply({error:'Centro de notificaciones no disponible. Consulta con TI.'},503);}}
export async function POST(req:Request){try{
 // Same-origin obligatorio para operaciones con sesión de navegador.
 if(req.headers.get('origin')!==new URL(req.url).origin||!req.headers.get('content-type')?.startsWith('application/json'))return reply({error:'Origen no autorizado'},403);
 const ctx=await context();if(!ctx)return reply({error:'Acceso laboral requerido'},403);
 const {u,allowed}=ctx;const raw=await req.text();if(raw.length>8192)return reply({error:'Solicitud demasiado grande'},413);let b;try{b=JSON.parse(raw);}catch{return reply({error:'Solicitud inválida'},400);}if(!b||typeof b!=='object')return reply({error:'Solicitud inválida'},400);
 if(b.action==='subscribe'||b.action==='unsubscribe'){
  const endpoint=pushEndpoint(b.endpoint);if(!endpoint)return reply({error:'Servicio push no compatible'},400);
  if(b.action==='unsubscribe'){await prisma.kcjPushDevice.updateMany({where:{endpoint:endpoint.href,userId:u.id},data:{active:false}});return reply({ok:true});}
  if(!u.workerId)return reply({error:'Se requiere ficha laboral'},403);
  if(!vapidConfig())return reply({error:'Push todavía no habilitado por TI'},503);
  const session=(await cookies()).get(COOKIE)?.value;if(!session)return reply({error:'Sesión no disponible'},401);
  const sessionHash=tokenHash(session);
  // Un endpoint representa un navegador. Reasignación explícita cuando otro colaborador activa su dispositivo.
  await prisma.kcjPushDevice.upsert({where:{endpoint:endpoint.href},create:{endpoint:endpoint.href,userId:u.id,sessionHash},update:{userId:u.id,sessionHash,active:true}});return reply({ok:true});
 }
 if(b.action==='read'&&typeof b.id==='string'&&b.id.length<=100){await prisma.kcjNotice.updateMany({where:{id:b.id,userId:u.id,readAt:null},data:{readAt:new Date()}});return reply({ok:true});}
 if(b.action==='send'){
  if(!allowed.includes(b.category as Category))return reply({error:'Categoría no autorizada desde tu panel'},403);
  if(typeof b.recipient!=='string'||b.recipient.length>100||typeof b.eventId!=='string'||!(/^[a-f0-9-]{36}$/i.test(b.eventId)))return reply({error:'Destinatario o evento inválido'},400);
  const target=await prisma.user.findFirst({where:{id:b.recipient,active:true,worker:{is:{active:true}}},select:{id:true}});if(!target)return reply({error:'Destinatario no disponible'},404);
  const eventKey='manual:'+u.id+':'+b.eventId;
  await prisma.$transaction(async tx=>{const inserted=await tx.kcjNotice.createMany({data:{userId:target.id,eventKey,category:b.category,senderId:u.id,expiresAt:new Date(Date.now()+86400000)},skipDuplicates:true});if(inserted.count)await tx.auditLog.create({data:{userId:u.id,entity:'KcjNotice',entityId:eventKey,action:'AVISO_MANUAL',payload:{category:b.category,recipientId:target.id}}});});return reply({ok:true});
 }
 return reply({error:'Operación inválida'},400);
 }catch(e){console.error('[KCJ] Operación de notificaciones no disponible',e instanceof Error?e.name:'Error');return reply({error:'No se pudo completar la operación. Intenta nuevamente o consulta a TI.'},503);}}
