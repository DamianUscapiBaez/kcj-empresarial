"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {UIIcon} from "@/components/ui/ModuleIcon";
const links=[
 {href:"#mis-servicios",label:"Mis servicios",detail:"Inicio y fin de operación",icon:"bus"},
 {href:"#mi-checklist",label:"Inspección diaria",detail:"Revisar unidad asignada",icon:"clipboard"},
 {href:"/dashboard/charlas-seguridad/mi-charla",label:"Charla de seguridad",detail:"Leer y responder",icon:"book"},
 {href:"#mis-pausas",label:"Pausas activas",detail:"Registrar evidencia",icon:"clock"},
 {href:"/dashboard/mis-guardias",label:"Mis guardias",detail:"Programación publicada",icon:"calendar"},
 {href:"#reportar-evento",label:"Reportar novedad",detail:"Incidente o condición insegura",icon:"shield"},
 {href:"/dashboard/simulacros-tecsup",label:"Simulacros TECSUP",detail:"Seleccionar curso",icon:"book"},
 {href:"/dashboard/simulacros-mmg",label:"Simulacro MMG",detail:"Manejo a la izquierda",icon:"book"},
 {href:"/dashboard/nuestra-empresa",label:"Nuestra Empresa",detail:"Políticas y documentos",icon:"folder"},
] as const;
export function ConnectQuickActions({activeCount}:{activeCount:number}){
 const [online,setOnline]=useState<boolean|null>(null);
 useEffect(()=>{const update=()=>setOnline(navigator.onLine);update();window.addEventListener("online",update);window.addEventListener("offline",update);return()=>{window.removeEventListener("online",update);window.removeEventListener("offline",update)}},[]);
 return <section className="card space-y-3" aria-label="Acciones de KCJ CONNECT">
  <h2 className="kcj-card-heading">Mi jornada · KCJ CONNECT</h2>
  <p className="text-sm font-semibold">{activeCount} servicios con unidad asignada en estado activo</p>
  <p className="text-sm" role="status">{online===false?"Sin conexión detectada. No se garantiza el guardado sin internet. Conserva tus evidencias y coordina la contingencia con Operaciones.":online===true?"Red detectada por el dispositivo. El envío debe confirmarse en el sistema.":"Comprobando conectividad del dispositivo…"}</p>
  <p className="text-sm text-kcj-muted">Utiliza el sistema únicamente con la unidad detenida en un lugar autorizado.</p>
  <nav className="kcj-quick-grid" aria-label="Mis actividades">
   {links.map(l=><Link key={l.href} href={l.href} className="kcj-quick-link kcj-focus"><UIIcon name={l.icon} size={23}/><span><strong>{l.label}</strong><small>{l.detail}</small></span></Link>)}
  </nav>
 </section>;
}
