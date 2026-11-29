"use server";
import {createHash} from 'node:crypto';
import {GetObjectCommand} from '@aws-sdk/client-s3';
import {revalidatePath} from 'next/cache';
import {requireUser} from '@/lib/auth';
import {prisma} from '@/lib/prisma';
import {accesoPoliticas} from '@/lib/acceso-politicas';
import {TIPOS_DOCUMENTO_INSTITUCIONAL,fechaInstitucional,cabeceraPdf} from '@/lib/politicas-kcj';
import {s3Config,requireEvidenceOwned} from '@/lib/evidencias';
const route='/dashboard/nuestra-empresa';
function field(f:FormData,key:string,max=200){const v=f.get(key);if(typeof v!=='string'||!v.trim()||v.trim().length>max)throw new Error('Campo inválido: '+key);return v.trim();}
async function gestor(){const user=await requireUser();if(!(await accesoPoliticas(user)).gestiona)throw new Error('No autorizado para administrar políticas');return user;}
export async function cargarDocumentoInstitucional(f:FormData){
 const u=await gestor(),code=field(f,'code',80).toUpperCase(),revision=field(f,'revision',40).toUpperCase(),title=field(f,'title'),category=field(f,'category'),approvalDate=field(f,'approvalDate',10),effectiveDate=field(f,'effectiveDate',10),approvedBy=field(f,'approvedBy'),evidenceKey=field(f,'evidenceKey',300);
 if(!TIPOS_DOCUMENTO_INSTITUCIONAL.some(t=>t===category)||!fechaInstitucional(approvalDate)||!fechaInstitucional(effectiveDate)||effectiveDate<approvalDate)throw new Error('Categoría o fechas inválidas');
 if(f.get('official')!=='on')throw new Error('Confirma que el PDF corresponde al documento oficial con logo original y aprobación registrada');
 await requireEvidenceOwned(evidenceKey,'POLITICAS',u.id);
 const asset=await prisma.evidenceAsset.findUniqueOrThrow({where:{key:evidenceKey}});
 if(asset.contentType!=='application/pdf'||!asset.expectedBytes||asset.expectedBytes>10*1024*1024)throw new Error('Adjunta un PDF oficial de hasta 10 MB');
 const {bucket,client}=s3Config();const object=await client.send(new GetObjectCommand({Bucket:bucket,Key:evidenceKey}));
 if(!object.Body||object.ContentLength!==asset.expectedBytes)throw new Error('No se pudo comprobar la integridad del PDF');
 const bytes=await object.Body.transformToByteArray();if(!cabeceraPdf(bytes)||bytes.length!==asset.expectedBytes)throw new Error('El archivo no tiene una cabecera PDF válida');
 const sha256=createHash('sha256').update(bytes).digest('hex');
 await prisma.$transaction(async tx=>{const doc=await tx.institutionalDocument.create({data:{code,revision,title,category,approvalDate,effectiveDate,approvedBy,evidenceKey,sha256,createdBy:u.id,supplierVisible:f.get('supplierVisible')==='on',requiresReceipt:f.get('requiresReceipt')==='on'}});await tx.auditLog.create({data:{userId:u.id,entity:'InstitutionalDocument',entityId:doc.id,action:'CARGA_BORRADOR',payload:{code,revision,sha256}}});});revalidatePath(route);
}
export async function publicarDocumentoInstitucional(f:FormData){
 const u=await gestor(),id=field(f,'id',100);if(f.get('confirmed')!=='on')throw new Error('Confirma la aprobación institucional antes de publicar');
 await prisma.$transaction(async tx=>{const doc=await tx.institutionalDocument.findUniqueOrThrow({where:{id}});if(doc.publishedAt)throw new Error('Esta versión ya fue publicada');
 const today=new Date(Date.now()-5*3600000).toISOString().slice(0,10);if(doc.effectiveDate>today)throw new Error('La fecha de vigencia todavía no ha llegado');
 const now=new Date();await tx.institutionalDocument.updateMany({where:{code:doc.code,publishedAt:{not:null},supersededAt:null},data:{supersededAt:now}});
 await tx.institutionalDocument.update({where:{id},data:{publishedAt:now,publishedBy:u.id}});
 await tx.auditLog.create({data:{userId:u.id,entity:'InstitutionalDocument',entityId:id,action:'PUBLICACION',payload:{code:doc.code,revision:doc.revision}}});},{isolationLevel:'Serializable'});revalidatePath(route);
}
export async function confirmarDocumentoInstitucional(f:FormData){
 const u=await requireUser(),{roles}=await accesoPoliticas(u),id=field(f,'id',100);if(!u.workerId||!roles.length||roles.includes('PROPIETARIO')||f.get('confirmed')!=='on')throw new Error('Confirma personalmente desde tu panel laboral');
 const workerId=u.workerId;
 await prisma.$transaction(async tx=>{const doc=await tx.institutionalDocument.findUniqueOrThrow({where:{id}});if(!doc.publishedAt||doc.supersededAt||!doc.requiresReceipt)throw new Error('El documento ya no está vigente o no requiere constancia');
 const result=await tx.institutionalReceipt.createMany({data:[{documentId:id,workerId,userId:u.id,displayName:u.displayName}],skipDuplicates:true});if(result.count)await tx.auditLog.create({data:{userId:u.id,entity:'InstitutionalDocument',entityId:id,action:'CONFIRMACION_LECTURA',payload:{workerId,revision:doc.revision}}});});revalidatePath(route);
}
