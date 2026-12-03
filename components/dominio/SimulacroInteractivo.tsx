'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {responderSimulacroSeguro} from '@/app/actions-simulacros';
import {useAltaSegura,MensajeAlta} from './AltaSegura';
type Question={id:string;statement:string;optionA:string;optionB:string;optionC:string;optionD:string};
const letters=['A','B','C','D'] as const;
export function SimulacroInteractivo({topic,version,workerId,eventId,questions}:{topic:string;version:string;workerId:string;eventId:string;questions:Question[]}){
 const key=`kcj-simulacro:${workerId}:${topic}:${version}`;
 const [started,setStarted]=useState(false),[idx,setIdx]=useState(0),[answers,setAnswers]=useState<Record<string,string>>({}),[id,setId]=useState(eventId),[ready,setReady]=useState(false),[finished,setFinished]=useState(false);
 useEffect(()=>{try{const raw=localStorage.getItem(key);if(raw){const saved=JSON.parse(raw);if(saved&&typeof saved.answers==='object'&&saved.answers){setAnswers(Object.fromEntries(questions.filter(q=>letters.includes(saved.answers[q.id])).map(q=>[q.id,saved.answers[q.id]])));setIdx(Math.max(0,Math.min(questions.length-1,Number(saved.idx)||0)));if(typeof saved.id==='string'&&saved.id.length===36)setId(saved.id);}}}catch{}setReady(true);},[key]);
 useEffect(()=>{if(ready&&!finished&&started)try{localStorage.setItem(key,JSON.stringify({answers,idx,id}));}catch{}},[answers,idx,id,ready,started,finished,key]);
 const alta=useAltaSegura(responderSimulacroSeguro,()=>{setFinished(true);try{localStorage.removeItem(key);}catch{}});
 const count=questions.filter(q=>letters.includes(answers[q.id] as typeof letters[number])).length;
 const q=questions[idx];if(!q)return null;
 if(finished)return <div className="card"><MensajeAlta estado={alta.estado} pending={alta.pending}/><p className="text-sm">Tu intento quedó guardado. Revisa el historial de este curso.</p><div className="flex flex-wrap gap-2 mt-3"><Link className="btn" href={`/dashboard/${topic==='MMG_IZQUIERDA'?'simulacros-mmg':'simulacros-tecsup'}?curso=${encodeURIComponent(topic)}&vista=historial`}>Ver mis intentos</Link><button type="button" className="btn-secondary" onClick={()=>location.reload()}>Nuevo intento</button></div></div>;
 if(!started)return <div className="card space-y-3"><p className="text-sm">Realiza el simulacro únicamente cuando no estés conduciendo. Tu avance se guarda en este dispositivo, no en otros equipos.</p><p>{questions.length} preguntas · {count?`${count} respuestas guardadas en este dispositivo`:'Preparación interna'}</p><button type="button" className="btn" disabled={!ready} onClick={()=>setStarted(true)}>{count?'Continuar simulacro':'Iniciar simulacro'}</button></div>;
 return <form className="card space-y-4" onSubmit={e=>{if(count!==questions.length||!window.confirm('¿Finalizar y guardar este intento?')){e.preventDefault();return;}void alta.submit(e);}}>
 <input type="hidden" name="topicCode" value={topic}/><input type="hidden" name="clientEventId" value={id}/><input type="hidden" name="version" value={version}/>{questions.map(x=><input key={x.id} type="hidden" name={`answer_${x.id}`} value={answers[x.id]??''}/>)}
 <div className="flex justify-between text-sm"><span>Pregunta {idx+1} de {questions.length}</span><span>{count} respondidas</span></div><progress value={count} max={questions.length} className="w-full"/>
 <fieldset className="space-y-3"><legend className="text-lg font-bold mb-3">{q.statement}</legend>{letters.map(letter=><label key={letter} className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer ${answers[q.id]===letter?'border-kcj-red font-semibold':''}`}><input type="radio" name="visibleAnswer" checked={answers[q.id]===letter} onChange={()=>setAnswers(old=>({...old,[q.id]:letter}))}/><span>{letter}. {q[`option${letter}`]}</span></label>)}</fieldset>
 <div className="flex flex-wrap gap-2"><button type="button" className="btn-secondary" disabled={idx===0} onClick={()=>setIdx(i=>i-1)}>Anterior</button>{idx<questions.length-1?<button type="button" className="btn" onClick={()=>setIdx(i=>i+1)}>Siguiente</button>:<button type="submit" className="btn" disabled={count!==questions.length||alta.pending}>Finalizar simulacro</button>}<button type="button" className="btn-secondary" onClick={()=>setStarted(false)}>Guardar y salir</button></div>
 <details><summary className="cursor-pointer text-sm">Revisar preguntas ({count}/{questions.length})</summary><div className="flex flex-wrap gap-2 pt-2">{questions.map((x,i)=><button key={x.id} type="button" className="btn-secondary" onClick={()=>setIdx(i)} aria-label={`Pregunta ${i+1}, ${answers[x.id]?'respondida':'pendiente'}`}>{i+1}{answers[x.id]?' ✓':''}</button>)}</div></details><MensajeAlta estado={alta.estado} pending={alta.pending}/></form>;
}
