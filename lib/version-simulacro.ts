import {createHmac} from 'node:crypto';
/** Firma ligada a cuenta, tema y contenido completo. No se entregan respuestas al navegador. */
export function versionSimulacro(secret:string,topic:string,questions:readonly {id:string;statement:string;optionA:string;optionB:string;optionC:string;optionD:string;correctOption:string}[]){
 const snapshot=[...questions].sort((a,b)=>a.id.localeCompare(b.id)).map(q=>[q.id,q.statement,q.optionA,q.optionB,q.optionC,q.optionD,q.correctOption]);
 return createHmac('sha256',secret).update(JSON.stringify([topic,snapshot])).digest('hex');
}
