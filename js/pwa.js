/* =========================================================
   SLIPLAND — Application installable (PWA), mobile, sauvegarde persistante
   ========================================================= */
(function (G) {
  'use strict';
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let deferred = null;

  // Service worker : chargement instantané + hors ligne (uniquement en HTTPS ou localhost)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
  }
  // Android / Chrome : invite d'installation
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; G.canInstall = true; });
  window.addEventListener('appinstalled', () => { deferred = null; G.canInstall = false; G.toast && G.toast('<x-i class=ic-screen></x-i> Slipland est installé sur ton écran d\'accueil !', 'gold'); });

  // Stockage persistant : demande au navigateur de ne jamais effacer la sauvegarde
  G.persistStorage = async function () {
    try { if (navigator.storage && navigator.storage.persist) { const already = await navigator.storage.persisted(); return already || await navigator.storage.persist(); } } catch (e) { }
    return false;
  };

  // Copie de secours de la sauvegarde (localStorage + IndexedDB)
  const DB = 'slipland-backup';
  G.backupSave = function () {
    try {
      const raw = localStorage.getItem('chibrequest_save_v1'); if (!raw || !window.indexedDB) return;
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore('s');
      r.onsuccess = () => { try { const tx = r.result.transaction('s', 'readwrite'); tx.objectStore('s').put(raw, 'save'); } catch (e) { } };
    } catch (e) { }
  };
  // Restaure depuis IndexedDB si localStorage a été vidé (ex. nettoyage iOS)
  G.restoreBackupIfNeeded = function () {
    return new Promise(res => {
      try {
        if (localStorage.getItem('chibrequest_save_v1') || !window.indexedDB) return res(false);
        const r = indexedDB.open(DB, 1);
        r.onupgradeneeded = () => r.result.createObjectStore('s');
        r.onsuccess = () => { try { const g = r.result.transaction('s').objectStore('s').get('save'); g.onsuccess = () => { if (g.result) { localStorage.setItem('chibrequest_save_v1', g.result); res(true); } else res(false); }; g.onerror = () => res(false); } catch (e) { res(false); } };
        r.onerror = () => res(false);
      } catch (e) { res(false); }
    });
  };
  setInterval(() => G.backupSave(), 30000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) G.backupSave(); });

  // Bouton « Installer l'application »
  G.installApp = async function () {
    if (isStandalone()) { G.toast('<x-i class=ic-check></x-i> Slipland est déjà installé !'); return; }
    if (deferred) { deferred.prompt(); const c = await deferred.userChoice; deferred = null; if (c.outcome === 'accepted') G.toast('<x-i class=ic-screen></x-i> Installation en cours !', 'gold'); return; }
    const ios = isIOS();
    G.alert('<x-i class=ic-screen></x-i> Installer Slipland', ios
      ? `<div class="inst"><p><b>Sur iPhone / iPad (Safari) :</b></p><ol><li>Touche le bouton <b>Partager</b> <span class="ib"><x-i class=ic-arrowup></x-i></span> en bas de Safari</li><li>Choisis <b>« Sur l'écran d'accueil »</b> <span class="ib"><x-i class=ic-plus></x-i></span></li><li>Touche <b>Ajouter</b></li></ol><p class="muted small">L'icône Slipland apparaît sur ton écran d'accueil et le jeu s'ouvre en plein écran.</p></div>`
      : `<div class="inst"><p><b>Sur Android (Chrome) :</b></p><ol><li>Touche le menu <b>⋮</b> en haut à droite</li><li>Choisis <b>« Installer l'application »</b> ou <b>« Ajouter à l'écran d'accueil »</b></li></ol><p class="muted small">Si l'option n'apparaît pas, ouvre le lien dans Chrome (pas dans une autre app).</p></div>`);
  };
  G.isStandalone = isStandalone;

  // Mobile : empêche le zoom par pincement et le défilement élastique sur la page
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  // Hauteur réelle de l'écran (barres d'adresse mobiles)
  const setVH = () => document.documentElement.style.setProperty('--vh', (window.innerHeight * 0.01) + 'px');
  setVH(); window.addEventListener('resize', setVH);
})(window.G);
