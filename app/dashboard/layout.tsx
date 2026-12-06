import {categoriesFor} from '@/lib/notificaciones-reglas';
import {AlertaCharlaDiaria} from '@/components/dominio/AlertaCharlaDiaria';
import {prisma} from '@/lib/prisma';
import {cumpleHoy,hoyPeru} from '@/lib/cumpleanos-kcj';
import {errorEstructuraPrisma} from '@/lib/colaboradores-compat';
import {canReadPersonalTalk} from '@/lib/charlas-seguridad';
import {consultaMonitoreo} from '@/lib/acceso-charlas';
import {ThemeToggle} from "@/components/ui/ThemeToggle";
import {rolesActivos} from "@/lib/permisos-kcj";
import {panelActual} from "@/lib/panel-sesion";
import {panelesDisponibles,rolesParaPanel,nombrePanel,identidadPanel} from "@/lib/paneles-kcj";
import {redirect} from "next/navigation";
import Link from "next/link";
import {requireUser} from "@/lib/auth";
import {navigationForRole} from "@/lib/navegacion-kcj";
import {logout} from "@/app/actions-auth";
import {KcjLogo} from "@/components/ui/KcjLogo";
import {NavigationGroup} from "@/components/ui/NavigationGroup";
import {MobileNavigation} from "@/components/ui/MobileNavigation";
import {UIIcon} from "@/components/ui/ModuleIcon";

type Sections = ReturnType<typeof navigationForRole>;
function Navigation({sections,showRutina,showCharlas,showRoster,showMiCharla,showMisAsignaciones,showCumpleanos,showMiCalendario}:{sections:Sections;showRutina:boolean;showCharlas:boolean;showRoster:boolean;showMiCharla:boolean;showMisAsignaciones:boolean;showCumpleanos:boolean;showMiCalendario:boolean}){
 return <nav aria-label="Navegación de procesos KCJ" className="space-y-2">
  <Link href="/dashboard" className="kcj-focus flex items-center gap-3 rounded-xl border border-kcj-border bg-white/70 px-3 py-3 text-sm font-semibold text-kcj-charcoal transition hover:bg-white/90">
   <UIIcon name="dashboard" size={19}/><span className="flex-1">Panel general</span><UIIcon name="arrow" size={14} className="text-kcj-muted"/>
  </Link>
  <Link href="/dashboard/nuestra-empresa" className="kcj-focus block rounded-xl border border-kcj-border px-3 py-3 text-sm font-bold">Nuestra Empresa</Link>
  {showCumpleanos&&<Link href="/dashboard/cumpleanos" className="kcj-focus block rounded-xl border border-kcj-border px-3 py-3 text-sm font-bold">Cumpleaños de colaboradores</Link>}
  {showMiCalendario&&<Link href="/dashboard/mis-guardias" className="kcj-focus block rounded-xl border border-kcj-border px-3 py-3 text-sm font-bold">Mi calendario</Link>}
  {showRoster&&<Link href="/dashboard/calendario-roster" className="kcj-focus block rounded-xl border border-kcj-border px-3 py-3 text-sm font-bold">Calendario ROSTER</Link>}
  {showRutina&&<Link href="/dashboard/inspeccion-rutina" className="kcj-focus block rounded-xl border border-kcj-border px-3 py-3 text-sm font-bold">Checklist digital de rutina</Link>}
  {showMisAsignaciones&&<Link href="/dashboard/mis-asignaciones" className="kcj-focus block rounded-xl border border-kcj-border px-3 py-3 text-sm font-bold">Mis implementos asignados</Link>}
  {showMiCharla&&<Link href="/dashboard/charlas-seguridad/mi-charla" className="kcj-focus block rounded-xl border border-kcj-border px-3 py-3 text-sm font-bold">Mi charla de seguridad</Link>}
  {showCharlas&&<Link href="/dashboard/charlas-seguridad" className="kcj-focus block rounded-xl border border-kcj-border px-3 py-3 text-sm font-bold">Gestión de charlas de seguridad</Link>}
  {sections.map((section,index)=><NavigationGroup key={section.title} title={section.title}
   modules={section.modules} showPausas={section.showPausas} initiallyOpen={index===0}/>)}
 </nav>;
}
function SignOut(){return <form action={logout}><button type="submit" className="kcj-focus flex items-center gap-2 rounded-xl border border-kcj-border px-3.5 py-2 text-xs font-semibold text-kcj-charcoal transition hover:border-kcj-red hover:text-kcj-red"><UIIcon name="logout" size={16}/>Cerrar sesión</button></form>;}
export default async function DashboardLayout({children}:{children:React.ReactNode}){
 const user=await requireUser();
 if(user.role==="PROPIETARIO"&&user.mustChangePassword)redirect("/cambiar-clave");
 const panel=await panelActual(user);
 if(!panel)redirect("/seleccionar-panel");
 const dual=panelesDisponibles(user).length>1;
 const baseSections=navigationForRole(rolesParaPanel(user,panel));
 const sections=(panel==="conductor"?navigationForRole(["CONDUCTOR"]):baseSections)
  .map(s=>({...s,modules:s.modules.filter(m=>m.slug!=="roster"&&!(panel!=="conductor"&&dual&&m.slug==="connect"))}))
  .filter(s=>s.modules.length>0||s.showPausas);
 const currentRoles=rolesParaPanel(user,panel);
 const showRoster=currentRoles.some(r=>["ADMIN","OPERACIONES","JEFE_OPERACIONES","RRHH","SSOMA","MANTENIMIENTO","GERENCIA","SALUD"].includes(r));
 const showRutina=currentRoles.some(r=>["ADMIN","OPERACIONES","JEFE_OPERACIONES"].includes(r));
 const showCharlas=currentRoles.some(r=>["SSOMA","OPERACIONES","JEFE_OPERACIONES","GERENCIA","ADMIN"].includes(r))||await consultaMonitoreo(currentRoles,user.workerId);
 const showMiCharla=canReadPersonalTalk(user.workerId,currentRoles);
 const showMiCalendario=!!user.workerId&&currentRoles.some(r=>r!=='PROPIETARIO');
 const showCumpleanos=currentRoles.some(r=>['ADMIN','RRHH','GERENCIA'].includes(r));
 let saludo=false;if(showMiCalendario){try{const own=await prisma.worker.findUnique({where:{id:user.workerId!},select:{birthDate:true}});saludo=cumpleHoy(own?.birthDate??null,hoyPeru());}catch(e){if(!errorEstructuraPrisma(e))console.error('[KCJ] Consulta de cumpleaños no disponible');}}
 const identity=identidadPanel(user,panel);
 return <div className="kcj-shell min-h-screen xl:grid xl:grid-cols-[260px_minmax(0,1fr)]">
  <aside className="hidden xl:sticky xl:top-0 xl:flex xl:h-screen xl:flex-col xl:overflow-y-auto border-r border-kcj-border bg-kcj-sidebar text-kcj-charcoal">
   <div className="border-b border-kcj-border px-5 pb-6 pt-6">
    <Link href="/dashboard" className="kcj-focus inline-block rounded-xl"><KcjLogo/></Link>
    <p className="mt-4 text-[15px] font-black tracking-[.09em] text-kcj-charcoal">KCJ CONTROL</p>
    <p className="mt-1 text-[11px] tracking-wide text-[#596774]">{panel==="conductor"?"PANEL CONDUCTOR · KCJ CONNECT":`PANEL ${nombrePanel(panel).toUpperCase()}`}</p>
   </div>
   <div className="flex-1 px-3 py-5"><Navigation sections={sections} showRutina={showRutina} showCharlas={showCharlas} showRoster={showRoster} showMiCharla={showMiCharla} showMisAsignaciones={!!user.workerId&&currentRoles.some(r=>["ADMIN","RRHH","OPERACIONES","JEFE_OPERACIONES","ALMACEN"].includes(r))} showCumpleanos={showCumpleanos} showMiCalendario={showMiCalendario}/>{dual&&<Link href="/seleccionar-panel" className="kcj-focus mt-5 flex items-center justify-center rounded-xl border border-kcj-border bg-white px-4 py-3 text-sm font-bold text-kcj-charcoal hover:border-kcj-red">Cambiar de área / panel</Link>}</div>
   <div className="border-t border-kcj-border px-5 py-4">
    <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-700"/><p className="text-xs font-medium text-[#46545F]">Entorno de trabajo KCJ</p></div>
    <p className="mt-2 text-[11px] text-[#596774]">Acceso y funciones según permisos</p>
    <Link href="/dashboard/acerca-del-sistema" className="kcj-focus mt-3 inline-block text-xs font-semibold text-kcj-charcoal underline decoration-kcj-red/40 underline-offset-4 hover:text-kcj-red">Acerca del sistema</Link>
   </div>
  </aside>
  <div className="flex min-w-0 flex-col">
   <header className="kcj-topbar sticky top-0 z-30 border-b border-kcj-border bg-white/95 backdrop-blur-xl">
    <div className="kcj-header-inner mx-auto grid min-h-[64px] max-w-[1536px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 px-3 py-2 sm:px-5 xl:grid-cols-[auto_minmax(0,1fr)_auto] xl:px-6">
     <div className="flex min-w-0 items-center gap-3">
      <div className="xl:hidden"><KcjLogo className="kcj-header-logo"/></div>
      <div className="hidden border-l-2 border-kcj-red pl-3 xl:block">
       <p className="text-sm font-bold text-kcj-charcoal">KCJ PERÚ S.A.C.</p>
       <p className="text-xs text-slate-500">Control y gestión empresarial</p>
      </div>
     </div>
     <div className="col-start-2 row-start-1 flex min-w-0 flex-wrap items-center justify-end gap-1 sm:gap-2 xl:col-start-3">
      <ThemeToggle scope={user.id}/>
      {(showMiCharla||categoriesFor(currentRoles).length>0)&&<Link href="/dashboard/notificaciones" aria-label="Centro de notificaciones" className="kcj-focus shrink-0 rounded-lg border border-kcj-border p-2 text-xs font-bold" title="Notificaciones">🔔 <span className="hidden sm:inline">Avisos</span></Link>}
      {dual&&<Link href="/seleccionar-panel" className="kcj-focus hidden rounded-lg border border-kcj-border px-3 py-2 text-xs font-semibold text-kcj-charcoal hover:bg-kcj-redSoft xl:inline-flex">Cambiar área</Link>}
      <Link href="/cambiar-clave" className="kcj-focus hidden rounded-lg border border-kcj-border px-3 py-2 text-xs font-semibold text-kcj-charcoal hover:bg-kcj-redSoft xl:inline-flex">Cambiar mi contraseña</Link><div className="hidden xl:block"><SignOut/></div>
      <MobileNavigation>
       <Navigation sections={sections} showRutina={showRutina} showCharlas={showCharlas} showRoster={showRoster} showMiCharla={showMiCharla} showMisAsignaciones={!!user.workerId&&currentRoles.some(r=>["ADMIN","RRHH","OPERACIONES","JEFE_OPERACIONES","ALMACEN"].includes(r))} showCumpleanos={showCumpleanos} showMiCalendario={showMiCalendario}/>
       {dual&&<Link href="/seleccionar-panel" className="mt-4 block rounded-lg border border-kcj-border bg-white p-2 text-sm font-semibold text-kcj-charcoal">Cambiar de área / panel</Link>}
       <Link href="/cambiar-clave" className="mt-4 block rounded-lg border border-kcj-border bg-white p-2 text-sm font-medium text-kcj-charcoal">Cambiar mi contraseña</Link>
       <Link href="/dashboard/acerca-del-sistema" className="mt-4 block rounded-lg border border-kcj-border bg-white p-2 text-sm font-medium text-kcj-charcoal">Acerca del sistema</Link>
       <form action={logout} className="mt-4 border-t border-kcj-border pt-3"><button type="submit" className="w-full rounded-lg bg-white p-2 text-sm font-medium text-kcj-charcoal">Cerrar sesión</button></form>
      </MobileNavigation>
     </div>
     <div aria-label="Identificación de sesión activa" className="kcj-session-identity col-span-2 row-start-2 flex min-w-0 items-center gap-2 border-t border-kcj-border pt-2 xl:col-span-1 xl:col-start-2 xl:row-start-1 xl:border-t-0 xl:pt-0">
      <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-kcj-charcoal text-xs font-bold text-white">{identity.initials}</span>
      <div className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
       <p className="text-xs text-kcj-muted">Sesión activa</p>
       <p className="text-sm font-bold leading-snug text-kcj-charcoal">{identity.name}</p>
       <p className="text-xs leading-snug text-kcj-muted">{identity.area}</p>
      </div>
     </div>
    </div>
   </header>
   <main id="contenido" className="mx-auto w-full max-w-[1536px] flex-1 space-y-4 px-3 pb-10 pt-4 sm:space-y-6 sm:px-6 sm:pt-7 xl:px-8">{saludo&&<section className="card border-kcj-border" role="status"><h2 className="font-bold text-lg">🎂 ¡Feliz cumpleaños, {user.displayName}!</h2><p>KCJ PERÚ S.A.C. te desea salud, felicidad y éxitos junto a tus seres queridos.</p></section>}{showMiCharla&&panel==="conductor"&&<AlertaCharlaDiaria key={user.id+panel}/>}{children}</main>
   <footer className="border-t border-kcj-border bg-white/70 px-4 py-3 text-center text-xs text-slate-500">KCJ CONTROL · Uso interno autorizado · KCJ PERÚ S.A.C. · <Link href="/dashboard/acerca-del-sistema" className="font-semibold underline underline-offset-2 hover:text-kcj-red">Acerca del sistema</Link></footer>
  </div>
 </div>;
}
