/* =========================================================
   CHIBRE QUEST — Démarrage
   ========================================================= */
(function (G) {
  'use strict';
  async function boot() {
    if (G.restoreBackupIfNeeded) { try { await G.restoreBackupIfNeeded(); } catch (e) { } }
    G.load();
    if (G.persistStorage) G.persistStorage();
    if (G.backupSave) G.backupSave();
    G.fx.init();
    G.refreshQuests();
    G.checkAch();
    document.documentElement.style.setProperty('--spd', G.speedMul);
    document.documentElement.classList.toggle('lowfx', G.S.settings.fx === 0);
    document.documentElement.classList.toggle('reduce-motion', !!G.S.settings.reduce);
    // débloque l'audio au premier contact
    const unlock = () => { G.sfx('click'); window.removeEventListener('pointerdown', unlock); };
    window.addEventListener('pointerdown', unlock);
    G.splash(() => G.title());
    // anti double-tap zoom iOS
    let last = 0;
    document.addEventListener('touchend', (e) => { const n = Date.now(); if (n - last < 300 && e.target.closest('button')) e.preventDefault(); last = n; }, { passive: false });
  }
  window.addEventListener('error', (e) => { console.error('Erreur :', e.message); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window.G);
