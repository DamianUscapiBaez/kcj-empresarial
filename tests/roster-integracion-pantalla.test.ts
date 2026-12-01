import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {permisosRoster,ROLES_PLAN_ROSTER,ROLES_REGISTRAR_ROSTER,ROLES_PUBLICAR_ROSTER,ROLES_VALIDAR_ROSTER} from '../lib/permisos-roster.ts';
import {resumenRegimenKCJ,proyectarRegimenKCJ} from '../lib/relevos-roster.ts';
const read=(p:string)=>readFileSync(p,'utf8');
test('Permisos efectivos: Gestión y publicación directa para Operaciones, RRHH y Centro de Control; otros perfiles sin gestión',()=>{
 assert.deepEqual(permisosRoster(['ADMIN']),{canPlan:true,canHR:true,canPublish:true});
 assert.deepEqual(permisosRoster(['OPERACIONES']),{canPlan:true,canHR:false,canPublish:true});
 assert.deepEqual(permisosRoster(['JEFE_OPERACIONES']),{canPlan:true,canHR:false,canPublish:true});
 assert.deepEqual(permisosRoster(['RRHH']),{canPlan:true,canHR:true,canPublish:true});
 for(const role of ['GERENCIA','CONDUCTOR','PROPIETARIO','SSOMA','MANTENIMIENTO','SALUD'])assert.deepEqual(permisosRoster([role]),{canPlan:false,canHR:false,canPublish:false});
 for(const role of ROLES_PLAN_ROSTER)assert.ok(ROLES_REGISTRAR_ROSTER.some(r=>r===role));
 assert.deepEqual([...ROLES_PUBLICAR_ROSTER],['ADMIN','OPERACIONES','JEFE_OPERACIONES','RRHH']);assert.equal(ROLES_PLAN_ROSTER,ROLES_PUBLICAR_ROSTER);assert.equal(ROLES_REGISTRAR_ROSTER,ROLES_PUBLICAR_ROSTER);assert.deepEqual([...ROLES_VALIDAR_ROSTER],['ADMIN','RRHH']);
});
test('Resumen del régimen coincide con la proyección real 14x7 y el cruce de año',()=>{
 for(const [fecha,t,d] of [['2026-12-01',14,7],['2026-12-26',14,10],['2028-02-20',14,14],['2027-01-03',5,2]] as const){
  const r=resumenRegimenKCJ(fecha,t,d),rows=proyectarRegimenKCJ(fecha,t+d+2,t,d,'DIA',0,'DIA_PRIMERO','06:00','19:00',12);
  assert.equal(r.ciclo,t+d);assert.equal(r.subida,rows[0].plannedCivilDay);assert.equal(r.inicioTrabajo,rows[1].plannedCivilDay);assert.equal(r.bajada,rows[t].plannedCivilDay);assert.equal(r.inicioDescanso,rows[t+1].plannedCivilDay);assert.equal(r.siguienteSubida,rows[t+d].plannedCivilDay);assert.equal(r.siguienteTrabajo,rows[t+d+1].plannedCivilDay);
 }
 assert.deepEqual(resumenRegimenKCJ('2026-12-01',14,7),{subida:'2026-12-01',inicioTrabajo:'2026-12-02',bajada:'2026-12-15',inicioDescanso:'2026-12-16',siguienteSubida:'2026-12-22',siguienteTrabajo:'2026-12-23',ciclo:21});
 for(const fecha of ['','2026-02-30','2026-13-01'])assert.throws(()=>resumenRegimenKCJ(fecha,14,7));
});
test('Rutas y secciones: calendario principal, formulario único sin perder rectificación histórica',()=>{
 const route=read('app/dashboard/[modulo]/page.tsx'),calendar=read('app/dashboard/calendario-roster/page.tsx'),view=read('components/dominio/CalendarioRosterVista.tsx'),content=read('components/dominio/ContenidoModulo.tsx');
 assert.match(route,/if\(modulo==="roster"\).*redirect\(`\/dashboard\/calendario-roster/);assert.ok(route.indexOf('if(!canAccess')<route.indexOf('if(modulo==="roster")'));
 assert.match(calendar,/rolesSesion\(user\)/);assert.match(calendar,/permisosRoster\(roles\)/);assert.match(calendar,/await ContenidoModulo\(\{modulo:"roster",user:usuarioPanel\}\)/);
 assert.ok(view.indexOf('{meses.map(m=>')<view.indexOf('<RosterProyectarCiclo'));assert.match(view,/id="relevos-roster"/);assert.match(view,/id="reportes-roster"/);assert.match(view,/<RosterEditarDia/);
 assert.doesNotMatch(content.split('case "roster":')[1].split('case "operaciones":')[0],/Abrir calendario ROSTER/);assert.match(content,/list.some\(x=>x.status==="BORRADOR"\)/);
});
test('Permisos compartidos se comprueban en servidor; no se omite publicación, validación ni transacción',()=>{
 const op=read('app/actions-operativas.ts'),relevos=read('app/actions-relevos.ts');
 assert.match(op,/if\(!requiereRRHH\(kind\)\)await requireRole\(\.\.\.ROLES_PLAN_ROSTER\)/);assert.match(op,/requireRole\(\.\.\.ROLES_VALIDAR_ROSTER\)/);assert.match(op,/requireRole\(\.\.\.ROLES_PUBLICAR_ROSTER\)/);assert.match(op,/validarPublicacionAusencia\(r.kind,r.reviewedAtHR\)/);assert.match(relevos,/requireRole\(\.\.\.ROLES_PLAN_ROSTER\)/);assert.match(relevos,/requireRole\(\.\.\.ROLES_PUBLICAR_ROSTER\)/);assert.match(relevos,/isolationLevel:Prisma.TransactionIsolationLevel.Serializable/);
});
