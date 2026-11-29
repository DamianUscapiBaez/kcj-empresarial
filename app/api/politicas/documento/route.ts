import {NextResponse} from 'next/server';
import {GetObjectCommand} from '@aws-sdk/client-s3';
import {getSignedUrl} from '@aws-sdk/s3-request-presigner';
import {currentUser} from '@/lib/auth';
import {prisma} from '@/lib/prisma';
import {accesoPoliticas} from '@/lib/acceso-politicas';
import {puedeConsultarInstitucional} from '@/lib/politicas-kcj';
import {s3Config} from '@/lib/evidencias';
export const runtime='nodejs';
export async function GET(req:Request){
 const u=await currentUser();if(!u)return new Response('No autorizado',{status:401});const {roles,gestiona}=await accesoPoliticas(u);const params=new URL(req.url).searchParams;const id=params.get('id');if(!id||!roles.length)return new Response('No autorizado',{status:403});
 const doc=await prisma.institutionalDocument.findUnique({where:{id}});if(!doc)return new Response('No disponible',{status:404});
 const historical=!!doc.supersededAt&&!!u.workerId&&!roles.includes('PROPIETARIO')&&!!(await prisma.institutionalReceipt.findUnique({where:{documentId_workerId:{documentId:id,workerId:u.workerId}}}));
 if(!gestiona&&!historical&&!puedeConsultarInstitucional(roles,doc.supplierVisible,!!doc.publishedAt&&!doc.supersededAt))return new Response('No disponible',{status:404});
 const asset=await prisma.evidenceAsset.findUnique({where:{key:doc.evidenceKey}});if(!asset?.verifiedAt||asset.purpose!=='POLITICAS'||asset.contentType!=='application/pdf')return new Response('No disponible',{status:404});
 const {bucket,client}=s3Config();const filename=(doc.code+'-'+doc.revision).replace(/[^a-zA-Z0-9_-]/g,'_')+'.pdf';const disposition=params.get('download')==='1'?'attachment':'inline';
 const url=await getSignedUrl(client,new GetObjectCommand({Bucket:bucket,Key:asset.key,ResponseContentType:'application/pdf',ResponseContentDisposition:`${disposition}; filename="${filename}"`,ResponseCacheControl:'private, no-store'}),{expiresIn:60});
 return NextResponse.redirect(url,{status:302,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
}
