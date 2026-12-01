import {createECDH} from 'node:crypto';
const ec=createECDH('prime256v1');ec.generateKeys();
const raw=ec.getPrivateKey();const secret=Buffer.concat([Buffer.alloc(32-raw.length),raw]);
console.log('KCJ_PUSH_PUBLIC_KEY='+ec.getPublicKey().toString('base64url'));
console.log('KCJ_PUSH_PRIVATE_KEY='+secret.toString('base64url'));
console.log('KCJ_PUSH_ENABLED=false');
console.log('KCJ_PUSH_SUBJECT=');
console.error('Guardar las claves como secretos de TI. No subir a Git ni compartir el resultado.');
