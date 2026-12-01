import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
const read=(p:string)=>readFileSync(p,'utf8');
const page=read('app/dashboard/charlas-seguridad/mi-charla/page.tsx');
test('Lectura móvil conserva seguridad, envío real y autorización existente, con preguntas numeradas',()=>{
 for(const s of ['requireUser()','canReadPersonalTalk(workerId,roles)','isTalkVisible(row,now)','qs.fecha<=today','action={responderCharla}','name="version"','name={`q${i}`}','name="confirmed" required','Pregunta {i+1} de {questionList.length}','String.fromCharCode(65+j)','Finalizar charla','nombreAprobadorCharla(talk)'])assert.ok(page.includes(s),s);
 assert.match(page,/<VisualCharla talk=\{talk\} personal\/>/);assert.doesNotMatch(page,/Registrar comprensión/);
});
test('Aviso flotante por persona y fecha, reabrible y sin registrar asistencia',()=>{
 const c=read('components/dominio/ControlesLecturaCharla.tsx');for(const s of ['${workerId}:${day}','localStorage.getItem','localStorage.setItem','showModal()','dialog.current?.close()','Entendido','onCancel','aria-labelledby','type="date"','min={min} max={max}','prev>=min&&prev<=max','next<=max&&next>=min'])assert.ok(c.includes(s),s);assert.doesNotMatch(c,/fetch\(|responderCharla|safetyTalkReading/);
});
test('Escenas nuevas vinculadas a la versión exacta; sin reemplazo por fichas antiguas',()=>{
 const bank=JSON.parse(read('datos_iniciales/charlas_originales_401.json'));
 const manifest=JSON.parse(read('datos_iniciales/charlas_escenas_lectura.json')) as Record<string,{path:string;hash:string;alt:string}>;
 assert.equal(Object.keys(manifest).length,401);assert.deepEqual(Object.keys(manifest).sort(),bank.map((r:{day:string})=>r.day).sort());const hashes=new Set<string>();for(const [day,scene] of Object.entries(manifest)){const r=bank.find((r:{day:string})=>r.day===day);assert.ok(r);assert.equal(scene.hash,createHash('sha256').update(r.title+'\n'+r.content).digest('hex'));const b=readFileSync('public'+scene.path);assert.equal(b.subarray(8,12).toString(),'WEBP');assert.ok(scene.alt.length>30);hashes.add(createHash('sha256').update(b).digest('hex'));}assert.equal(hashes.size,401);
 const c=read('components/dominio/VisualCharla.tsx');assert.match(c,/if\(personal\)return scene\?/);assert.match(c,/:null;/);assert.match(c,/archivo de SSOMA/);assert.doesNotMatch(c,/figcaption/);
 assert.match(read('lib/escenas-charlas.ts'),/scene.hash===createHash/);
});
test('Estilos de lectura acotados, referencias plegables y aviso no duplicado',()=>{
 const css=read('app/globals.css');for(const s of ['.kcj-talk-topic h2','.kcj-talk-question legend strong','.kcj-talk-dialog::backdrop','var(--kcj-surface)','min-height:48px'])assert.ok(css.includes(s));assert.match(read('components/dominio/LecturaEducativa.tsx'),/<details className="kcj-talk-references"/);assert.match(read('components/dominio/AlertaCharlaDiaria.tsx'),/pathname==='\/dashboard\/charlas-seguridad\/mi-charla'/);
});
