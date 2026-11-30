import 'server-only';
import {requireUser} from '@/lib/auth';
import {rolesSesion} from '@/lib/roles-sesion';
import {prisma} from '@/lib/prisma';
import {alcanceInventario} from '@/lib/inventario-kcj';
export async function contextoInventario(){
 const user=await requireUser(),roles=await rolesSesion(user);
 const [areas,ficha]=await Promise.all([prisma.workArea.findMany({select:{name:true,active:true},orderBy:{name:'asc'}}),user.workerId?prisma.worker.findUnique({where:{id:user.workerId},select:{area:true,secondaryArea:true}}):null]);
 const scope=alcanceInventario(roles,ficha,areas.map(a=>a.name));
 const activas=areas.filter(a=>a.active&&scope.areas.includes(a.name)).map(a=>a.name);
 return {user,scope,activas,areas:areas.filter(a=>a.active&&a.name.toLowerCase()!=='conductor').map(a=>a.name)};
}
