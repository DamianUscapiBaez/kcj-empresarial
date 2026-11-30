/** Fechas civiles: nacimiento se guarda DATE sin zona horaria. */
export function hoyPeru(now=new Date()){return new Date(now.getTime()-5*3600000).toISOString().slice(0,10);}
export function validarNacimiento(raw:string,now=new Date()):Date|null{
 if(!raw)return null;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(raw)||raw<'1900-01-01'||raw>hoyPeru(now))throw new Error('Fecha de nacimiento no válida.');
 const date=new Date(raw+'T00:00:00Z');if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==raw)throw new Error('Fecha de nacimiento no válida.');return date;
}
export function fechaAnual(nacimiento:Date,year:number){const mmdd=nacimiento.toISOString().slice(5,10);const raw=`${year}-${mmdd}`;const d=new Date(raw+'T00:00:00Z');return d.toISOString().slice(0,10)===raw?raw:`${year}-02-28`;}
export function proximoCumple(nacimiento:Date,today:string){const y=Number(today.slice(0,4));const thisYear=fechaAnual(nacimiento,y);return thisYear>=today?thisYear:fechaAnual(nacimiento,y+1);}
export function diasHasta(date:string,today:string){return Math.round((Date.parse(date+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000);}
export function cumpleHoy(nacimiento:Date|null,today:string){return !!nacimiento&&fechaAnual(nacimiento,Number(today.slice(0,4)))===today;}
