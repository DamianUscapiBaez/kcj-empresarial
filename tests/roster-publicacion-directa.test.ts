import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {permisosRoster,ROLES_GESTION_ROSTER,ROLES_PUBLICAR_ROSTER} from '../lib/permisos-roster.ts';
import {validarPublicacionAusencia} from '../lib/calendario-roster.ts';
test('Los tres responsables pueden publicar sin Jefatura y no se amplían perfiles ajenos',()=>{
 for(const role of ['ADMIN','OPERACIONES','RRHH','JEFE_OPERACIONES']) {assert.equal(permisosRoster([role]).canPlan,true);assert.equal(permisosRoster([role]).canPublish,true);}
 assert.equal(ROLES_GESTION_ROSTER,ROLES_PUBLICAR_ROSTER);
 for(const role of ['CONDUCTOR','PROPIETARIO','SSOMA','GERENCIA','SALUD','MANTENIMIENTO','INSTRUCTOR','COLABORADOR','ALMACEN','HOMOLOGACION','MONITOREO'])assert.equal(permisosRoster([role]).canPublish,false);
 assert.equal(permisosRoster([]).canPublish,false);
});
test('La publicación directa conserva validación documental, cruces, cobertura y auditoría',()=>{
 for(const tipo of ['GUARDIA','DESCANSO','TRASLADO'])assert.doesNotThrow(()=>validarPublicacionAusencia(tipo,null));
 assert.throws(()=>validarPublicacionAusencia('VACACIONES',null));
 assert.doesNotThrow(()=>validarPublicacionAusencia('VACACIONES',new Date()));
 const s=readFileSync('app/actions-operativas.ts','utf8').split('async function publicarRegistroRoster')[1].split('export async function crearServicio')[0];
 for(const fragment of ['requireRole(...ROLES_PUBLICAR_ROSTER)','validarPublicacionAusencia(r.kind,r.reviewedAtHR)','regulariza la programación','Cruce de horarios','publishedBy:actorId','action:"PUBLICAR"','Serializable'])assert.ok(s.includes(fragment),fragment);
 const r=readFileSync('app/actions-relevos.ts','utf8');assert.ok(r.includes('requireRole(...ROLES_PUBLICAR_ROSTER)'));
});
