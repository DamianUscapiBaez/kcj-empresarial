'use client';
import {useState} from 'react';
import {modificarDiaRoster} from '@/app/actions-operativas';
import {rosterHoraLocal,etiquetaRoster} from '@/lib/calendario-roster';
type Registro={id:string;kind:string;status:string;shift:string|null;startsAt:string;endsAt:string;version:number};
export function RosterEditarDia({r}:{r:Registro}){
 const [kind,setKind]=useState(r.kind);
 return <details className="rounded border p-3"><summary className="font-bold cursor-pointer">Modificar día de trabajo, descanso o traslado · {etiquetaRoster(r.kind,r.status,r.shift)}</summary>
 <form action={modificarDiaRoster} className="grid gap-3 sm:grid-cols-2 mt-3">
 <input type="hidden" name="id" value={r.id}/><input type="hidden" name="expectedVersion" value={r.version}/>
 <label>Nuevo tipo de día<select className="input" name="kind" value={kind} onChange={e=>setKind(e.target.value)}><option value="GUARDIA">Día de trabajo (guardia)</option><option value="DESCANSO">Día de descanso (D)</option><option value="TRASLADO">Día de traslado (T)</option></select></label>
 {kind==='GUARDIA'&&<label>Turno<select className="input" name="shift" defaultValue={r.shift??''} required><option value="">Seleccionar turno</option><option value="DIA">12D · Día</option><option value="NOCHE">12N · Noche</option><option value="MIXTO">Mixto</option></select></label>}
 <label>Inicio (hora Perú)<input className="input" type="datetime-local" name="startsAt" defaultValue={rosterHoraLocal(r.startsAt)} required/></label><label>Fin (hora Perú)<input className="input" type="datetime-local" name="endsAt" defaultValue={rosterHoraLocal(r.endsAt)} required/></label>
 <label className="sm:col-span-2">Motivo del cambio<textarea className="input" name="changeReason" minLength={10} maxLength={500} required/></label>
 <p className="text-sm sm:col-span-2">{r.status==='PUBLICADO'?'Se crea una rectificación en borrador; la versión vigente se mantiene hasta que Operaciones, RR. HH. o Centro de Control publique el cambio.':'Se actualiza el borrador con historial.'} Revisa las fechas y horas, especialmente si el turno cruza medianoche. No cambia el tareo ni la asistencia.</p>
 <button className="btn" type="submit">Guardar modificación en borrador</button>
 </form></details>;
}
