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
 const ciclo=patron.trim().toUpperCase().split(/[\s,;]+/);if(ciclo.length>366||ciclo.some(x=>!['12D','12N','D','T'].includes(x)))throw new Error('Patrón inválido: utiliza 12D, 12N, D y T separados por comas.');
 const clock=(s:string)=>{if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s))throw new Error('Hora inválida.');const [h,m]=s.split(':').map(Number);return (h*60+m)*60000;};const hd=clock(horaDia),hn=clock(horaNoche);if(!Number.isFinite(duracion)||duracion<1||duracion>12)throw new Error('Duración planificada entre 1 y 12 horas.');
 const rows=Array.from({length:dias},(_,i)=>{const c=ciclo[i%ciclo.length],day=a.getTime()+i*86400000;return {kind:c==='D'?'DESCANSO' as const:c==='T'?'TRASLADO' as const:'GUARDIA' as const,shift:c==='D'||c==='T'?null:c==='12D'?'DIA':'NOCHE',startsAt:new Date(day+(c==='D'||c==='T'?0:c==='12D'?hd:hn)),endsAt:new Date(day+(c==='D'||c==='T'?86400000:(c==='12D'?hd:hn)+duracion*3600000))};});
 // Un descanso o traslado comienza después del turno nocturno anterior; no acredita descanso efectivo.
 for(let i=1;i<rows.length;i++)if(rows[i].kind!=='GUARDIA'&&rows[i].startsAt<rows[i-1].endsAt)rows[i].startsAt=rows[i-1].endsAt;
 for(let i=0;i<rows.length;i++)if(rows[i].startsAt>=rows[i].endsAt||(i>0&&rows[i].startsAt<rows[i-1].endsAt))throw new Error('El patrón produce cruces; ajusta los horarios o inserta descanso.');return rows;
}
/** Ciclo configurable, sin imponer una jornada contractual ni un régimen legal. */
export function patronPorDias(dia:number,noche:number,descanso:number,orden:string){
 if([dia,noche,descanso].some(n=>!Number.isInteger(n)||n<0||n>366)||dia+noche<1||descanso<1||dia+noche+descanso>366)throw new Error('Indica días enteros de trabajo y descanso, con un ciclo de hasta 366 días.');
 if(!['DIA_PRIMERO','NOCHE_PRIMERO'].includes(orden))throw new Error('Selecciona el orden de los turnos.');
 const d=Array(dia).fill('12D'),n=Array(noche).fill('12N');return [...(orden==='DIA_PRIMERO'?[...d,...n]:[...n,...d]),...Array(descanso).fill('D')].join(',');
}

/** Subida = bloque de trabajo; bajada = bloque de descanso, no traslado ni asistencia. */
export function patronPorRegimen(subida:number,bajada:number,turno:string,noches:number,orden:string){
 if(!Number.isInteger(subida)||!Number.isInteger(bajada)||subida<1||bajada<1||subida+bajada>366)throw new Error('Escribe días enteros positivos de subida y bajada (máximo 366 por ciclo).');
 if(turno==='DIA')return patronPorDias(subida,0,bajada,'DIA_PRIMERO');
 if(turno==='NOCHE')return patronPorDias(0,subida,bajada,'NOCHE_PRIMERO');
 if(turno!=='MIXTO'||!Number.isInteger(noches)||noches<1||noches>=subida)throw new Error('En turno mixto indica al menos un día y una noche dentro de la subida.');
 return patronPorDias(subida-noches,noches,bajada,orden);
}

/** Traslado explícito antes del trabajo o antes del descanso. Sin inferir asistencia ni HHT. */
export function repartoRegimen(subida:number,bajada:number,trasladoSubida:number,trasladoBajada:number,modo:string){
 if([subida,bajada,trasladoSubida,trasladoBajada].some(n=>!Number.isInteger(n)||n<0||n>366)||subida<1||bajada<1||!['INCLUIDO','ADICIONAL'].includes(modo))throw new Error('Cantidades de régimen o traslado inválidas.');
 const trabajo=subida-(modo==='INCLUIDO'?trasladoSubida:0),descanso=bajada-(modo==='INCLUIDO'?trasladoBajada:0),total=trabajo+descanso+trasladoSubida+trasladoBajada;
 if(trabajo<1||descanso<1||total>366)throw new Error('El ciclo debe conservar trabajo y descanso y tener hasta 366 días.');
 return {trabajo,descanso,total,trasladoSubida,trasladoBajada};
}
export function patronRegimenTraslado(subida:number,bajada:number,turno:string,noches:number,orden:string,trasladoSubida=0,trasladoBajada=0,modo='ADICIONAL'){
 const r=repartoRegimen(subida,bajada,trasladoSubida,trasladoBajada,modo);
 const ciclo=patronPorRegimen(r.trabajo,r.descanso,turno,noches,orden).split(',');
 return [...Array(trasladoSubida).fill('T'),...ciclo.slice(0,r.trabajo),...Array(trasladoBajada).fill('T'),...ciclo.slice(r.trabajo)].join(',');
}

/** KCJ: el patrón recurrente contiene exclusivamente trabajo y descanso. */
export function patronRegimenKCJ(trabajo:number,descanso:number,turno:string,noches:number,orden:string){
 return patronPorRegimen(trabajo,descanso,turno,noches,orden);
}
/** La fecha inicial es el traslado previo; cada ciclo siguiente sube en el último descanso. */
export function proyectarRegimenKCJ(desde:string,dias:number,trabajo:number,descanso:number,turno:string,noches:number,orden:string,horaDia:string,horaNoche:string,duracion:number){
 const patron=patronRegimenKCJ(trabajo,descanso,turno,noches,orden),total=trabajo+descanso;
 if(!Number.isInteger(dias)||dias<1||dias>366)throw new Error('Cantidad de días inválida (1 a 366).');
 const inicial=proyectarRotacion(desde,1,'T',horaDia,horaNoche,duracion)[0];
 const siguiente=fechaPeruDia(inicial.endsAt.toISOString());
 const rows=[inicial,...(dias>1?proyectarRotacion(siguiente,dias-1,patron,horaDia,horaNoche,duracion):[])];
 return rows.map((r,i)=>{const n=i===0?0:((i-1)%total)+1;return {...r,plannedCivilDay:fechaPeruDia(new Date(Date.parse(desde+'T00:00:00-05:00')+i*86400000).toISOString()),cycleDay:n===0?null:n<=trabajo?n:n-trabajo,descentOnLastWorkDay:n===trabajo,ascentOnLastRestDay:n===total};});
}

/** Resumen civil para confirmar fechas antes de generar borradores. */
export function resumenRegimenKCJ(desde:string,trabajo:number,descanso:number){
 patronRegimenKCJ(trabajo,descanso,'DIA',0,'DIA_PRIMERO');
 const base=new Date(desde+'T00:00:00-05:00');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(desde)||!Number.isFinite(base.getTime())||fechaPeruDia(base.toISOString())!==desde)throw new Error('Fecha de subida inválida.');
 const dia=(n:number)=>fechaPeruDia(new Date(base.getTime()+n*86400000).toISOString());
 return {subida:dia(0),inicioTrabajo:dia(1),bajada:dia(trabajo),inicioDescanso:dia(trabajo+1),siguienteSubida:dia(trabajo+descanso),siguienteTrabajo:dia(trabajo+descanso+1),ciclo:trabajo+descanso};
}

/** Proyección inclusiva por fechas civiles de Perú (máximo operativo vigente: 366 días). */
export function diasHastaRoster(desde:string,hasta:string){
 const civil=(v:string)=>{const t=new Date(v+'T00:00:00-05:00');if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(t.getTime())||fechaPeruDia(t.toISOString())!==v)throw new Error('Selecciona fechas válidas.');return t.getTime();};
 const dias=(civil(hasta)-civil(desde))/86400000+1;
 if(!Number.isInteger(dias)||dias<1||dias>366)throw new Error('Selecciona una fecha final igual o posterior al inicio, hasta 366 días inclusive.');return dias;
}
/** Intervalos referenciales para compatibilidad con el ROSTER vigente, no horario de servicio ni tareo. */
export const HORARIO_REFERENCIAL_ROSTER={horaDia:'06:00',horaNoche:'18:00',duracion:12} as const;

/** Desplazamiento civil exacto en Perú y proyección de un segmento de régimen persistente. */
export function sumarDiaCivilRoster(day:string,delta:number){
 const start=new Date(day+'T00:00:00-05:00');if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(start.getTime())||fechaPeruDia(start.toISOString())!==day||!Number.isInteger(delta))throw new Error('Selecciona fechas válidas.');
 return fechaPeruDia(new Date(start.getTime()+delta*86400000).toISOString());
}
export type RegimenKCJConfig={anchor:string;workDays:number;restDays:number;shift:string;nightDays:number;shiftOrder:string};
/** Permite continuar después de años sin repetir el traslado inicial ni reiniciar los ordinales. */
export function proyectarSegmentoKCJ(c:RegimenKCJConfig,desde:string,hasta:string){
 const count=diasHastaRoster(desde,hasta);const offset=(Date.parse(desde+'T00:00:00-05:00')-Date.parse(c.anchor+'T00:00:00-05:00'))/86400000;
 if(!Number.isInteger(offset)||offset<0)throw new Error('La proyección no puede preceder la subida inicial.');
 const h=HORARIO_REFERENCIAL_ROSTER;
 if(offset===0)return proyectarRegimenKCJ(c.anchor,count,c.workDays,c.restDays,c.shift,c.nightDays,c.shiftOrder,h.horaDia,h.horaNoche,h.duracion);
 const pattern=patronRegimenKCJ(c.workDays,c.restDays,c.shift,c.nightDays,c.shiftOrder).split(',');const len=pattern.length;
 // Incluir el día precedente para respetar el fin de un turno nocturno.
 const previous=offset>1,firstOffset=previous?offset-1:offset,phase=(firstOffset-1)%len;
 const rotated=[...pattern.slice(phase),...pattern.slice(0,phase)].join(',');
 if(previous&&count>=366)throw new Error('Selecciona un segmento de hasta 365 días.');
 const rs=proyectarRotacion(previous?sumarDiaCivilRoster(desde,-1):desde,count+(previous?1:0),rotated,h.horaDia,h.horaNoche,h.duracion).slice(previous?1:0);
 return rs.map((r,i)=>{const n=((offset+i-1)%len)+1;return {...r,plannedCivilDay:sumarDiaCivilRoster(desde,i),cycleDay:n<=c.workDays?n:n-c.workDays,descentOnLastWorkDay:n===c.workDays,ascentOnLastRestDay:n===len};});
}

/** Régimen permanente: conserva la subida real y cubre el presente sin superar el límite de lote. */
export function finProyeccionPermanenteRoster(desde:string,now=new Date()){
 const hoy=fechaPeruDia(now.toISOString());
 const limite=sumarDiaCivilRoster(desde,365);
 if(hoy>limite)throw new Error('Para un régimen permanente, la fecha de subida debe permitir cubrir el día actual dentro de 366 días. Proyecta los períodos históricos por separado.');
 const objetivo=sumarDiaCivilRoster(desde>hoy?desde:hoy,89);
 return objetivo<limite?objetivo:limite;
}
