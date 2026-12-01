'use client';
import {useRef,useState,type FormEvent} from 'react';
import type {EstadoAlta} from '@/lib/errores-operacion';
export type AccionAlta=(data:FormData)=>Promise<EstadoAlta>;
/** Los valores permanecen en el formulario si el alta falla; bloquea doble envío. */
export function useAltaSegura(action:AccionAlta,onSuccess:()=>void){
 const [estado,setEstado]=useState<EstadoAlta|null>(null),[pending,setPending]=useState(false);
 const ocupado=useRef(false);
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(ocupado.current)return;
  const form=e.currentTarget,data=new FormData(form);ocupado.current=true;setPending(true);setEstado(null);
  try{const result=await action(data);setEstado(result);if(result.ok){form.reset();onSuccess();}}
  catch{setEstado({ok:false,message:'No se pudo confirmar el resultado. Consulta el padrón antes de repetir la operación.'});}
  finally{ocupado.current=false;setPending(false);}
 }
 return {submit,estado,pending};
}
export function MensajeAlta({estado,pending}:{estado:EstadoAlta|null;pending:boolean}){
 if(pending)return <p className="mx-5 mb-3 text-sm" role="status">Guardando registro…</p>;
 if(!estado)return null;
 return <div className="mx-5 mb-3 rounded-lg border border-kcj-border p-3 text-sm" role={estado.ok?'status':'alert'}><p className="font-semibold">{estado.message}</p>{estado.reference&&<p className="mt-1 text-xs">Referencia para TI: {estado.reference}</p>}</div>;
}
