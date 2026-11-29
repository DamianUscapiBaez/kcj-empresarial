/** Presentación de lectura. No cambia el documento fuente, sus respuestas ni su versión. */
const headings = ['OBJETIVO','HISTORIA DE SENSIBILIZACIÓN (caso hipotético)','DESARROLLO DEL TEMA','PELIGRO, RIESGO Y CONSECUENCIAS','MEDIDAS DE CONTROL Y PREVENCIÓN','REFLEXIÓN'] as const;
const titles = ['¿Qué aprenderemos?','Imagina esta situación','¿Qué debemos aprender?','¿Qué podría ocurrir?','¿Cómo prevenimos el riesgo?','Reflexión del día'];
export function educationalSections(content:string):{title:string;body:string}[]{
 const parts=content.replace(/\r\n/g,'\n').split(/\n\n+/); const out:{title:string;body:string}[]=[];
 let current:{title:string;body:string}|undefined;
 for(const part of parts){const lines=part.split('\n');const h=headings.indexOf(lines[0] as typeof headings[number]);
  if(h>=0){current={title:titles[h],body:lines.slice(1).join('\n')};out.push(current);continue;}
  if(!current&&/^(IDENTIFICACIÓN:|ÁMBITO:)/.test(part)){const scope=lines.find(l=>l.startsWith('ÁMBITO:'));if(scope)out.push({title:'¿Dónde se aplica?',body:scope.slice(7).trim()});continue;}
  if(current)current.body+='\n\n'+part;else out.push({title:'Lectura',body:part});
 }
 return out.map(p=>({...p,body:p.body.replace(/Peligro o condición:/g,'Peligro:').replace(/Riesgo y posible consecuencia:/g,'Posible consecuencia:').replace(/No optar por:/g,'Evita:').replace(/; tampoco por:/g,'; evita también:')}));
}
/** Resumen de normas identificadas en el texto real, sin páginas, URLs, artículos ni revisiones. */
export function educationalReferences(refs:string):string[]{
 const list:string[]=[];
 for(const [pattern,label] of [[/Ley\s+(?:N[.º°\s]*\s*)?29783/i,'Ley de Seguridad y Salud en el Trabajo (Ley 29783)'],[/005-2012-TR/i,'Reglamento de Seguridad y Salud en el Trabajo'],[/024-2016-EM/i,'Reglamento de Seguridad y Salud Ocupacional en Minería'],[/016-2009-MTC/i,'Reglamento Nacional de Tránsito'],[/Tránsito de vehículos y equipos móviles en Operaciones Mina/i,'Minera Las Bambas: Tránsito en Operaciones Mina'],[/AXO-203/i,'Estándares de implementación vehicular de Las Bambas']] as const)if(pattern.test(refs))list.push(label);
 return list;
}
