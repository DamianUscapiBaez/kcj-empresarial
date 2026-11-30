import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(p:string)=>readFileSync(p,'utf8');
test('Alta y ficha vehicular sin VIN ni número de motor',()=>{
 const alta=read('components/dominio/ContenidoModulo.tsx');
 const ficha=read('app/dashboard/ficha-vehicular/[id]/page.tsx');
 assert.doesNotMatch(alta,/field\("(?:vin|engineNumber)"/);
 assert.doesNotMatch(ficha,/vehicle\.(?:vin|engineNumber)|name:"(?:vin|engineNumber)"/);
 for(const field of ['code','plate','type','mineCode','ownerId']) assert.ok(alta.includes(`field("${field}"`));
});
test('Alta y edición no escriben ni borran identificadores técnicos históricos',()=>{
 const alta=read('app/actions-operativas.ts').split('export async function crearVehiculo(')[1].split('export async function ')[0];
 const edicion=read('app/actions-vehiculos.ts').split('export async function completarFichaVehiculo(')[1].split('export async function ')[0];
 assert.doesNotMatch(alta,/\b(?:vin|engineNumber)\b/);
 assert.doesNotMatch(edicion,/\b(?:vin|engineNumber)\b/);
 assert.match(edicion,/data: \{ color, mineCode \}/);
 assert.match(read('prisma/schema.prisma'),/vin String\?\s+engineNumber String\?/);
});
