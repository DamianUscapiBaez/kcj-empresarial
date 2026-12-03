'use client';
import {useState,useRef,type FormEvent,type ReactNode} from 'react';
import {useRouter} from 'next/navigation';
import type {EstadoAlta} from '@/lib/errores-operacion';
/** Límite de interfaz: no se expone una excepción del servidor al usuario. */
export function FormAccionSegura({action,children,className,resetOnSuccess=false}:{action:(data:FormData)=>Promise<EstadoAlta>;children:ReactNode;className?:string;resetOnSuccess?:boolean}){
 const router=useRouter();const busy=useRef(false);const [pending,setPending]=useState(false),[state,setState]=useState<EstadoAlta|null>(null),[revision,setRevision]=useState(0);
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(busy.current)return;const data=new FormData(e.currentTarget);busy.current=true;setPending(true);setState(null);try{const result=await action(data);setState(result);if(result.ok){if(resetOnSuccess)setRevision(x=>x+1);router.refresh();}}catch{setState({ok:false,message:'No se pudo confirmar la operación. Revisa el registro antes de volver a intentarlo.'});}finally{busy.current=false;setPending(false);}}
 return <form className={className} onSubmit={submit}><fieldset key={revision} disabled={pending} className="min-w-0 border-0 p-0">{children}</fieldset>{pending&&<p role="status" className="p-3 text-sm">Procesando…</p>}{state&&<div role={state.ok?'status':'alert'} className="m-3 rounded-lg border border-kcj-border p-3 text-sm"><p>{state.message}</p>{state.reference&&<p className="text-xs">Referencia para TI: {state.reference}</p>}</div>}</form>;
}
