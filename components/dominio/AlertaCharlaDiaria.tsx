'use client';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
import Link from 'next/link';
import type {TalkParticipation} from '@/lib/charlas-seguridad';
type Alert={day:string;title:string;mode:TalkParticipation};
export function AlertaCharlaDiaria(){
 const pathname=usePathname();const [alert,setAlert]=useState<Alert|null>(null);
 useEffect(()=>{
  let disposed=false;let controller:AbortController|undefined;
  async function refresh(){
   controller?.abort();const request=new AbortController();controller=request;
   try{const r=await fetch('/api/charlas/alerta',{cache:'no-store',signal:request.signal});const data=r.ok?await r.json():{alert:null};if(!disposed&&!request.signal.aborted)setAlert(data.alert??null);}
   catch{if(!disposed&&!request.signal.aborted)setAlert(null);}
  }
  function visible(){if(document.visibilityState==='visible')void refresh();}
  void refresh();const timer=window.setInterval(visible,30000);
  window.addEventListener('focus',visible);document.addEventListener('visibilitychange',visible);window.addEventListener('kcj:charla-actualizada',visible);
  return ()=>{disposed=true;controller?.abort();window.clearInterval(timer);window.removeEventListener('focus',visible);document.removeEventListener('visibilitychange',visible);window.removeEventListener('kcj:charla-actualizada',visible);};
 },[pathname]);
 if(!alert||pathname==='/dashboard/charlas-seguridad/mi-charla')return null;
 const required=alert.mode==='OBLIGATORIA';
 return <section role="status" className={'card flex flex-wrap items-center justify-between gap-2 border-l-4 print:hidden '+(required?'!border-l-kcj-red':'border-kcj-border')}>
  <div className="min-w-0 flex-1"><h2 className="font-bold text-base">{required?'🔔 Charla de seguridad pendiente':'Charla de seguridad disponible'}</h2>
  <p>{alert.title} · {alert.day.split('-').reverse().join('/')}</p>
  <p className="text-sm">{required?'Lee y responde las dos preguntas durante tu jornada.':alert.mode==='VOLUNTARIA'?'Lectura voluntaria fuera de jornada, sin penalización.':'Puedes leer y responder. Tu jornada aún no está verificada; no se presume incumplimiento.'} Realiza la actividad en un lugar seguro, nunca mientras conduces.</p></div>
  <Link className="btn inline-flex" href="/dashboard/charlas-seguridad/mi-charla">Leer mi charla de seguridad</Link>
 </section>;
}
/** Tras el registro confirmado, refresca el aviso sin esperar el siguiente sondeo. */
export function ActualizarAlertaCharla({readingId}:{readingId?:string}){
 useEffect(()=>{if(readingId)window.dispatchEvent(new Event('kcj:charla-actualizada'));},[readingId]);return null;
}
