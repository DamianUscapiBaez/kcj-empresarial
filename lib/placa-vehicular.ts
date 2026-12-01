/** Equivalencia sin guiones ni espacios ASCII. No descarta otros caracteres. */
export function clavePlaca(valor:string):string {
 return valor.replace(/[\t\n\r\f\v -]/g,'').toUpperCase();
}
export function placaRegistro(valor:string):string {
 const clave=clavePlaca(valor);
 if(!/^[A-Z0-9]{5,12}$/.test(clave)||!/^[-A-Za-z0-9\t\n\r\f\v ]+$/.test(valor))throw new Error('Placa inválida. Ingresa entre 5 y 12 letras o números, con o sin guion.');
 return clave.length===6?`${clave.slice(0,3)}-${clave.slice(3)}`:clave;
}
