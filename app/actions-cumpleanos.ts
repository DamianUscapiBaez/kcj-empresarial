'use server';
import {requireRole} from '@/lib/auth';
import {prisma} from '@/lib/prisma';
import {field} from '@/lib/form';
import {validarNacimiento} from '@/lib/cumpleanos-kcj';
import {revalidatePath} from 'next/cache';
export async function actualizarNacimiento(form:FormData){
 const u=await requireRole('ADMIN','RRHH'),id=field(form,'id'),reason=field(form,'reason',5,500),birthDate=validarNacimiento(String(form.get('birthDate')??''));
 await prisma.$transaction(async tx=>{const old=await tx.worker.findUniqueOrThrow({where:{id},select:{birthDate:true}});if(old.birthDate?.getTime()===birthDate?.getTime())return;
 await tx.worker.update({where:{id},data:{birthDate}});await tx.auditLog.create({data:{userId:u.id,entity:'Worker',entityId:id,action:'ACTUALIZAR_NACIMIENTO',payload:{reason,anteriorRegistrado:!!old.birthDate,nuevoRegistrado:!!birthDate}}});},{isolationLevel:'Serializable'});
 revalidatePath('/dashboard','layout');
}
