import {dniCuentaInicial,nombreNormalizado} from './cuentas-por-area.ts';
/** La titularidad se confirma expresamente por Centro de Control; nunca por nombre solamente. */
export function validarTitularidadColaborador(document:string,name:string,owner:{document:string;name:string}){
 if(dniCuentaInicial(document)!==owner.document||nombreNormalizado(name)!==nombreNormalizado(owner.name))throw new Error('El DNI o el nombre no coincide con la ficha de propietario. Revisa la identidad antes de vincular.');
}
export function validarCuentaPropietarioReutilizable(account:{role:string;workerId:string|null;active:boolean;mustChangePassword:boolean;grants:{role:string}[]}){
 if(account.role!=='PROPIETARIO'||account.workerId||!account.active||account.mustChangePassword||account.grants.some(g=>g.role!=='PROPIETARIO'))throw new Error('La cuenta de propietario requiere revisión de Centro de Control antes de vincularla. No se creará otra cuenta.');
}
