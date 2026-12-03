export type PreguntaBanco={id:string;statement:string;optionA:string;optionB:string;optionC:string;optionD:string;correctOption:string};
export type PreguntaExistente=PreguntaBanco&{active:boolean};
export const normalizarEnunciado=(s:string)=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('es-PE');
export const mismoContenido=(a:PreguntaBanco,b:PreguntaBanco)=>normalizarEnunciado(a.statement)===normalizarEnunciado(b.statement)&&a.optionA===b.optionA&&a.optionB===b.optionB&&a.optionC===b.optionC&&a.optionD===b.optionD&&a.correctOption===b.correctOption;
/** Plan puro: no sobrescribe preguntas editadas, no duplica activas; conserva las anteriores archivadas. */
export function planBanco(version:string,rows:readonly PreguntaBanco[],existing:readonly PreguntaExistente[],mode:'agregar'|'reemplazar'){
 const existingKeys=new Set(existing.map(q=>normalizarEnunciado(q.statement)));
 const keys=new Set<string>();const create:PreguntaBanco[]=[];const reactivate:string[]=[];
 for(const r of rows){
  const key=normalizarEnunciado(r.statement);if(keys.has(key))continue;keys.add(key);
  if(mode==='agregar'&&existingKeys.has(key))continue;
  const stableId=`${version}_${r.id}`,stable=existing.find(x=>x.id===stableId);
  if(stable&&!mismoContenido(stable,r))throw new Error('El contenido preparado fue editado. Revisa esa pregunta antes de reemplazar el banco.');
  const match=stable??existing.find(q=>mismoContenido(q,r));
  if(match){if(mode==='reemplazar')reactivate.push(match.id);continue;}
  create.push({...r,id:stableId});
 }
 return {create,reactivate,archive:mode==='reemplazar'?existing.filter(x=>x.active&&!reactivate.includes(x.id)).map(x=>x.id):[]};
}
