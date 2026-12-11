// Service worker de Presupuestos (cocinas): deja instalar la app y abrirla sin cobertura.
// La página y sus archivos: primero la red (así siempre llega la última versión) y, sin conexión, la copia guardada.
// Las tipografías y la librería de PDF (cdnjs): de la copia guardada, que se refresca por detrás.
// Supabase y WhatsApp no se tocan: van siempre a la red.
// Al actualizarse solo borra sus cachés (cocinas-*): en la misma web hay otras apps con las suyas.
const CACHE = 'cocinas-v75';
const APP = ['./', './index.html', './armarios.js', './libreta.js', './colores.js', './asistente.js', './asistente.css', './guia-uso.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
// Fotos de los extras, muestras de puertas y encimeras y cajones: se guardan al instalar para verlas sin cobertura (si alguna falla, no frena la instalación).
// Las de electrodomésticos y las de cada código de extra (img/electro, img/extras/c) son muchas: se guardan la primera vez que se ven.
const FOTOS = ['./img/extras/bandeja-extraible.webp','./img/extras/bandeja-fregadero.webp','./img/extras/bandeja-giratoria.webp','./img/extras/botellero.webp','./img/extras/cajon-antracita.webp','./img/extras/cajon-led.webp','./img/extras/cesto-bajo-fregadero.webp','./img/extras/cesto-multiusos.webp','./img/extras/codo-mixto.webp','./img/extras/codo-rect-h.webp','./img/extras/codo-rect-v.webp','./img/extras/codo-redondo.webp','./img/extras/copete-media-luna.webp','./img/extras/copete-rect.webp','./img/extras/cubertero.webp','./img/extras/cubo-cajon.webp','./img/extras/cubo-encastre.webp','./img/extras/cubo-puerta.webp','./img/extras/despensero.webp','./img/extras/empalme-mixto.webp','./img/extras/empalme-rect.webp','./img/extras/empalme-redondo.webp','./img/extras/enchufe-twist.webp','./img/extras/enchufe-volta.webp','./img/extras/escamoteable.webp','./img/extras/escuadra-abatible.webp','./img/extras/escurreplatos.webp','./img/extras/foco-led.webp','./img/extras/foco-pequeno.webp','./img/extras/freefold.webp','./img/extras/freeslide.webp','./img/extras/freespace.webp','./img/extras/freeswing.webp','./img/extras/fregadero-2-senos.webp','./img/extras/fregadero-bajo-encimera.webp','./img/extras/fregadero-escurridor.webp','./img/extras/gola.webp','./img/extras/grifo-extraible.webp','./img/extras/grifo-osmosis.webp','./img/extras/grifo.webp','./img/extras/hidden-corner.webp','./img/extras/organizador-cajon.webp','./img/extras/panero.webp','./img/extras/pata-barra.webp','./img/extras/reduccion.webp','./img/extras/regleta-led.webp','./img/extras/soporte-copas.webp','./img/extras/soporte-oculto.webp','./img/extras/soporte-panos.webp','./img/extras/soporte-pelicano.webp','./img/extras/tirador.webp','./img/extras/tubo-rect.webp','./img/extras/tubo-redondo.webp','./img/extras/ventanilla-rect.webp','./img/extras/ventanilla-redonda.webp','./img/extras/zocalo.webp','./img/frentes/bf-alabama-arcilla.webp','./img/frentes/bf-alabama-blanco.webp','./img/frentes/bf-alabama-coco.webp','./img/frentes/bf-alabama-hamilton.webp','./img/frentes/bf-alabama-mineral.webp','./img/frentes/bf-alabama-piedra.webp','./img/frentes/bf-austria-amundsen.webp','./img/frentes/bf-austria-antracita.webp','./img/frentes/bf-austria-mallado.webp','./img/frentes/bf-berlin-blanco.webp','./img/frentes/bf-berlin-conac.webp','./img/frentes/bf-berlin-natural.webp','./img/frentes/bf-berlin-tabaco.webp','./img/frentes/bf-boston-artico.webp','./img/frentes/bf-boston-nebraska.webp','./img/frentes/bf-canada-eucalipto.webp','./img/frentes/bf-canada-gris.webp','./img/frentes/bf-canada-nudos.webp','./img/frentes/bf-jaen-nogal.webp','./img/frentes/bf-jaen-roble.webp','./img/frentes/bf-lugo-blanco.webp','./img/frentes/bf-lugo-perla.webp','./img/frentes/bf-lux-aguamarina.webp','./img/frentes/bf-lux-blanco.webp','./img/frentes/bf-lux-forest.webp','./img/frentes/bf-lux-grisclaro.webp','./img/frentes/bf-lux-negro.webp','./img/frentes/bf-materia-alba.webp','./img/frentes/bf-materia-aura.webp','./img/frentes/bf-materia-carbon.webp','./img/frentes/bf-materia-plomo.webp','./img/frentes/bf-materia-serena.webp','./img/frentes/bf-materia-taupe.webp','./img/frentes/bf-mino-blanco.webp','./img/frentes/bf-mino-perla.webp','./img/frentes/bf-petra-marmol.webp','./img/frentes/bf-petra-pizarra.webp','./img/frentes/bf-roma-beige.webp','./img/frentes/bf-roma-bolcas.webp','./img/frentes/bf-roma-bolnat.webp','./img/frentes/bf-roma-caramelo.webp','./img/frentes/bf-roma-glacial.webp','./img/frentes/bf-roma-miel.webp','./img/frentes/bf-roma-oleo.webp','./img/frentes/bf-sidney-blanco.webp','./img/frentes/bf-sidney-cacao.webp','./img/frentes/bf-sidney-ceniza.webp','./img/frentes/bf-sidney-coco.webp','./img/frentes/bf-sidney-grisosc.webp','./img/frentes/bf-sidney-latte.webp','./img/frentes/bf-sidney-liquen.webp','./img/frentes/bf-sidney-negro.webp','./img/frentes/bf-sidney-terra.webp','./img/frentes/bf-sil-blanco.webp','./img/frentes/bf-sil-casella.webp','./img/frentes/bf-sil-casnogal.webp','./img/frentes/bf-sil-halifax.webp','./img/frentes/bf-sil-tabaco.webp','./img/frentes/bf-suiza-blanco.webp','./img/frentes/bf-suiza-luna.webp','./img/frentes/bf-suiza-natural.webp','./img/frentes/bf-suiza-trufa.webp','./img/frentes/bf-toronto-cemento.webp','./img/frentes/bf-toronto-tiza.webp','./img/encimeras/en-blanco.webp','./img/encimeras/en-casella.webp','./img/encimeras/en-grafito.webp','./img/encimeras/en-grisclaro.webp','./img/encimeras/en-halifax.webp','./img/encimeras/en-halifaxt.webp','./img/encimeras/en-hamilton.webp','./img/encimeras/en-hormigon.webp','./img/encimeras/en-hormigonosc.webp','./img/encimeras/en-marmol.webp','./img/encimeras/en-negro.webp','./img/encimeras/en-pietra.webp','./img/encimeras/en-pizarra.webp','./img/encimeras/en-quarzb.webp','./img/encimeras/en-quarzn.webp','./img/encimeras/en-roblenat.webp','./img/cajones/atira.webp','./img/cajones/avantech.webp','./img/cajones/uniset.webp'];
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
