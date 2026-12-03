import test from 'node:test';
import assert from 'node:assert/strict';
import {leerPreguntasTSV} from '../lib/importar-preguntas.ts';
const fila='¿Qué significa IPERC?\tUno\tDos\tTres\tCuatro\tB';
test('Excel TSV: conserva pregunta y alternativas, reconoce encabezado',()=>{const r=leerPreguntasTSV('Pregunta\tA\tB\tC\tD\tCorrecta\n'+fila);assert.equal(r.length,1);assert.equal(r[0].correctOption,'B');assert.equal(r[0].statement,'¿Qué significa IPERC?');});
test('Excel TSV: rechaza duplicados y columnas incompletas',()=>{assert.throws(()=>leerPreguntasTSV(fila+'\n'+fila));assert.throws(()=>leerPreguntasTSV('Pregunta incorrecta\tA'));});
test('Excel TSV: rechaza alternativa correcta inválida',()=>assert.throws(()=>leerPreguntasTSV(fila.slice(0,-1)+'E')));
