export const categories={CHARLA:'Charla de inicio',SEGURIDAD:'Seguridad',SERVICIO:'Asignaciones y servicios',ROSTER:'Programación de guardias',PAUSAS:'Pausas activas',CAPACITACION:'Capacitaciones',SALUD:'Coordinación de Salud Ocupacional',RRHH:'Gestión de Recursos Humanos',MANTENIMIENTO:'Mantenimiento',COMUNICADO:'Comunicado institucional'} as const;
export type Category=keyof typeof categories;
const allowed:Record<string,readonly Category[]>={SSOMA:['SEGURIDAD','CAPACITACION'],OPERACIONES:['SERVICIO','ROSTER','PAUSAS','SEGURIDAD'],JEFE_OPERACIONES:['SERVICIO','ROSTER','PAUSAS','SEGURIDAD'],RRHH:['RRHH','CAPACITACION','ROSTER'],SALUD:['SALUD','PAUSAS'],MANTENIMIENTO:['MANTENIMIENTO'],GERENCIA:['COMUNICADO'],INSTRUCTOR:['CAPACITACION']};
export function categoriesFor(roles:readonly string[],monitor=false):Category[]{return (Object.keys(categories) as Category[]).filter(c=>c!=='CHARLA'&&(roles.includes('ADMIN')||roles.some(r=>allowed[r]?.includes(c))||(monitor&&['PAUSAS','SEGURIDAD'].includes(c))));}
// Enviar solo a hosts de servicios push conocidos, no a URLs arbitrarias ni red privada.
export function pushEndpoint(value:unknown):URL|null{
 if(typeof value!=='string'||value.length>2048)return null;
 try{const u=new URL(value);const h=u.hostname;
 if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||u.pathname==='/')return null;
 if(!(h==='fcm.googleapis.com'||h==='updates.push.services.mozilla.com'||h==='web.push.apple.com'||h.endsWith('.web.push.apple.com')||h.endsWith('.notify.windows.com')))return null;return u;}catch{return null;}
}
export function upcomingGuard(now:Date,start:Date,end:Date){return start>now&&start.getTime()-now.getTime()<=30*60000&&end>start;}
export function noticeText(c:string){return c==='CHARLA'?'Tu charla de inicio está disponible. Consulta y responde antes de iniciar actividades, en un lugar seguro.':'Tienes un aviso de '+(categories[c as Category]??'KCJ')+'. Consulta tu panel en un lugar seguro.';}
