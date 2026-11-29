/* Génère docs/KITS_V8.md : chaque Zob, son Voidpet de référence, la raison du choix, son passif et ses 3 compétences.
   Usage : node tools/kits_doc.js (serveur local :8765) */
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('.title-screen', { timeout: 20000 });
  const md = await p.evaluate(() => {
    const SRC = { guide: 'kit officiel complet (fiche Pet Spotlight)', capture: 'vu sur tes captures du jeu', nom: 'effets déduits des noms officiels et du rôle' };
    const byEl = {};
    for (const sid in G.KITS) { const sp = G.SPECIES[sid]; if (!sp) continue; (byEl[sp.t] = byEl[sp.t] || []).push(sid); }
    let out = '# Compétences des Zobs et Voidpets de référence (V8)\n\nSources : VoidDex officiel (élément et noms des 3 compétences de chaque Voidpet), fiches « Pet Spotlight » du blog officiel (passif, effets, recharges, statistiques de base), tes captures (Apathy, Spite).\n\n';
    for (const el of G.TYPE_ORDER) {
      out += `## ${G.TYPES[el].n}\n\n`;
      for (const sid of byEl[el] || []) {
        const sp = G.SPECIES[sid], k = G.KITS[sid], P = G.PASSIVES[sp.ps];
        out += `### ${sp.n} (${G.RARITY[sp.r].n}, ${G.CLASSES[sp.c].n}) → **${k.ref}**\n\n`;
        out += `- Pourquoi : ${k.why}\n- Fidélité : ${SRC[k.src]}\n- Passif : **${P.n}**${P.o ? ` (${P.o})` : ''} — ${P.d}\n`;
        sp.sk.forEach((id, i) => { const s = G.SKILLS[id]; out += `- ${i === 0 ? 'Attaque de base' : 'Compétence ' + (i + 1)} : **${s.n}** (${s.o})${s.cd ? `, recharge ${s.cd}` : ''} — ${s.d}\n`; });
        out += '\n';
      }
    }
    return out;
  });
  fs.writeFileSync('docs/KITS_V8.md', md);
  console.log('docs/KITS_V8.md', md.length, 'caractères');
  await b.close();
})();
