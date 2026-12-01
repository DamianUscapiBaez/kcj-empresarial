import 'server-only';
import {prisma} from '@/lib/prisma';
/** El nombre histórico se conserva en auditoría; para aprobaciones antiguas se consulta la cuenta. */
export async function nombreAprobadorCharla(talk:{id:string;approvedBy:string|null;approvedAt:Date|null}|null){
 if(!talk?.approvedAt||!talk.approvedBy)return '—';
 const log=await prisma.auditLog.findFirst({where:{entity:'SafetyTalk',entityId:talk.id,action:'APROBAR'},orderBy:{at:'desc'},select:{payload:true}});
 const payload=log?.payload;
 if(payload&&typeof payload==='object'&&!Array.isArray(payload)&&typeof payload.actorName==='string')return payload.actorName;
 const account=await prisma.user.findUnique({where:{id:talk.approvedBy},select:{displayName:true}});
 return account?.displayName??'Responsable histórico no disponible';
}
