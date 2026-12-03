import test from 'node:test';
import assert from 'node:assert/strict';
import {GUIAS,REFUERZOS,AULA_VERSION,refuerzoCurso} from '../lib/aula-tecsup-kcj.ts';
import {TEMAS_SIMULACROS,validarRespuesta} from '../lib/simulacros-kcj.ts';
import {preguntasPreparadas} from '../lib/banco-tecsup-preparado.ts';
import {planBanco} from '../lib/plan-banco-kcj.ts';
import {readFileSync} from 'node:fs';
test('los siete cursos tienen tres lecciones y un banco preparado; 56 de fuente y 30 internas',()=>{
 let original=0,internas=0;for(const t of TEMAS_SIMULACROS){assert.equal(GUIAS[t.code].length,3);assert.ok(GUIAS[t.code].every(x=>x.content.length>100&&x.content.length<=6000));const qs=preguntasPreparadas(t.code),extra=refuerzoCurso(t.code);original+=qs.length;internas+=extra.length;assert.ok(qs.length+extra.length>0);for(const q of [...qs,...extra]){validarRespuesta([q.optionA,q.optionB,q.optionC,q.optionD],q.correctOption);assert.equal(new Set([q.optionA,q.optionB,q.optionC,q.optionD]).size,4);}}
 assert.equal(original,56);assert.equal(internas,30);assert.deepEqual(Object.keys(REFUERZOS).sort(),['MMG_IZQUIERDA','TEC_FATIGA','TEC_TORMENTAS']);
});
const q={id:'FAT-01',statement:'Una pregunta de ejemplo',optionA:'A uno',optionB:'B dos',optionC:'C tres',optionD:'D cuatro',correctOption:'A'};
test('complemento evita duplicados activos y archivados sin tocar historial',()=>{const old={...q,id:'old',active:false};assert.deepEqual(planBanco(AULA_VERSION,[q],[old],'agregar'),{create:[],reactivate:[],archive:[]});assert.equal(planBanco(AULA_VERSION,[q,q],[],'agregar').create.length,1);});
test('reemplazo conserva registro idéntico, archiva resto y no duplica',()=>{const old={...q,id:'old',active:true};const diff={...q,id:'different',statement:'Otra pregunta registrada',active:true};const p=planBanco(AULA_VERSION,[q],[old,diff],'reemplazar');assert.deepEqual(p,{create:[],reactivate:['old'],archive:['different']});});
test('reemplazo protege preguntas de versión preparada que fueron editadas',()=>{assert.throws(()=>planBanco(AULA_VERSION,[q],[{...q,id:`${AULA_VERSION}_${q.id}`,optionA:'Editada',active:true}],'reemplazar'),/editado/);});
test('instalación por lote con permisos, confirmación y transacción; no borra intentos',()=>{const s=readFileSync(new URL('../app/actions-simulacros.ts',import.meta.url),'utf8').split('/** Instalación por curso o lote de siete.')[1];assert.match(s,/requireRole\("ADMIN"\)/);assert.match(s,/confirmarArchivo/);assert.match(s,/TEMAS_SIMULACROS\.map/);assert.match(s,/Serializable/);assert.doesNotMatch(s,/\.delete|practiceAttempt\./);});
