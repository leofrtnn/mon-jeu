/* =========================================================
   CHIBRE QUEST — Événements aléatoires
   ========================================================= */
(function (G) {
  'use strict';
  const R = () => G.RUN;
  const alivePM = () => R().party.filter(p => p.hpPct > 0);
  const nm = (p) => G.formName(p.sid, G.S.coll[p.sid].stage);
  const hurtAll = (pc) => R().party.forEach(p => { if (p.hpPct > 0) p.hpPct = Math.max(0.05, p.hpPct - pc); });
  const healAll = (pc) => R().party.forEach(p => { if (p.hpPct > 0) p.hpPct = Math.min(1, p.hpPct + pc); });
  const xpAll = (n) => R().party.forEach(p => G.gainXp(p.sid, n));
  const relic = (rar) => {
    const pool = Object.keys(G.RELICS).filter(k => !R().relics.includes(k) && (!rar || G.RELICS[k].r === rar));
    const k = G.pick(pool.length ? pool : Object.keys(G.RELICS).filter(k2 => !R().relics.includes(k2)));
    if (k) { R().relics.push(k); return `${G.RELICS[k].ico} <b>${G.RELICS[k].n}</b> (${G.RELICS[k].d})`; }
    return 'rien (tu as déjà tout !)';
  };
  const mod = (p, k, v) => { p.mods[k] = (p.mods[k] || 0) + v; };
  const fl = () => R().floor;

  const EVENTS = [
    { t: 'Le Distributeur Louche', sp: 'chibrator', d: "Un distributeur rouillé clignote dans un coin. Une étiquette dit : « 30 pièces = SURPRISE ». Une autre, plus petite : « pas de remboursement, pas de questions ».",
      o: [
        { l: '🪙 Insérer 30 pièces', req: () => R().gold >= 30, f: () => { R().gold -= 30; const r = Math.random(); if (r < 0.45) return 'Ding ! Il en sort ' + relic(); if (r < 0.75) { healAll(0.5); return 'Il en sort une canette tiède. Toute l\'équipe se sent mieux (+50% PV).'; } return 'Le distributeur avale tes pièces, rote, et s\'éteint. Classique.'; } },
        { l: '🦶 Lui mettre un coup de pied', f: () => { if (Math.random() < 0.4) { const g = G.gainGold(40 + fl() * 10); return `BAM ! Des pièces tombent en cascade ! +${g} 🪙`; } hurtAll(0.15); return 'Aïe. Le distributeur était plus solide que vos orteils. -15% PV pour tout le monde.'; } },
        { l: '🚶 Passer son chemin', f: () => 'Sage décision. Probablement.' },
      ] },
    { t: 'Le Vestiaire Abandonné', sp: 'teub', d: "Un vieux vestiaire de sport. Des casiers entrouverts. Une odeur de chaussettes qui a sa propre personnalité.",
      o: [
        { l: '🔍 Fouiller les casiers', f: () => { if (Math.random() < 0.6) { const it = G.rollItem(0.2); G.giveItem(it); return `Tu trouves : ${G.ITEMS[it].ico} <b>${G.ITEMS[it].n}</b> ! Il sent un peu, mais il marche.`; } const p = G.pick(alivePM()); p.hpPct = Math.max(0.05, p.hpPct - 0.35); return `Un Morpion jaillit et mord ${nm(p)} ! -35% PV. Ça gratte.`; } },
        { l: '🚿 Prendre une douche', f: () => { healAll(0.3); return 'L\'eau est glaciale. Tout le monde rétrécit, mais se sent propre (+30% PV).'; } },
      ] },
    { t: 'Le Barbier Fou', sp: 'mandrin', d: "« Coupe, rasage, épilation intégrale ! Premier client gratuit ! » hurle un barbier aux yeux fous en faisant claquer ses ciseaux.",
      o: [
        { l: '💈 Volontaire pour l\'épilation', f: () => { const p = G.pick(alivePM()); mod(p, 'spd', 0.15); mod(p, 'def', -0.08); return `${nm(p)} ressort lisse comme un œuf. +15% VIT, -8% DÉF. Aérodynamique !`; } },
        { l: '✂️ Juste une petite coupe', req: () => R().gold >= 20, f: () => { R().gold -= 20; R().party.forEach(p => mod(p, 'crit', 0.04)); return 'Coupe stylée pour tout le monde. +4% critique. La classe.'; } },
        { l: '🏃 Fuir en hurlant', f: () => 'Tu fuis. Le barbier te poursuit sur 3 km puis abandonne.' },
      ] },
    { t: 'Le Concours de Longueur', sp: 'pinocchibre', d: "Une foule s'est rassemblée autour d'un podium. Un présentateur annonce : « Le GRAND CONCOURS DE LONGUEUR de Slipland ! Mise : 25 pièces ! »",
      o: [
        { l: '📏 Participer (25 🪙)', req: () => R().gold >= 25, f: () => { R().gold -= 25; const best = R().party.reduce((a, p) => Math.max(a, (G.lookFor(p.sid, G.S.coll[p.sid].stage).len || 1)), 0); const win = Math.random() < 0.25 + best * 0.3; if (win) { const g = G.gainGold(90 + fl() * 15); xpAll(40); return `VICTOIRE ! Le jury est impressionné. +${g} 🪙 et +XP pour l'équipe. La fierté est immense.`; } return 'Défaite. Un certain Pinocchibre a gagné en mentant sur sa taille. Scandale.'; } },
        { l: '🎤 Faire un commentaire sarcastique', f: () => { xpAll(25 + fl() * 10); return 'Le public rit. Ton équipe gagne en confiance (+XP).'; } },
      ] },
    { t: 'Le Gland Philosophe', sp: 'glandalf', d: "Un vieux gland barbu, assis sur un rocher, lève un doigt : « Réponds à mon énigme, jeune zob : qu'est-ce qui est dur, qui se lève le matin, et qui fait peur aux voisins ? »",
      o: [
        { l: '⏰ Un réveil', f: () => { xpAll(60 + fl() * 30); return '« EXACTEMENT ! Tu as l\'esprit pur ! » Il vous bénit. +XP pour tous.'; } },
        { l: '🍆 Euh... tu sais bien...', f: () => { hurtAll(0.1); return '« ESPÈCE DE PERVERS ! » Il vous frappe avec son bâton. -10% PV. Mérité.'; } },
        { l: '🐓 Un coq', f: () => { G.gainGold(30); return '« Hmm, pas faux. » Il te donne une pièce de consolation. Puis 29 autres. +30 🪙.'; } },
      ] },
    { t: 'Le Tatoueur Ambulant', sp: 'dardevil', d: "« Un petit tatouage ? J'ai un super motif : un cœur avec écrit MAMAN. Ou un dragon. Ou un dragon qui écrit MAMAN. »",
      o: [
        { l: '🐉 Le dragon (40 🪙)', req: () => R().gold >= 40, f: () => { R().gold -= 40; R().party.forEach(p => mod(p, 'atk', 0.08)); return 'Toute l\'équipe se fait tatouer un dragon. +8% ATK. Ça fait mal, mais ça fait badass.'; } },
        { l: '❤️ « MAMAN » gratuit', f: () => { const p = G.pick(alivePM()); mod(p, 'hp', 0.12); return `${nm(p)} se fait tatouer MAMAN. Il se sent aimé. +12% PV max.`; } },
        { l: '🙅 Non merci', f: () => '« Tant pis. Je garderai le dragon pour moi. » Il se tatoue un 47e dragon.' },
      ] },
    { t: 'La Pilule Bleue', sp: 'kiki', d: "Sur une table, une pilule bleue scintille. Une notice dit : « Effets secondaires : invincibilité, euphorie, et rigidité prolongée. »",
      o: [
        { l: '💊 L\'avaler', f: () => { const p = G.pick(alivePM()); mod(p, 'atk', 0.2); mod(p, 'spd', 0.1); mod(p, 'hp', -0.1); return `${nm(p)} devient TRÈS raide. +20% ATK, +10% VIT, -10% PV max. Il refuse de s'asseoir.`; } },
        { l: '💰 La revendre', f: () => { const g = G.gainGold(55); return `Un vieux zob te l'achète pour ${g} 🪙. Il avait l'air très pressé.`; } },
      ] },
    { t: 'L\'Œuf Abandonné', sp: 'boutdchou', d: "Un gros œuf tout chaud est posé dans un nid de chaussettes. Il bouge un peu. Il fait « zob ».",
      o: [
        { l: '🐣 Le couver', f: async () => {
          const pool = G.SPECIES_LIST.filter(s => !s.secret && s.r !== 'M' && s.r !== 'L');
          const sid = G.pick(pool).id; const r = G.addCreature(sid, { lvl: Math.max(1, G.enemyLevel(R(), 1) - 2) });
          if (r.isNew) G.addToParty(sid); G.stat('recruits');
          await G.revealCreature(sid, r, 'L\'œuf éclot !'); return 'Le bébé te regarde avec amour. Tu es sa maman maintenant.'; } },
        { l: '🍳 Faire une omelette', f: () => { healAll(0.45); return 'Délicieux. Un peu croustillant. +45% PV pour tous. Tu ne regrettes rien. Presque rien.'; } },
      ] },
    { t: 'Le Karaoké Maudit', sp: 'biroute', d: "Une machine à karaoké hantée s'allume toute seule. L'écran affiche : « CHANTE OU MEURS ». Ambiance.",
      o: [
        { l: '🎤 Chanter à fond', f: () => { if (Math.random() < 0.55) { R().party.forEach(p => mod(p, 'atk', 0.06)); return 'Standing ovation des fantômes ! +6% ATK pour toute l\'équipe.'; } hurtAll(0.12); return 'C\'était si faux que la machine a explosé. -12% PV. Les fantômes ont fui.'; } },
        { l: '🔌 Débrancher la prise', f: () => { G.gainGold(20); return 'Tu trouves 20 pièces derrière la machine. Et un chewing-gum. Tu gardes les pièces.'; } },
      ] },
    { t: 'Le Coach Sportif', sp: 'popaul', d: "« ALLEZ LES FEIGNASSES ! 100 POMPES ! » Un coach en survêtement fluo surgit de nulle part avec un sifflet.",
      o: [
        { l: '💪 Faire les 100 pompes', f: () => { hurtAll(0.2); xpAll(90 + fl() * 50); return 'Épuisés mais plus forts. -20% PV, mais beaucoup d\'XP !'; } },
        { l: '😴 Faire semblant de dormir', f: () => { healAll(0.15); return 'Le coach n\'est pas dupe mais il est fatigué aussi. Tout le monde fait la sieste. +15% PV.'; } },
      ] },
    { t: 'Le Pigeon Voleur', sp: 'paf', d: "Un pigeon géant atterrit et fixe ta bourse avec des yeux de braqueur. Il roucoule de manière menaçante.",
      o: [
        { l: '🍞 Lui donner du pain', f: () => { if (Math.random() < 0.5) { return 'Le pigeon devient ton ami. Il te donne ' + relic('C'); } R().gold = Math.max(0, R().gold - 25); return 'Il prend le pain ET 25 pièces. Pigeon de malheur.'; } },
        { l: '⚔️ Le combattre', f: () => { if (Math.random() < 0.65) { const g = G.gainGold(50); return `Le pigeon fuit en laissant son butin : +${g} 🪙 !`; } hurtAll(0.15); return 'Le pigeon fait de la boxe. -15% PV. Humiliant.'; } },
      ] },
    { t: 'La Fontaine Douteuse', sp: 'zoblunaire', d: "Une fontaine dont l'eau est d'une couleur... intéressante. Un panneau dit : « Eau de jouvence. Probablement. »",
      o: [
        { l: '🥤 En boire une gorgée', f: () => { const r = Math.random(); if (r < 0.5) { healAll(1); return 'Miracle ! Toute l\'équipe est soignée à 100% !'; } if (r < 0.8) { xpAll(70); return 'Goût de pastis. Tout le monde se sent plus sage. +XP.'; } hurtAll(0.2); return 'C\'était pas de l\'eau. -20% PV. Ne demandez pas.'; } },
        { l: '🪙 Jeter une pièce et faire un vœu', req: () => R().gold >= 10, f: () => { R().gold -= 10; if (Math.random() < 0.35) return 'Ton vœu est exaucé ! ' + relic(); return 'Rien ne se passe. Ton vœu était sans doute trop ambitieux.'; } },
      ] },
    { t: 'Mamie Zizi et son Loto', sp: 'popol', d: "Une adorable mamie zob tricote un slip. « Tu veux jouer au loto avec mamie, mon poussin ? 20 pièces le ticket ! »",
      o: [
        { l: '🎟️ Acheter un ticket', req: () => R().gold >= 20, f: () => { R().gold -= 20; const r = Math.random(); if (r < 0.1) { const g = G.gainGold(200); return `JACKPOT !!! +${g} 🪙 ! Mamie pleure de joie.`; } if (r < 0.45) { const g = G.gainGold(40); return `Petit gain : +${g} 🪙. « Bravo mon poussin ! »`; } return 'Perdu. Mamie te pince la joue pour te consoler. Ça fait mal.'; } },
        { l: '🧶 L\'aider à tricoter', f: () => { const it = 'slip'; G.giveItem(it); return 'Pour te remercier, mamie te donne le slip tricoté ! 🩲 <b>Slip Kangourou</b> ajouté au sac.'; } },
      ] },
    { t: 'La Douche Froide', sp: 'kekette', d: "Une cabine de douche au milieu du couloir. L'eau est réglée sur « Pôle Nord ». Une voix murmure : « entre... »",
      o: [
        { l: '🚿 Y aller', f: () => { R().party.forEach(p => { p.hpPct = p.hpPct > 0 ? 1 : p.hpPct; mod(p, 'atk', -0.04); }); return 'BRRRRRR. Toute l\'équipe est soignée à 100%... mais tout le monde a un peu rétréci (-4% ATK).'; } },
        { l: '🔥 Régler sur chaud', f: () => { if (Math.random() < 0.5) { healAll(0.4); return 'Ahhhh. Le bonheur. +40% PV.'; } hurtAll(0.1); return 'C\'était BEAUCOUP trop chaud. -10% PV. Tout le monde est rouge.'; } },
      ] },
    { t: 'Le Mime Silencieux', sp: 'zigoto', d: "Un mime fait semblant d'être coincé dans une boîte invisible. Il te regarde. Il attend quelque chose.",
      o: [
        { l: '👏 Applaudir', f: () => { if (Math.random() < 0.5) return 'Le mime, ému, te donne une relique invisible. Ah non, elle est visible : ' + relic(); R().gold = Math.max(0, R().gold - 15); return 'Le mime s\'incline. Puis il fait semblant de te voler ton portefeuille. Puis il le fait vraiment. -15 🪙.'; } },
        { l: '📦 Le libérer de sa boîte', f: () => { xpAll(45); return 'Tu ouvres la boîte invisible. Le mime est libre. Il pleure. Tout le monde a appris quelque chose (+XP).'; } },
      ] },
    { t: 'Le Sage des Poils', sp: 'maitrezobi', d: "« Méditer avec moi, tu veux ? Puissante la raideur intérieure est. Mais patience il faut. »",
      o: [
        { l: '🧘 Méditer longtemps', f: () => { const p = G.pick(alivePM()); mod(p, 'atk', 0.1); mod(p, 'def', 0.1); mod(p, 'hp', 0.1); return `${nm(p)} atteint l'illumination. +10% ATK, DÉF et PV. Il lévite un peu.`; } },
        { l: '😤 Trop long, on y va', f: () => '« Impatient tu es. Mou tu resteras. » Vexant.' },
      ] },
  ];
  G.EVENTS = EVENTS;

  G.runEvent = async function () {
    const run = R();
    const ev = G.pick(EVENTS);
    G.stat('events'); run.stats.events++;
    const opts = ev.o.filter(o => !o.req || o.req());
    const html = `<div class="event"><div class="ev-spr">${G.speciesSVG(ev.sp, 0)}</div><p class="ev-d">${ev.d}</p></div>`;
    const i = await G.choose('❓ ' + ev.t, html, opts.map(o => o.l));
    const res = await opts[i].f();
    G.sfx('coin');
    await G.choose('❓ ' + ev.t, `<div class="event"><div class="ev-spr">${G.speciesSVG(ev.sp, 0)}</div><p class="ev-res">${res}</p></div>`, ['Continuer']);
    for (const p of run.party) await G.perkPrompt(p.sid);
  };
})(window.G);
