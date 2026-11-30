import 'dotenv/config';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {prisma} from '../lib/prisma';
import {publicarCharlaDelDia} from '../lib/publicacion-charlas';
import {registrarRespuestaCharla} from '../lib/respuesta-charlas';
import {isTalkVisible,questionsFrom,TALK_AUTO_MODE} from '../lib/charlas-seguridad';
import banco from '../datos_iniciales/charlas_originales_401.json';

// Exclusivamente una base efímera local, creada para esta prueba. No ejecutar en producción.
async function main(){
 const url=new URL(process.env.DATABASE_URL??'');
 if(process.env.KCJ_INTEGRATION_TEST_DB!=='1'||!['localhost','127.0.0.1'].includes(url.hostname)||url.pathname!=='/kcj_test')throw new Error('Se requiere PostgreSQL de ensayo desechable local kcj_test.');
 const db=await prisma.$queryRaw<{name:string}[]>`SELECT current_database() AS name`;
 assert.equal(db[0]?.name,'kcj_test');
 const day='2026-11-29',now=new Date(day+'T08:00:00-05:00');
 const next='2026-11-30',later=new Date(next+'T08:00:00-05:00');
 assert.equal(await prisma.safetyTalk.count({where:{day:{in:[day,next]}}}),0,'Utilice una base nueva sin charlas de ensayo previas.');
 // Ejecuta el servicio real, incluidas sus transacciones y el CHECK SQL corregido.
 const results=await Promise.all([publicarCharlaDelDia(now),publicarCharlaDelDia(now)]);
 assert.deepEqual(results.map(r=>r.status).sort(),['PUBLICADA','YA_PUBLICADA']);
 const talk=await prisma.safetyTalk.findUniqueOrThrow({where:{day}});
 assert.equal(talk.publicationMode,TALK_AUTO_MODE);assert.equal(talk.approvedAt,null);assert.equal(talk.approvedBy,null);assert.equal(talk.publicationAuthorizedBy,null);assert.ok(isTalkVisible(talk,now));
 assert.equal(await prisma.auditLog.count({where:{entityId:talk.id,action:'PUBLICACION_AUTOMATICA_BANCO'}}),1);
 assert.equal(await prisma.safetyTalkReading.count({where:{talkId:talk.id}}),0);
 // Panel SSOMA: las mismas columnas y relaciones esenciales que usa la página.
 const gestion=await prisma.safetyTalk.findUniqueOrThrow({where:{day},include:{readings:true}});assert.equal(gestion.title,banco.find(r=>r.day===day)?.title);assert.equal(gestion.readings.length,0);
 const correct=questionsFrom(talk.questions).map(q=>q.correct);
 const tag=randomUUID().slice(0,8);
 const driver=await prisma.worker.create({data:{document:'TCD'+tag,name:'Conductor de ensayo',job:'Conductor',area:'CONDUCTOR'}});
 const ssoma=await prisma.worker.create({data:{document:'TCS'+tag,name:'SSOMA de ensayo',job:'Supervisor',area:'SSOMA'}});
 const driverUser=await prisma.user.create({data:{workerId:driver.id,login:'driver-'+tag,displayName:driver.name,passwordHash:'TEST-NO-LOGIN',role:'CONDUCTOR'}});
 const ssomaUser=await prisma.user.create({data:{workerId:ssoma.id,login:'ssoma-'+tag,displayName:ssoma.name,passwordHash:'TEST-NO-LOGIN',role:'SSOMA'}});
 const shift=await prisma.roster.create({data:{workerId:driver.id,kind:'GUARDIA',shift:'DIA',startsAt:new Date(day+'T04:00:00-05:00'),endsAt:new Date(day+'T16:00:00-05:00'),status:'PUBLICADO',createdBy:'ENSAYO'}});
 await prisma.roster.create({data:{workerId:ssoma.id,kind:'DESCANSO',startsAt:new Date(day+'T00:00:00-05:00'),endsAt:new Date(next+'T00:00:00-05:00'),status:'PUBLICADO',createdBy:'ENSAYO'}});
 const args={id:talk.id,version:talk.version,answers:correct,now,userId:driverUser.id,workerId:driver.id};
 await assert.rejects(()=>registrarRespuestaCharla({...args,workerId:ssoma.id}),/no vinculada/);
 await assert.rejects(()=>registrarRespuestaCharla({...args,version:talk.version+1}),/no vigente/);
 const [r1,r2]=await Promise.all([registrarRespuestaCharla(args),registrarRespuestaCharla(args)]);
 assert.equal(r1.id,r2.id);assert.equal(r1.score,20);assert.equal(r1.participation,'OBLIGATORIA');assert.equal(r1.rosterId,shift.id);
 const r3=await registrarRespuestaCharla({...args,userId:ssomaUser.id,workerId:ssoma.id,answers:correct.map(v=>(v+1)%3)});
 assert.equal(r3.score,0);assert.equal(r3.participation,'VOLUNTARIA');
 assert.equal(await prisma.safetyTalkReading.count({where:{talkId:talk.id}}),2);
 assert.equal(await prisma.auditLog.count({where:{entity:'SafetyTalkReading',entityId:{in:[r1.id,r3.id]},action:'LECTURA_INDIVIDUAL'}}),2);
 const history=await prisma.safetyTalkReading.findMany({where:{workerId:driver.id},include:{talk:{select:{day:true,title:true}}}});assert.equal(history[0]?.talk.day,day);assert.equal(history[0]?.score,20);
 assert.equal(await prisma.timesheet.count({where:{workerId:{in:[driver.id,ssoma.id]}}}),0);
 assert.equal(await prisma.safetyBriefing.count({where:{day}}),0);
 await prisma.safetyTalk.update({where:{id:talk.id},data:{withdrawnAt:now}});
 assert.equal((await publicarCharlaDelDia(now)).status,'RETIRADA');
 await assert.rejects(()=>registrarRespuestaCharla(args),/no vigente/);
 assert.equal(await prisma.safetyTalkReading.count({where:{talkId:talk.id}}),2);
 const draft=banco.find(r=>r.day===next)!;
 await prisma.safetyTalk.create({data:{day:next,title:'Borrador humano de ensayo',content:draft.content,references:draft.references,questions:draft.questions,createdBy:'ENSAYO'}});
 assert.equal((await publicarCharlaDelDia(later)).status,'BORRADOR_DISTINTO_REQUIERE_REVISION');
 assert.equal((await prisma.safetyTalk.findUniqueOrThrow({where:{day:next}})).publicationAuthorizedAt,null);
 console.log('Integración charlas OK: publicación concurrente, CHECK SQL, lectura de gestión e historial, respuesta única, identidad, guardia/descanso, notas 20/00, retiro y borrador protegido. Datos exclusivamente de la base efímera kcj_test.');
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>prisma.$disconnect());
