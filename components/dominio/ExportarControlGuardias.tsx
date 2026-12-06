'use client';
import {workbookXlsx,type Sheet} from '@/lib/xlsx-inventario';
export function ExportarControlGuardias({sheets,filename}:{sheets:Sheet[];filename:string}){
 return <button className="btn-secondary print:hidden" type="button" onClick={()=>{const blob=new Blob([workbookXlsx(sheets)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}}>Descargar Excel</button>;
}
