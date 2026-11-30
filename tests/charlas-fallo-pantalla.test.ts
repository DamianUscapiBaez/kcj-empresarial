import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(p:string)=>readFileSync(p,'utf8');
test('La consulta distingue el fallo de publicación de la ausencia de una charla; no inventa una lectura',()=>{
 const helper=read('lib/publicacion-charlas.ts').split('export async function intentarPublicacionDesdePantalla')[1];
 assert.match(helper,/try\{return await publicarCharlaDelDia\(now\);\}/);assert.match(helper,/catch\(error\)/);assert.match(helper,/ERROR_PUBLICACION/);assert.doesNotMatch(helper,/safetyTalkReading\.create/);
 for(const p of ['mi-charla/page.tsx','page.tsx','reporte/page.tsx']){
  const s=read('app/dashboard/charlas-seguridad/'+p);assert.match(s,/await intentarPublicacionDesdePantalla/);assert.match(s,/automatic.status==='ERROR_PUBLICACION'/);assert.match(s,/role="alert"/);
 }
 assert.match(read('app/dashboard/charlas-seguridad/mi-charla/page.tsx'),/isTalkVisible\(row,now\)/);
 assert.match(read('app/api/charlas/publicacion-diaria/route.ts'),/await publicarCharlaDelDia\(\)/);
});
test('Contraste oscuro explícito y automático, referencia y ruta para TI',()=>{
 const css=read('app/globals.css');assert.ok(css.includes('[class~="text-slate-600"]'));assert.ok(css.includes('html[data-theme="dark"]'));assert.ok(css.includes('html:not([data-theme="light"]):not([data-theme="dark"])'));assert.match(css,/\.kcj-eyebrow, \.kcj-quick-link svg \{ color: var\(--kcj-accent\); \}/);
 const error=read('app/dashboard/error.tsx');assert.match(error,/usePathname\(\)/);assert.match(error,/Pantalla: \{pathname\}/);assert.match(error,/error.digest/);assert.match(error,/href="\/dashboard"/);
});
