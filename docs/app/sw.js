// Recebe os avisos com o aplicativo fechado. Não guarda páginas: o aplicativo sempre abre a versão mais nova.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json(); } catch { /* aviso sem texto */ }
  e.waitUntil(self.registration.showNotification(m.t || 'Japa Beach', { body: m.b || 'Você tem um aviso novo.', tag: m.k || 'japa', icon: 'icone-192.png', lang: 'pt-BR', vibrate: [200, 100, 200], data: { h: m.h || '' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const destino = new URL('./' + (e.notification.data?.h || ''), self.registration.scope).href;
  e.waitUntil((async () => {
    const l = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }), j = l.find(c => c.url.startsWith(self.registration.scope));
    if (!j) return self.clients.openWindow(destino);
    await j.focus(); j.postMessage({ h: e.notification.data?.h || '' });
  })());
});
