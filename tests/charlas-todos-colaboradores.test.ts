import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canReadPersonalTalk,classifyTalkParticipation,dailyTalkDuty,dailyTalkStatus,countsAsRequiredReading} from '../lib/charlas-seguridad.ts';
const now=new Date('2026-11-28T17:00:00Z');
const guardia={id:'g',kind:'GUARDIA',startsAt:new Date('2026-11-28T12:00:00Z'),endsAt:new Date('2026-11-29T00:00:00Z')};
const night={...guardia,id:'n',startsAt:new Date('2026-11-28T23:00:00Z'),endsAt:new Date('2026-11-29T11:00:00Z')};
const tareo={id:'t',startsAt:guardia.startsAt,endsAt:guardia.endsAt};
const absence={...guardia,id:'a',kind:'VACACIONES'};
test('Todos los perfiles laborales con ficha acceden, proveedor externo y panel de proveedor no acceden',()=>{
 for(const role of ['ADMIN','GERENCIA','OPERACIONES','JEFE_OPERACIONES','RRHH','SSOMA','MANTENIMIENTO','SALUD','CONDUCTOR','COLABORADOR','INSTRUCTOR'])assert.equal(canReadPersonalTalk('w',[role]),true,role);
 assert.equal(canReadPersonalTalk(null,['ADMIN']),false);assert.equal(canReadPersonalTalk('w',['PROPIETARIO']),false);assert.equal(canReadPersonalTalk('w',[]),false);
});
test('Guardia activa o tareo validado: participación obligatoria; turno nocturno aún no iniciado: voluntaria',()=>{
 assert.deepEqual(classifyTalkParticipation(now,[guardia],[]),{participation:'OBLIGATORIA',rosterId:'g',timesheetId:null});
 assert.deepEqual(classifyTalkParticipation(now,[],[tareo]),{participation:'OBLIGATORIA',rosterId:null,timesheetId:'t'});
 assert.equal(classifyTalkParticipation(now,[night],[]).participation,'VOLUNTARIA');
 assert.equal(classifyTalkParticipation(new Date('2026-11-29T06:00:00Z'),[night],[]).participation,'OBLIGATORIA');
});
test('Descanso y vacaciones permiten responder; sin registro o con conflicto no se inventa jornada',()=>{
 for(const kind of ['DESCANSO','VACACIONES','LICENCIA','PERMISO','DESCANSO_MEDICO'])assert.equal(classifyTalkParticipation(now,[{...absence,kind}],[]).participation,'VOLUNTARIA');
 assert.equal(classifyTalkParticipation(now,[],[]).participation,'SIN_JORNADA_VERIFICADA');
 assert.equal(classifyTalkParticipation(now,[absence],[tareo]).participation,'SIN_JORNADA_VERIFICADA');
 assert.equal(dailyTalkDuty([absence,guardia],[]),'SIN_JORNADA_VERIFICADA');
});
test('Cumplimiento obligatorio separado de lecturas voluntarias; calificación cero sí registra comprensión evaluada',()=>{
 assert.equal(countsAsRequiredReading('VOLUNTARIA'),false);assert.equal(countsAsRequiredReading('SIN_JORNADA_VERIFICADA'),false);assert.equal(countsAsRequiredReading('HISTORICA_GUARDIA'),true);
 const base={now,day:'2026-11-28',rosters:[guardia],timesheets:[],published:true,showAbsences:true};
 assert.match(dailyTalkStatus({...base,reading:{score:0,participation:'VOLUNTARIA'}}),/COMPLETADO · 00.*verificar jornada, sin repetir/);
 assert.match(dailyTalkStatus({...base,rosters:[absence],showAbsences:false}),/FUERA DE JORNADA/);
 assert.equal(dailyTalkStatus({...base,rosters:[]}),'JORNADA SIN VERIFICAR · SIN LECTURA');
 assert.equal(dailyTalkStatus({...base,rosters:[],timesheets:[tareo]}),'PENDIENTE DE LECTURA');
 assert.equal(dailyTalkStatus({...base,rosters:[night]}),'PROGRAMADO · PENDIENTE DE INICIO');
});
test('Servidor conserva identidad única, publicación válida, trazabilidad y separación de asistencia',()=>{
 const s=readFileSync('app/actions-charlas.ts','utf8').split('export async function responderCharla')[1].split('export async function publicarCharla')[0];
 const service=readFileSync('lib/respuesta-charlas.ts','utf8');
 for(const needle of ['requireTalkParticipant','workerId=u.workerId','registrarRespuestaCharla({userId:u.id,workerId'])assert.ok(s.includes(needle),needle);
 for(const needle of ['isTalkVisible(row,now)','row.version!==version','talkId_workerId','classifyTalkParticipation','LECTURA_INDIVIDUAL','Serializable'])assert.ok(service.includes(needle),needle);
 assert.doesNotMatch(s+service,/requireRole\('CONDUCTOR'\)|timesheet\.create|roster\.create|safetyBriefing\.create/);
 const sql=readFileSync('prisma/migrations/20261128002700_charlas_todos_colaboradores/migration.sql','utf8');assert.match(sql,/DROP NOT NULL/);assert.match(sql,/DEFAULT 'HISTORICA_GUARDIA'/);assert.doesNotMatch(sql,/DROP TABLE|DROP COLUMN|DELETE FROM|TRUNCATE/i);
 const personal=readFileSync('app/dashboard/charlas-seguridad/mi-charla/page.tsx','utf8');assert.match(personal,/canReadPersonalTalk\(workerId,roles\)/);assert.match(personal,/isTalkVisible\(row,now\)/);assert.match(personal,/intentarPublicacionDesdePantalla\(now,\x27personal\x27\)/);
 const report=readFileSync('app/dashboard/charlas-seguridad/reporte/page.tsx','utf8');assert.match(report,/Control maestro de todos los colaboradores/);assert.doesNotMatch(report,/const drivers=/);
});
