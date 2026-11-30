'use server';
import {randomUUID} from 'node:crypto';
import {revalidatePath} from 'next/cache';
import {Prisma} from '@prisma/client';
import {prisma} from '@/lib/prisma';
import {contextoInventario} from '@/lib/acceso-inventario';
import {field,optionalField} from '@/lib/form';
import {validarUnidadMedidaKCJ} from '@/lib/unidades-medida';
import {CATEGORIAS_INVENTARIO,CONDICIONES_INVENTARIO,identidadArticulo,exigirAreaInventario,cantidadInventario,saldoInventario} from '@/lib/inventario-kcj';
type Tx=Prisma.TransactionClient;
type Item=Prisma.InventoryItemGetPayload<{}>;
const sku=()=>`INV-${randomUUID().toUpperCase()}`;
const refresh=()=>{revalidatePath('/dashboard/almacen');revalidatePath('/dashboard/mis-asignaciones');};
function choice<T extends string>(v:string,options:readonly T[]):T{if(!options.includes(v as T))throw new Error('Opción de inventario inválida.');return v as T;}
async function activeArea(tx:Tx,area:string){if(area.toLowerCase()==='conductor'||!await tx.workArea.findFirst({where:{name:area,active:true}}))throw new Error('Área de trabajo no disponible.');}
async function audit(tx:Tx,userId:string,id:string,action:string,payload:Prisma.InputJsonObject){await tx.auditLog.create({data:{userId,entity:'InventoryItem',entityId:id,action,payload}});}
async function movement(tx:Tx,item:Item,actorId:string,delta:number,kind:string,reason:string,links:{assignmentId?:string;assignmentQuantity?:number;transferId?:string}={}){
 const balanceAfter=saldoInventario(item.quantity,delta);
 const changed=await tx.inventoryItem.updateMany({where:{id:item.id,quantity:item.quantity},data:{quantity:balanceAfter}});
 if(changed.count!==1)throw new Error('Existencia modificada simultáneamente. Actualiza la pantalla.');
 const m=await tx.stockMovement.create({data:{itemId:item.id,actorId,delta,kind,reason,areaAtMovement:item.area,balanceAfter,...links}});
 await audit(tx,actorId,item.id,kind,{movementId:m.id,delta,balanceAfter,reason,...links});
}
function metadata(form:FormData){return {name:field(form,'name',2,150),unit:validarUnidadMedidaKCJ(field(form,'unit',1,30)),category:choice(field(form,'category'),CATEGORIAS_INVENTARIO),brand:optionalField(form,'brand',100),model:optionalField(form,'model',150)};}
function details(form:FormData){const day=optionalField(form,'expiresAt',10);const expiresAt=day?new Date(`${day}T12:00:00-05:00`):null;if(day&&(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!expiresAt||!Number.isFinite(expiresAt.getTime())||expiresAt.toISOString().slice(0,10)!==day))throw new Error('Fecha de vencimiento inválida.');return {expiresAt,location:optionalField(form,'location',150),condition:choice(field(form,'condition'),CONDICIONES_INVENTARIO),minimum:cantidadInventario(form.get('minimum'),0),notes:optionalField(form,'notes',500)};}
export async function crearArticulo(form:FormData){
 const ctx=await contextoInventario(),area=field(form,'area');exigirAreaInventario(ctx.scope,area);
 const data=metadata(form),extra=details(form),catalogKey=identidadArticulo(data),initial=cantidadInventario(form.get('initial'),0);
 if(extra.condition==='Dado de baja'&&initial>0)throw new Error('No se puede registrar stock inicial de un artículo dado de baja.');
 await prisma.$transaction(async tx=>{
  await activeArea(tx,area);
  if(await tx.inventoryItem.findFirst({where:{catalogKey}}))throw new Error('Este artículo ya figura en el catálogo. Usa la opción de artículo existente para añadir existencias en tu área.');
  // Los artículos antiguos no clasificados no se fusionan ni se duplican silenciosamente.
  const legacy=await tx.inventoryItem.findMany({where:{catalogKey:null},select:{name:true,unit:true}});
  if(legacy.some(x=>identidadArticulo(x)===identidadArticulo({name:data.name,unit:data.unit})))throw new Error('Existe un artículo antiguo con el mismo nombre y unidad. Centro de Control debe clasificarlo primero.');
  const item=await tx.inventoryItem.create({data:{...data,...extra,sku:sku(),catalogKey,area,createdAt:new Date()}});
  await audit(tx,ctx.user.id,item.id,'ALTA_ARTICULO',{area,catalogKey});
  if(initial)await movement(tx,item,ctx.user.id,initial,'INGRESO','Existencia inicial');
 },{isolationLevel:'Serializable'});refresh();
}
export async function ingresarCatalogo(form:FormData){
 const ctx=await contextoInventario(),area=field(form,'area'),key=field(form,'catalogKey'),qty=cantidadInventario(form.get('quantity')),reason=field(form,'reason',5,500);exigirAreaInventario(ctx.scope,area);
 await prisma.$transaction(async tx=>{
  await activeArea(tx,area);
  const source=await tx.inventoryItem.findFirstOrThrow({where:{catalogKey:key}});
  if(!source.catalogKey)throw new Error('Artículo sin clasificar.');
  const item=await tx.inventoryItem.upsert({where:{area_catalogKey:{area,catalogKey:key}},update:{},create:{sku:sku(),name:source.name,unit:source.unit,category:source.category,brand:source.brand,model:source.model,area,catalogKey:key,createdAt:new Date(),condition:null}});
  if(item.condition==='Dado de baja')throw new Error('Artículo dado de baja.');
  await movement(tx,item,ctx.user.id,qty,'INGRESO',reason);
 },{isolationLevel:'Serializable'});refresh();
}
export async function clasificarArticulo(form:FormData){
 const ctx=await contextoInventario();if(!ctx.scope.admin)throw new Error('Solo Centro de Control clasifica registros anteriores.');
 const id=field(form,'itemId'),area=field(form,'area'),data=metadata(form),extra=details(form),key=identidadArticulo(data),reason=field(form,'reason',5,500);exigirAreaInventario(ctx.scope,area);
 await prisma.$transaction(async tx=>{
  await activeArea(tx,area);const item=await tx.inventoryItem.findUniqueOrThrow({where:{id}});
  if(item.area||item.catalogKey)throw new Error('Este registro ya fue clasificado.');
  if(extra.condition==='Dado de baja'&&item.quantity>0)throw new Error('No se puede clasificar como dado de baja un saldo existente.');
  if(await tx.inventoryItem.findFirst({where:{area,catalogKey:key}}))throw new Error('Ya existe este artículo en el área. No se fusionarán existencias automáticamente.');
  await tx.inventoryItem.update({where:{id},data:{...data,...extra,area,catalogKey:key}});
  await audit(tx,ctx.user.id,id,'CLASIFICAR_HISTORICO',{area,reason,previous:{name:item.name,unit:item.unit,sku:item.sku,quantity:item.quantity}});
 },{isolationLevel:'Serializable'});refresh();
}
export async function editarArticulo(form:FormData){
 const ctx=await contextoInventario(),id=field(form,'itemId'),extra=details(form),reason=field(form,'reason',5,500);
 await prisma.$transaction(async tx=>{const item=await tx.inventoryItem.findUniqueOrThrow({where:{id}});exigirAreaInventario(ctx.scope,item.area);if(!item.area)throw new Error('Clasifica el registro primero.');if(extra.condition==='Dado de baja'&&(item.quantity>0||await tx.inventoryAssignment.count({where:{itemId:id,remaining:{gt:0}}})))throw new Error('Registra primero la baja de existencias y la resolución de asignaciones.');await tx.inventoryItem.update({where:{id},data:extra});await audit(tx,ctx.user.id,id,'EDITAR_INVENTARIO',{reason,previous:{location:item.location,condition:item.condition,minimum:item.minimum,notes:item.notes,expiresAt:item.expiresAt?.toISOString()??null},next:{...extra,expiresAt:extra.expiresAt?.toISOString()??null}});},{isolationLevel:'Serializable'});refresh();
}
export async function moverArticulo(form:FormData){
 const ctx=await contextoInventario(),id=field(form,'itemId'),kind=choice(field(form,'kind'),['INGRESO','SALIDA','CONSUMO','AJUSTE_POSITIVO','AJUSTE_NEGATIVO','BAJA'] as const),qty=cantidadInventario(form.get('quantity')),reason=field(form,'reason',5,500);
 await prisma.$transaction(async tx=>{const item=await tx.inventoryItem.findUniqueOrThrow({where:{id}});exigirAreaInventario(ctx.scope,item.area);if(!item.area)throw new Error('Clasifica el registro primero.');if(item.condition==='Dado de baja')throw new Error('Artículo dado de baja.');await movement(tx,item,ctx.user.id,['INGRESO','AJUSTE_POSITIVO'].includes(kind)?qty:-qty,kind,reason);},{isolationLevel:'Serializable'});refresh();
}
export async function transferirArticulo(form:FormData){
 const ctx=await contextoInventario();if(!ctx.scope.admin)throw new Error('Transferencias entre áreas: autorización de Centro de Control.');
 const id=field(form,'itemId'),area=field(form,'area'),qty=cantidadInventario(form.get('quantity')),reason=field(form,'reason',5,500);exigirAreaInventario(ctx.scope,area);
 await prisma.$transaction(async tx=>{const source=await tx.inventoryItem.findUniqueOrThrow({where:{id}});if(!source.area||!source.catalogKey||source.area===area||source.condition==='Dado de baja')throw new Error('Origen o destino inválido.');await activeArea(tx,area);const target=await tx.inventoryItem.upsert({where:{area_catalogKey:{area,catalogKey:source.catalogKey}},update:{},create:{sku:sku(),name:source.name,unit:source.unit,category:source.category,brand:source.brand,model:source.model,area,catalogKey:source.catalogKey,condition:source.condition,createdAt:new Date()}});if(target.condition==='Dado de baja')throw new Error('Destino dado de baja.');const transferId=randomUUID();await movement(tx,source,ctx.user.id,-qty,'TRASLADO_SALIDA',reason,{transferId});await movement(tx,target,ctx.user.id,qty,'TRASLADO_INGRESO',reason,{transferId});},{isolationLevel:'Serializable'});refresh();
}
export async function asignarArticulo(form:FormData){
 const ctx=await contextoInventario(),id=field(form,'itemId'),qty=cantidadInventario(form.get('quantity')),reason=field(form,'reason',5,500),condition=choice(field(form,'condition'),CONDICIONES_INVENTARIO.filter(c=>c!=='Dado de baja')),workerId=optionalField(form,'workerId'),vehicleId=optionalField(form,'vehicleId');
 if(Boolean(workerId)===Boolean(vehicleId))throw new Error('Elige un solo destino: colaborador o vehículo.');
 await prisma.$transaction(async tx=>{const item=await tx.inventoryItem.findUniqueOrThrow({where:{id}});exigirAreaInventario(ctx.scope,item.area);if(!item.area||item.condition==='Dado de baja')throw new Error('Artículo no disponible.');const recipient=workerId?(await tx.worker.findFirstOrThrow({where:{id:workerId,active:true},select:{name:true}})).name:(await tx.vehicle.findFirstOrThrow({where:{id:vehicleId!,active:true},select:{plate:true,code:true}})).plate;const assignment=await tx.inventoryAssignment.create({data:{itemId:id,workerId,vehicleId,recipient,area:item.area,quantity:qty,remaining:qty,condition,reason,actorId:ctx.user.id}});await movement(tx,item,ctx.user.id,-qty,'ASIGNACION',reason,{assignmentId:assignment.id,assignmentQuantity:qty});},{isolationLevel:'Serializable'});refresh();
}
export async function cerrarAsignacion(form:FormData){
 const ctx=await contextoInventario(),id=field(form,'assignmentId'),qty=cantidadInventario(form.get('quantity')),reason=field(form,'reason',5,500),kind=choice(field(form,'kind'),['DEVOLUCION','CONSUMO_ASIGNADO','BAJA_ASIGNADA'] as const);
 await prisma.$transaction(async tx=>{const a=await tx.inventoryAssignment.findUniqueOrThrow({where:{id},include:{item:true}});exigirAreaInventario(ctx.scope,a.area);if(qty>a.remaining)throw new Error('Cantidad superior a la asignación pendiente.');if(kind==='DEVOLUCION'&&a.item.condition==='Dado de baja')throw new Error('Artículo dado de baja.');const changed=await tx.inventoryAssignment.updateMany({where:{id,remaining:a.remaining},data:{remaining:{decrement:qty}}});if(changed.count!==1)throw new Error('Asignación modificada simultáneamente.');await movement(tx,a.item,ctx.user.id,kind==='DEVOLUCION'?qty:0,kind,reason,{assignmentId:id,assignmentQuantity:qty});await audit(tx,ctx.user.id,a.itemId,'RESOLVER_ASIGNACION',{assignmentId:id,quantity:qty,kind,reason});},{isolationLevel:'Serializable'});refresh();
}
