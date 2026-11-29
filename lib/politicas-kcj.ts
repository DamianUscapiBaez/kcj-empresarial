export const TIPOS_DOCUMENTO_INSTITUCIONAL = ['Política','RIT','RISST','Misión, visión y valores','Organigrama','Línea de mando','Comité de Seguridad','Directorio institucional','Procedimiento o estándar','Información institucional'] as const;
export function puedeGestionarPoliticas(roles:readonly string[],areas:readonly (string|null|undefined)[]):boolean{
 const admin=areas.some(a=>a?.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()==='administracion');
 return roles.includes('ADMIN')||roles.includes('SSOMA')||(roles.includes('COLABORADOR')&&admin);
}
export function puedeConsultarInstitucional(roles:readonly string[],proveedorAutorizado:boolean,publicado:boolean):boolean{
 return publicado&&roles.length>0&&(!roles.includes('PROPIETARIO')||proveedorAutorizado);
}
export function fechaInstitucional(value:string):boolean{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const date=new Date(value+'T00:00:00Z');return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;
}
export function cabeceraPdf(bytes:Uint8Array):boolean{return bytes.length>=5&&String.fromCharCode(...bytes.slice(0,5))==='%PDF-';}
