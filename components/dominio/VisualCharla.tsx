import {visualCharla} from '@/lib/visual-charlas';
import {escenaCharla} from '@/lib/escenas-charlas';
export function VisualCharla({talk,personal=false}:{talk:{day:string;title:string;content:string};personal?:boolean}){
 const scene=escenaCharla(talk);
 if(personal)return scene?<figure className="kcj-talk-scene"><img src={scene.path} alt={scene.alt} width={1440} height={810} className="w-full rounded-xl"/></figure>:null;
 const path=visualCharla(talk);
 return <>{scene&&<figure className="kcj-talk-scene"><img src={scene.path} alt={scene.alt} width={1440} height={810}/></figure>}{path&&<details className="rounded-lg border border-kcj-border p-3"><summary>Ficha gráfica anterior (archivo de SSOMA)</summary><img src={path} alt={`Ficha gráfica archivada: ${talk.title}`} className="mx-auto max-w-3xl w-full rounded-lg" loading="lazy"/></details>}{!scene&&<p className="text-sm kcj-muted">Ilustración de situación pendiente de elaboración. La ficha anterior se conserva como archivo.</p>}</>;
}
