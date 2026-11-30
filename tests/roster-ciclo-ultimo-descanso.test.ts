import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {patronRegimenKCJ,proyectarRegimenKCJ} from '../lib/relevos-roster.ts';
import {descripcionDiaRoster} from '../lib/calendario-roster.ts';
const generar=(dias:number,t=14,d=7,turno='DIA',noches=0,orden='DIA_PRIMERO')=>proyectarRegimenKCJ('2026-12-01',dias,t,d,turno,noches,orden,'06:00','18:00',12);
test('14x7: fechas confirmadas por KCJ, subida el 22 y nueva guardia el 23',()=>{
 const r=generar(44);const row=(fecha:string)=>r.find(x=>x.plannedCivilDay===fecha)!;
 assert.equal(row('2026-12-01').kind,'TRASLADO');
 assert.equal(row('2026-12-02').cycleDay,1);
 assert.equal(descripcionDiaRoster({...row('2026-12-15'),status:'PUBLICADO'}),'Trabajo 14 · Día + Bajada');
 assert.equal(row('2026-12-16').cycleDay,1);
 assert.equal(row('2026-12-22').kind,'DESCANSO');
 assert.equal(descripcionDiaRoster({...row('2026-12-22'),status:'PUBLICADO'}),'Descanso 7 + Subida');
 assert.equal(row('2026-12-23').kind,'GUARDIA');assert.equal(row('2026-12-23').cycleDay,1);
 assert.equal(row('2027-01-05').descentOnLastWorkDay,true);
 assert.equal(row('2027-01-12').ascentOnLastRestDay,true);
 assert.equal(row('2027-01-13').cycleDay,1);
});
test('Proyección anual sin días adicionales ni desfase en cada régimen configurable',()=>{
 for(const [t,d] of [[14,7],[14,10],[14,14],[1,1],[3,2],[7,4]]){
  const r=generar(366,t,d),c=t+d;
  assert.equal(r.length,366);assert.equal(new Set(r.map(x=>x.plannedCivilDay)).size,366);
  assert.equal(patronRegimenKCJ(t,d,'DIA',0,'DIA_PRIMERO').split(',').length,c);
  assert.equal(r.filter(x=>x.kind==='TRASLADO').length,1);
  for(let i=1;i+c<=r.length;i+=c){const bloque=r.slice(i,i+c);assert.equal(bloque.filter(x=>x.kind==='GUARDIA').length,t);assert.equal(bloque.filter(x=>x.kind==='DESCANSO').length,d);assert.equal(bloque.filter(x=>x.descentOnLastWorkDay).length,1);assert.equal(bloque[t-1].descentOnLastWorkDay,true);assert.equal(bloque.filter(x=>x.ascentOnLastRestDay).length,1);assert.equal(bloque[c-1].ascentOnLastRestDay,true);assert.equal(bloque[c-1].cycleDay,d);}
  for(let i=1;i<r.length;i++)assert.ok(r[i].startsAt>=r[i-1].endsAt);
 }
});
test('Turnos nocturnos y mixtos: fecha civil única, sin solapamientos ni horas ficticias',()=>{
 for(const [turno,noches,orden] of [['NOCHE',0,'DIA_PRIMERO'],['MIXTO',7,'DIA_PRIMERO']] as const){const r=generar(65,14,7,turno,noches,orden);assert.equal(r[14].descentOnLastWorkDay,true);assert.equal(r[15].plannedCivilDay,'2026-12-16');assert.equal(r[15].startsAt.toISOString(),'2026-12-16T11:00:00.000Z');assert.equal(r[21].ascentOnLastRestDay,true);assert.equal(r[22].kind,'GUARDIA');for(let i=1;i<r.length;i++)assert.ok(r[i].startsAt>=r[i-1].endsAt);assert.ok(r.every(x=>!('hours' in x)));}
 assert.throws(()=>proyectarRegimenKCJ('2026-12-01',65,14,7,'MIXTO',7,'NOCHE_PRIMERO','06:00','19:00',12),/cruces/);
});
test('Proyección parcial y validaciones: solo traslado inicial o inicio de nuevo ciclo',()=>{
 const r=generar(1);assert.equal(r.length,1);assert.equal(r[0].kind,'TRASLADO');assert.equal(r[0].ascentOnLastRestDay,false);assert.equal(generar(22).at(-1)?.ascentOnLastRestDay,true);assert.equal(generar(23).at(-1)?.cycleDay,1);for(const dias of [0,367,1.5])assert.throws(()=>generar(dias));
});
test('Campo aditivo, selección de subida en panel personal y administrativo y limpieza en rectificación',()=>{
 const r=(p:string)=>readFileSync(p,'utf8');const sql=r('prisma/migrations/20261129003200_roster_subida_ultimo_descanso/migration.sql');assert.equal(sql.trim(),'ALTER TABLE "Roster" ADD COLUMN "ascentOnLastRestDay" BOOLEAN NOT NULL DEFAULT false;');assert.match(r('prisma/schema.prisma'),/ascentOnLastRestDay Boolean @default\(false\)/);assert.match(r('lib/esquema-requerido-kcj.ts'),/20261129003200_roster_subida_ultimo_descanso/);assert.match(r('app/dashboard/mis-guardias/page.tsx'),/r.kind==='TRASLADO'\|\|r.ascentOnLastRestDay/);assert.match(r('app/dashboard/calendario-roster/page.tsx'),/ascentOnLastRestDay:true/);assert.match(r('components/dominio/CalendarioRosterVista.tsx'),/ascentOnLastRestDay/);assert.match(r('app/actions-operativas.ts'),/descentOnLastWorkDay:false,ascentOnLastRestDay:false/);assert.match(r('app/actions-relevos.ts'),/KCJ_SUBIDA_ULTIMO_DESCANSO/);
});
