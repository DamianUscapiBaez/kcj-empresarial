import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normativaCharlas} from '../lib/normativa-charlas.ts';
test('Marco normativo incluye normas acordadas y fuentes oficiales',()=>{const texto=JSON.stringify(normativaCharlas);for(const n of ['29783','005-2012-TR','024-2016-EM','023-2017-EM','034-2023-EM','050-2013-TR','016-2009-MTC'])assert.ok(texto.includes(n));for(const n of normativaCharlas)assert.match(n.url,/^https:\/\/www\.(gob\.pe|mtc\.gob\.pe)\//);});
test('Cada borrador original diferencia referencia legal y revisión interna',()=>{const rows=JSON.parse(readFileSync('datos_iniciales/charlas_originales_lote_01.json','utf8'));assert.equal(rows.length,12);assert.equal(new Set(rows.map((r:{references:string})=>r.references)).size,12);for(const r of rows){assert.match(r.references,/BASE LEGAL DEL TEMA/);assert.match(r.references,/REFERENCIA INTERNA \/ CONTRACTUAL/);assert.match(r.references,/No constituye aprobación SSOMA/);}});
