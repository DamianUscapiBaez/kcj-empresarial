import {requireUser} from '@/lib/auth';
import {rolesSesion} from '@/lib/roles-sesion';
import {prisma} from '@/lib/prisma';
import {DataTable} from '@/components/ui/fields';
import {notFound} from 'next/navigation';
export default async function MisAsignaciones(){const user=await requireUser();const roles=await rolesSesion(user);if(!user.workerId||!roles.some(r=>r!=='PROPIETARIO'))notFound();const items=await prisma.inventoryAssignment.findMany({where:{workerId:user.workerId},include:{item:{select:{name:true,unit:true,sku:true}}},orderBy:{createdAt:'desc'}});return <><h1 className="text-2xl font-bold">Mis asignaciones de inventario</h1><DataTable title="Materiales y herramientas que me han asignado" rows={items.map(a=>({id:a.id,data:{Artículo:a.item.name,Código:a.item.sku,Área:a.area,Entregado:`${a.quantity} ${a.item.unit}`,Pendiente:`${a.remaining} ${a.item.unit}`,Estado:a.condition,Fecha:a.createdAt.toLocaleString('es-PE',{timeZone:'America/Lima'}),Motivo:a.reason}}))}/></>}
