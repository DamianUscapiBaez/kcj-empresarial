import test from 'node:test';
import assert from 'node:assert/strict';
import {BANCO_PREPARADO,CURSOS_CON_FUENTE,entradasCurso,preguntasPreparadas} from '../lib/banco-tecsup-preparado.ts';
import {validarRespuesta} from '../lib/simulacros-kcj.ts';
import {readFileSync} from 'node:fs';
test('fuente recuperada: cuatro cursos, 129 entradas, 56 listas para revisión',()=>{
 assert.equal(BANCO_PREPARADO.length,129);assert.equal(new Set(BANCO_PREPARADO.map(r=>r.id)).size,129);
 assert.deepEqual(CURSOS_CON_FUENTE.map(c=>entradasCurso(c).length),[20,30,32,47]);
 assert.deepEqual(CURSOS_CON_FUENTE.map(c=>preguntasPreparadas(c).length),[11,12,15,18]);
 for(const c of CURSOS_CON_FUENTE)for(const r of preguntasPreparadas(c))validarRespuesta([r.optionA,r.optionB,r.optionC,r.optionD],r.correctOption);
 for(const c of ['TEC_FATIGA','TEC_TORMENTAS','MMG_IZQUIERDA'])assert.equal(entradasCurso(c).length,0);
});
test('reemplazo restringido, transaccional, archivado, no publica ni elimina intentos',()=>{
 const s=readFileSync(new URL('../app/actions-simulacros.ts',import.meta.url),'utf8').split('/** Instalación por curso o lote de siete.')[1];
 assert.match(s,/requireRole\("ADMIN"\)/);assert.match(s,/confirmar/);assert.match(s,/published:false/);assert.match(s,/active:false/);assert.match(s,/INSTALAR_BANCO_TECSUP/);assert.match(s,/Serializable/);assert.doesNotMatch(s,/\.delete|practiceAttempt\./);
});
