'use client';
import {useEffect,useRef} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';

/** Aviso de seguridad local, no constituye asistencia ni confirmación de lectura. */
export function AvisoLecturaCharla({day,workerId}:{day:string;workerId:string}){
 const dialog=useRef<HTMLDialogElement>(null);
 const storageKey=`kcj:aviso-lectura:v1:${workerId}:${day}`;
 useEffect(()=>{
  let seen=false;
  try{seen=window.localStorage.getItem(storageKey)==='1';}catch{/* El aviso sigue disponible si el navegador impide guardar. */}
  if(!seen&&dialog.current&&!dialog.current.open)dialog.current.showModal();
 },[storageKey]);
 function understood(){try{window.localStorage.setItem(storageKey,'1');}catch{/* No altera el registro laboral. */}dialog.current?.close();}
 return <><button type="button" className="kcj-talk-info kcj-focus" onClick={()=>{if(dialog.current&&!dialog.current.open)dialog.current.showModal();}}>ⓘ Aviso de seguridad</button>
 <dialog ref={dialog} className="kcj-talk-dialog" aria-labelledby="kcj-talk-notice-title" onCancel={e=>e.preventDefault()}>
  <div className="kcj-talk-dialog-inner"><span className="kcj-talk-kicker">KCJ · Seguridad</span><h2 id="kcj-talk-notice-title">Antes de comenzar</h2>
  <p><strong>Lee y responde en un lugar seguro.</strong> Nunca mientras conduces ni operas equipos.</p>
  <p>Realiza la evaluación durante tu jornada. Aplica los controles que correspondan a tu área, tareas y autorizaciones.</p>
  <p>Esta lectura no habilita tareas especializadas ni reemplaza una reunión de seguridad o capacitación certificada.</p>
  <button type="button" className="btn" onClick={understood} autoFocus>Entendido</button></div>
 </dialog></>;
}
const base='/dashboard/charlas-seguridad/mi-charla';
export function FechaLecturaCharla({selected,today,min,max}:{selected:string;today:string;min:string;max:string}){
 const router=useRouter();
 function offset(days:number){const d=new Date(selected+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
 const prev=offset(-1),next=offset(1);
 return <div className="kcj-talk-date" aria-label="Consultar charla por fecha">
  {prev>=min&&prev<=max?<Link href={`${base}?fecha=${prev}`} className="kcj-talk-date-arrow kcj-focus" aria-label="Día anterior">‹</Link>:<span className="kcj-talk-date-arrow" aria-disabled="true">‹</span>}
  <label className="kcj-talk-date-input"><span className="sr-only">Elegir fecha de charla</span><input key={selected} type="date" min={min} max={max} defaultValue={selected} aria-label="Elegir fecha de charla" onChange={e=>{const v=e.currentTarget.value;if(v&&v>=min&&v<=max)router.push(`${base}?fecha=${v}`);}}/></label>
  {next<=max&&next>=min?<Link href={`${base}?fecha=${next}`} className="kcj-talk-date-arrow kcj-focus" aria-label="Día siguiente">›</Link>:<span className="kcj-talk-date-arrow" aria-disabled="true">›</span>}
  <Link className="kcj-talk-today kcj-focus" href={base} aria-current={selected===today?'date':undefined}>Hoy</Link>
 </div>;
}
