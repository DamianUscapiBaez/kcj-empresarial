import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {checkDraftVersion,sameTalkContent} from '../lib/charlas-seguridad.ts';
const row={version:2,approvedAt:null,withdrawnAt:null,publicationAuthorizedAt:null};
test('Control de edición: no se sobrescriben cambios concurrentes ni contenido protegido',()=>{
 assert.doesNotThrow(()=>checkDraftVersion(null,0));assert.doesNotThrow(()=>checkDraftVersion(row,2));
 for(const v of [NaN,-1,1,0,2.1,3])assert.throws(()=>checkDraftVersion(row,v));
 for(const f of ['approvedAt','withdrawnAt','publicationAuthorizedAt'])assert.throws(()=>checkDraftVersion({...row,[f]:new Date()},2));
 assert.throws(()=>checkDraftVersion(null,2));
});
test('Comparación incluye las preguntas y referencias, no solo el texto',()=>{
 const a=JSON.parse(readFileSync('datos_iniciales/charlas_originales_401.json','utf8'))[0];
 assert.equal(sameTalkContent(a,structuredClone(a)),true);const b=structuredClone(a);b.questions[0].correct=(b.questions[0].correct+1)%3;assert.equal(sameTalkContent(a,b),false);
 assert.equal(sameTalkContent(a,{...a,references:a.references+' Revisión.'}),false);
});
test('Sustitución explícita exige SSOMA, motivo, confirmación y conserva la versión anterior',()=>{
 const s=readFileSync('app/actions-charlas.ts','utf8').split('export async function sustituirBorradorPorBanco')[1].split('export async function registrarReunionSeguridad')[0];
 for(const needle of ["requireRole('SSOMA','ADMIN')",'checkDraftVersion(old,expectedVersion)','RESGUARDO_BORRADOR_ANTERIOR','SUSTITUIR_BORRADOR_POR_BANCO','safetyTalkReading.count','Serializable',"form.get('confirmed')",'version:{increment:1}'])assert.ok(s.includes(needle),needle);
 assert.doesNotMatch(s,/publicationAuthorizedAt:new|approvedAt:new|deleteMany/);
});
import {checkTalkPublicationRange} from '../lib/charlas-seguridad.ts';
test('Publicación por periodo: sólo fechas vigentes y futuras del calendario',()=>{
 assert.deepEqual(checkTalkPublicationRange('2026-11-28','2027-12-31','2026-11-28'),{from:'2026-11-28',to:'2027-12-31'});
 for(const [a,b] of [['2026-11-26','2027-01-01'],['2027-01-02','2027-01-01'],['2027-01-01','2028-01-01'],['2027-02-29','2027-03-01']])assert.throws(()=>checkTalkPublicationRange(a,b,'2026-11-28'));
});
test('Autorización masiva mantiene aprobación SSOMA, exclusión de retiradas y bitácora por versión',()=>{
 const s=readFileSync('app/actions-charlas.ts','utf8').split('export async function programarCharlasAprobadas')[1].split('export async function importarBorradoresCharlas')[0];
 for(const needle of ["requireRole('OPERACIONES','JEFE_OPERACIONES')",'approvedAt:{not:null}','withdrawnAt:null','publicationAuthorizedAt:null','checkTalkPublicationRange','AUTORIZAR_PUBLICACION','version:row.version','Serializable'])assert.ok(s.includes(needle),needle);
 assert.doesNotMatch(s,/safetyTalkReading\.create|approvedAt:new|skipDuplicates/);
});
import {talkReadingStatus} from '../lib/charlas-seguridad.ts';
test('Cumplimiento: programación futura, guardia vigente y ausencia no son incumplimientos',()=>{
 const now=new Date('2026-11-28T13:00:00Z'),day='2026-11-28';const guardia={kind:'GUARDIA',startsAt:new Date('2026-11-28T12:00:00Z'),endsAt:new Date('2026-11-29T00:00:00Z')};
 const base={now,day,rosters:[guardia],published:true,showAbsences:true};
 assert.equal(talkReadingStatus(base),'PENDIENTE DE LECTURA');assert.equal(talkReadingStatus({...base,score:0}),'COMPLETADO · 00');
 assert.equal(talkReadingStatus({...base,rosters:[{...guardia,startsAt:new Date('2026-11-28T18:00:00Z')}]}),'PROGRAMADO · PENDIENTE DE INICIO');
 assert.equal(talkReadingStatus({...base,now:new Date('2026-11-29T13:00:00Z')}),'SIN LECTURA REGISTRADA · REQUIERE VERIFICACIÓN');
 assert.equal(talkReadingStatus({...base,rosters:[{...guardia,kind:'DESCANSO_MEDICO'}],showAbsences:false}),'SIN GUARDIA');
 assert.equal(talkReadingStatus({...base,rosters:[{...guardia,kind:'VACACIONES'}]}),'VACACIONES');
 assert.equal(talkReadingStatus({...base,published:false}),'SIN CONTENIDO PUBLICADO');
 assert.equal(talkReadingStatus({...base,rosters:[]}),'NO ASIGNADO');
});
