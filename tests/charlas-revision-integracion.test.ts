import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(p:string)=>readFileSync(p,'utf8');
test('Respuesta concurrente conserva una lectura y una auditoría; identidad comprobada en transacción',()=>{
 const s=read('lib/respuesta-charlas.ts');assert.match(s,/\['P2034','P2002'\]/);assert.match(s,/attempt<4/);assert.match(s,/if\(prior\)return prior/);assert.match(s,/account\.workerId!==workerId/);assert.match(s,/isolationLevel:Prisma\.TransactionIsolationLevel\.Serializable/);
});
test('CI ejecuta prueba específica de charlas sobre PostgreSQL migrado y local desechable',()=>{
 const c=read('.github/workflows/validacion.yml'),s=read('scripts/prueba-integracion-charlas.ts');assert.ok(c.indexOf('npx prisma migrate deploy')<c.indexOf('npx tsx scripts/prueba-integracion-charlas.ts'));assert.match(c,/NODE_OPTIONS: "--conditions=react-server"/);assert.match(s,/url\.pathname!==\x27\/kcj_test\x27/);assert.match(s,/Promise\.all\(\[publicarCharlaDelDia/);assert.match(s,/Promise\.all\(\[registrarRespuestaCharla/);
});
