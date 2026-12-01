import {NextResponse} from 'next/server';
import {currentUser} from '@/lib/auth';
import {rolesSesion} from '@/lib/roles-sesion';
import {prisma} from '@/lib/prisma';
import {personalTalkContext} from '@/lib/acceso-charlas';
import {intentarPublicacionDesdePantalla} from '@/lib/publicacion-charlas';
import {canReadPersonalTalk,isAutoTalkDay,isTalkVisible,peruDay,personalTalkAlert} from '@/lib/charlas-seguridad';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(){
 try{
  const u=await currentUser();if(!u)return reply({alert:null},401);
  const roles=await rolesSesion(u),workerId=u.workerId;
  if(!workerId||!canReadPersonalTalk(workerId,roles))return reply({alert:null},403);
  const now=new Date(),day=peruDay(now);
  if(!isAutoTalkDay(day))return reply({alert:null});
  const read=()=>prisma.safetyTalk.findUnique({where:{day},select:{day:true,title:true,approvedAt:true,withdrawnAt:true,publicationAuthorizedAt:true,publicationMode:true,readings:{where:{workerId},select:{id:true},take:1}}});
  let row=await read();
  // Respaldo si el cron todavía no publicó. No sobrescribe retiros ni borradores distintos.
  if(!row?.withdrawnAt&&!isTalkVisible(row,now)&&!row?.publicationAuthorizedAt){await intentarPublicacionDesdePantalla(now,'personal');row=await read();}
  if(!row||!isTalkVisible(row,new Date())||row.readings.length)return reply({alert:null});
  const context=await personalTalkContext(workerId,now);
  const mode=personalTalkAlert(row,new Date(),false,context.participation);
  return reply({alert:mode?{day,title:row.title,mode}:null});
 }catch(error){console.error('[KCJ] Aviso diario no disponible',error instanceof Error?error.name:'Error');return reply({alert:null},503);}
}
