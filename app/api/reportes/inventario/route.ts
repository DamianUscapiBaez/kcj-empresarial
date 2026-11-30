import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {contextoInventario} from '@/lib/acceso-inventario';
import {fechaHoraPeru} from '@/lib/fechas-kcj';
import {saldoAlCorte,CONDICIONES_INVENTARIO} from '@/lib/inventario-kcj';
import {inventoryXlsx,type Sheet} from '@/lib/xlsx-inventario';
import {generateInventoryPdf} from '@/lib/pdf-pausas';
import type {Prisma} from '@prisma/client';
export const runtime='nodejs';
// Normaliza valores opcionales antes de construir las hojas de Excel y PDF.
const celdas=(values:readonly (string|number|null|undefined)[]):(string|number)[]=>values.map(v=>v??'');
const dt=(x:Date|null)=>x?x.toLocaleString('es-PE',{timeZone:'America/Lima'}):'No registrado';
export async function GET(req:Request){
 const ctx=await contextoInventario(),q=new URL(req.url).searchParams,area=q.get('area')??'',type=q.get('type')??'general',format=q.get('format')??'xlsx',date=q.get('cutoff'),condition=q.get('condition')??'';
 if(!ctx.scope.general&&!ctx.scope.areas.length)return NextResponse.json({error:'No autorizado'},{status:403});
 if(area&&!ctx.scope.general&&!ctx.scope.areas.includes(area))return NextResponse.json({error:'Área no autorizada'},{status:403});
 if(!['general','stock','movements','assignments','assignments_worker','assignments_vehicle','minimum','expiry'].includes(type)||!['xlsx','pdf'].includes(format)||(condition!==''&&condition!=='__UNKNOWN__'&&!CONDICIONES_INVENTARIO.some(c=>c===condition)))return NextResponse.json({error:'Formato o reporte inválido'},{status:400});
 let cutoff:Date;try{cutoff=date?fechaHoraPeru(date,'endsAt'):new Date();if(date)cutoff.setMilliseconds(999);if(cutoff>new Date())cutoff=new Date();}catch{return NextResponse.json({error:'Fecha de corte inválida'},{status:400});}
 const where:Prisma.InventoryItemWhereInput={...(ctx.scope.general?(area?{area:area==='__SIN_AREA__'?null:area}:{}):{area:{in:area?[area]:ctx.scope.areas}}),...(condition?{condition:condition==='__UNKNOWN__'?null:condition}:{}),OR:[{createdAt:null},{createdAt:{lte:cutoff}}]};
 const {items,moves,assignments,actors}=await prisma.$transaction(async tx=>{
  const items=await tx.inventoryItem.findMany({where,orderBy:[{area:'asc'},{name:'asc'}]});
  const moves=await tx.stockMovement.findMany({where:{item:where},orderBy:[{createdAt:'asc'},{id:'asc'}]});
  const assignments=await tx.inventoryAssignment.findMany({where:{item:where,createdAt:{lte:cutoff}},orderBy:{createdAt:'asc'}});
  const actors=await tx.user.findMany({where:{id:{in:[...new Set([...moves.map(m=>m.actorId),...assignments.map(a=>a.actorId)])]}},select:{id:true,displayName:true}});
  return {items,moves,assignments,actors};
 },{isolationLevel:'RepeatableRead'});
 const byId=new Map(items.map(i=>[i.id,i])),names=new Map(actors.map(a=>[a.id,a.displayName]));
 const byItem=new Map<string,typeof moves>(),byAssignment=new Map<string,typeof moves>();for(const m of moves){const arr=byItem.get(m.itemId)??[];arr.push(m);byItem.set(m.itemId,arr);if(m.assignmentId){const a=byAssignment.get(m.assignmentId)??[];a.push(m);byAssignment.set(m.assignmentId,a);}}
 const remaining=(a:typeof assignments[number])=>a.remaining+(byAssignment.get(a.id)??[]).filter(m=>m.createdAt>cutoff&&m.kind!=='ASIGNACION').reduce((s,m)=>s+(m.assignmentQuantity??0),0);
 const assigned=new Map<string,number>();for(const a of assignments)assigned.set(a.itemId,(assigned.get(a.itemId)??0)+remaining(a));
 const reportRows=items.map(i=>{const history=byItem.get(i.id)??[],stock=saldoAlCorte(i.quantity,history.filter(m=>m.createdAt>cutoff));return {i,stock,last:history.filter(m=>m.createdAt<=cutoff).at(-1)?.createdAt??null};}).filter(({i,stock})=>type==='minimum'?i.minimum>0&&stock<i.minimum:type==='expiry'?!!i.expiresAt&&i.expiresAt.getTime()<=cutoff.getTime()+30*86400000:true);
 const sheets:Sheet[]=[{name:'Datos del reporte',rows:[['Campo','Detalle'],['Empresa','KCJ PERÚ S.A.C.'],['Área',area==='__SIN_AREA__'?'Sin clasificar':area||'Todas las áreas autorizadas'],['Corte',dt(cutoff)],['Estado actual',condition==='__UNKNOWN__'?'Por verificar':condition||'Todos'],['Emisión',dt(new Date())],['Responsable',ctx.user.displayName],['Alcance histórico','Saldos reconstruidos con movimientos registrados; área, características, ubicación, mínimo y vencimiento corresponden a la ficha actual. Alta antigua sin fecha: no se certifica saldo histórico anterior a registros disponibles.'],['Vencimiento','Próxima fecha registrada manualmente; no corresponde a un control por lote.'],['Precios','No incluidos']]}];
 if(['general','stock','minimum','expiry'].includes(type))sheets.push({name:'Existencias',rows:[['Código','Artículo','Área actual','Categoría','Marca','Modelo','Unidad','Disponible al corte','Asignado al corte','Total disponible y asignado','Mínimo actual','Estado actual','Ubicación actual','Vencimiento registrado','Último movimiento al corte','Alta','Observaciones'],...reportRows.map(({i,stock,last})=>celdas([i.sku,i.name,i.area??'Sin clasificar',i.category??'',i.brand??'',i.model??'',i.unit,stock,assigned.get(i.id)??0,stock+(assigned.get(i.id)??0),i.minimum,i.condition??'Por verificar',i.location??'',dt(i.expiresAt),dt(last),dt(i.createdAt),i.notes??'']))]});
 if(['general','assignments','assignments_worker','assignments_vehicle'].includes(type))sheets.push({name:'Asignaciones',rows:[['ID','Código','Artículo','Área','Destino','Tipo','Unidad','Entregado','Pendiente al corte','Estado al entregar','Fecha','Usuario','Motivo'],...assignments.filter(a=>type==='assignments_worker'?!!a.workerId:type==='assignments_vehicle'?!!a.vehicleId:true).map(a=>celdas([a.id,byId.get(a.itemId)?.sku??'',byId.get(a.itemId)?.name??'',a.area,a.recipient,a.workerId?'Colaborador':'Vehículo',byId.get(a.itemId)?.unit??'',a.quantity,remaining(a),a.condition,dt(a.createdAt),names.get(a.actorId)??a.actorId,a.reason]))]});
 if(['general','movements'].includes(type))sheets.push({name:'Kardex',rows:[['ID','Código','Artículo','Área en movimiento','Fecha','Tipo','Variación','Saldo registrado','Cantidad asignación','ID asignación','ID traslado','Usuario','Motivo'],...moves.filter(m=>m.createdAt<=cutoff).map(m=>celdas([m.id,byId.get(m.itemId)?.sku??'',byId.get(m.itemId)?.name??'',m.areaAtMovement??'Histórico sin área',dt(m.createdAt),m.kind??'Histórico',m.delta,m.balanceAfter??'No registrado',m.assignmentQuantity??'',m.assignmentId??'',m.transferId??'',names.get(m.actorId)??m.actorId,m.reason]))]});
 const buffer=format==='pdf'?await generateInventoryPdf(sheets,ctx.user.displayName):inventoryXlsx(sheets);
 await prisma.auditLog.create({data:{userId:ctx.user.id,entity:'Report',entityId:'inventario',action:'EXPORTAR_INVENTARIO',payload:{type,format,area,condition,cutoff:cutoff.toISOString(),rows:sheets.reduce((n,s)=>n+s.rows.length-1,0)}}});
 return new NextResponse(new Uint8Array(buffer),{headers:{'Content-Type':format==='pdf'?'application/pdf':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Content-Disposition':`attachment; filename="KCJ_inventario_${type}.${format}"`,'Cache-Control':'no-store'}});
}
