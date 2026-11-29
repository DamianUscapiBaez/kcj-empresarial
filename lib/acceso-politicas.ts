import 'server-only';
import {prisma} from '@/lib/prisma';
import {rolesSesion} from '@/lib/roles-sesion';
import {puedeGestionarPoliticas} from '@/lib/politicas-kcj';
import type {Role} from '@prisma/client';
type Cuenta={id:string;workerId:string|null;role:Role;grants?:{role:Role;revokedAt?:Date|null}[]};
export async function accesoPoliticas(user:Cuenta){
 const roles=await rolesSesion(user);
 const ficha=roles.includes('COLABORADOR')&&user.workerId?await prisma.worker.findUnique({where:{id:user.workerId},select:{area:true,secondaryArea:true}}):null;
 return {roles,gestiona:puedeGestionarPoliticas(roles,[ficha?.area,ficha?.secondaryArea])};
}
