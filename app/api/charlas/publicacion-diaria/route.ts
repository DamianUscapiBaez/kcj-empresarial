import {timingSafeEqual} from 'node:crypto';
import {NextResponse} from 'next/server';
import {publicarCharlaDelDia} from '@/lib/publicacion-charlas';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(req:Request){
 const secret=process.env.CRON_SECRET;
 const supplied=req.headers.get('authorization')??'';
 if(!secret||secret.length<32)return NextResponse.json({error:'Cron no configurado'},{status:503});
 const a=Buffer.from(supplied),b=Buffer.from('Bearer '+secret);
 if(a.length!==b.length||!timingSafeEqual(a,b))return NextResponse.json({error:'No autorizado'},{status:401});
 const result=await publicarCharlaDelDia();
 return NextResponse.json(result,{status:result.status.includes('REVISION')?409:200});
}
