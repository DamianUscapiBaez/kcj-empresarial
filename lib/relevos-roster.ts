export const MOTIVOS_RELEVO=['ROTACION','VACACIONES','DESCANSO_MEDICO','PERMISO_LICENCIA','FALTA','EXTRAORDINARIO','CAMBIO_TURNO'] as const;
export function validarRelevo(titular:string,cubre:string|null,motivo:string){if(!titular||titular===cubre)throw new Error('Titular y conductor de relevo deben ser distintos.');if(!MOTIVOS_RELEVO.some(m=>m===motivo))throw new Error('Tipo de relevo inválido.');}
export type RelevoVista={id:string;serviceId:string;titularId:string;titular:string;cubreId:string|null;cubre:string|null;status:string;kind:string;approvedAt:string|null;startsAt:string;endsAt:string};
export type ServicioVista={id:string;workerId:string|null;code:string;startsAt:string;endsAt:string;status:string;plate:string|null;vehicleCode:string|null;customer:string;route:string;supervisor:string|null};
export function estadoRelevo(r:RelevoVista,s:ServicioVista){return r.status==='PUBLICADO'&&r.cubreId===s.workerId&&r.startsAt===s.startsAt&&r.endsAt===s.endsAt&&['ASIGNADO','EN_CURSO','FINALIZADO'].includes(s.status)?'PUBLICADO':r.status==='ANULADO'?'ANULADO':r.status==='PUBLICADO'?'REQUIERE_REVISION':'PENDIENTE';}
export function fechaPeruDia(iso:string){return new Date(new Date(iso).getTime()-5*3600000).toISOString().slice(0,10);}
export function horarioPeru(iso:string){return new Date(iso).toLocaleString('es-PE',{timeZone:'America/Lima',dateStyle:'short',timeStyle:'short'});}
export type FilaDifusion={nombre:string;turno:string;servicio:string;cliente:string;unidad:string;supervisor:string;horario:string;relevo:string;revision:string};
/** Solo programación operativa publicada, sin motivos médicos ni datos privados. */
export function filasDifusion({workers,rosters,services,relevos,desde,hasta,turno,soloRelevos}:{workers:{id:string;name:string;area:string;secondaryArea?:string|null}[];rosters:{id:string;workerId:string;kind:string;status:string;shift:string|null;startsAt:string;endsAt:string;version:number}[];services:ServicioVista[];relevos:RelevoVista[];desde:string;hasta:string;turno:string;soloRelevos:boolean}):FilaDifusion[]{
 const a=new Date(desde+'T00:00:00-05:00').getTime(),b=new Date(hasta+'T00:00:00-05:00').getTime()+86400000;if(!/^\d{4}-\d{2}-\d{2}$/.test(desde)||!/^\d{4}-\d{2}-\d{2}$/.test(hasta)||!Number.isFinite(a)||!Number.isFinite(b)||fechaPeruDia(new Date(a).toISOString())!==desde||fechaPeruDia(new Date(b-86400000).toISOString())!==hasta||a>=b||b-a>31*86400000)throw new Error('Selecciona un período de hasta 31 días.');
 const en=(x:{startsAt:string;endsAt:string})=>new Date(x.startsAt).getTime()<b&&new Date(x.endsAt).getTime()>a;
 const names=new Map(workers.map(w=>[w.id,w.name]));const guardias=rosters.filter(r=>r.status==='PUBLICADO'&&r.kind==='GUARDIA'&&en(r)&&names.has(r.workerId)&&(turno==='TODOS'||r.shift===turno));
 const result:FilaDifusion[]=[];
 for(const s of services.filter(s=>en(s)&&s.status!=='CANCELADO')){
  const g=guardias.find(r=>r.workerId===s.workerId&&new Date(r.startsAt)<=new Date(s.startsAt)&&new Date(r.endsAt)>=new Date(s.endsAt));
  if(s.workerId&&!g)continue;if(!s.workerId&&(turno!=='TODOS'||s.status!=='PLANIFICADO'))continue;
  const rs=relevos.filter(r=>r.serviceId===s.id&&r.status!=='ANULADO');const pub=rs.find(r=>estadoRelevo(r,s)==='PUBLICADO');if(soloRelevos&&!pub)continue;
  const futuro=relevos.filter(r=>r.titularId===s.workerId&&r.status==='PUBLICADO'&&new Date(r.startsAt)>=new Date(s.endsAt)&&en(r)).sort((x,y)=>x.startsAt.localeCompare(y.startsAt)).find(r=>{const t=services.find(x=>x.id===r.serviceId);return t&&estadoRelevo(r,t)==='PUBLICADO';});
  result.push({nombre:s.workerId?names.get(s.workerId)??'Sin nombre':'PENDIENTE DE ASIGNACIÓN',turno:g?.shift??'SIN TURNO',servicio:`${s.code} · ${s.route}`,cliente:s.customer,unidad:[s.vehicleCode,s.plate].filter(Boolean).join(' · ')||'Sin unidad',supervisor:s.supervisor??'No registrado',horario:`${horarioPeru(s.startsAt)} – ${horarioPeru(s.endsAt)}`,relevo:[pub?`Releva a: ${pub.titular}`:rs.length?'PENDIENTE DE COBERTURA / VALIDACIÓN':'',futuro?`Próxima cobertura registrada: ${futuro.cubre} · ${horarioPeru(futuro.startsAt)} · ${services.find(x=>x.id===futuro.serviceId)?.code??""}`:''].filter(Boolean).join(' | ')||'Sin relevo registrado',revision:g?`ROSTER v${g.version}`:'Servicio sin asignar'});
 }
 if(!soloRelevos)for(const g of guardias){if(services.some(s=>s.workerId===g.workerId&&s.status!=='CANCELADO'&&en(s)&&new Date(s.startsAt)>=new Date(g.startsAt)&&new Date(s.endsAt)<=new Date(g.endsAt)))continue;result.push({nombre:names.get(g.workerId)!,turno:g.shift??'SIN TURNO',servicio:'PENDIENTE DE ASIGNACIÓN',cliente:'—',unidad:'—',supervisor:'—',horario:`${horarioPeru(g.startsAt)} – ${horarioPeru(g.endsAt)}`,relevo:'Sin servicio asignado',revision:`ROSTER v${g.version}`});}
 return result.sort((x,y)=>x.turno.localeCompare(y.turno)||x.nombre.localeCompare(y.nombre));
}
/** Proyecta borradores por día civil. No equivale a asistencia ni asignación de servicio. */
export function proyectarRotacion(desde:string,dias:number,patron:string,horaDia:string,horaNoche:string,duracion:number){
 const a=new Date(desde+'T00:00:00-05:00');if(!/^\d{4}-\d{2}-\d{2}$/.test(desde)||!Number.isFinite(a.getTime())||fechaPeruDia(a.toISOString())!==desde||!Number.isInteger(dias)||dias<1||dias>366)throw new Error('Fecha o cantidad de días inválida.');
 const ciclo=patron.trim().toUpperCase().split(/[\s,;]+/);if(ciclo.length>366||ciclo.some(x=>!['12D','12N','D'].includes(x)))throw new Error('Patrón inválido: utiliza 12D, 12N y D separados por comas.');
 const clock=(s:string)=>{if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s))throw new Error('Hora inválida.');const [h,m]=s.split(':').map(Number);return (h*60+m)*60000;};const hd=clock(horaDia),hn=clock(horaNoche);if(!Number.isFinite(duracion)||duracion<1||duracion>12)throw new Error('Duración planificada entre 1 y 12 horas.');
 const rows=Array.from({length:dias},(_,i)=>{const c=ciclo[i%ciclo.length],day=a.getTime()+i*86400000;return {kind:c==='D'?'DESCANSO' as const:'GUARDIA' as const,shift:c==='D'?null:c==='12D'?'DIA':'NOCHE',startsAt:new Date(day+(c==='D'?0:c==='12D'?hd:hn)),endsAt:new Date(day+(c==='D'?86400000:(c==='12D'?hd:hn)+duracion*3600000))};});
 // Un descanso comienza tras el turno nocturno anterior si termina en este día civil.
 for(let i=1;i<rows.length;i++)if(rows[i].kind==='DESCANSO'&&rows[i].startsAt<rows[i-1].endsAt)rows[i].startsAt=rows[i-1].endsAt;
 for(let i=0;i<rows.length;i++)if(rows[i].startsAt>=rows[i].endsAt||(i>0&&rows[i].startsAt<rows[i-1].endsAt))throw new Error('El patrón produce cruces; ajusta los horarios o inserta descanso.');return rows;
}
