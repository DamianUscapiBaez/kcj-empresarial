import {createHash} from 'node:crypto';
export const CATEGORIAS_INVENTARIO=['EPP','Herramientas','Repuestos vehiculares','Consumibles','Equipamiento vehicular','Equipos de comunicación','Botiquín y primeros auxilios','Mobiliario','Equipos informáticos','Materiales de oficina','Otros materiales'] as const;
export const CONDICIONES_INVENTARIO=['Nuevo','Bueno','Regular','Malo','En reparación','Dado de baja'] as const;
const normal=(v:string|null|undefined)=>String(v??'').trim().normalize('NFKC').replace(/\s+/g,' ').toLocaleUpperCase('es-PE');
export function identidadArticulo(v:{name:string;unit:string;category?:string|null;brand?:string|null;model?:string|null}){
 return createHash('sha256').update(JSON.stringify([normal(v.name),normal(v.unit),normal(v.category),normal(v.brand),normal(v.model)])).digest('hex');
}
const roleArea:Record<string,string>={OPERACIONES:'Operaciones',JEFE_OPERACIONES:'Operaciones',RRHH:'Recursos Humanos',MANTENIMIENTO:'Mantenimiento',SSOMA:'SSOMA',SALUD:'Salud Ocupacional'};
export function alcanceInventario(roles:readonly string[],ficha:{area:string;secondaryArea:string|null}|null,areas:readonly string[]){
 const admin=roles.includes('ADMIN'),general=admin||roles.includes('GERENCIA');
 const names=new Set(roles.map(r=>roleArea[r]).filter(Boolean).map(normal));
 if(roles.includes('COLABORADOR')||roles.includes('ALMACEN')){
  // Un rol genérico solo habilita áreas sin otro rol específico; no mezcla paneles.
  const especial=new Set([...Object.values(roleArea),'Gerencia','Conductor'].map(normal));
  for(const area of [ficha?.area,ficha?.secondaryArea])if(area&&!especial.has(normal(area)))names.add(normal(area));
 }
 const propias=areas.filter(a=>names.has(normal(a))&&normal(a)!=='CONDUCTOR');
 return {admin,general,areas:admin?areas.filter(a=>normal(a)!=='CONDUCTOR'):general?[]:propias};
}
export function exigirAreaInventario(scope:{admin:boolean;areas:readonly string[]},area:string|null){
 if(area===null?!scope.admin:!scope.areas.includes(area))throw new Error('No autorizado para modificar el inventario de esta área.');
}
export function cantidadInventario(raw:unknown,min=1){
 const n=typeof raw==='string'&&raw.trim()!==''?Number(raw):NaN;
 if(!Number.isSafeInteger(n)||n<min||n>1000000)throw new Error('Ingresa una cantidad entera válida.');return n;
}
export function saldoInventario(actual:number,delta:number){const n=actual+delta;if(!Number.isSafeInteger(n)||n<0||n>2147483647)throw new Error('Existencia insuficiente o fuera de rango.');return n;}
export function saldoAlCorte(actual:number,movimientosPosteriores:readonly {delta:number}[]){return movimientosPosteriores.reduce((s,m)=>s-m.delta,actual);}
