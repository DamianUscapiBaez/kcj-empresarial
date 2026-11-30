import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {isAutoTalkDay,isTalkVisible,canAutoPublishTalk,talkPublicationLabel,TALK_AUTO_MODE} from '../lib/charlas-seguridad.ts';
const now=new Date('2026-11-29T05:01:00Z'),day='2026-11-29';
const draft={day,approvedAt:null,withdrawnAt:null,publicationAuthorizedAt:null,publicationMode:null};
test('Difusión 398 días desde 29 noviembre, archivo previo intacto, corte Lima',()=>{
 const bank=JSON.parse(readFileSync('datos_iniciales/charlas_originales_401.json','utf8'));assert.equal(bank.filter((r:{day:string})=>isAutoTalkDay(r.day)).length,398);assert.equal(bank.length,401);
 assert.equal(isAutoTalkDay('2026-11-28'),false);assert.equal(isAutoTalkDay('2027-12-31'),true);assert.equal(isAutoTalkDay('2028-01-01'),false);assert.equal(canAutoPublishTalk(day,'2026-11-28',null,true),false);
});
test('Publicación educativa automática sin inventar aprobación; edición distinta o retirada bloqueada',()=>{
 assert.equal(canAutoPublishTalk(day,day,null,true),true);assert.equal(canAutoPublishTalk(day,day,draft,true),true);assert.equal(canAutoPublishTalk(day,day,draft,false),false);assert.equal(canAutoPublishTalk(day,day,{...draft,approvedAt:now},false),true);assert.equal(canAutoPublishTalk(day,day,{...draft,withdrawnAt:now},true),false);
 const published={...draft,publicationMode:TALK_AUTO_MODE,publicationAuthorizedAt:now};assert.equal(isTalkVisible(published,now),true);assert.equal(isTalkVisible({...published,publicationMode:'MANUAL'},now),false);assert.equal(isTalkVisible({...published,withdrawnAt:now},now),false);assert.equal(isTalkVisible(published,new Date('2026-11-29T04:59:59Z')),false);assert.match(talkPublicationLabel(published,day,now),/REVISIÓN SSOMA PENDIENTE/);assert.equal(canAutoPublishTalk(day,day,published,true),false);
});
test('Cron autenticado, publicación transaccional idempotente y fallback de lectura',()=>{
 const server=readFileSync('lib/publicacion-charlas.ts','utf8');for(const s of ['Serializable','P2034','P2002','PUBLICACION_AUTOMATICA_BANCO','publicationAuthorizedBy:null','createdBy:\'SISTEMA_BANCO_EDUCATIVO\'','sameTalkContent(row,old)'])assert.ok(server.includes(s),s);assert.doesNotMatch(server,/approvedAt:now|approvedBy:|safetyTalkReading\.create|safetyBriefing\.create/);
 const route=readFileSync('app/api/charlas/publicacion-diaria/route.ts','utf8');assert.match(route,/CRON_SECRET/);assert.match(route,/timingSafeEqual/);assert.match(route,/publicarCharlaDelDia\(\)/);const config=JSON.parse(readFileSync('vercel.json','utf8'));assert.equal(config.crons[0].schedule,'0 5 * * *');
});
test('Panel SSOMA muestra banco completo, permite retirar y registrar revisión real',()=>{
 const page=readFileSync('app/dashboard/charlas-seguridad/page.tsx','utf8');assert.match(page,/Banco completo de charlas diarias · 401 fechas/);assert.match(page,/banco\.filter\(t=>t.day.startsWith\(month\)\)/);assert.match(page,/CalendarioCompleto calendar=\{calendar\}/);assert.match(page,/!talk.withdrawnAt&&<form action=\{retirarCharla\}/);
 const actions=readFileSync('app/actions-charlas.ts','utf8');assert.match(actions,/row.approvedAt\|\|row.withdrawnAt\|\|row.version!==version/);assert.match(readFileSync('lib/respuesta-charlas.ts','utf8'),/isTalkVisible\(row,now\)/);
});
