"use client";
import {useEffect,useRef,useState,type ReactNode} from "react";
import {usePathname} from "next/navigation";
import {UIIcon} from "@/components/ui/ModuleIcon";

/** Menú táctil con diálogo nativo: evita desbordes, encierra el foco y permite Escape. */
export function MobileNavigation({children}:{children:ReactNode}){
 const path=usePathname();
 const dialog=useRef<HTMLDialogElement>(null);
 const trigger=useRef<HTMLButtonElement>(null);
 const [open,setOpen]=useState(false);
 useEffect(()=>{if(dialog.current?.open)dialog.current.close();},[path]);
 useEffect(()=>{const mq=window.matchMedia("(min-width: 1280px)");const close=()=>{if(mq.matches&&dialog.current?.open)dialog.current.close()};mq.addEventListener("change",close);return()=>mq.removeEventListener("change",close)},[]);
 function show(){if(dialog.current&&!dialog.current.open){dialog.current.showModal();setOpen(true)}}
 function hide(){dialog.current?.close()}
 return <div className="xl:hidden">
  <button ref={trigger} type="button" aria-label="Abrir menú de navegación" aria-expanded={open} aria-controls="kcj-menu-movil" onClick={show} className="kcj-focus kcj-menu-trigger flex items-center justify-center rounded-xl border border-kcj-border text-kcj-charcoal"><UIIcon name="menu" size={24}/></button>
  <dialog ref={dialog} id="kcj-menu-movil" aria-labelledby="kcj-menu-title" className="kcj-mobile-dialog" onClose={()=>{setOpen(false);trigger.current?.focus()}} onClick={e=>{if((e.target as HTMLElement).closest("a[href]"))hide();}}>
   <div className="kcj-dialog-heading"><h2 id="kcj-menu-title" className="font-bold">Menú KCJ CONTROL</h2><button type="button" onClick={hide} className="btn-secondary">Cerrar</button></div>
   <div className="kcj-dialog-body">{children}</div>
  </dialog>
 </div>;
}
