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
        { l: '<x-i class=ic-coin></x-i> Insérer 30 pièces', req: () => R().gold >= 30, f: () => { R().gold -= 30; const r = Math.random(); if (r < 0.45) return 'Ding ! Il en sort ' + relic(); if (r < 0.75) { healAll(0.5); return 'Il en sort une canette tiède. Toute l\'équipe se sent mieux (+50% PV).'; } return 'Le distributeur avale tes pièces, rote, et s\'éteint. Classique.'; } },
        { l: '<x-i class=ic-paw></x-i> Lui mettre un coup de pied', f: () => { if (Math.random() < 0.4) { const g = G.gainGold(40 + fl() * 10); return `BAM ! Des pièces tombent en cascade ! +${g} <x-i class=ic-coin></x-i>`; } hurtAll(0.15); return 'Aïe. Le distributeur était plus solide que vos orteils. -15% PV pour tout le monde.'; } },
        { l: '<x-i class=ic-person></x-i> Passer son chemin', f: () => 'Sage décision. Probablement.' },
      ] },
    { t: 'Le Vestiaire Abandonné', sp: 'teub', d: "Un vieux vestiaire de sport. Des casiers entrouverts. Une odeur de chaussettes qui a sa propre personnalité.",
      o: [
        { l: '<x-i class=ic-search></x-i> Fouiller les casiers', f: () => { if (Math.random() < 0.6) { const it = G.rollItem(0.2); G.giveItem(it); return `Tu trouves : ${G.ITEMS[it].ico} <b>${G.ITEMS[it].n}</b> ! Il sent un peu, mais il marche.`; } const p = G.pick(alivePM()); p.hpPct = Math.max(0.05, p.hpPct - 0.35); return `Un Morpion jaillit et mord ${nm(p)} ! -35% PV. Ça gratte.`; } },
        { l: '<x-i class=ic-drop></x-i> Prendre une douche', f: () => { healAll(0.3); return 'L\'eau est glaciale. Tout le monde rétrécit, mais se sent propre (+30% PV).'; } },
      ] },
    { t: 'Le Barbier Fou', sp: 'mandrin', d: "« Coupe, rasage, épilation intégrale ! Premier client gratuit ! » hurle un barbier aux yeux fous en faisant claquer ses ciseaux.",
      o: [
        { l: '<x-i class=ic-sparkle></x-i> Volontaire pour l\'épilation', f: () => { const p = G.pick(alivePM()); mod(p, 'spd', 0.15); mod(p, 'def', -0.08); return `${nm(p)} ressort lisse comme un œuf. +15% VIT, -8% DÉF. Aérodynamique !`; } },
        { l: '<x-i class=ic-dagger></x-i> Juste une petite coupe', req: () => R().gold >= 20, f: () => { R().gold -= 20; R().party.forEach(p => mod(p, 'crit', 0.04)); return 'Coupe stylée pour tout le monde. +4% critique. La classe.'; } },
        { l: '<x-i class=ic-person></x-i> Fuir en hurlant', f: () => 'Tu fuis. Le barbier te poursuit sur 3 km puis abandonne.' },
      ] },
    { t: 'Le Concours de Longueur', sp: 'pinocchibre', d: "Une foule s'est rassemblée autour d'un podium. Un présentateur annonce : « Le GRAND CONCOURS DE LONGUEUR de Slipland ! Mise : 25 pièces ! »",
      o: [
        { l: '<x-i class=ic-chart></x-i> Participer (25 <x-i class=ic-coin></x-i>)', req: () => R().gold >= 25, f: () => { R().gold -= 25; const best = R().party.reduce((a, p) => Math.max(a, (G.lookFor(p.sid, G.S.coll[p.sid].stage).len || 1)), 0); const win = Math.random() < 0.25 + best * 0.3; if (win) { const g = G.gainGold(90 + fl() * 15); xpAll(40); return `VICTOIRE ! Le jury est impressionné. +${g} <x-i class=ic-coin></x-i> et +XP pour l'équipe. La fierté est immense.`; } return 'Défaite. Un certain Pinocchibre a gagné en mentant sur sa taille. Scandale.'; } },
        { l: '<x-i class=ic-music></x-i> Faire un commentaire sarcastique', f: () => { xpAll(25 + fl() * 10); return 'Le public rit. Ton équipe gagne en confiance (+XP).'; } },
      ] },
    { t: 'Le Gland Philosophe', sp: 'glandalf', d: "Un vieux gland barbu, assis sur un rocher, lève un doigt : « Réponds à mon énigme, jeune zob : qu'est-ce qui est dur, qui se lève le matin, et qui fait peur aux voisins ? »",
      o: [
        { l: '<x-i class=ic-clock></x-i> Un réveil', f: () => { xpAll(60 + fl() * 30); return '« EXACTEMENT ! Tu as l\'esprit pur ! » Il vous bénit. +XP pour tous.'; } },
        { l: '<x-i class=ic-zob></x-i> Euh... tu sais bien...', f: () => { hurtAll(0.1); return '« ESPÈCE DE PERVERS ! » Il vous frappe avec son bâton. -10% PV. Mérité.'; } },
        { l: '<x-i class=ic-paw></x-i> Un coq', f: () => { G.gainGold(30); return '« Hmm, pas faux. » Il te donne une pièce de consolation. Puis 29 autres. +30 <x-i class=ic-coin></x-i>.'; } },
      ] },
    { t: 'Le Tatoueur Ambulant', sp: 'dardevil', d: "« Un petit tatouage ? J'ai un super motif : un cœur avec écrit MAMAN. Ou un dragon. Ou un dragon qui écrit MAMAN. »",
      o: [
        { l: '<x-i class=ic-paw></x-i> Le dragon (40 <x-i class=ic-coin></x-i>)', req: () => R().gold >= 40, f: () => { R().gold -= 40; R().party.forEach(p => mod(p, 'atk', 0.08)); return 'Toute l\'équipe se fait tatouer un dragon. +8% ATK. Ça fait mal, mais ça fait badass.'; } },
        { l: '<x-i class=ic-heart></x-i> « MAMAN » gratuit', f: () => { const p = G.pick(alivePM()); mod(p, 'hp', 0.12); return `${nm(p)} se fait tatouer MAMAN. Il se sent aimé. +12% PV max.`; } },
        { l: '<x-i class=ic-no></x-i> Non merci', f: () => '« Tant pis. Je garderai le dragon pour moi. » Il se tatoue un 47e dragon.' },
      ] },
    { t: 'La Pilule Bleue', sp: 'kiki', d: "Sur une table, une pilule bleue scintille. Une notice dit : « Effets secondaires : invincibilité, euphorie, et rigidité prolongée. »",
      o: [
        { l: '<x-i class=ic-heal></x-i> L\'avaler', f: () => { const p = G.pick(alivePM()); mod(p, 'atk', 0.2); mod(p, 'spd', 0.1); mod(p, 'hp', -0.1); return `${nm(p)} devient TRÈS raide. +20% ATK, +10% VIT, -10% PV max. Il refuse de s'asseoir.`; } },
        { l: '<x-i class=ic-moneybag></x-i> La revendre', f: () => { const g = G.gainGold(55); return `Un vieux zob te l'achète pour ${g} <x-i class=ic-coin></x-i>. Il avait l'air très pressé.`; } },
      ] },
    { t: 'L\'Œuf Abandonné', sp: 'boutdchou', d: "Un gros œuf tout chaud est posé dans un nid de chaussettes. Il bouge un peu. Il fait « zob ».",
      o: [
        { l: '<x-i class=ic-egg></x-i> Le couver', f: async () => {
          const pool = G.SPECIES_LIST.filter(s => !s.secret && s.r !== 'M' && s.r !== 'L');
          const sid = G.pick(pool).id; const r = G.addCreature(sid, { lvl: Math.max(1, G.enemyLevel(R(), 1) - 2) });
          if (r.isNew) G.addToParty(sid); G.stat('recruits');
          await G.revealCreature(sid, r, 'L\'œuf éclot !'); return 'Le bébé te regarde avec amour. Tu es sa maman maintenant.'; } },
        { l: '<x-i class=ic-bowl></x-i> Faire une omelette', f: () => { healAll(0.45); return 'Délicieux. Un peu croustillant. +45% PV pour tous. Tu ne regrettes rien. Presque rien.'; } },
      ] },
    { t: 'Le Karaoké Maudit', sp: 'biroute', d: "Une machine à karaoké hantée s'allume toute seule. L'écran affiche : « CHANTE OU MEURS ». Ambiance.",
      o: [
        { l: '<x-i class=ic-music></x-i> Chanter à fond', f: () => { if (Math.random() < 0.55) { R().party.forEach(p => mod(p, 'atk', 0.06)); return 'Standing ovation des fantômes ! +6% ATK pour toute l\'équipe.'; } hurtAll(0.12); return 'C\'était si faux que la machine a explosé. -12% PV. Les fantômes ont fui.'; } },
        { l: '<x-i class=ic-gear></x-i> Débrancher la prise', f: () => { G.gainGold(20); return 'Tu trouves 20 pièces derrière la machine. Et un chewing-gum. Tu gardes les pièces.'; } },
      ] },
    { t: 'Le Coach Sportif', sp: 'popaul', d: "« ALLEZ LES FEIGNASSES ! 100 POMPES ! » Un coach en survêtement fluo surgit de nulle part avec un sifflet.",
      o: [
        { l: '<x-i class=ic-atkup></x-i> Faire les 100 pompes', f: () => { hurtAll(0.2); xpAll(90 + fl() * 50); return 'Épuisés mais plus forts. -20% PV, mais beaucoup d\'XP !'; } },
        { l: '<x-i class=ic-stun></x-i> Faire semblant de dormir', f: () => { healAll(0.15); return 'Le coach n\'est pas dupe mais il est fatigué aussi. Tout le monde fait la sieste. +15% PV.'; } },
      ] },
    { t: 'Le Pigeon Voleur', sp: 'paf', d: "Un pigeon géant atterrit et fixe ta bourse avec des yeux de braqueur. Il roucoule de manière menaçante.",
      o: [
        { l: '<x-i class=ic-bowl></x-i> Lui donner du pain', f: () => { if (Math.random() < 0.5) { return 'Le pigeon devient ton ami. Il te donne ' + relic('C'); } R().gold = Math.max(0, R().gold - 25); return 'Il prend le pain ET 25 pièces. Pigeon de malheur.'; } },
        { l: '<x-i class=ic-sword></x-i> Le combattre', f: () => { if (Math.random() < 0.65) { const g = G.gainGold(50); return `Le pigeon fuit en laissant son butin : +${g} <x-i class=ic-coin></x-i> !`; } hurtAll(0.15); return 'Le pigeon fait de la boxe. -15% PV. Humiliant.'; } },
      ] },
    { t: 'La Fontaine Douteuse', sp: 'zoblunaire', d: "Une fontaine dont l'eau est d'une couleur... intéressante. Un panneau dit : « Eau de jouvence. Probablement. »",
      o: [
        { l: '<x-i class=ic-drop></x-i> En boire une gorgée', f: () => { const r = Math.random(); if (r < 0.5) { healAll(1); return 'Miracle ! Toute l\'équipe est soignée à 100% !'; } if (r < 0.8) { xpAll(70); return 'Goût de pastis. Tout le monde se sent plus sage. +XP.'; } hurtAll(0.2); return 'C\'était pas de l\'eau. -20% PV. Ne demandez pas.'; } },
        { l: '<x-i class=ic-coin></x-i> Jeter une pièce et faire un vœu', req: () => R().gold >= 10, f: () => { R().gold -= 10; if (Math.random() < 0.35) return 'Ton vœu est exaucé ! ' + relic(); return 'Rien ne se passe. Ton vœu était sans doute trop ambitieux.'; } },
      ] },
    { t: 'Mamie Zizi et son Loto', sp: 'popol', d: "Une adorable mamie zob tricote un slip. « Tu veux jouer au loto avec mamie, mon poussin ? 20 pièces le ticket ! »",
      o: [
        { l: '<x-i class=ic-ticket></x-i> Acheter un ticket', req: () => R().gold >= 20, f: () => { R().gold -= 20; const r = Math.random(); if (r < 0.1) { const g = G.gainGold(200); return `JACKPOT !!! +${g} <x-i class=ic-coin></x-i> ! Mamie pleure de joie.`; } if (r < 0.45) { const g = G.gainGold(40); return `Petit gain : +${g} <x-i class=ic-coin></x-i>. « Bravo mon poussin ! »`; } return 'Perdu. Mamie te pince la joue pour te consoler. Ça fait mal.'; } },
        { l: '<x-i class=ic-shirt></x-i> L\'aider à tricoter', f: () => { const it = 'slip'; G.giveItem(it); return 'Pour te remercier, mamie te donne le slip tricoté ! <x-i class=ic-slip></x-i> <b>Slip Kangourou</b> ajouté au sac.'; } },
      ] },
    { t: 'La Douche Froide', sp: 'kekette', d: "Une cabine de douche au milieu du couloir. L'eau est réglée sur « Pôle Nord ». Une voix murmure : « entre... »",
      o: [
        { l: '<x-i class=ic-drop></x-i> Y aller', f: () => { R().party.forEach(p => { p.hpPct = p.hpPct > 0 ? 1 : p.hpPct; mod(p, 'atk', -0.04); }); return 'BRRRRRR. Toute l\'équipe est soignée à 100%... mais tout le monde a un peu rétréci (-4% ATK).'; } },
        { l: '<x-i class=ic-fire></x-i> Régler sur chaud', f: () => { if (Math.random() < 0.5) { healAll(0.4); return 'Ahhhh. Le bonheur. +40% PV.'; } hurtAll(0.1); return 'C\'était BEAUCOUP trop chaud. -10% PV. Tout le monde est rouge.'; } },
      ] },
    { t: 'Le Mime Silencieux', sp: 'zigoto', d: "Un mime fait semblant d'être coincé dans une boîte invisible. Il te regarde. Il attend quelque chose.",
      o: [
        { l: '<x-i class=ic-mask></x-i> Applaudir', f: () => { if (Math.random() < 0.5) return 'Le mime, ému, te donne une relique invisible. Ah non, elle est visible : ' + relic(); R().gold = Math.max(0, R().gold - 15); return 'Le mime s\'incline. Puis il fait semblant de te voler ton portefeuille. Puis il le fait vraiment. -15 <x-i class=ic-coin></x-i>.'; } },
        { l: '<x-i class=ic-chest></x-i> Le libérer de sa boîte', f: () => { xpAll(45); return 'Tu ouvres la boîte invisible. Le mime est libre. Il pleure. Tout le monde a appris quelque chose (+XP).'; } },
      ] },
    { t: 'Le Sage des Poils', sp: 'maitrezobi', d: "« Méditer avec moi, tu veux ? Puissante la raideur intérieure est. Mais patience il faut. »",
      o: [
        { l: '<x-i class=ic-person></x-i> Méditer longtemps', f: () => { const p = G.pick(alivePM()); mod(p, 'atk', 0.1); mod(p, 'def', 0.1); mod(p, 'hp', 0.1); return `${nm(p)} atteint l'illumination. +10% ATK, DÉF et PV. Il lévite un peu.`; } },
        { l: '<x-i class=ic-mask></x-i> Trop long, on y va', f: () => '« Impatient tu es. Mou tu resteras. » Vexant.' },
      ] },
    { t: 'Le Speed-Dating des Zobs', sp: 'vergette', d: "Une salle tamisée, des bougies, une musique romantique. Une pancarte : « Speed-Dating : 3 minutes pour trouver l'amour. Ou un allié. »",
      o: [
        { l: '<x-i class=ic-heart></x-i> Envoyer le plus charmant', f: () => { const p = G.pick(alivePM()); mod(p, 'atk', 0.07); mod(p, 'spd', 0.07); return `${nm(p)} revient avec un numéro de téléphone et une confiance en soi démesurée. +7% ATK et VIT !`; } },
        { l: '<x-i class=ic-mask></x-i> Envoyer le plus timide', f: () => { if (Math.random() < 0.5) { xpAll(70); return 'Il a bégayé pendant 3 minutes. Mais l\'autre a trouvé ça mignon ! Toute l\'équipe est émue (+XP).'; } return 'Il s\'est caché sous la table pendant 3 minutes. Personne n\'a rien remarqué.'; } },
      ] },
    { t: 'Le Contrôle Fiscal', sp: 'prepuce', d: "« Bonjour, Inspection des Bourses. Vous avez déclaré tout cet or ? » Un inspecteur à lunettes ouvre une mallette pleine de formulaires.",
      o: [
        { l: '<x-i class=ic-coin></x-i> Payer 30% de son or', f: () => { const t = Math.round(R().gold * 0.3); R().gold -= t; xpAll(30); return `Tu paies ${t} <x-i class=ic-coin></x-i>. L'inspecteur repart satisfait. Ta conscience est propre (+un peu d'XP).`; } },
        { l: '<x-i class=ic-clipboard></x-i> Remplir les formulaires', f: () => { if (Math.random() < 0.5) { const g = G.gainGold(40); return `Tu trouves une niche fiscale ! Remboursement : +${g} <x-i class=ic-coin></x-i> !`; } hurtAll(0.15); return 'Formulaire 47-B, annexe 12, sous-section Z... Tout le monde a mal à la tête (-15% PV).'; } },
        { l: '<x-i class=ic-person></x-i> Fuir avec la caisse', f: () => { if (Math.random() < 0.6) return 'Tu cours plus vite qu\'un inspecteur. Facile.'; R().gold = Math.round(R().gold * 0.5); return 'Il court très vite, en fait. Amende : la moitié de ton or.'; } },
      ] },
    { t: 'La Télé-Réalité', sp: 'trique', d: "Des caméras partout ! « Bienvenue dans LES ZOBS DE L'AMOUR, saison 12 ! Tu veux participer ? Tout le monde te regarde ! »",
      o: [
        { l: '<x-i class=ic-screen></x-i> Participer', f: () => { const r = Math.random(); if (r < 0.4) { const g = G.gainGold(80); R().party.forEach(p => mod(p, 'crit', 0.05)); return `Tu deviens la star de la saison ! +${g} <x-i class=ic-coin></x-i> de sponsors et +5% critique pour tous.`; } if (r < 0.75) { xpAll(50); return 'Tu termines 3e. Une carrière d\'influenceur commence. (+XP)'; } hurtAll(0.15); return 'Éliminé au premier épisode après une dispute sur la vaisselle. Humiliant. -15% PV.'; } },
        { l: '<x-i class=ic-no></x-i> Refuser poliment', f: () => 'Le producteur pleure. Tu repars dignement.' },
      ] },
    { t: 'Le Chirurgien Esthétique', sp: 'pinocchibre', d: "« Docteur Bistouri, pour vous servir ! Un petit lifting ? Une nouvelle personnalité ? Promotion du jour : 35 pièces ! »",
      o: [
        { l: '<x-i class=ic-mask></x-i> Nouvelle personnalité (35 <x-i class=ic-coin></x-i>)', req: () => R().gold >= 35, f: () => { R().gold -= 35; const p = G.pick(R().party); const e = G.S.coll[p.sid]; const old = G.NATURES[e.nature].n; e.nature = G.ri(0, G.NATURES.length - 1); G.save(); return `${nm(p)} passe de « ${old} » à « ${G.NATURES[e.nature].n} » (${G.NATURES[e.nature].d}). PERMANENT !`; } },
        { l: '<x-i class=ic-heal></x-i> Lifting gratuit', f: () => { const p = G.pick(alivePM()); if (Math.random() < 0.5) { mod(p, 'hp', 0.12); return `${nm(p)} est resplendissant ! +12% PV max.`; } mod(p, 'spd', -0.05); return `${nm(p)} ne peut plus fermer les yeux. -5% VIT. Il voit tout, tout le temps.`; } },
      ] },
    { t: 'Le Djinn de la Lampe', sp: 'phallusdivin', d: "Tu frottes une vieille lampe. POUF ! Un djinn bleu apparaît : « Un vœu, un seul ! Et attention, je suis un peu sourd. »",
      o: [
        { l: '<x-i class=ic-moneybag></x-i> « Je veux de l\'or ! »', f: () => { if (Math.random() < 0.5) { const g = G.gainGold(120); return `« De l'or ? Voilà ! » +${g} <x-i class=ic-coin></x-i> !`; } healAll(0.3); return '« De l\'eau ? Voilà ! » Il te noie dans l\'eau fraîche. Au moins, tout le monde est soigné (+30%).'; } },
        { l: '<x-i class=ic-atkup></x-i> « Je veux être fort ! »', f: () => { if (Math.random() < 0.5) return 'Vœu exaucé : ' + relic('R'); R().party.forEach(p => mod(p, 'def', 0.08)); return '« Être FORT ? Ah, FORT comme un fromage ? » Tout le monde sent fort... et devient plus résistant (+8% DÉF).'; } },
      ] },
    { t: 'L\'Assureur Ambulant', sp: 'tetedenoeud', d: "« Assurance Tout-Zob ! En cas de mort, on vous rembourse... la mort ! 45 pièces, et vous dormez tranquille ! »",
      o: [
        { l: '<x-i class=ic-scroll></x-i> Signer (45 <x-i class=ic-coin></x-i>)', req: () => R().gold >= 45, f: () => { R().gold -= 45; if (!R().relics.includes('bouee')) { R().relics.push('bouee'); return 'Contrat signé ! Tu reçois <x-i class=ic-paw></x-i> <b>Bouée Canard</b> : chaque allié survit une fois par combat à un coup fatal.'; } return 'Tu es déjà assuré. Il prend quand même ton argent. Classique.'; } },
        { l: '<x-i class=ic-mask></x-i> Lire les petites lignes', f: () => { xpAll(35); return 'Tu lis les 400 pages. Tu as appris beaucoup de choses inutiles (+XP).'; } },
      ] },
    { t: 'Le Concours de Beauté', sp: 'boutdchou', d: "« MISS ZOB 2026 ! Le plus beau zob de Slipland gagne la couronne et des gemmes ! » Le jury te fixe.",
      o: [
        { l: '<x-i class=ic-crown></x-i> Présenter le plus rare', f: () => { const best = R().party.slice().sort((a, b) => G.RARITY[G.SPECIES[b.sid].r].ord - G.RARITY[G.SPECIES[a.sid].r].ord)[0]; const ord = G.RARITY[G.SPECIES[best.sid].r].ord; if (Math.random() < 0.25 + ord * 0.15) { G.S.gems += 40; return `${nm(best)} remporte la couronne ! +40 <x-i class=ic-gem></x-i> ! Il pleure de joie dans son écharpe.`; } return `${nm(best)} termine 2e derrière un Morpion. Le jury était acheté.`; } },
        { l: '<x-i class=ic-mask></x-i> Présenter le plus moche', f: () => { G.gainGold(30); return 'Prix spécial du jury : « Le plus courageux ». +30 <x-i class=ic-coin></x-i>.'; } },
      ] },
    { t: 'Le Chat Errant', sp: 'paf', d: "Un chat tout mignon miaule au milieu du couloir. Paf grogne. Le chat le regarde avec mépris.",
      o: [
        { l: '<x-i class=ic-paw></x-i> Le caresser', f: () => { if (Math.random() < 0.55) return 'Il ronronne et te laisse un cadeau : ' + relic(); const p = G.pick(alivePM()); p.hpPct = Math.max(0.05, p.hpPct - 0.2); return `GRIFFURE ! ${nm(p)} perd 20% PV. Le chat s'en va, satisfait.`; } },
        { l: '<x-i class=ic-drop></x-i> Lui donner du lait', f: () => { healAll(0.15); return 'Le chat boit, puis s\'endort sur ton équipe. Moment de paix (+15% PV).'; } },
      ] },
    { t: 'La Grève des Zobs', sp: 'engin', d: "Un piquet de grève bloque le passage. « ON VEUT DES PAUSES CALEÇON PLUS LONGUES ! » scandent des zobs syndiqués.",
      o: [
        { l: '<x-i class=ic-atkup></x-i> Rejoindre la grève', f: () => { healAll(0.35); return 'Solidarité ! Toute l\'équipe fait une pause de 3 heures (+35% PV). Les revendications sont acceptées.'; } },
        { l: '<x-i class=ic-bowl></x-i> Leur offrir des beignets (25 <x-i class=ic-coin></x-i>)', req: () => R().gold >= 25, f: () => { R().gold -= 25; xpAll(80); return 'Ils te laissent passer et t\'apprennent leurs techniques de combat syndical (+beaucoup d\'XP).'; } },
      ] },
    { t: 'L\'Influenceur', sp: 'bigorneau', d: "« Salut la team ! Une petite photo pour mes 3 millions d'abonnés ? Dis \"ZOB\" ! »",
      o: [
        { l: '<x-i class=ic-screen></x-i> Prendre la pose', f: () => { if (Math.random() < 0.6) { G.S.gems += 25; return 'La photo devient virale ! 2 millions de likes. Les sponsors t\'envoient +25 <x-i class=ic-gem></x-i> !'; } return 'Tu avais les yeux fermés. La photo fait 3 likes, dont celui de ta mère.'; } },
        { l: '<x-i class=ic-no></x-i> « Pas de photos ! »', f: () => { R().party.forEach(p => mod(p, 'def', 0.04)); return 'Tu gardes ton mystère. Tout le monde se sent un peu plus solide (+4% DÉF).'; } },
      ] },
    { t: 'Le Grimoire Interdit', sp: 'glandalf', d: "Un livre poussiéreux enchaîné à un pupitre : « LES MISÉRABITES — Tome Interdit ». Il chuchote des choses étranges.",
      o: [
        { l: '<x-i class=ic-book></x-i> Le lire', f: () => { const p = G.pick(alivePM()); mod(p, 'atk', 0.15); mod(p, 'hp', -0.08); return `${nm(p)} lit le grimoire. Ses yeux brillent d'un savoir interdit. +15% ATK, -8% PV max. Il parle en alexandrins maintenant.`; } },
        { l: '<x-i class=ic-fire></x-i> Le brûler', f: () => 'Le livre hurle en brûlant. Il laisse dans les cendres : ' + relic() },
      ] },
    { t: 'Le Banquet Royal', sp: 'zboub', d: "Une table immense couverte de nourriture. Un panneau : « Buffet à volonté, offert par le Roi Slip ». Tout le monde salive.",
      o: [
        { l: '<x-i class=ic-bowl></x-i> Tout manger', f: () => { R().party.forEach(p => { p.hpPct = p.hpPct > 0 ? 1 : p.hpPct; mod(p, 'spd', -0.04); }); return 'Festin ! Toute l\'équipe est soignée à 100%... mais un peu lourde (-4% VIT).'; } },
        { l: '<x-i class=ic-bowl></x-i> Manger raisonnablement', f: () => { healAll(0.4); return 'Une salade et un yaourt. Sage et léger (+40% PV).'; } },
      ] },
    { t: 'Le Portail Dimensionnel', sp: 'astrobite', d: "Un portail tourbillonnant s'ouvre dans le mur. De l'autre côté : un univers où les zobs sont... carrés ?!",
      o: [
        { l: '<x-i class=ic-stun></x-i> Le traverser', f: () => { const r = Math.random(); if (r < 0.35) return 'Tu reviens avec un souvenir d\'une autre dimension : ' + relic('E'); if (r < 0.7) { xpAll(100); return 'Tu passes 10 ans dans l\'autre dimension, mais seulement 3 secondes ici. Énorme XP !'; } hurtAll(0.25); return 'Être carré, ça fait MAL. Tout le monde ressort cabossé (-25% PV).'; } },
        { l: '<x-i class=ic-ore></x-i> Le refermer', f: () => 'Tu bouches le portail avec un vieux matelas. Problème réglé.' },
      ] },
    { t: 'La Machine à Cloner', sp: 'chibrator', d: "« BIP. MACHINE À CLONER. INSÉREZ UN SPÉCIMEN. BIP. » Un tube de verre s'ouvre en sifflant.",
      o: [
        { l: '<x-i class=ic-flask></x-i> Insérer un compagnon', f: () => { const p = G.pick(R().party); const e = G.S.coll[p.sid]; if (Math.random() < 0.55 && e.stars < 5) { e.stars++; G.save(); return `BIP ! Le clone fusionne avec l'original ! ${nm(p)} gagne une <x-i class=ic-star></x-i> étoile PERMANENTE (${e.stars}/5) !`; } mod(p, 'def', -0.05); return `ERREUR. Le clone est sorti à l'envers et s'est enfui. ${nm(p)} est traumatisé (-5% DÉF).`; } },
        { l: '<x-i class=ic-gear></x-i> La démonter pour les pièces', f: () => { const g = G.gainGold(45); return `Tu revends les pièces détachées : +${g} <x-i class=ic-coin></x-i>. BIP... biiip... bi.`; } },
      ] },
  ];
  G.EVENTS = EVENTS;

  G.runEvent = async function () {
    const run = R();
    const ev = G.pick(EVENTS);
    G.stat('events'); run.stats.events++;
    const opts = ev.o.filter(o => !o.req || o.req());
    const html = `<div class="event"><div class="ev-spr">${G.speciesSVG(ev.sp, 0)}</div><p class="ev-d">${ev.d}</p></div>`;
    const i = await G.choose('<x-i class=ic-question></x-i> ' + ev.t, html, opts.map(o => o.l));
    const res = await opts[i].f();
    G.sfx('coin');
    await G.choose('<x-i class=ic-question></x-i> ' + ev.t, `<div class="event"><div class="ev-spr">${G.speciesSVG(ev.sp, 0)}</div><p class="ev-res">${res}</p></div>`, ['Continuer']);
    for (const p of run.party) await G.perkPrompt(p.sid);
  };
})(window.G);
