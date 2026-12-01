import 'server-only';
import {createHash} from 'node:crypto';
import manifest from '@/datos_iniciales/charlas_escenas_lectura.json';
const scenes:Record<string,{path:string;hash:string;alt:string}>=manifest;
/** Sin sustitutos genéricos: sólo una escena vinculada al contenido exacto. */
export function escenaCharla(t:{day:string;title:string;content:string}){
 const scene=scenes[t.day];
 return scene&&scene.hash===createHash('sha256').update(t.title+'\n'+t.content,'utf8').digest('hex')?scene:null;
}
