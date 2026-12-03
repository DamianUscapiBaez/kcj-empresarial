export type PreguntaImportada={statement:string;optionA:string;optionB:string;optionC:string;optionD:string;correctOption:string};
export const clavePregunta=(s:string)=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('es-PE');
/** Filas de Excel pegadas como TSV; no transforma el texto académico. No admite celdas multilínea. */
export function leerPreguntasTSV(text:string):PreguntaImportada[]{
 if(text.length>350000)throw new Error('El lote supera el tamaño permitido.');
 const lines=text.replace(/^\uFEFF/,'').split(/\r?\n/).filter(x=>x.trim());
 if(lines[0]?.split('\t')[0]?.trim().toLocaleLowerCase('es-PE')==='pregunta')lines.shift();
 if(!lines.length||lines.length>200)throw new Error('Pega entre 1 y 200 preguntas por lote.');
 const keys=new Set<string>();
 return lines.map((line,i)=>{const c=line.split('\t').map(s=>s.trim());if(c.length!==6)throw new Error(`Fila ${i+1}: deben existir seis columnas.`);
 const [statement,optionA,optionB,optionC,optionD,raw]=c;const correctOption=raw.toUpperCase();
 if(statement.length<8||statement.length>1500||c.slice(1,5).some(x=>!x||x.length>700)||!['A','B','C','D'].includes(correctOption))throw new Error(`Fila ${i+1}: verifica pregunta, alternativas y respuesta A–D.`);
 const key=clavePregunta(statement);if(keys.has(key))throw new Error(`Fila ${i+1}: pregunta repetida en el lote.`);keys.add(key);
 return {statement,optionA,optionB,optionC,optionD,correctOption};});
}
