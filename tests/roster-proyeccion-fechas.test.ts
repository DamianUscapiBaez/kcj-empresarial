import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {diasHastaRoster,HORARIO_REFERENCIAL_ROSTER,proyectarRegimenKCJ} from '../lib/relevos-roster.ts';
test('Fecha final inclusiva, cruce de año y año bisiesto',()=>{
 assert.equal(diasHastaRoster('2026-12-01','2026-12-22'),22);
 assert.equal(diasHastaRoster('2026-12-01','2027-11-30'),365);
 assert.equal(diasHastaRoster('2028-02-28','2028-03-01'),3);
 assert.equal(diasHastaRoster('2026-12-01','2026-12-01'),1);
 for(const [a,b] of [['2026-02-30','2026-03-01'],['2026-12-02','2026-12-01'],['2026-12-01','2028-01-01'],['','2026-12-01']])assert.throws(()=>diasHastaRoster(a,b));
});
test('Turno seleccionado conserva fechas civiles, subida y bajada sin horas de formulario',()=>{
 const h=HORARIO_REFERENCIAL_ROSTER;
 for(const turno of ['DIA','NOCHE','MIXTO']){const rows=proyectarRegimenKCJ('2026-12-01',diasHastaRoster('2026-12-01','2027-01-12'),14,7,turno,turno==='MIXTO'?7:0,'DIA_PRIMERO',h.horaDia,h.horaNoche,h.duracion);assert.equal(rows.length,43);assert.equal(rows[14].descentOnLastWorkDay,true);assert.equal(rows[21].ascentOnLastRestDay,true);assert.equal(rows.at(-1)?.plannedCivilDay,'2027-01-12');assert.ok(rows.every((r,i)=>i===0||r.startsAt>=rows[i-1].endsAt));}
});
test('Formulario de régimen por fechas y turno, con selección múltiple; servidor recalcula el rango',()=>{
 const ui=readFileSync('components/dominio/RosterProyectarCiclo.tsx','utf8'),a=readFileSync('app/actions-relevos.ts','utf8');assert.match(ui,/name="hasta"/);assert.match(ui,/name="workerIds"/);assert.match(ui,/type="checkbox"/);assert.doesNotMatch(ui,/name="(?:horaDia|horaNoche|duracion|dias)"/);assert.match(a,/diasHastaRoster\(desde,hasta\)/);assert.match(a,/horarioReferencial:HORARIO_REFERENCIAL_ROSTER/);assert.match(a,/rows.length\*ids.length>5000/);
});
