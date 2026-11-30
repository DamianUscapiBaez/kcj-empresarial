/** Límites de mes y días civiles peruanos; intervalos semiabiertos. */
export function mesPeru(mes:string){
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes))throw new Error('Mes inválido');
 const [y,m]=mes.split('-').map(Number);if(y<1900||y>2100)throw new Error('Año inválido');
 const inicio=new Date(`${mes}-01T00:00:00-05:00`);const dias=new Date(Date.UTC(y,m,0)).getUTCDate();
 return {inicio,fin:new Date(inicio.getTime()+dias*86400000),dias};
}
export function coincideDia(inicio:Date,fin:Date,mesInicio:Date,dia:number){const a=mesInicio.getTime()+(dia-1)*86400000;return inicio.getTime()<a+86400000&&fin.getTime()>a;}
export function mesActualPeru(now=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Lima',year:'numeric',month:'2-digit'}).formatToParts(now).filter(p=>p.type==='year'||p.type==='month').map(p=>p.value).join('-');}
/** Navegación por meses sin sumar días aproximados. */
export function desplazarMes(mes:string,paso:number){mesPeru(mes);if(!Number.isInteger(paso)||Math.abs(paso)>1200)throw new Error('Desplazamiento inválido');const [y,m]=mes.split('-').map(Number);return new Date(Date.UTC(y,m-1+paso,1)).toISOString().slice(0,7);}
export function csvRosterCell(value:unknown){const raw=String(value??'');const safe=/^[\s]*[=+\-@\t\r]/.test(raw)?"'"+raw:raw;return '"'+safe.replaceAll('"','""')+'"';}
export const TIPOS_ROSTER=[{value:'GUARDIA',label:'Guardia'},{value:'DESCANSO',label:'Descanso (D)'},{value:'TRASLADO',label:'Día de traslado (T)'},{value:'VACACIONES',label:'Vacaciones (VAC)'},{value:'PERMISO',label:'Permiso (PER)'},{value:'LICENCIA',label:'Licencia (LIC)'},{value:'DESCANSO_MEDICO',label:'Descanso médico (DM)'},{value:'FALTA',label:'Falta (F)'},{value:'SUSPENSION',label:'Suspensión (SUS)'},{value:'FERIADO',label:'Feriado no laborado (FER)'}] as const;
export type TipoRoster=typeof TIPOS_ROSTER[number]['value'];
export function tipoRoster(raw:string):TipoRoster {const v=TIPOS_ROSTER.find(x=>x.value===raw);if(!v)throw new Error('Tipo de jornada no válido');return v.value;}
export function requiereRRHH(kind:string){return !['GUARDIA','DESCANSO','TRASLADO'].includes(kind);}
export function turnoRoster(kind:TipoRoster,shift:string|null){if(kind==='GUARDIA'){if(!shift||!['DIA','NOCHE','MIXTO'].includes(shift))throw new Error('Selecciona turno día, noche o mixto.');return shift;}if(shift)throw new Error('No se asigna turno a descanso, traslado o ausencia.');return null;}
/** 12D/12N son códigos del ROSTER, no acreditan horas efectivamente trabajadas. */
export function etiquetaRoster(kind:string,status:string,shift?:string|null){const codes:Record<string,string>={DESCANSO:'D',TRASLADO:'T',VACACIONES:'VAC',PERMISO:'PER',LICENCIA:'LIC',DESCANSO_MEDICO:'DM',FALTA:'F',SUSPENSION:'SUS',FERIADO:'FER'};return `${kind==='GUARDIA'?(shift==='DIA'?'12D':shift==='NOCHE'?'12N':shift==='MIXTO'?'GM':'G'):codes[kind]??'?'}${status==='BORRADOR'?' · B':''}`;}
export function validarPublicacionAusencia(kind:string,reviewedAt:Date|null){if(requiereRRHH(kind)&&!reviewedAt)throw new Error('RR. HH. debe validar la ausencia antes de publicar.');}
/** Edición operativa de días futuros; no transforma ausencias administrativas. */
export function validarCambioDiaRoster(row:{kind:string;status:string;version:number;startsAt:Date},expectedVersion:number,kind:TipoRoster,startsAt:Date,endsAt:Date,now:Date){
 if(!Number.isInteger(expectedVersion)||row.version!==expectedVersion)throw new Error('La programación cambió. Actualiza el calendario antes de editar.');
 if(!['BORRADOR','PUBLICADO'].includes(row.status)||requiereRRHH(row.kind)||requiereRRHH(kind))throw new Error('Solo se modifican días de trabajo, descanso o traslado; las ausencias tienen su propio flujo.');
 if(row.startsAt<=now||startsAt<=now||endsAt<=startsAt)throw new Error('Solo se modifica programación futura con un intervalo válido.');
}
/** Los intervalos enviados al formulario se expresan siempre en hora de Perú. */
export function rosterHoraLocal(iso:string){return new Date(new Date(iso).getTime()-5*3600000).toISOString().slice(0,16);}

/** Etiqueta civil de la programación; no confundir jornada nocturna con dos días trabajados. */
export function descripcionDiaRoster(r:{kind:string;status:string;shift?:string|null;plannedCivilDay?:string|null;cycleDay?:number|null;descentOnLastWorkDay?:boolean;ascentOnLastRestDay?:boolean}){
 const base=etiquetaRoster(r.kind,r.status,r.shift);
 if(!r.plannedCivilDay)return r.kind==='GUARDIA'?`Trabajo ${base}`:TIPOS_ROSTER.find(x=>x.value===r.kind)?.label??base;
 const draft=r.status==='BORRADOR'?' · Borrador':'';
 if(r.kind==='TRASLADO')return 'Subida'+draft;
 if(r.kind==='DESCANSO')return `Descanso ${r.cycleDay??''}`.trim()+(r.ascentOnLastRestDay?' + Subida':'')+draft;
 if(r.kind==='GUARDIA')return `Trabajo ${r.cycleDay??''} · ${r.shift==='NOCHE'?'Noche':'Día'}${r.descentOnLastWorkDay?' + Bajada':''}${draft}`;
 return base;
}
