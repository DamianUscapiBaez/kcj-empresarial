import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {repartoRegimen,diasHastaRoster,resumenRegimenKCJ,proyectarRegimenKCJ,HORARIO_REFERENCIAL_ROSTER} from '../lib/relevos-roster.ts';
import {workbookXlsx,inventoryXlsx} from '../lib/xlsx-inventario.ts';
test('Duración del régimen independiente del horizonte calendario',()=>{
 for(const [t,d] of [[14,7],[14,14],[14,10],[20,10],[7,7]]){assert.equal(repartoRegimen(t,d,0,0,'ADICIONAL').total,t+d);assert.equal(resumenRegimenKCJ('2026-12-01',t,d).ciclo,t+d);}
 assert.equal(diasHastaRoster('2026-12-01','2026-12-31'),31);
 const h=HORARIO_REFERENCIAL_ROSTER,rows=proyectarRegimenKCJ('2026-12-01',31,14,7,'DIA',0,'DIA_PRIMERO',h.horaDia,h.horaNoche,h.duracion);assert.equal(rows[21].plannedCivilDay,'2026-12-22');assert.equal(rows[21].ascentOnLastRestDay,true);assert.equal(rows[22].cycleDay,1);assert.equal(rows[14].descentOnLastWorkDay,true);
 const ui=readFileSync('components/dominio/RosterProyectarCiclo.tsx','utf8');assert.match(ui,/Duración del ciclo: \{reparto.total\}/);assert.match(ui,/Programar régimen hasta/);assert.doesNotMatch(ui,/\$\{dias\} días de calendario/);
});
test('Excel portable de varias hojas: texto no ejecutable y compatibilidad servidor',()=>{
 const sheets=[{name:'Detalle ROSTER',rows:[['Nombre','Fecha'],['=1+1','2026-12-01']]},{name:'2026-12',rows:[['Colaborador','2026-12-01'],['Ejemplo','Subida']]}];const data=workbookXlsx(sheets);assert.ok(data instanceof ArrayBuffer);const buf=Buffer.from(data);assert.equal(buf.readUInt32LE(0),0x04034b50);assert.deepEqual(buf,inventoryXlsx(sheets));assert.match(buf.toString(),/2026-12/);assert.match(buf.toString(),/t="inlineStr"/);assert.doesNotMatch(buf.toString(),/<f>/);
});
test('Acceso visible a publicación usa las acciones autorizadas existentes',()=>{const ui=readFileSync('components/dominio/CalendarioRosterVista.tsx','utf8');assert.match(ui,/href="#herramientas-roster"/);assert.match(ui,/id="publicar-roster"/);assert.match(ui,/aria-pressed=\{tool===t.id\}/);assert.match(ui,/action=\{publicarRoster\}/);assert.match(ui,/requiereRRHH\(r.kind\)&&!r.reviewedAtHR/);assert.match(ui,/Exportar Excel \(.xlsx\)/);});
