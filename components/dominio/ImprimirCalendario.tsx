'use client';
import {useState} from 'react';
type Day={day:number;code:string;tone:string};
const colors:Record<string,[string,string]>={trabajo:['#c7dfcf','#203b2b'],descanso:['#e2e5e9','#374151'],traslado:['#c9deed','#203b50'],bajada:['#f1dbb5','#584018'],otro:['#e2d8e9','#47304e'],vacio:['#eef1f4','#35404b']};
export function ImprimirCalendario({name,month,first,days}:{name:string;month:string;first:number;days:Day[]}){
 const [error,setError]=useState('');
 function download(){try{
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1200;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('canvas');
  ctx.fillStyle='#f5f6f7';ctx.fillRect(0,0,1080,1200);ctx.fillStyle='#303841';ctx.fillRect(0,0,1080,200);
  ctx.fillStyle='#ffffff';ctx.font='bold 34px sans-serif';ctx.fillText('KCJ PERÚ S.A.C. · MI ROSTER',48,65);ctx.font='27px sans-serif';ctx.fillText(name,48,110,984);ctx.font='bold 32px sans-serif';ctx.fillText(month.toLocaleUpperCase('es-PE'),48,160,984);
  ctx.textAlign='center';ctx.fillStyle='#475569';ctx.font='bold 22px sans-serif';['LUN','MAR','MIÉ','JUE','VIE','SÁB','DOM'].forEach((d,i)=>ctx.fillText(d,48+i*142+66,245));
  days.forEach(d=>{const i=first+d.day-1,x=48+i%7*142,y=268+Math.floor(i/7)*110,[bg,fg]=colors[d.tone]??colors.vacio;ctx.fillStyle=bg;ctx.fillRect(x,y,132,100);ctx.fillStyle=fg;ctx.font='bold 27px sans-serif';ctx.fillText(String(d.day),x+66,y+35);ctx.font='bold 19px sans-serif';ctx.fillText(d.code,x+66,y+70,124);});
  ctx.textAlign='left';ctx.fillStyle='#25313d';ctx.font='22px sans-serif';['12D / 12N: trabajo · D: descanso','T: traslado · S: subida · B: bajada','—: sin registro publicado · GM: mixto · G: histórico','VAC: vacaciones · PER: permiso · LIC: licencia','DM: descanso médico · F: falta · SUS: suspensión · FER: feriado','Programación publicada. No acredita asistencia ni horas efectivas.'].forEach((t,i)=>ctx.fillText(t,48,960+i*35,984));
  canvas.toBlob(blob=>{if(!blob){setError('No se pudo generar la imagen. Usa la opción PDF.');return;}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='KCJ-mi-roster.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},'image/png');setError('');
 }catch{setError('No se pudo generar la imagen. Usa la opción PDF.');}}
 return <div className="flex flex-wrap gap-2 print:hidden"><button type="button" className="btn-secondary" onClick={()=>window.print()}>Imprimir / guardar PDF</button><button type="button" className="btn-secondary" onClick={download}>Descargar imagen PNG</button>{error&&<p role="alert" className="text-sm">{error}</p>}</div>;
}
