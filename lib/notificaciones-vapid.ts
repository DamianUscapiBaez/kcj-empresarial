import {createECDH,createPrivateKey,sign} from 'node:crypto';
import {pushEndpoint} from './notificaciones-reglas.ts';
export function vapidConfig(env:NodeJS.ProcessEnv=process.env){
 if(env.KCJ_PUSH_ENABLED!=='true')return null;
 const secret=env.KCJ_PUSH_PRIVATE_KEY??'',publicKey=env.KCJ_PUSH_PUBLIC_KEY??'',subject=env.KCJ_PUSH_SUBJECT??'';
 if(!/^[\w-]{43}$/.test(secret)||!/^B[\w-]{86}$/.test(publicKey)||!(/^(mailto:[^\s@]+@[^\s@]+|https:\/\/[^\s]+)$/.test(subject)))return null;
 try{const ec=createECDH('prime256v1');ec.setPrivateKey(Buffer.from(secret,'base64url'));const raw=ec.getPublicKey();if(raw.toString('base64url')!==publicKey)return null;const key=createPrivateKey({format:'jwk',key:{kty:'EC',crv:'P-256',x:raw.subarray(1,33).toString('base64url'),y:raw.subarray(33).toString('base64url'),d:secret}});return {key,publicKey,subject};}catch{return null;}
}
export function vapidHeader(endpoint:string,config:NonNullable<ReturnType<typeof vapidConfig>>,now=Date.now()){
 const u=pushEndpoint(endpoint);if(!u)throw new Error('Endpoint no admitido');
 const b=(x:unknown)=>Buffer.from(JSON.stringify(x)).toString('base64url');
 const unsigned=b({typ:'JWT',alg:'ES256'})+'.'+b({aud:u.origin,exp:Math.floor(now/1000)+3600,sub:config.subject});
 return 'vapid t='+unsigned+'.'+sign('sha256',Buffer.from(unsigned),{key:config.key,dsaEncoding:'ieee-p1363'}).toString('base64url')+', k='+config.publicKey;
}
// RFC 8030/8292: push sin payload; no se transmite texto privado, no requiere cifrado de contenido.
export async function sendWakeup(endpoint:string,config:NonNullable<ReturnType<typeof vapidConfig>>,ttl:number){
 const u=pushEndpoint(endpoint);if(!u)throw new Error('Endpoint no admitido');
 const res=await fetch(u,{method:'POST',headers:{Authorization:vapidHeader(endpoint,config),TTL:String(Math.max(0,Math.min(900,Math.floor(ttl)))),Urgency:'normal'},redirect:'error',signal:AbortSignal.timeout(6000)});return res.status;
}
