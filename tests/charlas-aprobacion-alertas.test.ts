import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {personalTalkAlert,isTalkVisible,TALK_AUTO_MODE} from '../lib/charlas-seguridad.ts';
const now=new Date('2026-12-01T13:00:00Z');const day='2026-12-01';
const talk={day,approvedAt:null,withdrawnAt:null,publicationAuthorizedAt:now,publicationMode:TALK_AUTO_MODE};
test('Aviso de hoy: obligatorio, voluntario o jornada sin verificar; lectura cero también lo cierra',()=>{
 for(const mode of ['OBLIGATORIA','VOLUNTARIA','SIN_JORNADA_VERIFICADA'] as const){assert.equal(personalTalkAlert(talk,now,false,mode),mode);assert.equal(personalTalkAlert(talk,now,true,mode),null);}
 assert.equal(personalTalkAlert({...talk,withdrawnAt:now},now,false,'OBLIGATORIA'),null);
 assert.equal(personalTalkAlert({...talk,day:'2026-12-02'},now,false,'OBLIGATORIA'),null);
 assert.equal(personalTalkAlert({...talk,day:'2026-11-30'},now,false,'OBLIGATORIA'),null);
 assert.equal(personalTalkAlert({...talk,publicationAuthorizedAt:null},now,false,'OBLIGATORIA'),null);
});
test('Una aprobación futura no abre la charla antes de su fecha peruana',()=>{
 const future={...talk,day:'2026-12-02',publicationMode:'AUTOMATICA',approvedAt:now};
 assert.equal(isTalkVisible(future,new Date('2026-12-02T04:59:59Z')),false);assert.equal(isTalkVisible(future,new Date('2026-12-02T05:00:00Z')),true);
});
test('Aprobación y retiro: autorización desde sesión, nombre histórico, observación opcional y publicación no retroactiva',()=>{
 const s=readFileSync('app/actions-charlas.ts','utf8').split('export async function aprobarCharla')[1].split('export async function responderCharla')[0];
 for(const x of ["requireRole('SSOMA','ADMIN')","optionalField(form,'evidence',4000)","actorName:u.displayName","approvedBy:u.id","row.day>=today","!row.publicationAuthorizedAt","field(form,'reason',1,1000)","row.version!==version","Serializable"])assert.ok(s.includes(x),x);
 const p=readFileSync('app/dashboard/charlas-seguridad/page.tsx','utf8');assert.match(p,/Observaciones \(opcional\)/);assert.match(p,/nombreAprobadorCharla/);assert.doesNotMatch(p,/name="evidence" required minLength/);
});
test('Aviso autenticado y privado, consulta respuesta propia y no crea asistencia',()=>{
 const s=readFileSync('app/api/charlas/alerta/route.ts','utf8');for(const x of ['currentUser()','rolesSesion(u)','canReadPersonalTalk(workerId,roles)','readings:{where:{workerId}',"'Cache-Control':'private, no-store'",'personalTalkContext(workerId,now)'])assert.ok(s.includes(x),x);assert.doesNotMatch(s,/safetyTalkReading\.create|safetyBriefing\.create/);
 const c=readFileSync('components/dominio/AlertaCharlaDiaria.tsx','utf8');assert.match(c,/setInterval\(visible,30000\)/);assert.match(c,/kcj:charla-actualizada/);assert.match(readFileSync('app/dashboard/layout.tsx','utf8'),/showMiCharla&&panel==="conductor"&&<AlertaCharlaDiaria/);
});
