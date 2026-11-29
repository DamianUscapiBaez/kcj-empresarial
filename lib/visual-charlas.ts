import 'server-only';
import {createHash} from 'node:crypto';
import manifest from '@/datos_iniciales/charlas_ilustraciones_401.json';
import previous from '@/datos_iniciales/charlas_ilustraciones_edicion01.json';
const archived:Record<string,{path:string;hash:string}>=previous;
const visuals:Record<string,{path:string;hash:string}>=manifest;
export function visualCharla(t:{day:string;title:string;content:string}){
 const m=visuals[t.day];const hash=createHash('sha256').update(t.title+'\n'+t.content,'utf8').digest('hex');
 const old=archived[t.day];return m&&m.hash===hash?m.path:old&&old.hash===hash?old.path:null;
}
