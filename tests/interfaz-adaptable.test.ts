import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(p:string)=>readFileSync(p,'utf8');
test('La cabecera usa el logo original y menú móvil hasta 1280 px, sin deshabilitar zoom',()=>{
 const layout=read('app/dashboard/layout.tsx'), root=read('app/layout.tsx');
 assert.match(layout,/xl:grid-cols-\[260px_minmax\(0,1fr\)\]/);
 assert.match(layout,/xl:hidden.*KcjLogo/);
 assert.match(root,/width:"device-width",initialScale:1/);
 assert.doesNotMatch(root,/userScalable:false|maximumScale:1/);
});
test('Las acciones frecuentes de CONNECT llevan a vistas independientes y conservan operaciones',()=>{
 const view=read('components/dominio/ContenidoModulo.tsx'), links=read('components/dominio/ConnectQuickActions.tsx');
 for(const id of ['mis-servicios','mi-checklist','mis-pausas','reportar-evento']){
  assert.ok(links.includes(`href:connectHref('${id}')`)); assert.ok(view.includes(`id="${id}"`)); assert.ok(view.includes(`view==="${id}"`));
 }
 assert.match(links,/href:"\/dashboard\/mis-guardias"/);assert.match(links,/href:"\/dashboard\/simulacros-tecsup"/);
 assert.match(links,/navigator.onLine/);assert.match(links,/No se garantiza el guardado sin internet/);
 assert.match(view,/tieneRol\(user,"CONDUCTOR"\)&&<ConnectQuickActions/);
});
test('Las tablas conservan filas y acciones únicas, con etiquetas visibles en celular',()=>{
 const f=read('components/ui/fields.tsx'),css=read('app/globals.css');
 assert.match(f,/kcj-record-table/);assert.match(f,/kcj-cell-label/);assert.match(f,/r\.actions\?\?/);
 assert.match(css,/max-width:767px/);assert.match(css,/\.kcj-record-table td \{ display:grid/);
 assert.match(css,/min-height:44px/);
});
test('Checklist conserva validaciones y muestra progreso sin completar ítems automáticamente',()=>{
 const s=read('components/dominio/ChecklistUnidadForm.tsx');
 assert.match(s,/items.every/);assert.match(s,/disabled=\{!complete\}/);assert.match(s,/value=\{answered\}/);assert.match(s,/useId\(\)/);
});
