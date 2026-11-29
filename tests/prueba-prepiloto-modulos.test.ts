import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const read=(file:string)=>readFileSync(new URL(`../${file}`,import.meta.url),"utf8");

test("20 módulos, incluidos dos simulacros, tienen implementación y menú",()=>{
 const catalog=read("lib/modulos.ts"),ui=read("components/dominio/ContenidoModulo.tsx"),nav=read("lib/navegacion-kcj.ts");
 const slugs=[...catalog.matchAll(/\{slug:"([a-z-]+)",title:/g)].map(m=>m[1]);
 assert.equal(slugs.length,20);
 assert.equal(new Set(slugs).size,20);
 for(const slug of slugs){
  if(slug==="simulacros-tecsup"||slug==="simulacros-mmg"){
   assert.match(ui,/if\s*\(modulo\s*===\s*"simulacros-tecsup"\s*\|\|\s*modulo\s*===\s*"simulacros-mmg"\)\s*return\s*<ContenidoSimulacros\s+modulo=\{modulo\}\s+user=\{user\}/);
   assert.match(read("components/dominio/ContenidoSimulacros.tsx"),/export\s+(?:async\s+)?function\s+ContenidoSimulacros/);
  }else assert.ok(ui.includes(`case "${slug}":`),`Falta contenido de ${slug}`);
  assert.ok(nav.includes(`"${slug}"`),`Falta enlace de ${slug}`);
 }
});

test("Aula Virtual tiene orientación visible aun sin cursos",()=>{
 const ui=read("components/dominio/ContenidoModulo.tsx");
 assert.match(ui,/courses\.length\s*===\s*0\s*&&\s*<Note>/);
 assert.match(ui,/No tienes cursos publicados disponibles/);
});

test("El alta de cuentas laborales usa DNI, evita duplicidades y no pregunta función otra vez",()=>{
 const ui=read("components/dominio/CrearCuentaForm.tsx"),action=read("app/actions-operativas.ts");
 assert.match(ui,/function ActivarCuentaTrabajadorForm/);
 assert.match(ui,/name="workerId"/);
 assert.match(ui,/Crear cuenta desde DNI/);
 assert.match(action,/El colaborador ya tiene cuenta/);
 assert.match(action,/rolesDesdeAreas\(w\)/);
 assert.match(action,/dniCuentaInicial\(w\.document\)/);
 assert.match(action,/tx\.worker\.findUniqueOrThrow/);
 assert.match(action,/await prisma\.\$transaction\(async tx=>/);
});

test("Acceso y sesión rechazan un trabajador inactivo",()=>{
 assert.match(read("app/actions-auth.ts"),/u\.workerId&&!u\.worker\?\.active/);
 assert.match(read("lib/auth.ts"),/session\.user\.workerId&&!session\.user\.worker\?\.active/);
});
