import {educationalSections,educationalReferences} from '@/lib/lectura-educativa';
export function LecturaEducativa({content,references}:{content:string;references:string}){
 const refs=educationalReferences(references);
 return <div className="kcj-reading kcj-talk-reading">{educationalSections(content).map((section,i)=><section key={i} className="kcj-talk-reading-section"><h3>{section.title}</h3><p className="whitespace-pre-wrap">{section.body}</p></section>)}{refs.length>0&&<details className="kcj-talk-references"><summary>Referencias de seguridad</summary>{refs.map(ref=><p key={ref}>{ref}</p>)}</details>}</div>;
}
