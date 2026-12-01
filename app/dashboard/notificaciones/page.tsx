import {requireUser} from '@/lib/auth';
import {rolesSesion} from '@/lib/roles-sesion';
import {redirect} from 'next/navigation';
import {categoriesFor} from '@/lib/notificaciones-reglas';
import {CentroNotificaciones} from '@/components/dominio/CentroNotificaciones';
export default async function Page(){const u=await requireUser();const roles=await rolesSesion(u);if(!roles.some(r=>r!=='PROPIETARIO')||(!u.workerId&&!categoriesFor(roles).length))redirect('/dashboard');return <CentroNotificaciones key={u.id}/>;}
