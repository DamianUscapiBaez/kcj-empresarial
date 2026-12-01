'use client';
import {useAltaSegura,MensajeAlta,type AccionAlta} from './AltaSegura';
import type {Option} from '@/components/ui/fields';
export function AltaVehiculoForm({action,owners,types}:{action:AccionAlta;owners:Option[];types:Option[]}){
 const alta=useAltaSegura(action,()=>{});
 return <form onSubmit={alta.submit} className="card space-y-4">
  <h2 className="kcj-card-heading">Nueva ficha de unidad</h2><p className="text-sm text-kcj-muted">La placa es única, con o sin guion. No se requiere código KCJ. El código Las Bambas se registra si ya fue asignado.</p>
  <div className="grid gap-3 sm:grid-cols-2">
   <label>Placa *<input className="input uppercase" name="plate" required maxLength={40} placeholder="ABC-123"/></label>
   <label>Código Las Bambas (si aplica)<input className="input uppercase" name="mineCode" maxLength={50}/></label>
   <label>Tipo de unidad *<select className="input" name="type" required><option value="">Seleccionar</option>{types.map(t=><option key={t.value} value={t.value}>{t.label}</option>)}</select></label>
   <label>Marca<input className="input uppercase" name="make"/></label><label>Modelo<input className="input uppercase" name="model"/></label>
   <label>Año<input className="input" name="year" type="number" min={1980} max={2100} step={1}/></label><label>Color<input className="input uppercase" name="color" maxLength={50}/></label>
   <label>Propietario<select className="input" name="ownerId"><option value="">Sin vincular</option>{owners.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></label>
  </div><MensajeAlta estado={alta.estado} pending={alta.pending}/><button className="btn" type="submit" disabled={alta.pending}>Registrar unidad</button>
 </form>;
}
