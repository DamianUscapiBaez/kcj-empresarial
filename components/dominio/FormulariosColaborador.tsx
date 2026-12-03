"use client";
import {useState,useEffect} from "react";
import {useAltaSegura,MensajeAlta,type AccionAlta} from "./AltaSegura";
import {consultarDocumentoColaborador} from "@/app/actions-operativas";
import Link from "next/link";
import type {Option} from "@/components/ui/fields";

type Action=(data:FormData)=>Promise<void>;
type WorkerRow={id:string;name:string;document:string;area:string;secondaryArea:string|null;active:boolean};

const input="input";
const label="block space-y-1.5 text-sm font-medium text-slate-700";
function AreaSelect({name,areas,value,onChange,optional=false,excluded}:{name:string;areas:Option[];value:string;onChange:(v:string)=>void;optional?:boolean;excluded?:string}){
 return <select className={input} name={name} required={!optional} value={value} onChange={e=>onChange(e.target.value)}>
  <option value="">{optional?"Ninguna (solo un área)":"Selecciona el área de trabajo"}</option>
  {areas.filter(x=>x.value!==excluded||x.value===value).map(x=><option value={x.value} key={x.value}>{x.label}</option>)}
 </select>;
}
function Intro({title,subtitle}:{title:string;subtitle:string}){return <div className="border-b border-kcj-border px-5 py-5 sm:px-6"><h2 className="kcj-card-heading">{title}</h2><p className="mt-1 text-xs leading-5 text-kcj-muted">{subtitle}</p></div>}
function Submit({text,disabled=false}:{text:string;disabled?:boolean}){return <div className="flex justify-end border-t border-kcj-border kcj-colab-footer px-5 py-4 sm:px-6"><button className="btn" disabled={disabled} type="submit">{text}</button></div>}

export function RegistrarColaboradorForm({action,areas,puedeCrearAcceso=false}:{action:AccionAlta;areas:Option[];puedeCrearAcceso?:boolean}){
 const [principal,setPrincipal]=useState("");const [secundaria,setSecundaria]=useState("");const [crearAcceso,setCrearAcceso]=useState(false);
 const [doc,setDoc]=useState("");const [found,setFound]=useState<Awaited<ReturnType<typeof consultarDocumentoColaborador>>>(null);const [checking,setChecking]=useState(false);const [lookupError,setLookupError]=useState(false);
 useEffect(()=>{let alive=true;setFound(null);setLookupError(false);if(doc.trim().length<6){setChecking(false);return;}setChecking(true);const timer=setTimeout(()=>{consultarDocumentoColaborador(doc).then(r=>{if(alive)setFound(r);}).catch(()=>{if(alive)setLookupError(true);}).finally(()=>{if(alive)setChecking(false);});},350);return()=>{alive=false;clearTimeout(timer);};},[doc]);
 const alta=useAltaSegura(action,()=>{setPrincipal("");setSecundaria("");setCrearAcceso(false);setDoc("");});
 return <form className="card overflow-hidden !p-0" onSubmit={alta.submit}>
  <Intro title="Registrar colaborador" subtitle="Una ficha por persona. Selecciona el área de trabajo principal y, solo si corresponde, una segunda área."/>
  <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
   <label className={label}>DNI / documento *<input className={input} name="document" value={doc} onChange={e=>{setDoc(e.target.value);setFound(null);setChecking(e.target.value.trim().length>=6);}} minLength={6} maxLength={16} required autoComplete="off"/></label>
   {checking&&<p role="status" className="sm:col-span-2 text-sm">Comprobando documento…</p>}{found&&<div role="alert" className="sm:col-span-2 rounded-lg border p-3"><strong>DNI/documento ya registrado.</strong><p>{found.name} · {found.active?"Activo":"Inactivo"}</p><Link className="btn-secondary mt-2 inline-block" href={`/dashboard/ficha-colaborador/${found.id}`}>Abrir ficha existente</Link></div>}{lookupError&&<p role="status" className="sm:col-span-2 text-sm">No se pudo consultar el documento. El servidor volverá a verificarlo al guardar.</p>}
   <label className={label}>Nombres y apellidos *<input className={`${input} uppercase`} name="name" onChange={e=>{e.currentTarget.value=e.currentTarget.value.toLocaleUpperCase("es-PE");}} minLength={3} maxLength={150} required autoComplete="name"/></label>
   <label className={label}>Primera área de trabajo (principal) *<AreaSelect name="area" areas={areas} value={principal} onChange={v=>{setPrincipal(v);if(v===secundaria)setSecundaria("");}}/></label>
   <label className={label}>Segunda área de trabajo (opcional)<AreaSelect name="secondaryArea" areas={areas} value={secundaria} onChange={setSecundaria} optional excluded={principal}/></label>
   <label className={label}>Celular de contacto (opcional)<input className={input} name="phone" type="tel" autoComplete="tel" placeholder="Ej.: 987 654 321"/></label>
   <label className={label}>Fecha de nacimiento (opcional)<input className={input} name="birthDate" type="date" autoComplete="bday"/><span className="block text-xs text-kcj-muted">Alimenta el listado de cumpleaños de RR. HH.</span></label>
   <label className={label}>Número de licencia (opcional para todos)<input className={input} name="license" placeholder="Número registrado en el brevete"/></label>
   <label className={label}>Categoría de licencia<select name="licenseCategory" className={input} defaultValue=""><option value="">Sin licencia registrada</option>{["A-I","A-IIa","A-IIb","A-IIIa","A-IIIb","A-IIIc","B-I","B-IIa","B-IIb","B-IIc"].map(c=><option key={c} value={c}>{c}</option>)}</select></label>
   <label className={label}>Emisión de licencia<input className={input} type="date" name="licenseIssuedAt"/></label>
   <label className={label}>Vencimiento de licencia<input className={input} type="date" name="licenseExpires"/></label>
  </div>
  {puedeCrearAcceso&&<div className="kcj-colab-panel mx-5 mb-4 rounded-xl border p-4 sm:mx-6">
   <label className="flex items-start gap-3 text-sm font-semibold"><input type="checkbox" name="esPropietario" className="mt-1 h-4 w-4 accent-kcj-red"/>También es propietario vehicular</label>
   <p className="mt-2 text-xs text-kcj-muted">Confirma su titularidad por DNI y nombre. Reutiliza su ficha de propietario si existe; las unidades se vinculan desde Flota. El perfil de propietario no ocupa un área de trabajo.</p>
  </div>}
  {puedeCrearAcceso&&<div className="kcj-colab-panel mx-5 mb-5 rounded-xl border p-4 sm:mx-6">
   <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" name="crearAcceso" checked={crearAcceso} onChange={e=>setCrearAcceso(e.target.checked)} className="h-4 w-4 accent-kcj-red"/>Crear cuenta de acceso para este colaborador</label>
   <p className="mt-2 text-xs text-kcj-muted">Una sola cuenta para las áreas de trabajo y el perfil propietario confirmado. Si ya tiene una cuenta de propietario compatible, conserva sus credenciales; de lo contrario, el alta nueva utiliza el DNI de 8 dígitos.</p>
   <p className="mt-2 text-xs kcj-colab-warning">Por seguridad, cambia la contraseña inicial de DNI al primer ingreso.</p>
  </div>}
  <p className="px-5 pb-4 text-xs text-kcj-muted">La licencia puede registrarse incluso si el colaborador NO es conductor; no le otorga autorización para conducir vehículos de KCJ. Si la registras, completa categoría y vencimiento.</p>
  <p className="px-5 pb-4 text-xs text-kcj-muted">Las áreas determinan el trabajo; los privilegios especiales (como ADMIN o Jefatura) se autorizan por separado en Centro de Control, no por este formulario.</p>
  <MensajeAlta estado={alta.estado} pending={alta.pending}/>
  <Submit text={crearAcceso?"Registrar colaborador y crear cuenta":"Registrar colaborador"} disabled={!areas.length||alta.pending||checking||!!found}/>
 </form>;
}

export function ActualizarColaboradorForm({action,areas,people}:{action:Action;areas:Option[];people:WorkerRow[]}){
 const [id,setId]=useState("");const selected=people.find(x=>x.id===id);
 const [principal,setPrincipal]=useState("");const [secundaria,setSecundaria]=useState("");const [estado,setEstado]=useState("ACTIVO");
 const choices=areas.concat(selected?.area&&!areas.some(x=>x.value===selected.area)?[{value:selected.area,label:`${selected.area} (área histórica)`}]:[],selected?.secondaryArea&&!areas.some(x=>x.value===selected.secondaryArea)?[{value:selected.secondaryArea,label:`${selected.secondaryArea} (área histórica)`}]:[]);
 return <form className="card overflow-hidden !p-0" action={action}>
  <Intro title="Actualizar colaborador" subtitle="Muestra sus datos actuales y permite cambiar una o ambas áreas, o solo su estado laboral."/>
  <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
   <label className={`${label} sm:col-span-2`}>Colaborador *
    <select required name="id" className={input} value={id} onChange={e=>{const v=e.target.value;const w=people.find(p=>p.id===v);setId(v);setPrincipal(w?.area??"");setSecundaria(w?.secondaryArea??"");setEstado(w?.active?"ACTIVO":"INACTIVO");}}>
     <option value="">Selecciona un colaborador</option>
     {people.map(p=><option key={p.id} value={p.id}>{p.name} · {p.document}</option>)}
    </select>
   </label>
   {selected&&<div className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">Asignación actual: <strong>{selected.area}</strong>{selected.secondaryArea?` + ${selected.secondaryArea}`:""} · {selected.active?"Activo":"Inactivo"}</div>}
   <label className={label}>Primera área de trabajo (principal) *<AreaSelect name="area" areas={choices} value={principal} onChange={v=>{setPrincipal(v);if(v===secundaria)setSecundaria("");}}/></label>
   <label className={label}>Segunda área de trabajo (opcional)<AreaSelect name="secondaryArea" areas={choices} value={secundaria} onChange={setSecundaria} optional excluded={principal}/></label>
   <label className={label}>Estado laboral *<select name="status" className={input} required value={estado} onChange={e=>setEstado(e.target.value)}><option value="ACTIVO">Activo</option><option value="INACTIVO">Inactivo (revoca acceso)</option></select></label>
   <label className={label}>Motivo del cambio *<input className={input} name="reason" minLength={5} maxLength={500} required placeholder="Ej.: Actualización de asignación laboral"/></label>
  </div>
  <p className="px-5 pb-4 text-xs text-kcj-muted">Si solo cambia el estado, las dos áreas se mantienen. Los cambios se registran en auditoría; al agregar o retirar el área Conductor se actualiza su acceso y se revocan las sesiones anteriores.</p>
  <Submit text="Guardar cambios del colaborador" disabled={!id||!areas.length}/>
 </form>;
}
