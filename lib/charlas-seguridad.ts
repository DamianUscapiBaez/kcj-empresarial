export type TalkQuestion={statement:string; options:string[]; correct:number; explanation:string};
export function peruDay(now:Date){return new Date(now.getTime()-5*3600000).toISOString().slice(0,10);}
export function validTalkDay(day:string){return /^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day&&day>='2026-11-26'&&day<='2027-12-31';}
export function questionsFrom(raw:unknown):TalkQuestion[]{
 if(!Array.isArray(raw)||raw.length!==2)throw new Error('Se requieren exactamente dos preguntas.');
 return raw.map((x)=>{
  if(!x||typeof x!=='object'||typeof x.statement!=='string'||x.statement.trim().length<12||x.statement.length>1000||!Array.isArray(x.options)||x.options.length!==3||x.options.some((o:unknown)=>typeof o!=='string'||o.trim().length<3||o.length>500)||new Set(x.options.map((o:string)=>o.trim().toLowerCase())).size!==3||!Number.isInteger(x.correct)||x.correct<0||x.correct>2||typeof x.explanation!=='string'||x.explanation.trim().length<15||x.explanation.length>2000)throw new Error('Pregunta incompleta o inválida.');
  return {statement:x.statement,options:x.options,correct:x.correct,explanation:x.explanation};
 });
}
export function gradeTalk(questions:TalkQuestion[],answers:number[]){if(answers.length!==2||answers.some(x=>!Number.isInteger(x)||x<0||x>2))throw new Error('Responda ambas preguntas.');return questions.reduce((n,q,i)=>n+(q.correct===answers[i]?10:0),0);}

/** Compara contenido educativo completo; las preguntas también forman parte de la versión. */
export type TalkEducationalContent={title:string;content:string;references:string;questions:unknown};
export function sameTalkContent(a:TalkEducationalContent,b:TalkEducationalContent){
 return a.title===b.title&&a.content===b.content&&a.references===b.references&&JSON.stringify(questionsFrom(a.questions))===JSON.stringify(questionsFrom(b.questions));
}
export function checkDraftVersion(row:{version:number;approvedAt:Date|null;withdrawnAt:Date|null;publicationAuthorizedAt:Date|null}|null,expectedVersion:number){
 if(!Number.isSafeInteger(expectedVersion)||expectedVersion<0)throw new Error('Versión de borrador inválida.');
 if(row?.approvedAt||row?.withdrawnAt||row?.publicationAuthorizedAt)throw new Error('No se puede modificar una charla aprobada, autorizada o retirada.');
 if((row?.version??0)!==expectedVersion)throw new Error('El borrador cambió. Actualiza la pantalla antes de guardar.');
}

/** El lote sólo puede autorizar días del calendario actual o futuros. */
export function checkTalkPublicationRange(from:string,to:string,today:string){
 if(!validTalkDay(from)||!validTalkDay(to)||from>to||from<today)throw new Error('Seleccione un periodo válido, sin fechas pasadas.');
 return {from,to};
}

/** Los estados del informe describen evidencia disponible, nunca asistencia supuesta. */
export function talkReadingStatus(input:{now:Date;day:string;rosters:readonly {kind:string;startsAt:Date;endsAt:Date}[];score?:number;published:boolean;showAbsences:boolean}){
 const {now,day,rosters,score,published,showAbsences}=input;
 if(score!==undefined)return 'COMPLETADO · '+String(score).padStart(2,'0');
 const guardias=rosters.filter(r=>r.kind==='GUARDIA');
 if(!guardias.length)return rosters.length?(showAbsences?[...new Set(rosters.map(r=>r.kind))].join(' / '):'SIN GUARDIA'):'NO ASIGNADO';
 if(day>peruDay(now)||guardias.every(r=>r.startsAt>now))return published?'PROGRAMADO · PENDIENTE DE INICIO':'PROGRAMADO · SIN CONTENIDO AUTORIZADO';
 if(!published)return 'SIN CONTENIDO PUBLICADO';
 if(day===peruDay(now)&&guardias.some(r=>r.endsAt>now))return 'PENDIENTE DE LECTURA';
 return 'SIN LECTURA REGISTRADA · REQUIERE VERIFICACIÓN';
}

/** Participación individual: no depende del cargo ni crea asistencia laboral. */
export type TalkParticipation='OBLIGATORIA'|'VOLUNTARIA'|'SIN_JORNADA_VERIFICADA';
export function canReadPersonalTalk(workerId:string|null|undefined,roles:readonly string[]){return !!workerId&&roles.some(r=>r!=='PROPIETARIO');}
export type TalkRosterEvidence={id:string;kind:string;startsAt:Date;endsAt:Date};
export type TalkTimesheetEvidence={id:string;startsAt:Date;endsAt:Date};
export function classifyTalkParticipation(now:Date,rosters:readonly TalkRosterEvidence[],timesheets:readonly TalkTimesheetEvidence[]){
 const active=rosters.filter(r=>r.startsAt<=now&&r.endsAt>now);
 const guardia=active.find(r=>r.kind==='GUARDIA');const absence=active.find(r=>r.kind!=='GUARDIA');
 const tareo=timesheets.find(t=>t.startsAt<=now&&t.endsAt>now);
 if(active.some(r=>r.kind==='TRASLADO')||absence&&(guardia||tareo))return {participation:'SIN_JORNADA_VERIFICADA' as const,rosterId:null,timesheetId:null};
 if(guardia||tareo)return {participation:'OBLIGATORIA' as const,rosterId:guardia?.id??null,timesheetId:tareo?.id??null};
 if(rosters.some(r=>r.kind==='TRASLADO')&&!guardia&&!tareo)return {participation:'SIN_JORNADA_VERIFICADA' as const,rosterId:null,timesheetId:null};
 if(rosters.length)return {participation:'VOLUNTARIA' as const,rosterId:absence?.id??null,timesheetId:null};
 return {participation:'SIN_JORNADA_VERIFICADA' as const,rosterId:null,timesheetId:null};
}
export function participationLabel(mode:string){return mode==='OBLIGATORIA'?'Durante jornada · obligatoria':mode==='VOLUNTARIA'?'Fuera de jornada · voluntaria':mode==='HISTORICA_GUARDIA'?'Histórica · guardia registrada':'Jornada sin verificar';}
/** Sólo lecturas realizadas durante jornada acreditada entran al cumplimiento obligatorio. */
export function countsAsRequiredReading(mode:string|undefined){return mode==='OBLIGATORIA'||mode==='HISTORICA_GUARDIA';}
/** Clasificación del día para reporte, distinta de la situación al responder. */
export function dailyTalkDuty(rosters:readonly TalkRosterEvidence[],timesheets:readonly TalkTimesheetEvidence[]){
 const periods=[...rosters.filter(r=>r.kind==='GUARDIA'),...timesheets];
 const absences=rosters.filter(r=>r.kind!=='GUARDIA');
 if(periods.some(p=>absences.some(a=>a.startsAt<p.endsAt&&a.endsAt>p.startsAt)))return 'SIN_JORNADA_VERIFICADA';
 return periods.length?'OBLIGATORIA':rosters.some(r=>r.kind==='TRASLADO')?'SIN_JORNADA_VERIFICADA':absences.length?'VOLUNTARIA':'SIN_JORNADA_VERIFICADA';
}
export function dailyTalkStatus(input:{now:Date;day:string;rosters:readonly TalkRosterEvidence[];timesheets:readonly TalkTimesheetEvidence[];reading?:{score:number;participation:string};published:boolean;showAbsences:boolean}){
 const {now,day,rosters,timesheets,reading,published,showAbsences}=input;
 const duty=dailyTalkDuty(rosters,timesheets);
 if(reading)return `COMPLETADO · ${String(reading.score).padStart(2,'0')} · ${participationLabel(reading.participation)}${duty==='OBLIGATORIA'&&!countsAsRequiredReading(reading.participation)?' · verificar jornada, sin repetir evaluación':''}`;
 if(duty==='SIN_JORNADA_VERIFICADA')return 'JORNADA SIN VERIFICAR · SIN LECTURA';
 if(duty==='VOLUNTARIA')return (showAbsences?[...new Set(rosters.map(r=>r.kind))].join(' / '):'FUERA DE JORNADA')+' · SIN LECTURA VOLUNTARIA';
 return talkReadingStatus({now,day,rosters:[...rosters,...timesheets.map(t=>({...t,kind:'GUARDIA'}))],published,showAbsences});
}

/** Inicio de difusión diaria autorizado para el banco educativo. Las fechas anteriores son archivo. */
export const TALK_AUTO_START='2026-11-29';
export const TALK_AUTO_END='2027-12-31';
export const TALK_AUTO_MODE='AUTOMATICA_BANCO';
export function isAutoTalkDay(day:string){return validTalkDay(day)&&day>=TALK_AUTO_START&&day<=TALK_AUTO_END;}
export type TalkPublicationState={day:string;approvedAt:Date|null;withdrawnAt:Date|null;publicationAuthorizedAt:Date|null;publicationMode:string|null};
export function isTalkVisible(row:TalkPublicationState|null|undefined,now:Date){
 return !!row&&!row.withdrawnAt&&row.day<=peruDay(now)&&!!row.publicationAuthorizedAt&&row.publicationAuthorizedAt<=now&&(!!row.approvedAt||(isAutoTalkDay(row.day)&&row.publicationMode===TALK_AUTO_MODE));
}
export function canAutoPublishTalk(day:string,today:string,row:TalkPublicationState|null,exactBank:boolean){
 return isAutoTalkDay(day)&&day===today&&(!row||(!row.withdrawnAt&&!row.publicationAuthorizedAt&&(!!row.approvedAt||exactBank)));
}
export function talkPublicationLabel(row:TalkPublicationState|null|undefined,day:string,now:Date){
 if(row?.withdrawnAt)return 'RETIRADA';
 if(isTalkVisible(row,now))return row?.approvedAt?'PUBLICADA · REVISADA TÉCNICAMENTE':'PUBLICADA AUTOMÁTICAMENTE · REVISIÓN SSOMA PENDIENTE';
 if(day<TALK_AUTO_START)return 'ARCHIVO · SIN OBLIGACIÓN RETROACTIVA';
 if(day>peruDay(now))return 'PROGRAMADA'+(row?.approvedAt?' · REVISADA TÉCNICAMENTE':' · REVISIÓN PENDIENTE');
 if(day===peruDay(now))return 'PENDIENTE DE PUBLICACIÓN · VERIFICAR';
 return 'SIN PUBLICACIÓN REGISTRADA';
}

/** Aviso personal calculado desde la publicación real y la respuesta única, no desde asistencia supuesta. */
export function personalTalkAlert(row:TalkPublicationState|null|undefined,now:Date,hasReading:boolean,participation:TalkParticipation){
 if(!row||row.day!==peruDay(now)||!isTalkVisible(row,now)||hasReading)return null;
 return participation;
}
