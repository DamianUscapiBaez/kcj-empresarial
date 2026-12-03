import {timingSafeEqual} from 'node:crypto';
import {NextResponse} from 'next/server';
import {extenderRegimenesRoster} from '@/lib/roster-regimen-autonomo';
import {publicarCharlaDelDia} from '@/lib/publicacion-charlas';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=60;
export async function GET(req:Request){
 const secret=process.env.CRON_SECRET;
 const supplied=req.headers.get('authorization')??'';
 if(!secret||secret.length<32)return NextResponse.json({error:'Cron no configurado'},{status:503});
 const a=Buffer.from(supplied),b=Buffer.from('Bearer '+secret);
 if(a.length!==b.length||!timingSafeEqual(a,b))return NextResponse.json({error:'No autorizado'},{status:401});
 const result=await publicarCharlaDelDia();
 const roster=await extenderRegimenesRoster().catch(e=>{console.error('[KCJ_REGIMEN_CRON]',e instanceof Error?e.name:'Error');return {error:'Proyección pendiente de revisión TI'};});
 return NextResponse.json({...result,roster},{status:result.status.includes('REVISION')?409:200});
}
