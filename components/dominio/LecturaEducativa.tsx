import {educationalSections,educationalReferences} from '@/lib/lectura-educativa';
export function LecturaEducativa({content,references}:{content:string;references:string}){
 const refs=educationalReferences(references);
 return <div className="kcj-reading space-y-5">{educationalSections(content).map((section,i)=><section key={i} className="space-y-2"><h3 className="text-lg font-bold">{section.title}</h3><p className="whitespace-pre-wrap leading-relaxed">{section.body}</p></section>)}{refs.length>0&&<aside className="text-sm border-t border-kcj-border pt-3"><h3 className="font-semibold">Referencia de seguridad</h3>{refs.map(ref=><p key={ref}>{ref}</p>)}</aside>}</div>;
}
