export const CONNECT_VIEWS=['inicio','mis-servicios','mi-checklist','mis-pausas','reportar-evento'] as const;
export type ConnectView=typeof CONNECT_VIEWS[number];
export function connectView(raw:unknown):ConnectView{return CONNECT_VIEWS.find(v=>v===raw)??'inicio';}
export function connectHref(view:ConnectView){return view==='inicio'?'/dashboard/connect':`/dashboard/connect?vista=${view}`;}
/** El día civil proyectado prevalece sobre la superposición horaria nocturna. */
export function rosterEnDia(r:{plannedCivilDay?:string|null;startsAt:Date;endsAt:Date},date:string){
 if(r.plannedCivilDay)return r.plannedCivilDay===date;
 const start=Date.parse(`${date}T00:00:00-05:00`);return r.startsAt.getTime()<start+86400000&&r.endsAt.getTime()>start;
}
export function codigoPersonal(r:{kind:string;shift?:string|null;descentOnLastWorkDay?:boolean;ascentOnLastRestDay?:boolean}){
 const codes:Record<string,string>={DESCANSO:'D',TRASLADO:'T',VACACIONES:'VAC',PERMISO:'PER',LICENCIA:'LIC',DESCANSO_MEDICO:'DM',FALTA:'F',SUSPENSION:'SUS',FERIADO:'FER'};
 const code=r.kind==='GUARDIA'?(r.shift==='DIA'?'12D':r.shift==='NOCHE'?'12N':r.shift==='MIXTO'?'GM':'G'):codes[r.kind]??'?';
 return code+(r.descentOnLastWorkDay?'/B':r.ascentOnLastRestDay?'/S':'');
}
export function fechaPersonal(date:string){return /^\d{4}-\d{2}-\d{2}$/.test(date)?date.split('-').reverse().join('/'):date;}
export function horasNominalesMineria(r:{kind:string;status:string;shift?:string|null}){return r.status==='PUBLICADO'&&r.kind==='GUARDIA'&&['DIA','NOCHE'].includes(r.shift??'')?12:null;}
