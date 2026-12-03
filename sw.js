/* Service worker de Slipland : chargement instantané et jeu hors ligne.
   Changer VERSION à chaque mise à jour pour forcer le rafraîchissement du cache. */
const VERSION = 'slipland-v13';
const APP = [
  './', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
    "./css/style.css",   "./css/v3.css",   "./css/v4.css",   "./css/v5.css",   "./css/v6.css",   "./css/theme6.css",   "./css/v7.css",   "./css/v8.css",   "./css/v9.css",   "./css/v10.css",   "./css/v11.css",   "./css/v12.css",   "./css/battle13.css",   "./css/zobs13.css",   "./js/combat.js",   "./js/core.js",   "./js/data.js",   "./js/dungeon.js",   "./js/events.js",   "./js/main.js",   "./js/meta.js",   "./js/render.js",   "./js/screens.js",   "./js/ui.js",   "./js/ui3.js",   "./js/ui3b.js",   "./js/ui4.js",   "./js/units.js",   "./js/v4.js",   "./js/v5.js",   "./js/gear.js",   "./js/dboss.js",   "./js/ui5.js",   "./js/ui6.js",   "./js/v7.js",   "./js/kits.js",   "./js/ui7.js",   "./js/ui8.js",   "./js/v9.js",   "./js/ui9.js",   "./js/music.js",   "./js/v10.js",   "./js/ui10.js",   "./js/v11.js",   "./js/ui11.js",   "./js/audio11.js",   "./js/names12.js",   "./js/v12.js",   "./js/tuto12.js",   "./js/battle13.js",   "./js/zobs13.js",   "./js/zobs13a.js",   "./js/zobs13b.js",   "./js/zobs13c.js",   "./js/online-config.js",   "./js/online.js",   "./js/icons.js",   "./js/icons11.js",   "./js/pwa.js", 
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Pages HTML : réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
  if (req.mode === 'navigate') { e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', cp)); return r; }).catch(() => caches.match('./index.html'))); return; }
  // Polices Google et fichiers du jeu : cache d'abord, mise à jour en arrière-plan
  if (url.origin === location.origin || url.host.endsWith('fonts.googleapis.com') || url.host.endsWith('fonts.gstatic.com')) {
    e.respondWith(caches.match(req).then(hit => { const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); } return r; }).catch(() => hit); return hit || net; }));
  }
});
