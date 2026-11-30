import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {TALK_AUTO_MODE} from '../lib/charlas-seguridad.ts';
const root='prisma/migrations';
const migrations=readdirSync(root,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort();
const sql=migrations.map(m=>readFileSync(`${root}/${m}/migration.sql`,'utf8')).join('\n');
test('El CHECK SQL final de SafetyTalk admite todas las modalidades que escribe el servidor',()=>{
 const definitions=[...sql.matchAll(/ADD CONSTRAINT "SafetyTalk_publication_mode_valid"\s+CHECK\s*\("publicationMode" IS NULL OR "publicationMode" IN \(([^)]+)\)\)/g)];
 assert.ok(definitions.length>=2,'Debe existir la migración correctiva posterior al CHECK inicial');
 const modes=[...definitions.at(-1)![1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
 assert.deepEqual(new Set(modes),new Set(['MANUAL','AUTOMATICA',TALK_AUTO_MODE]));
 assert.match(readFileSync('lib/publicacion-charlas.ts','utf8'),/publicationMode:TALK_AUTO_MODE/);
});
test('La corrección SQL es transaccional, no toca filas ni columnas',()=>{
 const migration=readFileSync(`${root}/20261129002800_charlas_publicacion_banco_check/migration.sql`,'utf8');
 assert.match(migration,/BEGIN;[\s\S]*DROP CONSTRAINT "SafetyTalk_publication_mode_valid",[\s\S]*ADD CONSTRAINT "SafetyTalk_publication_mode_valid"[\s\S]*COMMIT;/);
 assert.doesNotMatch(migration,/\b(DROP TABLE|DROP COLUMN|DELETE FROM|TRUNCATE|UPDATE "SafetyTalk"|INSERT INTO)\b/i);
});
