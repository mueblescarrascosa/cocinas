// Service worker de Presupuestos (cocinas): deja instalar la app y abrirla sin cobertura.
// La página y sus archivos: primero la red (así siempre llega la última versión) y, sin conexión, la copia guardada.
// Las tipografías y la librería de PDF (cdnjs): de la copia guardada, que se refresca por detrás.
// Supabase y WhatsApp no se tocan: van siempre a la red.
// Al actualizarse solo borra sus cachés (cocinas-*): en la misma web hay otras apps con las suyas.
const CACHE = 'cocinas-v73';
const APP = ['./', './index.html', './armarios.js', './libreta.js', './colores.js', './asistente.js', './asistente.css', './guia-uso.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
// Fotos de los extras: se guardan al instalar para verlas sin cobertura (si alguna falla, no frena la instalación).
const FOTOS = ['./img/extras/bandeja-extraible.webp','./img/extras/bandeja-fregadero.webp','./img/extras/bandeja-giratoria.webp','./img/extras/botellero.webp','./img/extras/cajon-antracita.webp','./img/extras/cajon-led.webp','./img/extras/cesto-bajo-fregadero.webp','./img/extras/cesto-multiusos.webp','./img/extras/cubertero.webp','./img/extras/cubo-cajon.webp','./img/extras/cubo-encastre.webp','./img/extras/cubo-puerta.webp','./img/extras/despensero.webp','./img/extras/enchufe-twist.webp','./img/extras/enchufe-volta.webp','./img/extras/escamoteable.webp','./img/extras/escuadra-abatible.webp','./img/extras/escurreplatos.webp','./img/extras/foco-led.webp','./img/extras/foco-pequeno.webp','./img/extras/freefold.webp','./img/extras/freeslide.webp','./img/extras/freespace.webp','./img/extras/freeswing.webp','./img/extras/fregadero-2-senos.webp','./img/extras/fregadero-bajo-encimera.webp','./img/extras/fregadero-escurridor.webp','./img/extras/gola.webp','./img/extras/grifo-extraible.webp','./img/extras/grifo-osmosis.webp','./img/extras/grifo.webp','./img/extras/hidden-corner.webp','./img/extras/organizador-cajon.webp','./img/extras/panero.webp','./img/extras/pata-barra.webp','./img/extras/regleta-led.webp','./img/extras/soporte-copas.webp','./img/extras/soporte-oculto.webp','./img/extras/soporte-panos.webp','./img/extras/tirador.webp'];
const LIBS = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com)\//;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP).then(() => Promise.all(FOTOS.map(f => c.add(f).catch(() => null))))).catch(() => null).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cocinas-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)); } return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  if (LIBS.test(req.url)) {
    e.respondWith(caches.open(CACHE).then(async c => {
      const guardada = await c.match(req);
      const red = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => guardada);
      return guardada || red;
    }));
  }
});
