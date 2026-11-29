import {visualCharla} from '@/lib/visual-charlas';
export function VisualCharla({talk}:{talk:{day:string;title:string;content:string}}){
 const path=visualCharla(talk);
 return path?<figure className="mx-auto max-w-3xl"><img src={path} alt={`Diagrama didáctico del peligro, riesgo y decisión segura: ${talk.title}`} className="w-full rounded-lg object-contain"/><figcaption className="text-xs">Ficha visual del caso con el personaje corporativo original. Consulte siempre el contenido y las condiciones del servicio.</figcaption></figure>:<p className="text-sm">No hay una ficha visual vinculada exactamente a esta revisión. SSOMA debe verificar la ilustración antes de utilizarla.</p>;
}
