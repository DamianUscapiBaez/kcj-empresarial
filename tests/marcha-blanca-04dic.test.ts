import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import {identidadPanel} from '../lib/paneles-kcj.ts';
import * as reglas from '../lib/relevos-roster.ts';
import {mensajeOperacion,codigoOperacion} from '../lib/errores-operacion.ts';
import {ROLES_PLAN_ROSTER,ROLES_PUBLICAR_ROSTER} from '../lib/permisos-roster.ts';
const read=(p:string)=>readFileSync(p,'utf8');
test('Identidad: muestra nombre laboral completo y área activa en cuenta dual, no el rol principal',()=>{
 const user={displayName:'Cuenta de prueba',worker:{name:'  Juan Pérez García  '},role:'OPERACIONES' as const,grants:[{role:'CONDUCTOR' as const,revokedAt:null}]};
 assert.deepEqual(identidadPanel(user,'conductor'),{name:'Juan Pérez García',area:'Conductor · KCJ CONNECT',initials:'JP'});
 assert.equal(identidadPanel(user,'administrativo').area,'Operaciones');
 assert.equal(identidadPanel({role:'RRHH',displayName:'Persona de prueba'},'administrativo').area,'Recursos Humanos');
 assert.equal(identidadPanel({role:'ADMIN',displayName:'Administrador de prueba'},'administrativo').area,'Centro de Control');
 assert.equal(identidadPanel({role:'PROPIETARIO',displayName:'Proveedor de prueba'},'area:PROPIETARIO').name,'Proveedor de prueba');
});
test('Cabecera compartida conserva identidad sin clase de ocultamiento, menú y acciones de sesión',()=>{
 const s=read('app/dashboard/layout.tsx'),block=s.split('aria-label="Identificación de sesión activa"')[1].split('</header>')[0];
 assert.ok(block.includes('{identity.name}'));assert.ok(block.includes('{identity.area}'));assert.ok(block.includes('{identity.initials}'));assert.doesNotMatch([...block.matchAll(/className="([^"]*)"/g)].map(x=>x[1]).join(" "),/\bhidden\b|truncate/);
 assert.match(s,/const identity=identidadPanel\(user,panel\)/);assert.match(s,/kcj-topbar sticky top-0/);assert.match(s,/MobileNavigation/);assert.match(s,/action=\{logout\}/);
 assert.match(read('app/dashboard/page.tsx'),/Bienvenido\(a\), \{identidadPanel\(user,panel\).name\}/);
 assert.match(read('components/dominio/ContenidoModulo.tsx'),/Bienvenido\(a\), \{user.worker\?\.name\?\.trim\(\)\|\|user.displayName\}/);
});
test('Caso de marcha blanca 14x14: 01/12/2026 a 01/02/2027, 63 días con fechas civiles correctas',()=>{
 const h=reglas.HORARIO_REFERENCIAL_ROSTER;
 const rows=reglas.proyectarRegimenKCJ('2026-12-01',reglas.diasHastaRoster('2026-12-01','2027-02-01'),14,14,'DIA',0,'DIA_PRIMERO',h.horaDia,h.horaNoche,h.duracion);
 const day=(d:string)=>rows.find(r=>r.plannedCivilDay===d)!;
 assert.equal(rows.length,63);assert.equal(day('2026-12-01').kind,'TRASLADO');assert.equal(day('2026-12-02').cycleDay,1);assert.equal(day('2026-12-15').descentOnLastWorkDay,true);assert.equal(day('2026-12-16').kind,'DESCANSO');assert.equal(day('2026-12-29').ascentOnLastRestDay,true);assert.equal(day('2026-12-30').cycleDay,1);assert.equal(rows.at(-1)?.plannedCivilDay,'2027-02-01');
});
test('Régimen permanente retroactivo conserva ancla y cubre presente, con máximo 366 días',()=>{
 const now=new Date('2026-12-05T01:00:00Z'); // 4 de diciembre, hora Perú
 assert.equal(reglas.finProyeccionPermanenteRoster('2026-12-01',now),'2027-03-03');
 assert.equal(reglas.finProyeccionPermanenteRoster('2026-12-10',now),'2027-03-09');
 assert.equal(reglas.finProyeccionPermanenteRoster('2026-01-01',now),'2027-01-01');
 assert.throws(()=>reglas.finProyeccionPermanenteRoster('2025-01-01',now),/366 días/);
});
test('Proyección retroactiva ejecuta acción real con dependencias simuladas: guarda borradores y auditoría, rechaza cruces',async()=>{
 const require=createRequire(import.meta.url);let ts;try{ts=require('typescript');}catch{ts=require(path.resolve(path.dirname(process.execPath),'..','lib','node_modules','typescript','lib','typescript.js'));}
 const js=ts.transpileModule(read('app/actions-relevos.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
 let existing:unknown[]=[];let data:any[]=[];let audit:any;let requiredRoles:string[]=[];
 const tx={worker:{findMany:async()=>[{id:'w1',active:true,area:'Conductor'}]},roster:{findMany:async()=>existing,createMany:async(x:any)=>{data=x.data;}},rosterRegimen:{findFirst:async()=>null},auditLog:{create:async(x:any)=>{audit=x.data;}}};
 const dependencies:Record<string,unknown>={'@/lib/auth':{requireRole:async(...r:string[])=>{requiredRoles=r;return {id:'actor'};}},'@/lib/prisma':{prisma:{$transaction:async(fn:any)=>fn(tx)}},'@prisma/client':{Prisma:{TransactionIsolationLevel:{Serializable:'Serializable'}}},'@/lib/form':{field:(f:FormData,k:string)=>String(f.get(k))},'@/lib/acceso-conductor-laboral':{tieneAreaConductor:()=>true},'@/lib/relevos-roster':reglas,'@/lib/errores-operacion':{mensajeOperacion,codigoOperacion},'@/lib/operaciones':{},'@/lib/permisos-roster':{ROLES_PLAN_ROSTER,ROLES_PUBLICAR_ROSTER},'next/cache':{revalidatePath:()=>{}}};
 const exports:any={};new Function('require','exports',js)((id:string)=>id in dependencies?dependencies[id]:require(id),exports);
 const f=new FormData();for(const [k,v] of Object.entries({workerIds:'w1',modo:'REGIMEN_KCJ',turnoRegimen:'DIA',diasSubida:'14',diasDescanso:'14',desde:'2020-12-01',hasta:'2021-02-01',vigencia:'TEMPORAL'}))f.set(k,v);
 await exports.proyectarGuardias(f);assert.deepEqual(requiredRoles,[...ROLES_PLAN_ROSTER]);assert.equal(data.length,63);assert.ok(data.every(r=>r.status==='BORRADOR'&&r.workerId==='w1'));assert.equal(audit.payload.retroactiva,true);assert.equal(audit.payload.fechaInicio,'2020-12-01');
 existing=[{startsAt:data[1].startsAt,endsAt:data[1].endsAt}];data=[];await assert.rejects(exports.proyectarGuardias(f),/Existe programación que se cruza/);assert.equal(data.length,0);
});
test('Publicación histórica mantiene autorización y protege tareo validado y servicio finalizado',()=>{
 const s=read('app/actions-operativas.ts').split('async function publicarRegistroRoster')[1].split('export async function anularRosterLoteSeguro')[0];
 assert.match(s,/requireRole\(\.\.\.ROLES_PUBLICAR_ROSTER\)/);assert.match(s,/tx\.timesheet\.findFirst\(\{where:\{workerId:r.workerId,status:"VALIDADO"/);assert.match(s,/status:"FINALIZADO"/);assert.match(s,/retroactiva:r.startsAt<new Date\(\)/);assert.doesNotMatch(s,/tx\.timesheet\.(create|update|delete)/);
 const message='El descanso, traslado o ausencia se cruza con trabajo histórico registrado. Revisa el ROSTER sin modificar el tareo validado ni el servicio finalizado.';assert.equal(mensajeOperacion(new Error(message)),message);
});
