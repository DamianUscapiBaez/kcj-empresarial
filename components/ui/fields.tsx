import type { ReactNode } from "react";
import {FormAccionSegura} from "./FormAccionSegura";
import type {EstadoAlta} from "@/lib/errores-operacion";
import {EvidenceUploader} from "@/components/ui/EvidenceUploader";
import {UIIcon} from "@/components/ui/ModuleIcon";

export interface Option {value:string;label:string}
export type FieldType="text"|"number"|"date"|"datetime-local"|"password"|"textarea"|"select"|"checkbox"|"evidence"|"hidden";
export interface FieldSpec {
 name:string;label:string;evidencePurpose?:"FLOTA"|"MANTENIMIENTO"|"SSOMA"|"HOMOLOGACION"|"RRHH"|"CUSTODIA"|"CONNECT"|"AULA";
 uniforme?:boolean;type?:FieldType;required?:boolean;options?:Option[];value?:string;placeholder?:string;min?:number;max?:number;step?:number;suggestions?:string[];
}
/** Usa la misma Server Action; solo mejora su presentación y accesibilidad. */
export function RecordForm({title,action,fields,submit="Guardar",children,safeAction,resetOnSuccess}:{title:string;action:(formData:FormData)=>Promise<void>;fields:FieldSpec[];submit?:string;children?:ReactNode;safeAction?:(data:FormData)=>Promise<EstadoAlta>;resetOnSuccess?:boolean}){
 const listId=encodeURIComponent(`${title}-${fields.find(f=>f.name==="itemId")?.value??"nuevo"}`);
 const missingRequired=fields.filter(f=>f.type==="select"&&f.required&&!f.options?.length);
 const blocked=missingRequired.length>0;
 const body=<>
  <div className="flex items-start gap-3 border-b border-kcj-border px-5 py-5 sm:px-6">
   <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-kcj-redSoft text-kcj-red"><UIIcon name="clipboard" size={20}/></span>
   <div className="min-w-0 flex-1"><h2 className="kcj-card-heading">{title}</h2><p className="mt-1 text-xs leading-5 text-kcj-muted">Completa la información y guarda el registro en el sistema.</p></div>
  </div>
  {blocked&&<div role="status" className="mx-5 mt-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:mx-6">
   <strong>Registro pendiente de datos previos.</strong> No puedes continuar porque faltan opciones en: {missingRequired.map(f=>f.label).join(", ")}. Completa primero el registro correspondiente; este aviso solo afecta a este formulario.
  </div>}
  <div className="grid gap-x-5 gap-y-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
   {fields.map(f=>{
    if(f.type==="hidden")return <input key={f.name} type="hidden" name={f.name} value={f.value??""}/>;
    if(f.type==="checkbox")return <label key={f.name} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-700"><input type="checkbox" name={f.name} defaultChecked={f.value==="true"} className="h-4 w-4 rounded border-slate-300 accent-kcj-red"/><span>{f.label}{f.required&&<span className="ml-1 text-kcj-red">*</span>}</span></label>;
    if(f.type==="evidence")return <div key={f.name} className="min-w-0 space-y-2 text-sm font-medium text-slate-700"><p>{f.label}{f.required&&<span aria-label="obligatorio" className="ml-1 text-kcj-red">*</span>}</p><EvidenceUploader name={f.name} required={f.required} purpose={f.evidencePurpose??"FLOTA"}/></div>;
    return <label key={f.name} className={`block min-w-0 space-y-1.5 text-sm font-medium text-slate-700 ${f.type==="textarea"?"sm:col-span-2":""}`}>
     <span className="block">{f.label}{f.required&&<span aria-label="obligatorio" className="ml-1 text-kcj-red">*</span>}</span>
     {f.type==="select"?<><select name={f.name} required={f.required} defaultValue={f.value??""} className="input" disabled={!f.options?.length}><option value="">{f.options?.length?(f.placeholder??(f.required?"Seleccionar opción":"Ninguno / sin vincular")):"Sin opciones disponibles"}</option>{f.options?.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>{!f.options?.length&&f.required&&<span role="status" className="block text-xs font-normal leading-5 text-amber-700">{f.name.toLowerCase().includes("vehicle")?"No hay unidades disponibles para seleccionar. Verifica su registro y los permisos.":f.name.toLowerCase().includes("worker")||f.name.toLowerCase().includes("enrollment")?"No hay trabajadores o convocatorias disponibles. Verifica los registros previos.":"No hay registros disponibles en este catálogo. Completa primero el registro correspondiente."}</span>}{!f.options?.length&&!f.required&&<span className="block text-xs font-normal text-slate-600">Opcional: puedes continuar sin este vínculo.</span>}</>
      :f.type==="textarea"?<textarea name={f.name} rows={3} required={f.required} defaultValue={f.value} className="input min-h-[112px] resize-y" placeholder={f.placeholder??"Escribe los detalles correspondientes"}/>
       :<><input list={f.suggestions?.length?`${listId}-${f.name}`:undefined} className={`input ${f.uniforme?"uppercase":""}`} lang="es-PE" name={f.name} type={f.type??"text"} required={f.required} placeholder={f.placeholder} min={f.min} max={f.max} step={f.step} defaultValue={f.value} minLength={f.type==="password"&&f.name!=="adminPassword"?8:undefined} autoComplete={f.type==="password"?(f.name==="adminPassword"?"current-password":"new-password"):undefined}/>{!!f.suggestions?.length&&<datalist id={`${listId}-${f.name}`}>{f.suggestions.map(s=><option key={s} value={s}/>)}</datalist>}{(f.type==="date"||f.type==="datetime-local")&&<span className="block text-xs font-normal leading-5 text-slate-600">{f.type==="date"?"Fecha: día/mes/año (Perú). El orden visible depende de la configuración del navegador.":"Fecha y hora de Perú (UTC−05:00). El formato visible depende del navegador."}</span>}</>}
    </label>;
   })}
   {children&&<div className="sm:col-span-2">{children}</div>}
  </div>
  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-kcj-border bg-[#F8F9FA] px-5 py-4 sm:px-6">
   <p className="text-xs text-kcj-muted">Los campos marcados con * son obligatorios.</p>
   <button type="submit" className="btn" disabled={blocked} aria-disabled={blocked}><UIIcon name="check" size={17}/>{submit}</button>
  </div>
 </>;
 return safeAction?<FormAccionSegura action={safeAction} resetOnSuccess={resetOnSuccess} className="card overflow-hidden !p-0">{body}</FormAccionSegura>:<form action={action} className="card overflow-hidden !p-0">{body}</form>;
}
export interface TableRow {id:string;data:Record<string,string>;actions?:ReactNode}
export function DataTable({title,rows,emptyMessage}:{title:string;rows:TableRow[];emptyMessage?:string}){
 const headers=rows.length?Object.keys(rows[0].data):[];
 const hasActions=rows.some(r=>r.actions!=null);
 return <section className="card overflow-hidden !p-0">
  <header className="flex flex-wrap items-center justify-between gap-3 border-b border-kcj-border px-5 py-5 sm:px-6">
   <div><h2 className="kcj-card-heading">{title}</h2><p className="mt-1 text-xs text-kcj-muted">Consulta y seguimiento de la información registrada</p></div>
   <span className="badge tabular-nums">{rows.length} {rows.length===1?"registro":"registros"}</span>
  </header>
  {rows.length===0?<div className="flex flex-col items-center px-5 py-10 text-center"><span className="grid h-14 w-14 place-items-center rounded-full bg-slate-100 text-[#64717C]"><UIIcon name="folder" size={25}/></span><p className="mt-4 font-semibold text-slate-700">Aún no hay registros</p><p className="mt-1 max-w-sm text-sm text-kcj-muted">{emptyMessage??"Aquí aparecerán los registros disponibles para tu perfil. Si no ves el formulario de registro, este proceso corresponde a otra función autorizada."}</p></div>
   :<div className="kcj-table-wrap overflow-x-auto"><table className="kcj-record-table min-w-full text-left text-sm" role="table"><caption className="sr-only">{title}</caption><thead role="rowgroup" className="bg-[#F0F3F5] text-[11px] font-semibold uppercase tracking-wide text-[#46545F]"><tr role="row">{headers.map(k=><th role="columnheader" scope="col" key={k} className="whitespace-nowrap px-4 py-3">{k}</th>)}{hasActions&&<th role="columnheader" scope="col" className="whitespace-nowrap px-4 py-3">Acciones</th>}</tr></thead><tbody role="rowgroup" className="divide-y divide-slate-100">{rows.map(r=><tr role="row" key={r.id} className="align-middle transition hover:bg-[#F5F7F8]">{headers.map(k=><td role="cell" key={k} className="whitespace-nowrap px-4 py-3.5 text-slate-700"><span aria-hidden="true" className="kcj-cell-label">{k}</span><span className="kcj-cell-value">{r.data[k]??"—"}</span></td>)}{hasActions&&<td role="cell" className="whitespace-nowrap px-4 py-3"><span aria-hidden="true" className="kcj-cell-label">Acciones</span>{r.actions??<span className="text-[#64717C]">—</span>}</td>}</tr>)}</tbody></table></div>}
 </section>;
}
export function InlineAction({action,fields,label,safeAction}:{action:(data:FormData)=>Promise<void>;fields:{name:string;value:string}[];label:string;safeAction?:(data:FormData)=>Promise<EstadoAlta>}){
 const body=<>{fields.map(f=><input key={f.name} type="hidden" name={f.name} value={f.value}/>)}<button type="submit" className="kcj-focus rounded-lg border border-kcj-border bg-white px-3 py-1.5 text-xs font-semibold text-kcj-charcoal transition hover:border-kcj-red/40 hover:bg-kcj-redSoft hover:text-kcj-red">{label}</button></>;
 return safeAction?<FormAccionSegura action={safeAction} className="inline-block">{body}</FormAccionSegura>:<form action={action} className="inline-block">{body}</form>;
}
