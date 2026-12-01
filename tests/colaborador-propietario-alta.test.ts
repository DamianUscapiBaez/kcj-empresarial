import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validarTitularidadColaborador,validarCuentaPropietarioReutilizable} from '../lib/colaborador-propietario.ts';
import {panelesDisponibles,rolesParaPanel} from '../lib/paneles-kcj.ts';
test('Titularidad exacta por DNI y nombre normalizado',()=>{
 assert.doesNotThrow(()=>validarTitularidadColaborador('01234567','Ana Pérez',{document:'01234567',name:'ANA  PÉREZ'}));
 assert.throws(()=>validarTitularidadColaborador('01234567','Ana Pérez',{document:'11234567',name:'ANA PÉREZ'}));
 assert.throws(()=>validarTitularidadColaborador('01234567','Ana Pérez',{document:'01234567',name:'MARÍA PÉREZ'}));
});
test('Reutilización exige propietario activo sin ficha laboral, sin privilegios especiales y clave temporal ya cambiada',()=>{
 const base={role:'PROPIETARIO',workerId:null,active:true,mustChangePassword:false,grants:[]};
 assert.doesNotThrow(()=>validarCuentaPropietarioReutilizable(base));
 for(const cambio of [{role:'ADMIN'},{workerId:'otro'},{active:false},{mustChangePassword:true},{grants:[{role:'ADMIN'}]}])assert.throws(()=>validarCuentaPropietarioReutilizable({...base,...cambio}));
});
test('Propietario y conductor conservan aislamiento de panel',()=>{
 const u={role:'OPERACIONES' as const,grants:[{role:'CONDUCTOR' as const},{role:'PROPIETARIO' as const}]};
 assert.deepEqual(panelesDisponibles(u),['administrativo','conductor','area:PROPIETARIO']);
 assert.deepEqual(rolesParaPanel(u,'area:PROPIETARIO'),['PROPIETARIO']);
});
test('Conexión estática del alta, ficha, auditoría y temas',()=>{
 const read=(p:string)=>readFileSync(p,'utf8');const code=read('app/actions-operativas.ts');const ui=read('components/dominio/FormulariosColaborador.tsx');
 assert.match(ui,/name="birthDate"/);assert.match(ui,/name="esPropietario"/);assert.match(ui,/kcj-colab-footer/);
 assert.match(code,/esAdmin=\(await rolesSesion\(u\)\)\.includes\("ADMIN"\)/);assert.match(code,/esPropietario&&!esAdmin/);assert.match(code,/VINCULAR_PROPIETARIO_COLABORADOR/);assert.match(code,/REUTILIZAR_CUENTA_PROPIETARIO_LABORAL/);
 assert.match(read('app/dashboard/ficha-colaborador/[id]/page.tsx'),/action=\{vincularPropietarioDesdeColaborador\}/);
 assert.match(read('app/globals.css'),/\.kcj-colab-panel \{ background:var\(--kcj-subtle\)/);
});
