// Polvo Rally · avisos del navegador ("te han adelantado en la clasificación")
// Solo se instala si el piloto enciende los avisos. No guarda nada en caché: el juego se carga siempre de la red como siempre.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// el aviso llega sin texto: se pide al servidor qué ha pasado (con la huella de la dirección de avisos de este navegador)
self.addEventListener('push', e => e.waitUntil((async () => {
  let txt = 'Te han adelantado en la clasificación', n = 0;
  try {
    const s = await self.registration.pushManager.getSubscription();
    if (s) {
      const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s.endpoint)))].map(b => b.toString(16).padStart(2, '0')).join('');
      const d = await fetch('https://polvo-rally.thekartingguide.workers.dev/api/avisos/ultimo?h=' + h, { cache: 'no-store' }).then(r => r.json());
      if (d && d.txt) { txt = d.txt; n = d.n || 0; }
    }
  } catch (_) { }
  await self.registration.showNotification('Polvo Rally', {
    body: txt + (n > 1 ? ' (y ' + (n - 1) + (n - 1 === 1 ? ' aviso más)' : ' avisos más)') : ''),
    icon: '/icono-192.png', badge: '/icono-192.png', tag: 'adelantado', renotify: true, data: { url: '/' }
  });
})()));

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    for (const c of l) if ('focus' in c) return c.focus();
    return self.clients.openWindow('/');
  }));
});
