'use client';
import {useState} from 'react';
import {leerPreguntasTSV} from '@/lib/importar-preguntas';
import {importarPreguntasSeguro} from '@/app/actions-simulacros';
import {useAltaSegura,MensajeAlta} from './AltaSegura';
export function ImportarPreguntas({topic}:{topic:string}){
 const [text,setText]=useState('');const alta=useAltaSegura(importarPreguntasSeguro,()=>setText(''));
 let rows:ReturnType<typeof leerPreguntasTSV>=[],error='';if(text.trim())try{rows=leerPreguntasTSV(text)}catch(e){error=e instanceof Error?e.message:'Formato no válido';}
 return <details className="card"><summary className="cursor-pointer font-bold">Importar preguntas desde Excel (copiar y pegar)</summary><form className="space-y-3 mt-3" onSubmit={e=>{if(error||!rows.length||!window.confirm(`¿Importar ${rows.length} preguntas a este curso?`)){e.preventDefault();return;}void alta.submit(e);}}><input type="hidden" name="topicCode" value={topic}/><p className="text-sm">En Excel, ordena seis columnas: Pregunta, A, B, C, D, Correcta. Copia las filas y pégalas aquí. Hasta 200 por lote. No se sobrescriben preguntas existentes.</p><a href="/plantillas/KCJ_PLANTILLA_CARGA_SIMULACROS_TECSUP.xlsx" download className="btn-secondary inline-block">Descargar plantilla Excel</a><textarea className="input min-h-32" aria-label="Preguntas copiadas de Excel" name="tsv" value={text} onChange={e=>setText(e.target.value)} required/><p role="status">{error||`${rows.length} preguntas válidas para vista previa`}</p>{rows.length>0&&<div className="max-h-64 overflow-auto rounded border p-2">{rows.map((r,i)=><p className="border-b py-2 text-sm" key={i}>{i+1}. {r.statement} · Correcta: {r.correctOption}</p>)}</div>}<button className="btn" disabled={alta.pending||!!error||!rows.length}>Importar {rows.length} preguntas</button><MensajeAlta estado={alta.estado} pending={alta.pending}/></form></details>;
}
