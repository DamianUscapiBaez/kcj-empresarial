import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {codigoOperacion,mensajeOperacion} from '../lib/errores-operacion.ts';
import {rolesDesdeAreas} from '../lib/cuentas-por-area.ts';
const read=(p:string)=>readFileSync(p,'utf8');
test('Diagnóstico de tablas/columnas, conexión, duplicidad y transacción sin exponer datos',()=>{
 for(const [code,expected] of [['P2021','tabla o columna'],['P2022','tabla o columna'],['P1001','conexión'],['P2002','Ya existe'],['P2034','conflicto'],['P2028','transacción']]){
  const e=Object.assign(new Error('SECRET SQL DATABASE_URL'),{code});assert.equal(codigoOperacion(e),code);assert.ok(mensajeOperacion(e).includes(expected));assert.doesNotMatch(mensajeOperacion(e),/SECRET|DATABASE_URL/);
 }
 assert.equal(codigoOperacion({code:'SECRET'}),'SIN_CODIGO');assert.doesNotMatch(mensajeOperacion(new Error('SECRET')),/SECRET/);
});
test('Validación ROSTER de fechas y cruces se comunica sin convertir el fallo en éxito',()=>{
 for(const m of ['La proyección masiva debe iniciar en el futuro.','Existe programación que se cruza con el lote; no se guardó ningún registro.','Solo conductores activos.'])assert.equal(mensajeOperacion(new Error(m)),m);
 assert.match(read('app/actions-relevos.ts'),/proyectarGuardiasSeguro[\s\S]+requireRole\(\.\.\.ROLES_PLAN_ROSTER\)[\s\S]+await proyectarGuardias\(form\)[\s\S]+ok:false/);
 assert.match(read('components/dominio/RosterProyectarCiclo.tsx'),/useAltaSegura\(proyectarGuardiasSeguro/);
});
test('Un área arbitraria no hereda propiedades del prototipo como roles',()=>{
 for(const area of ['constructor','__proto__','toString'])assert.equal(rolesDesdeAreas({area,secondaryArea:null}).principal,'COLABORADOR');
});
test('Altas conservan autorización, estado de error y bloqueo de envío simultáneo',()=>{
 const a=read('app/actions-operativas.ts');for(const [action,inner] of [['registrarColaboradorSeguro','crearTrabajador'],['activarCuentaSegura','crearCuentaDesdeFicha'],['crearCuentaSegura','crearCuenta']]){
  const section=a.split(`function ${action}(`)[1].split('\n}')[0];assert.match(section,/requireRole/);assert.ok(section.includes(`()=>${inner}(form)`)||(action==="registrarColaboradorSeguro"&&section.includes("await crearTrabajador(form)")&&section.includes("worker.findUnique")));
 }
 const ui=read('components/dominio/AltaSegura.tsx');assert.match(ui,/if\(ocupado.current\)return/);assert.match(ui,/if\(result.ok\)\{form.reset\(\)/);assert.match(ui,/role=\{estado.ok\?'status':'alert'\}/);
});
test('Diagnóstico incluye nacimiento; calendario no consulta gestión detallada por defecto',()=>{
 assert.match(read('app/api/diagnostico/colaboradores/route.ts'),/birthDate:true/);
 assert.match(read('components/dominio/ContenidoModulo.tsx'),/licenseIssuedAt: true, birthDate: true/);
 const page=read('app/dashboard/calendario-roster/page.tsx');assert.match(page,/abrirDetalle=canManage&&q.detalle==='1'/);assert.match(page,/abrirDetalle\?<\>/);assert.match(page,/KCJ_ROSTER_DETALLE/);assert.match(page,/KCJ_ROSTER_CALENDARIO/);
});
