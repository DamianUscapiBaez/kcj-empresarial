/* Sin caché de datos privados ni acceso a la sesión; aviso genérico únicamente. */
self.addEventListener('push', event => {
 event.waitUntil(self.registration.showNotification('KCJ CONNECT', {
  body: 'Tienes un aviso de KCJ. Consulta el sistema solo en un lugar seguro; nunca mientras conduces.',
  icon: '/assets/kcj-icon-192.png', tag: 'kcj-aviso', renotify: false, data: {path:'/dashboard/notificaciones'}
 }));
});
self.addEventListener('notificationclick', event => {
 event.notification.close();
 event.waitUntil((async()=>{
  const target=new URL('/dashboard/notificaciones',self.location.origin).href;
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const existing=windows.find(c=>c.url===target);
  if(existing)return existing.focus();
  return self.clients.openWindow(target);
 })());
});
