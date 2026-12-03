/* V13 — Recettes des lignées (1/3) : les 16 Zobs communs.
   Chaque fonction décrit les 7 formes d'un seul Zob. Rien n'est partagé entre deux lignées
   hormis les pièces de base du moteur (tube, gland, bourses, mains, pieds). */
(function (G) {
  'use strict';
  const Z = G.Z13 = G.Z13 || {};

  /* ZBOUB — large, toujours plus large : du galet glacé au mur de banquise qui ferme le monde */
  Z.zboub = (K) => {
    const { f, v, P, E, C, tube, glans, balls, hand, limb, c } = K;
    const W = v([74, 88, 98, 106, 114, 120, 124]), hy = v([168, 138, 122, 112, 104, 98, 92]), ice = c('#e4f7ff'), ice2 = c('#9bdcff');
    if (f >= 5) {
      const n = f === 6 ? 3 : 2;
      for (let i = 0; i < n; i++) K.mirror(sd => { const x = 120 + sd * (82 + i * 30), top = 150 + i * 24 - (f === 6 ? 30 : 0);
        K.back += P(`M${x - 17} 262 V ${top} h 8 v -10 h 9 v 10 h 9 v -10 h 8 v 10 V 262 Z`, i % 2 ? ice2 : ice, 2.8) + K.line([[x - 8, top + 20], [x + 6, top + 40]], '#fff', 3, 'opacity=".7"'); return ''; });
      K.back += K.mirror(sd => [0, 1, 2].map(i => P(`M${120 + sd * (70 + i * 18)} ${150 + i * 8} l 5 ${16 + i * 4} l 5 ${-16 - i * 4} z`, ice, 1.8)).join(''));
    }
    K.mid += balls(120, 240, v([22, 25, 27, 28, 30, 31, 33]), v([20, 24, 27, 30, 33, 36, 38]));
    K.mid += tube([[120, 236], [120, hy + 14]], W);
    K.mid += K.shine([[120 - W * 0.28, 226], [120 - W * 0.3, hy + 34]], 8);
    // bras courts et massifs
    K.mid += K.mirror(sd => limb(120 + sd * W * 0.42, hy + 50, 120 + sd * (W * 0.5 + 20), hy + 82, v([14, 16, 18, 20, 22, 22, 24])) + hand(120 + sd * (W * 0.5 + 22), hy + 86, v([9, 10, 11, 12, 13, 13, 14]), f >= 3 ? K.STEEL : K.B, sd > 0));
    if (f >= 2) for (let i = 0; i < (f >= 4 ? 4 : 3); i++) { const y = hy + 46 + i * 24; K.mid += P(`M${120 - W / 2 + 2} ${y} Q 120 ${y + 7} ${120 + W / 2 - 2} ${y} v 11 Q 120 ${y + 18} ${120 - W / 2 + 2} ${y + 11} Z`, f >= 3 ? K.STEEL : ice, 2.4); }
    if (f >= 3) {   // bouclier
      const sx = 120 - W * 0.5 - 26, sy = hy + 96, k = v([0, 0, 0, 1, 1.25, 1.4, 1.55]);
      K.front += P(`M${sx - 22 * k} ${sy - 30 * k} H ${sx + 22 * k} V ${sy + 6 * k} Q ${sx + 20 * k} ${sy + 34 * k} ${sx} ${sy + 46 * k} Q ${sx - 20 * k} ${sy + 34 * k} ${sx - 22 * k} ${sy + 6 * k} Z`, f >= 5 ? ice2 : K.STEEL, 3.2) +
        P(`M${sx} ${sy - 22 * k} l ${9 * k} ${16 * k} l ${-9 * k} ${16 * k} l ${-9 * k} ${-16 * k} z`, f >= 5 ? ice : K.c('#4fa3ff'), 2.2);
    }
    if (f >= 4) K.mid += K.mirror(sd => P(`M${120 + sd * W * 0.32} ${hy + 30} h ${sd * 34} v -22 h ${-sd * 8} v 8 h ${-sd * 8} v -8 h ${-sd * 9} v 8 h ${-sd * 9} Z`, f >= 5 ? ice : K.STEEL, 2.6));
    K.mid += glans(120, hy, W * 0.6, W * 0.4, { shape: 'wide', eyes: f >= 3 ? 'round' : undefined });
    if (f >= 3) K.front += P(`M${120 - W * 0.58} ${hy - 4} Q ${120 - W * 0.6} ${hy - W * 0.46} 120 ${hy - W * 0.48} Q ${120 + W * 0.6} ${hy - W * 0.46} ${120 + W * 0.58} ${hy - 4} L ${120 + W * 0.5} ${hy - 8} Q 120 ${hy - W * 0.3} ${120 - W * 0.5} ${hy - 8} Z`, f >= 5 ? ice2 : K.STEEL, 2.8);
    if (f === 6) K.front += [-2, -1, 0, 1, 2].map(i => P(`M${120 + i * 16 - 7} ${hy - W * 0.44} l 7 ${-18 - (2 - Math.abs(i)) * 8} l 7 ${18 + (2 - Math.abs(i)) * 8} z`, ice, 2.2)).join('') + K.twinkle(60, 60, 9) + K.twinkle(186, 40, 7, '#fff', 0.6);
    if (f === 0) K.mid += P('M104 196 q 16 8 32 0', 'none', 2.4);
    K.anc.feet = [{ x: 98, y: 258, dir: -1 }, { x: 142, y: 258, dir: 1 }];
    K.breath = 3;
  };

  /* POPAUL — sanguin : la colère monte en vapeur, puis en cornes, puis en volcan */
  Z.popaul = (K) => {
    const { f, v, P, C, tube, glans, balls, hand, limb, flame, c } = K;
    const hy = v([162, 124, 110, 112, 104, 98, 92]), lean = v([0, 4, 8, 14, 16, 14, 10]), W = v([60, 64, 70, 78, 84, 90, 96]);
    const fist = v([10, 14, 17, 21, 24, 27, 30]), lava = c('#ff8a1f'), rock = c('#4a2a2a');
    if (f >= 5) K.back += K.mirror(sd => P(`M${120 + sd * 30} 150 C ${120 + sd * 90} 90 ${120 + sd * 120} 120 ${120 + sd * 112} 70 L ${120 + sd * 96} 100 L ${120 + sd * 80} 80 L ${120 + sd * 70} 112 Z`, rock, 3) + K.line([[120 + sd * 50, 140], [120 + sd * 86, 104]], '#ff8a1f', 4));
    if (f === 6) K.back += K.mirror(sd => limb(120 + sd * 30, 140, 120 + sd * 92, 128, 16) + hand(120 + sd * 98, 124, 18, K.B, false) + flame(120 + sd * 98, 112, 16));
    K.mid += balls(120, 238, v([20, 23, 25, 27, 28, 30, 32]), v([18, 21, 24, 27, 30, 32, 34]));
    K.mid += tube([[120, 236], [120 + lean * 0.4, 180], [120 + lean, hy + 14]], [W * 0.92, W]);
    if (f >= 3) K.mid += P(`M${120 - W / 2} 214 L ${120 + W / 2} 214 L ${120 + W / 2 - 6} 236 L 120 228 L ${120 - W / 2 + 6} 236 Z`, c('#6b3a1e'), 2.6);   // pagne
    if (f >= 5) K.mid += K.mirror(sd => P(`M${120 + lean + sd * W * 0.2} ${hy + 30} q ${sd * 30} -6 ${sd * 42} 16 q ${-sd * 14} 12 ${-sd * 40} 6 z`, rock, 2.8) + K.line([[120 + lean + sd * W * 0.4, hy + 36], [120 + lean + sd * W * 0.7, hy + 44]], '#ff8a1f', 3));
    // bras et poings de bagarreur
    K.mid += K.mirror(sd => limb(120 + lean + sd * W * 0.4, hy + 44, 120 + lean + sd * (W * 0.5 + 26), hy + 92, v([12, 14, 16, 19, 22, 24, 26]), K.B, sd * -8) + hand(120 + lean + sd * (W * 0.5 + 28), hy + 98, fist, K.B, sd > 0));
    if (f >= 4) K.mid += K.mirror(sd => flame(120 + lean + sd * (W * 0.5 + 28), hy + 98 - fist, fist * 0.8, lava, c('#fff1a8'), 'z13-flick', sd > 0 ? 0.2 : 0));
    // veines qui battent
    if (f >= 2) K.front += `<g class="z13-pulse" style="transform-origin:${120 + lean + W * 0.26}px ${hy - 16}px">${K.line([[120 + lean + W * 0.18, hy - 22], [120 + lean + W * 0.26, hy - 14], [120 + lean + W * 0.34, hy - 20]], '#d10f2b', 4)}${K.line([[120 + lean + W * 0.26, hy - 14], [120 + lean + W * 0.24, hy - 6]], '#d10f2b', 4)}</g>`;
    if (f >= 3) K.mid += K.mirror(sd => K.spike(120 + lean + sd * W * 0.32, hy - W * 0.28, sd > 0 ? -60 : -120, v([0, 0, 0, 18, 24, 32, 40]), 12, c('#fff3d6')));
    if (f >= 4) K.mid += [0, 1, 2].map(i => flame(120 + lean - 14 + i * 14, hy - W * 0.36, 12 + (i === 1 ? 6 : 0), lava, c('#fff1a8'), 'z13-flick', i * 0.15)).join('');
    K.mid += glans(120 + lean, hy, W * 0.56, W * 0.42, { brow: 'thick' });
    if (f === 6) K.front += C(120 + lean, hy - W * 0.62, 10, lava, 2.4, 'class="z13-pulse"') + [0, 1, 2, 3].map(i => K.flame(120 + lean - 30 + i * 20, hy - W * 0.58, 14, c('#ff4d1f'), c('#ffd23f'), 'z13-flick', i * 0.1)).join('');
    if (f <= 1) K.fx += `<g class="z13-drift">${[0, 1].map(i => C(120 + lean + 18 + i * 12, hy - 30 - i * 14, 5 + i * 2, c('#ffffffcc'), 1.6)).join('')}</g>`;
    K.breath = 1.6;
  };

  /* KIKI — médecin gluant : de la goutte infirmière à la potion universelle */
  Z.kiki = (K) => {
    const { f, v, P, E, C, tube, glans, hand, limb, c } = K;
    const cross = (x, y, s, col = c('#ff3d5e')) => P(`M${x - s / 3} ${y - s} h ${s * 2 / 3} v ${s * 2 / 3} h ${s / 3 * 2} v ${s * 2 / 3} h ${-s / 3 * 2} v ${s * 2 / 3} h ${-s * 2 / 3} v ${-s * 2 / 3} h ${-s * 2 / 3} v ${-s * 2 / 3} h ${s * 2 / 3} Z`, col, 2);
    if (f === 6) {   // corps-fiole de panacée
      K.back += `<g class="z13-spin" style="transform-origin:120px 150px">${[0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3; return K.rot(i * 60, 120 + Math.cos(a) * 104, 150 + Math.sin(a) * 92, P(`M${120 + Math.cos(a) * 104 - 10} ${150 + Math.sin(a) * 92 - 5} h 20 a 5 5 0 0 1 0 10 h -20 a 5 5 0 0 1 0 -10 z`, i % 2 ? c('#ff6b8a') : c('#fff'), 2)); }).join('')}</g>`;
      K.mid += P('M86 128 Q 40 170 54 226 Q 66 262 120 262 Q 174 262 186 226 Q 200 170 154 128 Z', c('#e9fbff'), 3.4) + P('M62 200 Q 120 186 178 200 Q 178 252 120 254 Q 62 252 62 200 Z', K.CORE, 0, 'opacity=".9"') + K.hl(80, 170, 12, 26, 20);
      K.mid += [0, 1, 2].map(i => C(96 + i * 22, 230 - i * 10, 4 + i, c('#fff'), 1.4, `class="z13-bob" style="animation-delay:${i * 0.4}s"`)).join('');
      K.mid += cross(120, 212, 16);
      K.mid += tube([[120, 140], [120, 96]], 50, K.B) + glans(120, 82, 34, 26, { eyes: 'cute', mouth: 'smile', glow: '#7dffb2' });
      K.mid += K.ring(120, 40, 34, 8, '#7dffb2', 5, 'class="z13-pulse" style="transform-origin:120px 40px"');
      K.neck(120, 108, 46); return;
    }
    const hy = v([176, 140, 124, 112, 106, 96]), W = v([62, 66, 72, 74, 78, 82]);
    if (f === 5) K.back += C(120, 150, 98, c('#b9ffd8'), 3, 'opacity=".55"') + K.hl(80, 92, 18, 10) + cross(120, 44, 20, c('#ffffff')), K.float = true;
    // corps de gelée qui coule vers le bas
    const bot = f === 5 ? 226 : 258;
    K.mid += P(`M${120 - W / 2} ${hy + 20} Q ${120 - W * 0.62} ${bot - 30} ${120 - W * 0.78} ${bot - 4} Q ${120 - W * 0.5} ${bot + 4} ${120 - W * 0.3} ${bot - 6} Q ${120 - W * 0.2} ${bot + 6} 120 ${bot} Q ${120 + W * 0.25} ${bot + 6} ${120 + W * 0.36} ${bot - 6} Q ${120 + W * 0.56} ${bot + 4} ${120 + W * 0.78} ${bot - 4} Q ${120 + W * 0.62} ${bot - 30} ${120 + W / 2} ${hy + 20} Z`, K.B, 3.2);
    K.mid += K.shine([[120 - W * 0.24, bot - 30], [120 - W * 0.3, hy + 40]], 7) + C(120 + W * 0.2, bot - 40, 5, K.L, 0) + C(120 - W * 0.05, bot - 22, 3.5, K.L, 0);
    if (f >= 1) K.mid += K.mirror(sd => limb(120 + sd * W * 0.44, hy + 44, 120 + sd * (W * 0.5 + 18), hy + 74, 12) + hand(120 + sd * (W * 0.5 + 18), hy + 78, 9, K.B, sd > 0));
    if (f >= 3) K.mid += P(`M${120 - W * 0.3} ${hy + 30} Q ${120 - W * 0.36} ${hy + 76} 120 ${hy + 84} Q ${120 + W * 0.36} ${hy + 76} ${120 + W * 0.3} ${hy + 30}`, 'none', 3) + C(120, hy + 88, 7, K.STEEL, 2.4);   // stéthoscope
    if (f >= 4) K.front += K.rot(-30, 120 + W * 0.5 + 22, hy + 74, P(`M${120 + W * 0.5 + 16} ${hy + 30} h 12 v 40 h -12 z`, c('#e9fbff'), 2.4) + P(`M${120 + W * 0.5 + 18} ${hy + 50} h 8 v 20 h -8 z`, c('#7dffb2'), 0) + P(`M${120 + W * 0.5 + 21} ${hy + 70} v 16`, 'none', 2.4) + P(`M${120 + W * 0.5 + 12} ${hy + 28} h 20`, 'none', 3));
    K.mid += glans(120, hy, W * 0.52, W * 0.38, { eyes: f >= 4 ? 'glasses' : 'cute' });
    if (f >= 2 && f < 4) K.front += P(`M${120 - 24} ${hy - W * 0.3} Q 120 ${hy - W * 0.62} ${120 + 24} ${hy - W * 0.3} Z`, c('#fff'), 2.6) + cross(120, hy - W * 0.42, 7);
    if (f === 3) K.front += C(120 - W * 0.32, hy - W * 0.32, 9, K.STEEL, 2.2) + C(120 - W * 0.32, hy - W * 0.32, 4, c('#fff'), 0);
    if (f >= 4) K.front += P(`M${120 - 34} ${hy - W * 0.36} L 120 ${hy - W * 0.5} L ${120 + 34} ${hy - W * 0.36} L 120 ${hy - W * 0.24} Z`, c('#2b2440'), 2.6) + K.line([[120 + 30, hy - W * 0.36], [120 + 34, hy - W * 0.12]], '#ffd23f', 2.4);
    if (f === 0) K.mid += cross(120, hy + 44, 6);
    if (f >= 1 && f < 3) K.front += cross(120, hy + 50, 7);
    if (f === 5) K.front += cross(120, hy + 54, 10);
    K.neck(120, hy + 26, W * 0.8);
  };

  /* ZIZI — petit, vexé et rapide : bandeau, puis lames, puis kami invisible */
  Z.zizi = (K) => {
    const { f, v, P, E, C, tube, glans, balls, hand, limb, foot, c } = K;
    const hy = v([178, 144, 128, 116, 110, 104, 96]), W = v([44, 46, 48, 50, 52, 56, 58]), red = c('#e8243c'), steel = K.STEEL, dark = c('#2a2238');
    const blade = (x, y, ang, len) => K.rot(ang, x, y, P(`M${x - 3} ${y} L ${x - 3} ${y - len} Q ${x} ${y - len - 12} ${x + 4} ${y - len} L ${x + 4} ${y} Z`, steel, 2.2) + P(`M${x - 8} ${y} h 16 v 5 h -16 z`, c('#ffd23f'), 2) + P(`M${x - 2.5} ${y + 5} h 6 v 16 h -6 z`, dark, 2));
    if (f >= 4 && !K.sil) K.back += [1, 2].map(i => `<g opacity="${0.28 / i}" transform="translate(${-i * 16} 4)">${tube([[120, 246], [120, hy + 10]], W, K.c('#3b2b5c'), 0)}<ellipse cx="120" cy="${hy}" rx="${W * 0.55}" ry="${W * 0.4}" fill="#3b2b5c"/></g>`).join('');
    if (f === 6) { K.float = true; K.back += `<g class="z13-spin" style="transform-origin:120px 150px">${[0, 1, 2, 3, 4, 5].map(i => blade(120 + Math.cos(i * Math.PI / 3) * 100, 150 + Math.sin(i * Math.PI / 3) * 92, i * 60 + 90, 34)).join('')}</g>`; }
    if (f === 6) K.mid += P('M100 230 Q 120 290 150 250 Q 132 262 128 236 Z', c('#c9b8ff'), 2.4, 'opacity=".8"');
    else { K.mid += K.mirror(sd => limb(120 + sd * 10, 236, 120 + sd * v([14, 16, 20, 24, 26, 28, 28]), 252, 10) + foot(120 + sd * v([14, 16, 20, 24, 26, 28, 28]), 260, 18, sd)); K.mid += balls(120, 232, v([12, 13, 14, 15, 16, 17, 17]), 12); }
    if (f >= 3 && f < 6) K.back += blade(120 + 16, hy + 70, -150, 64);   // katana dans le dos
    K.mid += tube([[120, 232], [120, hy + 10]], W);
    if (f >= 5) K.mid += K.mirror(sd => P(`M${120 + sd * W * 0.3} ${hy + 28} q ${sd * 30} -6 ${sd * 38} 24 l ${-sd * 12} 6 q ${-sd * 6} -16 ${-sd * 26} -14 z`, c('#c0163f'), 2.6) + K.line([[120 + sd * (W * 0.3 + 10), hy + 34], [120 + sd * (W * 0.3 + 26), hy + 44]], '#ffd23f', 2.4));
    if (f >= 2) K.mid += P(`M${120 - W / 2} ${hy + 60} h ${W} v 9 h ${-W} z`, dark, 2.2);   // ceinture
    K.mid += K.mirror(sd => limb(120 + sd * W * 0.4, hy + 36, 120 + sd * (W * 0.5 + 18), hy + 60, 9, K.B, sd * 6) + hand(120 + sd * (W * 0.5 + 20), hy + 62, 7.5, K.B, sd > 0));
    if (f >= 4) K.front += blade(120 + W * 0.5 + 20, hy + 62, 35, v([0, 0, 0, 0, 46, 54, 58])) + blade(120 - W * 0.5 - 20, hy + 62, -35, v([0, 0, 0, 0, 46, 54, 58]));
    if (f === 1) K.front += K.rot(30, 120 + W * 0.5 + 20, hy + 62, P(`M${120 + W * 0.5 + 18} ${hy + 62} v -40 h 4 v 40 z`, c('#a8743d'), 2));
    if (f === 2 || f === 3) K.front += K.star(120 + W * 0.5 + 20, hy + 62, 11, steel, 4, 0.35, 2, 0, 'class="z13-spin" style="transform-origin:' + (120 + W * 0.5 + 20) + 'px ' + (hy + 62) + 'px"');
    K.mid += glans(120, hy, W * 0.62, W * 0.48, { shape: 'bullet', eyes: f >= 2 ? 'angry' : undefined, mouth: f >= 2 ? 'flat' : undefined });
    // bandeau (et ses pans qui flottent), masque à partir de la forme 3
    K.front += P(`M${120 - W * 0.62} ${hy - 9} Q 120 ${hy - 15} ${120 + W * 0.62} ${hy - 9} v 7 Q 120 ${hy - 8} ${120 - W * 0.62} ${hy - 2} Z`, red, 2.2) + K.g('z13-wag', P(`M${120 - W * 0.6} ${hy - 6} q -18 -4 -26 8 q 10 -2 14 6 q 4 -10 12 -10 z`, red, 2), [120 - W * 0.6, hy - 6]);
    if (f >= 2) K.front += P(`M${120 - W * 0.6} ${hy + 8} Q 120 ${hy + 4} ${120 + W * 0.6} ${hy + 8} Q ${120 + W * 0.5} ${hy + W * 0.4} 120 ${hy + W * 0.44} Q ${120 - W * 0.5} ${hy + W * 0.4} ${120 - W * 0.6} ${hy + 8} Z`, dark, 2.2);
    if (f >= 3) K.back += K.g('z13-sway', tube([[120, hy - W * 0.4], [96, hy - W * 0.55], [80, hy - 4], [70, hy + 30]], [12, 6], c('#3a2a1e')), [120, hy - W * 0.4]);
    if (f >= 5) K.front += P(`M${120 - W * 0.66} ${hy - 6} Q 120 ${hy - W * 0.75} ${120 + W * 0.66} ${hy - 6} Z`, c('#2a2238'), 2.6) + K.mirror(sd => P(`M${120 + sd * 8} ${hy - W * 0.5} Q ${120 + sd * 30} ${hy - W * 0.9} ${120 + sd * 26} ${hy - W * 1.15} Q ${120 + sd * 18} ${hy - W * 0.8} ${120 + sd * 2} ${hy - W * 0.56} Z`, K.GOLD, 2.2));
    if (f === 6) K.fx += K.twinkle(40, 50, 9) + K.twinkle(204, 70, 8, '#fff', 0.5) + K.twinkle(40, 210, 7, '#fff', 1);
  };

  /* QUÉQUETTE — l'apprentie ratée devenue omnisciente : chapeau, livre, troisième œil */
  Z.quequette = (K) => {
    const { f, v, P, E, C, tube, glans, hand, limb, star, c } = K;
    const hy = v([176, 142, 124, 110, 102, 96, 92]), W = v([46, 50, 52, 56, 58, 60, 62]), robe = K.hue(0, 55, 34), robeL = K.hue(10, 60, 46), gold = K.GOLD;
    if (f >= 4) K.back += `<g class="z13-spin" style="transform-origin:120px ${hy + 40}px">${K.ring(120, hy + 40, v([0, 0, 0, 0, 92, 100, 112]), v([0, 0, 0, 0, 92, 100, 112]), '#c8a8ff', 3, 'stroke-dasharray="3 9"')}${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, R = v([0, 0, 0, 0, 92, 100, 112]); return `<text x="${(120 + Math.cos(a) * R).toFixed(1)}" y="${(hy + 44 + Math.sin(a) * R).toFixed(1)}" font-size="14" font-weight="900" fill="${K.c('#e6d6ff')}" text-anchor="middle">${'ᚠᚢᚦᚨᚱᚲᚷᚹ'[i]}</text>`; }).join('')}</g>`;
    if (f >= 5) { K.float = f === 6; K.back += P(`M${120 - 22} ${hy + 30} Q 30 ${hy + 120} 50 250 L 190 250 Q 210 ${hy + 120} ${120 + 22} ${hy + 30} Z`, K.c('#1b1540'), 3) + [[66, 210], [90, 180], [160, 200], [176, 236], [110, 236], [146, 160]].map(([x, y], i) => K.twinkle(x, y, 6, '#fff', i * 0.3)).join(''); }
    // robe-tige qui s'allonge
    const rb = f >= 3 ? 250 : 236;
    if (f >= 3) K.mid += P(`M${120 - W * 0.4} ${hy + 22} Q ${120 - W * 0.6} 200 ${120 - W * 0.95} ${rb} Q 120 ${rb + 12} ${120 + W * 0.95} ${rb} Q ${120 + W * 0.6} 200 ${120 + W * 0.4} ${hy + 22} Z`, robe, 3) + K.line([[120, hy + 30], [120, rb + 4]], robeL, 4);
    else { K.mid += K.balls(120, 238, v([14, 16, 17]), 14) + tube([[120, 236], [120, hy + 10]], W); }
    K.mid += K.mirror(sd => limb(120 + sd * W * 0.38, hy + 36, 120 + sd * (W * 0.5 + 16), hy + 66, 10, f >= 3 ? robe : K.B, sd * 4) + hand(120 + sd * (W * 0.5 + 18), hy + 68, 8, K.B, sd > 0));
    if (f >= 3) {   // bâton à orbe
      const x = 120 + W * 0.5 + 20; K.mid += P(`M${x - 2.5} ${hy - 30} h 5 V 252 h -5 Z`, c('#7a4a2a'), 2) + C(x, hy - 38, v([0, 0, 0, 11, 12, 13, 15]), K.CORE, 2.6, `class="z13-pulse" style="transform-origin:${x}px ${hy - 38}px"`);
    }
    if (f === 2 || f >= 4) {   // livre ouvert qui flotte
      const bx = 120 - W * 0.5 - 30, by = hy + (f === 2 ? 72 : 40);
      K.front += K.g('z13-bob', P(`M${bx - 22} ${by} Q ${bx - 11} ${by - 8} ${bx} ${by} Q ${bx + 11} ${by - 8} ${bx + 22} ${by} v 22 Q ${bx + 11} ${by + 14} ${bx} ${by + 22} Q ${bx - 11} ${by + 14} ${bx - 22} ${by + 22} Z`, c('#fff7e0'), 2.4) + P(`M${bx} ${by} v 22`, 'none', 2) + K.line([[bx - 16, by + 8], [bx - 5, by + 6]], '#8f5bff', 2) + K.line([[bx + 5, by + 6], [bx + 16, by + 8]], '#8f5bff', 2));
    }
    if (f === 0 || f === 1) K.front += K.g('z13-drift', star(150, hy - 14, 7, c('#ffe066'), 5, 0.45, 1.6));
    K.mid += glans(120, hy, W * 0.6, W * 0.46, { eyes: f >= 6 ? 'star' : undefined });
    if (f === 6) K.front += K.E(120, hy - W * 0.18, 7, 9, c('#fff'), 2.2) + C(120, hy - W * 0.18, 4, c('#8f5bff'), 0, 'class="z13-pulse"');
    // chapeau pointu qui grandit forme après forme
    if (f >= 1) {
      const hh = v([0, 26, 46, 60, 68, 78, 92]), br = W * v([0, 0.6, 0.8, 0.9, 0.95, 1, 1.05]), bend = v([0, 4, 10, 16, 20, 26, 30]);
      K.front += P(`M${120 - br} ${hy - W * 0.3} Q 120 ${hy - W * 0.24} ${120 + br} ${hy - W * 0.3} Q ${120 + br * 0.6} ${hy - W * 0.44} ${120 + br * 0.42} ${hy - W * 0.44} Q ${120 + br * 0.2} ${hy - W * 0.44 - hh * 0.6} ${120 + bend} ${hy - W * 0.44 - hh} Q ${120 - br * 0.2} ${hy - W * 0.44 - hh * 0.4} ${120 - br * 0.42} ${hy - W * 0.44} Q ${120 - br * 0.6} ${hy - W * 0.44} ${120 - br} ${hy - W * 0.3} Z`, robe, 2.8);
      K.front += P(`M${120 - br * 0.44} ${hy - W * 0.44} Q 120 ${hy - W * 0.36} ${120 + br * 0.44} ${hy - W * 0.44} l -2 -7 Q 120 ${hy - W * 0.46} ${120 - br * 0.42} ${hy - W * 0.5} Z`, gold, 2);
      if (f >= 4) K.front += [0.3, 0.55, 0.8].map((k, i) => star(120 + bend * k - 6 + i * 5, hy - W * 0.44 - hh * k, 5 + i, c('#ffe066'), 5, 0.45, 1.4)).join('');
      if (f === 6) K.front += K.mirror(sd => K.E(120 + sd * 14 + bend * 0.2, hy - W * 0.44 - hh * 0.3, 5, 6, c('#fff'), 1.8) + C(120 + sd * 14 + bend * 0.2, hy - W * 0.44 - hh * 0.3, 2.6, c('#8f5bff'), 0));
    }
    K.neck(120, hy + 24, W * 0.84);
  };

  /* BIROUTE — rockeur : banane, micro, guitare, puis un mur d'enceintes */
  Z.biroute = (K) => {
    const { f, v, P, E, C, tube, glans, balls, hand, limb, foot, c } = K;
    const hy = v([174, 140, 122, 112, 106, 100, 92]), W = v([46, 50, 54, 58, 60, 62, 66]), blk = c('#1d1a26'), red = c('#ff3b3b');
    const amp = (x, y, w, hgt) => P(`M${x - w / 2} ${y - hgt} h ${w} v ${hgt} h ${-w} Z`, blk, 2.8) + [0.3, 0.72].map(k => C(x, y - hgt * k, w * 0.3, c('#3a3548'), 2.2) + C(x, y - hgt * k, w * 0.1, c('#6d6880'), 0)).join('');
    if (f >= 4) K.back += K.mirror(sd => amp(120 + sd * (f === 6 ? 92 : 86), 262, f === 6 ? 52 : 44, f === 6 ? 120 : 76) + (f === 6 ? amp(120 + sd * 92, 140, 46, 60) : ''));
    if (f >= 5) K.back += K.mirror(sd => K.g('z13-blinkfx', P(`M${120 + sd * 70} 40 l ${sd * 14} 22 l ${-sd * 8} 2 l ${sd * 12} 24 l ${-sd * 22} -26 l ${sd * 8} -2 z`, c('#ffe066'), 2)));
    K.mid += K.mirror(sd => limb(120 + sd * 12, 236, 120 + sd * 22, 252, 11) + foot(120 + sd * 22, 260, 20, sd, f >= 3 ? blk : K.B));
    K.mid += balls(120, 232, v([13, 14, 15, 16, 17, 18, 19]), 13);
    K.mid += tube([[120, 232], [120, hy + 10]], W);
    if (f >= 3) K.mid += P(`M${120 - W / 2 - 2} ${hy + 24} L ${120 + W / 2 + 2} ${hy + 24} L ${120 + W / 2 + 2} ${hy + 86} L ${120 - W / 2 - 2} ${hy + 86} Z`, blk, 2.6) + P(`M${120 - 8} ${hy + 24} L 120 ${hy + 56} L ${120 + 8} ${hy + 24}`, K.B, 2) + K.mirror(sd => [0, 1, 2].map(i => K.spike(120 + sd * (W / 2), hy + 30 + i * 12, sd > 0 ? 0 : 180, 7, 6, K.STEEL, 1.6)).join(''));
    // guitare (électrique, puis Flying V enflammée)
    if (f >= 2) {
      const gx = 120, gy = hy + 82, vshape = f >= 5;
      const bodyG = vshape ? P(`M${gx - 6} ${gy - 10} L ${gx - 46} ${gy + 26} L ${gx - 30} ${gy + 34} L ${gx} ${gy + 8} L ${gx + 6} ${gy + 30} L ${gx + 22} ${gy + 22} Z`, red, 2.8) : P(`M${gx - 30} ${gy} Q ${gx - 40} ${gy + 26} ${gx - 14} ${gy + 30} Q ${gx + 4} ${gy + 36} ${gx + 10} ${gy + 18} Q ${gx + 20} ${gy + 8} ${gx + 8} ${gy - 4} Q ${gx - 6} ${gy - 14} ${gx - 30} ${gy} Z`, red, 2.8);
      K.front += K.g('z13-strum', K.rot(-28, gx, gy, bodyG + P(`M${gx + 4} ${gy - 2} L ${gx + 58} ${gy - 40} l 4 5 L ${gx + 8} ${gy + 4} Z`, c('#7a4a2a'), 2) + P(`M${gx + 56} ${gy - 44} l 12 -6 l 4 8 l -10 4 Z`, blk, 2) + K.C(gx - 12, gy + 14, 5, blk, 1.6)), [gx, gy]);
    }
    K.mid += K.mirror(sd => limb(120 + sd * W * 0.4, hy + 34, 120 + sd * 20, hy + 84, 10, f >= 3 ? blk : K.B, sd * 14) + hand(120 + sd * 20, hy + 86, 8, K.B, sd > 0));
    if (f === 1) K.front += P(`M${120 + 22} ${hy + 84} l 10 -26`, 'none', 4) + C(120 + 33, hy + 54, 7, c('#4a4a5a'), 2);
    if (f >= 3) K.back += K.g('z13-sway', tube([[120, hy - W * 0.3], [120 - W * 0.6, hy + 4], [120 - W * 0.7, hy + 50]], [W * 0.9, 14], c('#2a1a14')), [120, hy - 20]) + K.g('z13-sway2', tube([[120, hy - W * 0.3], [120 + W * 0.6, hy + 4], [120 + W * 0.7, hy + 50]], [W * 0.9, 14], c('#2a1a14')), [120, hy - 20]);
    K.mid += glans(120, hy, W * 0.6, W * 0.46, {});
    // la banane
    const pb = v([12, 20, 28, 30, 32, 36, 42]);
    K.front += P(`M${120 - W * 0.56} ${hy - W * 0.28} Q ${120 - W * 0.4} ${hy - W * 0.5 - pb} ${120 + W * 0.4 + pb * 0.6} ${hy - W * 0.44 - pb * 0.6} Q ${120 + W * 0.3} ${hy - W * 0.36} ${120 + W * 0.56} ${hy - W * 0.24} Q 120 ${hy - W * 0.4} ${120 - W * 0.56} ${hy - W * 0.28} Z`, c('#1d1a26'), 2.6) + K.line([[120 - W * 0.3, hy - W * 0.46 - pb * 0.4], [120 + W * 0.2, hy - W * 0.5 - pb * 0.5]], '#5a5470', 3);
    if (f === 6) K.front += K.mirror(sd => K.flame(120 + sd * 40, 250, 18, c('#ffb400'), c('#fff1a8'), 'z13-flick', sd > 0 ? 0.2 : 0));
    if (f >= 2) K.fx += K.g('z13-drift', `<text x="${190}" y="${hy - 10}" font-size="22" font-weight="900" fill="${K.c('#ffe066')}" stroke="${K.OL}" stroke-width="1.5">♪</text>`);
  };

  /* ZGEG — élevé par les moumoutes : il se couvre de poils jusqu'à devenir loup-garou */
  Z.zgeg = (K) => {
    const { f, v, P, E, C, tube, glans, balls, hand, limb, foot, c } = K;
    const fur = K.D, furL = K.L;
    const shag = (cx, cy, rx, ry, n, col = fur, jag = 8) => P(Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, rr = i % 2 ? 1 : 1 + jag / Math.max(rx, ry); return (i ? 'L' : 'M') + (cx + Math.cos(a) * rx * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * ry * rr).toFixed(1); }).join(' ') + ' Z', col, 2.6);
    if (f === 5) {   // fauve à quatre pattes
      K.mid += [72, 92, 150, 172].map((x, i) => tube([[x, 176], [x + (i < 2 ? -4 : 4), 222], [x, 256]], [22, 18], i % 2 ? K.B : fur, 3) + K.mirror(sd => K.spike(x + sd * 5, 258, 90, 8, 5, c('#fff8e6'), 1.6))).join('');
      K.mid += shag(118, 160, 70, 38, 22, fur, 10) + E(118, 160, 62, 32, K.B, 3);
      K.back += K.g('z13-wag', tube([[56, 150], [30, 120], [36, 92]], [18, 10], fur), [56, 150]);
      K.mid += balls(70, 192, 14, 12);
      K.mid += shag(180, 112, 54, 50, 18, c('#4a2e18'), 12) + glans(184, 112, 32, 26, { mouth: 'fangs' }) + K.mirror(sd => K.spike(184 + sd * 16, 132, 90 + sd * 30, 18, 8, c('#fff8e6')));
      K.neck(184, 140, 40); return;
    }
    if (f === 6) {   // Zgegarou : loup-garou debout sous la lune
      K.back += C(176, 52, 34, c('#fff6cc'), 0, 'opacity=".9"') + C(186, 46, 6, c('#efe3a0'), 0) + C(166, 62, 4, c('#efe3a0'), 0);
      K.mid += K.mirror(sd => tube([[120 + sd * 22, 200], [120 + sd * 40, 226], [120 + sd * 30, 256]], [30, 18], fur) + K.mirror(s2 => K.spike(120 + sd * 30 + s2 * 6, 258, 90, 9, 6, c('#fff8e6'), 1.6)));
      K.mid += shag(120, 160, 58, 66, 20, fur, 12) + E(120, 166, 44, 54, K.B, 3) + K.line([[104, 140], [118, 150], [134, 140]], '#3a2410', 3, 'opacity=".6"');
      K.mid += K.mirror(sd => tube([[120 + sd * 40, 128], [120 + sd * 74, 162], [120 + sd * 82, 206]], [26, 18], fur) + [-1, 0, 1].map(i => K.spike(120 + sd * 82 + i * 7, 212, 90 + i * 14, 14, 6, c('#fff8e6'), 1.8)).join(''));
      K.mid += shag(120, 96, 54, 44, 20, c('#3a2410'), 14) + K.mirror(sd => P(`M${120 + sd * 22} 70 L ${120 + sd * 40} 26 L ${120 + sd * 44} 72 Z`, fur, 2.8));
      K.mid += glans(120, 96, 34, 28, { mouth: 'fangs', shape: 'bullet', glow: '#ffe066' });
      K.neck(120, 124, 50); return;
    }
    const hy = v([170, 138, 128, 120, 112]), W = v([48, 52, 58, 64, 70]), crouch = v([0, 0, 10, 14, 10]);
    if (f === 4) K.back += [[54, 160, -30], [186, 150, 30], [60, 220, -60], [184, 214, 60], [120, 60, 0]].map(([x, y, a]) => K.rot(a, x, y, K.line([[x, y + 20], [x, y - 20]], '#6b4a26', 5) + K.leaf(x, y - 14, 20, -60, c('#6cbf3a')) + K.leaf(x, y - 4, 18, -120, c('#58a832')))).join('');
    K.mid += K.mirror(sd => limb(120 + sd * 14, 230 + crouch * 0.3, 120 + sd * (22 + crouch), 252, 13, fur) + foot(120 + sd * (22 + crouch), 260, 22, sd, fur));
    K.mid += balls(120, 230, v([14, 15, 16, 17, 18]), 14, fur);
    if (f >= 2) K.mid += shag(120, (hy + 230) / 2 + 6, W * 0.62, (230 - hy) / 2, 14, fur, 9);
    K.mid += tube([[120, 232], [120 + crouch * 0.4, (hy + 232) / 2], [120 + crouch, hy + 12]], W, K.B);
    if (f >= 1) K.mid += [0, 1, 2, 3].map(i => K.tuft(120 + crouch * 0.6 + (i % 2 ? 1 : -1) * W * 0.3, hy + 40 + i * 22, 14, i % 2 ? -20 : -160, furL, 3, 3)).join('');
    K.mid += K.mirror(sd => limb(120 + crouch + sd * W * 0.4, hy + 40, 120 + crouch + sd * (W * 0.5 + 18), hy + 82, 12, fur, sd * 8) + hand(120 + crouch + sd * (W * 0.5 + 20), hy + 86, 9, fur, sd > 0) + (f >= 2 ? [-1, 0, 1].map(i => K.spike(120 + crouch + sd * (W * 0.5 + 20) + i * 5, hy + 92, 90, 9, 5, c('#fff8e6'), 1.4)).join('') : ''));
    if (f >= 3) K.mid += shag(120 + crouch, hy - 2, W * 0.84, W * 0.7, 18, c('#4a2e18'), 14);
    K.mid += glans(120 + crouch, hy, W * 0.56, W * 0.44, { brow: 'uni' });
    K.front += K.tuft(120 + crouch, hy - W * 0.42, v([14, 18, 22, 26, 28]), -90, f >= 3 ? '#4a2e18' : fur, 5, 4);
    K.breath = 1.8;
  };

  /* TEUB — la flemme faite pierre : galet, menhir, montagne qui dort, plaque tectonique */
  Z.teub = (K) => {
    const { f, v, P, E, C, tube, glans, balls, c } = K;
    const stone = K.c('#9aa39a'), stoneD = K.c('#6e776f'), zzz = (x, y, s, d = 0) => K.sil ? '' : `<text class="z13-drift" style="animation-delay:${d}s" x="${x}" y="${y}" font-size="${s}" font-weight="900" fill="#fff" stroke="${K.OL}" stroke-width="1.2">Z</text>`;
    if (f === 6) {
      K.back += `<g class="z13-drift">${[[40, 70, 12], [200, 50, 10], [30, 170, 9], [212, 160, 11]].map(([x, y, r]) => K.poly(x, y, r, 6, 10, stoneD, 2.4)).join('')}</g>`;
      K.mid += P('M18 262 L 40 170 L 76 120 L 120 60 L 168 118 L 206 168 L 224 262 Z', stone, 3.4) + P('M40 170 L 76 120 L 120 60 L 168 118 L 206 168 L 190 200 L 50 200 Z', stoneD, 0, 'opacity=".4"');
      K.mid += K.line([[40, 220], [80, 200], [100, 236], [140, 210], [170, 236], [204, 214]], '#ff6a1f', 6) + K.line([[40, 220], [80, 200], [100, 236], [140, 210], [170, 236], [204, 214]], '#ffe066', 2);
      K.mid += P('M100 84 L 120 60 L 140 84 L 130 80 L 120 90 L 110 80 Z', c('#fff'), 2.4);
      K.mid += glans(120, 150, 44, 34, { eyes: 'sleepy', mouth: 'flat', fill: K.GL });
      K.fx += zzz(170, 70, 22) + zzz(190, 46, 16, 0.6);
      K.neck(120, 190, 70); K.breath = 4.6; return;
    }
    if (f === 5) {
      K.mid += P('M14 262 L 60 150 L 96 104 L 120 76 L 150 106 L 186 146 L 226 262 Z', stone, 3.4) + P('M96 104 L 120 76 L 150 106 L 136 102 L 120 116 L 106 102 Z', c('#fff'), 2.4);
      K.mid += [[40, 230], [196, 226], [62, 200], [180, 196]].map(([x, y]) => P(`M${x} ${y} l -10 18 h 20 z M${x} ${y - 12} l -8 16 h 16 z`, c('#3f8f4a'), 2) + P(`M${x - 2} ${y + 18} h 4 v 6 h -4 z`, c('#6b4a26'), 1.4)).join('');
      K.mid += glans(120, 168, 42, 32, { eyes: 'sleepy', mouth: 'flat' });
      K.fx += zzz(168, 90, 20) + zzz(186, 66, 14, 0.7);
      K.neck(120, 204, 70); K.breath = 4.2; return;
    }
    if (f === 4) {
      K.mid += P('M70 262 L 74 120 Q 80 70 120 56 Q 160 70 166 120 L 170 262 Z', stone, 3.4) + K.line([[84, 240], [86, 130]], '#c9d0c8', 5, 'opacity=".6"');
      K.mid += K.line([[96, 210], [110, 220], [130, 206], [144, 218]], '#4e5650', 3) + K.line([[90, 236], [150, 236]], '#4e5650', 2.4);
      K.mid += glans(120, 110, 38, 30, { eyes: 'sleepy', mouth: 'flat' });
      K.mid += [[96, 170], [140, 186]].map(([x, y]) => P(`M${x} ${y} q 6 -8 12 0 q -6 8 -12 0`, c('#5fb04a'), 1.6)).join('');
      K.fx += zzz(160, 54, 18);
      K.neck(120, 140, 60); K.breath = 4; return;
    }
    // formes 1 à 4 : allongée, qui se pétrifie peu à peu
    const lie = v([0, 22, 14, 8]), hy = v([196, 160, 140, 126]), W = v([70, 70, 78, 88]);
    K.mid += balls(120, 240, v([22, 22, 24, 26]), v([20, 22, 24, 26]), f >= 2 ? stone : K.B);
    K.mid += K.rot(lie, 120, 240, tube([[120, 238], [120, hy + 14]], W, f >= 3 ? stone : K.B) + (f >= 2 ? [[104, hy + 50, 12], [136, hy + 80, 10], [110, hy + 96, 8]].map(([x, y, r]) => K.poly(x, y, r, 6, 15, stoneD, 2, 0.7)).join('') : '') + glans(120, hy, W * 0.58, W * 0.4, { eyes: 'sleepy', mouth: 'flat', fill: f >= 3 ? K.c('#b8beb6') : K.GL }));
    if (f === 3) K.mid += K.rot(lie, 120, 240, K.line([[100, hy + 40], [112, hy + 60], [104, hy + 80]], '#4e5650', 3) + K.line([[140, hy + 30], [132, hy + 56]], '#4e5650', 3));
    K.fx += zzz(150 + lie, hy - 30, 16);
    K.breath = 3.8;
  };

  /* PAF — chien, puis loup, puis loup des blizzards qui dévore la lune */
  Z.paf = (K) => {
    const { f, v, P, E, C, tube, glans, balls, hand, limb, foot, c } = K;
    const fur = K.B, ice = c('#dff6ff'), collar = c('#e8243c');
    const ears = (x, y, s, floppy, col = fur) => K.mirror(sd => floppy ? P(`M${x + sd * s * 0.5} ${y - s * 0.4} Q ${x + sd * s * 1.3} ${y - s * 0.5} ${x + sd * s * 1.2} ${y + s * 0.7} Q ${x + sd * s * 0.9} ${y + s * 0.4} ${x + sd * s * 0.7} ${y} Z`, K.D, 2.6) : P(`M${x + sd * s * 0.3} ${y - s * 0.6} L ${x + sd * s * 0.75} ${y - s * 1.6} L ${x + sd * s * 0.9} ${y - s * 0.3} Z`, col, 2.6) + P(`M${x + sd * s * 0.42} ${y - s * 0.62} L ${x + sd * s * 0.72} ${y - s * 1.3} L ${x + sd * s * 0.8} ${y - s * 0.5} Z`, c('#ffb3c6'), 0));
    if (f <= 2) {   // chien debout qui remue la queue
      const hy = v([176, 144, 130]), W = v([48, 54, 60]);
      K.back += K.g('z13-wag', tube([[120 + W * 0.3, 222], [120 + W * 0.9, 206], [120 + W * 1.1, 184]], [12, 8], fur), [120 + W * 0.3, 222]);
      K.mid += K.mirror(sd => limb(120 + sd * 12, 234, 120 + sd * 20, 252, 13) + foot(120 + sd * 20, 260, 20, sd));
      K.mid += balls(120, 232, 14, 13) + tube([[120, 232], [120, hy + 10]], W);
      K.mid += K.mirror(sd => limb(120 + sd * W * 0.4, hy + 36, 120 + sd * (W * 0.5 + 12), hy + 66, 11) + hand(120 + sd * (W * 0.5 + 12), hy + 70, 8.5, fur, sd > 0));
      K.mid += ears(120, hy - 4, W * 0.5, f < 2) + glans(120, hy, W * 0.58, W * 0.44, {});
      K.mid += K.E(120, hy + W * 0.12, 6, 4.5, c('#2a1a22'), 1.6);
      K.front += P(`M${120 - W * 0.42} ${hy + W * 0.46} Q 120 ${hy + W * 0.58} ${120 + W * 0.42} ${hy + W * 0.46} v 7 Q 120 ${hy + W * 0.66} ${120 - W * 0.42} ${hy + W * 0.53} Z`, f === 2 ? K.c('#3a3a4a') : collar, 2) + K.C(120, hy + W * 0.66, 5, K.GOLD, 1.6);
      if (f === 2) K.front += K.mirror(sd => K.spike(120 + sd * W * 0.24, hy + W * 0.6, 90, 7, 5, K.STEEL, 1.4));
      K.neck(120, hy + 26, W * 0.8); return;
    }
    // loup à quatre pattes (3), Pafenrir (4), hurleur (5), dévoreur de lunes (6)
    const big = v([0, 0, 0, 0.82, 0.92, 1, 1.06]), hx = 176, hyy = f === 5 ? 92 : 112;
    if (f === 5) K.back += `<g class="z13-spin" style="transform-origin:120px 150px">${[0, 1, 2].map(i => K.ring(120, 150, 104 - i * 14, 70 - i * 10, '#e4f7ff', 3, `stroke-dasharray="${24 - i * 6} 14" opacity=".75"`)).join('')}</g>`;
    if (f === 6) K.back += C(196, 62, 30, c('#fff6cc'), 3) + C(206, 54, 5, c('#efe3a0'), 0) + C(188, 72, 6, c('#efe3a0'), 0) + [[40, 40], [70, 20], [24, 110]].map(([x, y], i) => K.twinkle(x, y, 6, '#fff', i * 0.4)).join('');
    K.back += K.g('z13-wag', tube([[64, 160], [34, 140], [22, 110]], [22 * big, 12], fur), [64, 160]);
    K.mid += [74, 94, 150, 168].map((x, i) => tube([[x, 170], [x, 220], [x + 4, 254]], [20 * big, 16], i % 2 ? fur : K.D) + foot(x + 4, 260, 18, 1, i % 2 ? fur : K.D)).join('');
    K.mid += E(120, 168, 62 * big, 34 * big, fur, 3) + K.shine([[80, 150], [150, 146]], 8);
    if (f >= 3) K.mid += [0, 1, 2, 3, 4].map(i => K.spike(84 + i * 18, 140 - (f >= 5 ? 4 : 0), -90 + (i - 2) * 6, 12 + f * 2, 10, ice, 2)).join('');
    K.mid += balls(78, 196, 13, 11);
    if (f >= 4) K.mid += P(`M${hx - 40} ${hyy + 30} Q ${hx - 50} ${hyy - 20} ${hx - 6} ${hyy - 40} Q ${hx + 40} ${hyy - 30} ${hx + 40} ${hyy + 20} Z`, ice, 2.6);
    const ry = f === 5 ? -24 : 0;
    K.mid += K.rot(ry, hx, hyy, ears(hx, hyy - 4, 30, false) + glans(hx, hyy, 32, 26, { shape: 'bullet', mouth: f >= 5 ? 'o' : 'fangs', eyes: f >= 4 ? 'angry' : undefined }) + P(`M${hx - 12} ${hyy + 18} Q ${hx + 4} ${hyy + 40} ${hx + 34} ${hyy + 14} Q ${hx + 20} ${hyy + 30} ${hx - 6} ${hyy + 22} Z`, fur, 2.6) + K.E(hx + 32, hyy + 12, 5, 4, c('#2a1a22'), 1.4) + K.mirror(sd => K.spike(hx + 8 + sd * 6, hyy + 24, 90, 9, 5, ice, 1.4)));
    if (f === 6) K.front += C(hx + 34, hyy + 26, 16, c('#fff6cc'), 2.4) + C(hx + 30, hyy + 22, 4, c('#efe3a0'), 0) + K.P(`M${hx - 36} ${hyy + 40} q 20 10 30 -6`, 'none', 4) + [0, 1, 2].map(i => K.line([[80 + i * 22, 186], [86 + i * 22, 192], [92 + i * 22, 186]], '#9aa3b8', 3)).join('');
    K.neck(hx - 10, hyy + 30, 50);
  };

  /* BISTOUQUETTE — parle aux plantes : graine, druide, bois sacrés, arbre-mère */
  Z.bistouquette = (K) => {
    const { f, v, P, E, C, tube, glans, balls, hand, limb, foot, leaf, c } = K;
    const bark = K.c('#8a5a34'), barkD = K.c('#5e3b20'), lf = K.c('#5ccf4a'), lf2 = K.c('#3fae3a'), fl = (x, y, r, col) => [0, 1, 2, 3, 4].map(i => C(x + Math.cos(i * 1.256) * r, y + Math.sin(i * 1.256) * r, r * 0.75, c(col), 1.6)).join('') + C(x, y, r * 0.6, c('#ffe066'), 1.4);
    if (f === 6) {
      K.back += [[120, 54, 96, 56], [56, 92, 50, 36], [184, 92, 50, 36], [86, 40, 40, 30], [154, 40, 40, 30]].map(([x, y, rx, ry], i) => E(x, y, rx, ry, i ? lf2 : lf, 3)).join('');
      K.back += [[70, 60], [120, 20], [176, 66], [100, 80], [150, 34], [40, 100], [200, 104]].map(([x, y], i) => fl(x, y, 6, ['#ff8ad8', '#fff', '#ffb3c6'][i % 3])).join('');
      K.mid += P('M84 262 Q 96 200 92 150 Q 90 112 120 100 Q 150 112 148 150 Q 144 200 156 262 Z', bark, 3.4) + K.mirror(sd => tube([[120 + sd * 26, 250], [120 + sd * 60, 258], [120 + sd * 84, 254]], [16, 6], bark));
      K.mid += K.line([[104, 240], [106, 200]], '#5e3b20', 3) + K.line([[136, 236], [134, 196]], '#5e3b20', 3);
      K.mid += K.mirror(sd => tube([[120 + sd * 24, 134], [120 + sd * 58, 112], [120 + sd * 74, 80]], [16, 8], bark) + leaf(120 + sd * 74, 80, 22, sd > 0 ? -60 : -120, lf));
      K.mid += glans(120, 160, 30, 24, { eyes: 'heart', fill: K.GL });
      K.mid += [[40, 200, '#ff4d6a'], [204, 206, '#ff4d6a'], [52, 140, '#ffb400']].map(([x, y, col]) => C(x, y, 7, c(col), 2, 'class="z13-bob"')).join('');
      K.neck(120, 182, 50); K.breath = 3.6; return;
    }
    if (f === 5) {   // esprit de la forêt : corps-tronc, ramure, feuilles
      K.back += [[120, 70, 76, 46], [70, 96, 40, 28], [170, 96, 40, 28]].map(([x, y, rx, ry], i) => E(x, y, rx, ry, i ? lf2 : lf, 3)).join('') + [[84, 64], [148, 56], [120, 40]].map(([x, y]) => fl(x, y, 5, '#fff')).join('');
      K.mid += K.mirror(sd => limb(120 + sd * 14, 236, 120 + sd * 22, 252, 14, bark) + foot(120 + sd * 22, 260, 22, sd, barkD));
      K.mid += tube([[120, 236], [118, 180], [120, 130]], [56, 48], bark) + K.line([[110, 220], [108, 160]], '#5e3b20', 3);
      K.mid += K.mirror(sd => tube([[120 + sd * 22, 160], [120 + sd * 50, 140], [120 + sd * 60, 110]], [12, 7], bark) + leaf(120 + sd * 60, 110, 18, sd > 0 ? -50 : -130, lf));
      K.mid += glans(120, 120, 30, 24, { eyes: 'heart' });
      K.neck(120, 142, 44); return;
    }
    const hy = v([184, 144, 126, 114, 106]), W = v([46, 52, 56, 60, 62]);
    if (f === 4) K.back += K.mirror(sd => tube([[120 + sd * 14, hy - W * 0.4], [120 + sd * 34, hy - 50], [120 + sd * 60, hy - 70]], [9, 5], bark) + tube([[120 + sd * 34, hy - 50], [120 + sd * 30, hy - 74]], [6, 4], bark) + tube([[120 + sd * 48, hy - 60], [120 + sd * 64, hy - 46]], [6, 4], bark) + leaf(120 + sd * 60, hy - 70, 14, sd > 0 ? -40 : -140, lf));
    if (f === 0) { K.mid += P(`M${120 - 30} 230 Q 120 160 ${120 + 30} 230 Q 120 262 ${120 - 30} 230 Z`, c('#c48a4a'), 3) + glans(120, 214, 24, 18, { eyes: 'heart' }) + K.line([[120, 184], [120, 168]], '#3fae3a', 4) + leaf(120, 168, 16, -30, lf) + leaf(120, 172, 14, -150, lf); K.neck(120, 228, 36); return; }
    K.mid += K.mirror(sd => limb(120 + sd * 12, 234, 120 + sd * 20, 252, 12) + foot(120 + sd * 20, 260, 20, sd, f >= 2 ? barkD : K.B));
    K.mid += balls(120, 232, 14, 13);
    if (f >= 2) K.mid += P(`M${120 - W * 0.5} ${hy + 20} Q ${120 - W * 0.8} 200 ${120 - W * 0.9} 244 Q 120 254 ${120 + W * 0.9} 244 Q ${120 + W * 0.8} 200 ${120 + W * 0.5} ${hy + 20} Z`, c('#5a8a3a'), 3) + [0, 1, 2].map(i => leaf(120 - W * 0.8 + i * W * 0.8, 240, 14, -90, lf2)).join('');
    else K.mid += tube([[120, 232], [120, hy + 10]], W);
    K.mid += K.mirror(sd => limb(120 + sd * W * 0.4, hy + 36, 120 + sd * (W * 0.5 + 14), hy + 64, 10, f >= 2 ? c('#5a8a3a') : K.B) + hand(120 + sd * (W * 0.5 + 16), hy + 66, 8, K.B, sd > 0));
    if (f >= 2) K.mid += P(`M${120 + W * 0.5 + 14} ${hy + 10} q 6 -10 0 -20 q -8 6 -4 14 V 254 h 6 Z`, bark, 2) + leaf(120 + W * 0.5 + 16, hy - 8, 14, -60, lf);
    if (f >= 2) K.mid += P(`M${120 - W * 0.7} ${hy + 10} Q ${120 - W * 0.8} ${hy - W * 0.9} 120 ${hy - W * 0.82} Q ${120 + W * 0.8} ${hy - W * 0.9} ${120 + W * 0.7} ${hy + 10} Q 120 ${hy - 6} ${120 - W * 0.7} ${hy + 10} Z`, c('#4f8a34'), 2.8);
    K.mid += glans(120, hy, W * 0.56, W * 0.42, { eyes: 'heart' });
    if (f === 1) K.front += K.line([[120, hy - W * 0.44], [120, hy - W * 0.44 - 16]], '#3fae3a', 4) + leaf(120, hy - W * 0.44 - 16, 14, -30, lf) + leaf(120, hy - W * 0.44 - 12, 12, -150, lf);
    if (f >= 3) K.front += [-2, -1, 0, 1, 2].map(i => fl(120 + i * W * 0.3, hy - W * 0.52 + Math.abs(i) * 6, 5.5, ['#ff8ad8', '#fff', '#ffb3c6', '#fff', '#ff8ad8'][i + 2])).join('');
    K.neck(120, hy + 24, W * 0.82);
  };

  /* MORPION — s'accroche partout : pattes, grappins, carapace, puis reine pondeuse */
  Z.morpion = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const shell = K.D, cy = v([214, 200, 190, 180, 170, 160, 150]), R = v([34, 40, 46, 52, 60, 66, 72]);
    const legs = v([3, 3, 3, 3, 4, 4, 4]);
    for (let i = 0; i < legs; i++) K.back += K.mirror(sd => { const y0 = cy - R * 0.3 + i * R * 0.34, kx = 120 + sd * (R + 22 + i * 4), ky = y0 - 22 + i * 6; return tube([[120 + sd * R * 0.6, y0], [kx, ky], [kx + sd * 12, 258]], [8 + f, 5], K.B) + (f >= 2 ? C(kx + sd * 12, 258, 5, c('#ffd27a'), 1.6) : ''); });
    if (f === 5 || f === 6) K.back += E(120, cy + R * 0.9, R * 0.8, R * 0.6, c('#f3e7c6'), 3) + [0, 1, 2, 3, 4].map(i => C(96 + i * 12, cy + R * 0.9 + (i % 2) * 8, 6, c('#fffbe8'), 1.6)).join('');
    if (f === 6) K.back += K.P(`M${120 - R} ${cy - 10} Q 20 150 30 250 L 210 250 Q 220 150 ${120 + R} ${cy - 10} Z`, c('#6b4a26'), 3) + [0, 1, 2, 3, 4, 5].map(i => K.tuft(42 + i * 32, 248, 16, -90, '#4a2e18', 3, 3)).join('');
    if (f >= 3) {   // grappins (pinces)
      const k = v([0, 0, 0, 0.8, 1, 1.15, 1.35]);
      K.mid += K.mirror(sd => tube([[120 + sd * R * 0.6, cy - R * 0.5], [120 + sd * (R + 20), cy - R * 0.9], [120 + sd * (R + 30) * k, cy - R * 1.4]], [14 * k, 10 * k]) + P(`M${120 + sd * (R + 30) * k} ${cy - R * 1.4} q ${sd * 20 * k} -20 ${sd * 6 * k} -38 q ${-sd * 4} 18 ${-sd * 14 * k} 22 q ${sd * 2} -14 ${-sd * 10 * k} -20 q ${-sd * 6} 22 ${sd * 18 * k} 36 z`, shell, 2.6));
    }
    // corps rond et carapace
    K.mid += C(120, cy, R, K.B, 3.2);
    if (f >= 2) K.mid += P(`M${120 - R * 0.92} ${cy - R * 0.2} Q 120 ${cy - R * 1.3} ${120 + R * 0.92} ${cy - R * 0.2} Q 120 ${cy - R * 0.5} ${120 - R * 0.92} ${cy - R * 0.2} Z`, shell, 2.8) + (f >= 4 ? [0, 1, 2].map(i => K.line([[120 - R * 0.6 + i * R * 0.6, cy - R * 0.9 + (i === 1 ? -6 : 4)], [120 - R * 0.5 + i * R * 0.5, cy - R * 0.4]], '#3a3020', 2.4)).join('') : '');
    K.mid += K.tuft(120 - R * 0.6, cy + R * 0.5, 12, 120, '#4a3a20', 3, 3) + K.tuft(120 + R * 0.6, cy + R * 0.5, 12, 60, '#4a3a20', 3, 3);
    K.mid += glans(120, cy + R * 0.14, R * 0.62, R * 0.46, { shape: 'wide' });
    if (f >= 1) K.mid += K.mirror(sd => K.line([[120 + sd * R * 0.3, cy - R * 0.3], [120 + sd * R * 0.5, cy - R - 10], [120 + sd * R * 0.7, cy - R - 16]], K.OL, 2.4) + C(120 + sd * R * 0.7, cy - R - 16, 3.5, c('#ffd27a'), 1.4));
    if (f >= 5) K.front += P(`M${120 - 26} ${cy - R * 0.72} l 6 -24 l 10 14 l 10 -22 l 10 22 l 10 -14 l 6 24 Z`, K.GOLD, 2.4) + C(120, cy - R * 0.72 - 14, 4, c('#ff3d7f'), 1.4);
    if (f === 6) K.front += K.mirror(sd => K.P(`M${120 + sd * 30} ${cy - R * 0.84} l ${sd * 8} -22 l ${sd * 6} 22 Z`, K.GOLD, 2));
    K.anc.head = K.anc.head || { x: 120, y: cy, rx: R * 0.6, ry: R * 0.46, eR: 6, eDX: R * 0.25 };
    K.neck(120, cy + R * 0.6, R);
  };

  /* KÉKETTE GIVRÉE — toujours froid : écharpe, parka, tornade de neige, cristal du zéro absolu */
  Z.kekette = (K) => {
    const { f, v, P, E, C, tube, glans, balls, hand, limb, foot, c } = K;
    const ice = c('#e4f7ff'), ice2 = c('#a9e4ff'), wool = c('#ff6a8a'), flake = (x, y, r, cls = '') => `<g class="${cls}" style="transform-origin:${x}px ${y}px">${[0, 60, 120].map(a => K.rot(a, x, y, K.line([[x - r, y], [x + r, y]], '#fff', 2.4) + K.line([[x + r * 0.55, y - 4], [x + r * 0.7, y], [x + r * 0.55, y + 4]], '#fff', 1.6) + K.line([[x - r * 0.55, y - 4], [x - r * 0.7, y], [x - r * 0.55, y + 4]], '#fff', 1.6))).join('')}</g>`;
    const hy = v([182, 146, 128, 116, 104, 96, 90]), W = v([48, 52, 56, 58, 58, 56, 58]);
    if (f === 6) { K.float = true; K.back += K.mirror(sd => [0, 1, 2].map(i => P(`M${120 + sd * 20} ${130 + i * 20} L ${120 + sd * (110 - i * 16)} ${70 + i * 36} L ${120 + sd * (90 - i * 16)} ${110 + i * 30} L ${120 + sd * (70 - i * 10)} ${100 + i * 34} Z`, i % 2 ? ice2 : ice, 2.6, 'opacity=".95"')).join('')) + flake(120, 40, 30, 'z13-spin'); }
    if (f === 4) K.mid += `<g class="z13-spin" style="transform-origin:120px 220px">${[0, 1, 2].map(i => K.ring(120, 214 + i * 14, 62 - i * 16, 12 - i * 2, '#e4f7ff', 5 - i, 'stroke-dasharray="30 12"')).join('')}</g>`;
    if (f === 5) K.mid += P(`M${120 - W * 0.4} ${hy + 30} L 40 256 L 200 256 L ${120 + W * 0.4} ${hy + 30} Z`, ice2, 3) + [0, 1, 2, 3, 4].map(i => P(`M${52 + i * 34} 256 l 8 -30 l 8 30 z`, ice, 2)).join('');
    else if (f === 6) K.mid += P(`M${120 - W * 0.4} ${hy + 30} L 76 236 L 120 252 L 164 236 L ${120 + W * 0.4} ${hy + 30} Z`, ice2, 3) + K.line([[120, hy + 36], [120, 246]], '#fff', 3, 'opacity=".7"');
    else if (f < 4) { K.mid += K.mirror(sd => limb(120 + sd * 12, 234, 120 + sd * 20, 252, 12) + foot(120 + sd * 20, 260, 20, sd, f >= 2 ? c('#f4f0ea') : K.B)) + balls(120, 232, 14, 13); }
    if (f < 5) K.mid += tube([[120, f === 4 ? 210 : 232], [120, hy + 10]], W, f >= 2 ? c('#f4f0ea') : K.B) + (f >= 2 ? [0, 1, 2].map(i => K.line([[120 - W / 2 + 4, hy + 50 + i * 20], [120 + W / 2 - 4, hy + 50 + i * 20]], '#d8d0c6', 3)).join('') : '');
    K.mid += K.mirror(sd => limb(120 + sd * W * 0.4, hy + 36, 120 + sd * (W * 0.5 + 12), hy + 64, 11, f >= 2 && f < 5 ? c('#f4f0ea') : K.B, sd * 4) + hand(120 + sd * (W * 0.5 + 12), hy + 67, 8, f >= 1 && f < 5 ? wool : K.B, sd > 0));
    if (f >= 3) { const x = 120 - W * 0.5 - 14; K.mid += P(`M${x - 2.5} ${hy + 10} h 5 V ${f >= 5 ? 250 : 240} h -5 Z`, ice2, 2) + flake(x, hy, 14, 'z13-spin'); }
    if (f >= 2 && f < 5) K.mid += P(`M${120 - W * 0.82} ${hy + 12} Q ${120 - W * 0.9} ${hy - W * 0.9} 120 ${hy - W * 0.86} Q ${120 + W * 0.9} ${hy - W * 0.9} ${120 + W * 0.82} ${hy + 12} Q 120 ${hy + 2} ${120 - W * 0.82} ${hy + 12} Z`, c('#f4f0ea'), 3) + K.mirror(sd => K.tuft(120 + sd * W * 0.72, hy + 4, 10, sd > 0 ? 20 : 160, '#fff', 3, 3));
    K.mid += glans(120, hy, W * 0.56, W * 0.42, { eyes: f >= 5 ? 'anime' : undefined, glow: f === 6 ? '#bff3ff' : undefined, fill: f === 6 ? c('#d9f4ff') : K.GL });
    if (f >= 1 && f < 5) K.front += P(`M${120 - W * 0.5} ${hy + W * 0.4} Q 120 ${hy + W * 0.56} ${120 + W * 0.5} ${hy + W * 0.4} v 10 Q 120 ${hy + W * 0.68} ${120 - W * 0.5} ${hy + W * 0.52} Z`, wool, 2.4) + K.g('z13-wag', P(`M${120 + W * 0.3} ${hy + W * 0.5} l 12 30 l -12 2 l -6 -28 z`, wool, 2.2), [120 + W * 0.3, hy + W * 0.5]);
    if (f === 1) K.front += P(`M${120 - W * 0.56} ${hy - W * 0.2} Q 120 ${hy - W * 0.9} ${120 + W * 0.56} ${hy - W * 0.2} Z`, wool, 2.6) + C(120, hy - W * 0.62, 7, c('#fff'), 2);
    if (f >= 5) K.front += [-2, -1, 0, 1, 2].map(i => P(`M${120 + i * 14 - 6} ${hy - W * 0.4} l 6 ${-16 - (2 - Math.abs(i)) * 9} l 6 ${16 + (2 - Math.abs(i)) * 9} z`, i % 2 ? ice2 : ice, 2)).join('');
    if (f <= 1 && !K.sil) K.fx += `<g class="z13-wag" style="transform-origin:120px ${hy}px">${K.line([[120 - W * 0.7, hy - 6], [120 - W * 0.8, hy + 4]], '#bfefff', 2.4)}${K.line([[120 + W * 0.7, hy - 6], [120 + W * 0.8, hy + 4]], '#bfefff', 2.4)}</g>`;
    K.fx += flake(40, 70, 7, 'z13-drift') + (f >= 3 ? flake(200, 110, 9, 'z13-drift') : '');
  };

  /* BOUT D'CHOU — comptines et câlins : poupon, peluche, colosse tout doux */
  Z.boutdchou = (K) => {
    const { f, v, P, E, C, tube, glans, hand, limb, foot, c } = K;
    const R = v([40, 46, 54, 60, 70, 76, 84]), cy = 262 - R - v([6, 8, 8, 10, 10, 26, 30]), pink = c('#ff8ab8'), heart = (x, y, s, col = c('#ff4d7f'), ex = '') => P(`M${x} ${y + s * 0.8} C ${x - s * 1.6} ${y - s * 0.2}, ${x - s * 0.8} ${y - s * 1.3}, ${x} ${y - s * 0.4} C ${x + s * 0.8} ${y - s * 1.3}, ${x + s * 1.6} ${y - s * 0.2}, ${x} ${y + s * 0.8} Z`, col, 2, ex);
    if (f === 6) K.back += [[40, 210, 30], [200, 210, 30], [60, 140, 26], [180, 140, 26], [120, 250, 34]].map(([x, y, r]) => C(x, y, r, c('#ffe6f2'), 2.6)).join('') + [[30, 90], [210, 90], [120, 20]].map(([x, y], i) => heart(x, y, 9, c('#ff4d7f'), `class="z13-pulse" style="transform-origin:${x}px ${y}px;animation-delay:${i * 0.3}s"`)).join('');
    if (f === 5 || f === 6) K.back += K.mirror(sd => K.g(sd > 0 ? 'z13-flapR' : 'z13-flap', P(`M${120 + sd * R * 0.6} ${cy - 10} q ${sd * 60} -50 ${sd * 90} -20 q ${-sd * 10} 20 ${-sd * 30} 20 q ${sd * 10} 20 ${-sd * 10} 30 q ${-sd * 20} 4 ${-sd * 50} -10 z`, c('#fff4fa'), 3), [120 + sd * R * 0.6, cy - 10]));
    if (f >= 4) K.mid += K.mirror(sd => C(120 + sd * R * 0.66, cy - R * 0.78, R * 0.26, K.B, 3) + C(120 + sd * R * 0.66, cy - R * 0.78, R * 0.14, pink, 0));
    if (f >= 1) K.mid += K.mirror(sd => foot(120 + sd * R * 0.5, 260, R * 0.5, sd));
    K.mid += C(120, cy, R, K.B, 3.2) + K.hl(120 - R * 0.45, cy - R * 0.45, R * 0.22, R * 0.14);
    K.mid += E(120, cy + R * 0.4, R * 0.6, R * 0.46, c('#fff0f6'), 0, 'opacity=".75"');
    // bras ouverts pour un câlin
    const open = v([0, 10, 18, 30, 34, 40, 46]);
    K.mid += K.mirror(sd => limb(120 + sd * R * 0.86, cy + R * 0.1, 120 + sd * (R + 14), cy + R * 0.1 - open, R * 0.26) + hand(120 + sd * (R + 16), cy + R * 0.1 - open - 4, R * 0.17, K.B, sd > 0));
    K.mid += glans(120, cy - R * 0.2, R * 0.62, R * 0.46, { eyes: 'anime', mouth: f === 0 ? 'o' : 'smile' });
    if (f === 0) K.front += C(120, cy - R * 0.2 + R * 0.3, 8, c('#7ad0ff'), 2.2) + K.ring(120, cy - R * 0.2 + R * 0.3, 11, 6, '#ffe066', 3);
    if (f === 0 || f === 1) K.front += K.tuft(120, cy - R * 0.62, 10, -90, K.D, 1, 4) + K.line([[120, cy - R * 0.72], [128, cy - R * 0.8], [124, cy - R * 0.68]], K.D, 3);
    if (f >= 3) K.front += heart(120, cy + R * 0.5, R * 0.16, c('#ff4d7f'), `class="z13-pulse" style="transform-origin:120px ${cy + R * 0.5}px"`);
    if (f >= 2) K.front += [0.3, 0.5].map((k, i) => K.line([[120 + (i ? 1 : -1) * R * 0.5, cy + R * k], [120 + (i ? 1 : -1) * R * 0.62, cy + R * (k + 0.08)]], '#ff8ab8', 2.4, 'opacity=".6"')).join('');
    K.fx += K.g('z13-drift', `<text x="${120 + R + 12}" y="${cy - R * 0.6}" font-size="20" font-weight="900" fill="${K.c('#ff8ad8')}" stroke="${K.OL}" stroke-width="1.4">♫</text>`);
    K.neck(120, cy + R * 0.3, R * 0.8); K.breath = 3;
  };

  /* SPÉLÉOBITE — lampe frontale, pioche, foreuse, géode, puis noyau terrestre */
  Z.speleo = (K) => {
    const { f, v, P, E, C, tube, glans, balls, hand, limb, foot, c } = K;
    const helm = c('#ffcc33'), rock = c('#8a7a6a'), cryst = (x, y, s, a, col) => K.rot(a, x, y, P(`M${x - s * 0.35} ${y} L ${x - s * 0.3} ${y - s * 1.1} L ${x} ${y - s * 1.5} L ${x + s * 0.3} ${y - s * 1.1} L ${x + s * 0.35} ${y} Z`, col, 2) + K.line([[x - s * 0.1, y - 4], [x - s * 0.1, y - s * 1.1]], '#fff', 2, 'opacity=".6"'));
    if (f === 6) {
      K.back += `<g class="z13-spin" style="transform-origin:120px 150px">${[0, 1, 2, 3, 4, 5, 6].map(i => cryst(120 + Math.cos(i * 0.9) * 106, 150 + Math.sin(i * 0.9) * 96, 16, i * 51 + 90, c(['#c08aff', '#7ad0ff', '#ff8ad8'][i % 3]))).join('')}</g>`;
      K.mid += C(120, 162, 92, rock, 3.4) + P('M40 150 Q 80 120 100 160 T 170 150 T 206 176', 'none', 3) + C(120, 182, 36, K.CORE, 3, 'class="z13-pulse" style="transform-origin:120px 182px"') + K.line([[86, 182], [60, 200]], '#ff8a1f', 4) + K.line([[156, 186], [184, 210]], '#ff8a1f', 4);
      K.mid += glans(120, 118, 40, 30, {}) + P('M78 100 Q 80 62 120 58 Q 160 62 162 100 Z', helm, 3) + C(120, 76, 11, c('#fffbe0'), 2.4) + (K.sil ? '' : K.P('M131 70 L 230 30 L 230 110 Z', 'rgba(255,248,200,.18)', 0));
      K.neck(120, 140, 60); return;
    }
    const hy = v([182, 146, 128, 118, 110, 104]), W = v([50, 56, 60, 64, 68, 72]);
    if (f === 5) K.back += P('M0 262 Q 0 60 120 30 Q 240 60 240 262 L 200 262 Q 200 100 120 84 Q 40 100 40 262 Z', c('#5a4a3e'), 3) + [40, 80, 160, 200].map((x, i) => P(`M${x - 8} ${50 + (i % 2) * 20} l 8 ${30 + i * 4} l 8 ${-30 - i * 4} z`, c('#8a7a6a'), 2)).join('');
    if (f >= 4) K.back += [[-1, 30], [1, 36], [-1, 64], [1, 70]].map(([sd, d], i) => cryst(120 + sd * (W * 0.3 + 6), hy + d + 30, 16 + i * 2, sd * (40 + i * 8), c(['#c08aff', '#7ad0ff'][i % 2]))).join('');
    K.mid += K.mirror(sd => limb(120 + sd * 13, 234, 120 + sd * 22, 252, 13) + foot(120 + sd * 22, 260, 22, sd, f >= 1 ? c('#6b4a26') : K.B));
    K.mid += balls(120, 232, v([14, 15, 16, 17, 18, 19]), 14);
    K.mid += tube([[120, 232], [120, hy + 12]], W);
    if (f >= 2) K.mid += K.line([[120 - W * 0.5, hy + 30], [120 + W * 0.5, hy + 90]], '#c9a26a', 5) + C(120 + W * 0.4, hy + 84, 6, K.STEEL, 2);
    K.mid += limb(120 - W * 0.4, hy + 40, 120 - W * 0.5 - 16, hy + 74, 12) + hand(120 - W * 0.5 - 18, hy + 78, 9, K.B, false);
    if (f >= 3) {   // bras-foreuse
      const x = 120 + W * 0.5 + 16, y = hy + 70;
      K.mid += limb(120 + W * 0.4, hy + 40, x, y - 10, 14) + P(`M${x - 12} ${y - 16} h 24 v 14 h -24 Z`, K.STEEL, 2.4) + K.g('z13-wag', P(`M${x - 12} ${y - 2} L ${x} ${y + v([0, 0, 0, 40, 46, 52])} L ${x + 12} ${y - 2} Z`, c('#c9d0da'), 2.4) + K.line([[x - 8, y + 6], [x + 6, y + 12]], '#6d7684', 2.4) + K.line([[x - 4, y + 18], [x + 4, y + 22]], '#6d7684', 2.4), [x, y]);
      K.anc.hand = { x, y: y - 10 };
    } else K.mid += limb(120 + W * 0.4, hy + 40, 120 + W * 0.5 + 16, hy + 74, 12) + hand(120 + W * 0.5 + 18, hy + 78, 9, K.B);
    if (f === 2) K.front += K.rot(30, 120 + W * 0.5 + 18, hy + 78, P(`M${120 + W * 0.5 + 16} ${hy + 78} v -40 h 4 v 40 z`, c('#7a4a2a'), 1.8) + P(`M${120 + W * 0.5 + 2} ${hy + 40} Q ${120 + W * 0.5 + 18} ${hy + 30} ${120 + W * 0.5 + 34} ${hy + 40} L ${120 + W * 0.5 + 18} ${hy + 36} Z`, K.STEEL, 2));
    K.mid += glans(120, hy, W * 0.58, W * 0.42, {});
    // casque de spéléo (et son faisceau)
    K.front += P(`M${120 - W * 0.62} ${hy - 4} Q ${120 - W * 0.62} ${hy - W * 0.58} 120 ${hy - W * 0.6} Q ${120 + W * 0.62} ${hy - W * 0.58} ${120 + W * 0.62} ${hy - 4} Z`, helm, 2.8) + C(120, hy - W * 0.36, v([5, 7, 8, 9, 10, 11]), c('#fffbe0'), 2.2) + (K.sil ? '' : `<path d="M${120 + 8} ${hy - W * 0.4} L 240 ${hy - 60} L 240 ${hy + 20} Z" fill="rgba(255,248,200,.16)"/>`);
    if (f === 5) K.front += [-2, -1, 0, 1, 2].map(i => P(`M${120 + i * 14 - 6} ${hy - W * 0.56} l 6 ${-14 - (2 - Math.abs(i)) * 6} l 6 ${14 + (2 - Math.abs(i)) * 6} z`, c('#b9a894'), 2)).join('');
  };

  /* LAVAZOB — tison, magma qui coule, puis un vrai supervolcan */
  Z.lavazob = (K) => {
    const { f, v, P, E, C, tube, glans, hand, limb, flame, c } = K;
    const crust = c('#3a2226'), lava = c('#ff6a1f'), hot = c('#ffd23f'), cracks = (pts) => K.line(pts, '#ff6a1f', 5) + K.line(pts, '#ffe066', 1.8);
    if (f === 6) {
      K.mid += P('M10 262 L 70 120 Q 80 104 100 108 L 140 108 Q 160 104 170 120 L 230 262 Z', crust, 3.4) + cracks([[50, 240], [76, 200], [70, 170], [92, 140]]) + cracks([[190, 240], [166, 196], [176, 166], [150, 136]]);
      K.mid += P('M100 108 Q 92 160 80 262 L 160 262 Q 148 160 140 108 Z', lava, 0, 'opacity=".85"');
      K.mid += glans(120, 124, 34, 26, { eyes: 'crazy', mouth: 'fangs', glow: '#ffe066' });
      K.front += [0, 1, 2, 3, 4].map(i => flame(84 + i * 18, 106, 18 + (i === 2 ? 14 : 6), lava, hot, 'z13-flick', i * 0.12)).join('');
      K.fx += `<g class="z13-drift">${[[70, 30, 8], [170, 20, 10], [120, 0, 7], [40, 70, 6], [200, 60, 7]].map(([x, y, r]) => K.poly(x, y, r, 5, 10, crust, 2) + C(x, y, r * 0.4, lava, 0)).join('')}</g>`;
      K.neck(120, 150, 60); return;
    }
    if (f === 0) { K.mid += K.poly(120, 226, 34, 7, 10, crust, 3, 0.8) + cracks([[98, 222], [114, 230], [130, 216], [144, 228]]) + glans(120, 214, 22, 16, { eyes: 'crazy', fill: K.GL }) + flame(120, 196, 10, lava, hot); K.neck(120, 228, 30); return; }
    const hy = v([0, 140, 124, 114, 106, 100]), W = v([0, 56, 62, 68, 74, 80]);
    if (f === 5) K.back += K.mirror(sd => P(`M${120 + sd * 30} ${hy + 40} L ${120 + sd * 70} ${hy - 10} L ${120 + sd * 96} ${hy - 10} L ${120 + sd * 110} ${hy + 60} Z`, crust, 3) + flame(120 + sd * 83, hy - 10, 18, lava, hot, 'z13-flick', sd > 0 ? 0.3 : 0));
    if (f >= 3) K.mid += P(`M${120 - W / 2} ${hy + 60} Q ${120 - W} 230 ${120 - W * 1.3} 258 Q 120 268 ${120 + W * 1.3} 258 Q ${120 + W} 230 ${120 + W / 2} ${hy + 60} Z`, lava, 3) + K.line([[120 - W * 0.9, 250], [120 + W * 0.9, 250]], '#ffe066', 3, 'opacity=".7"');
    else K.mid += K.mirror(sd => limb(120 + sd * 13, 234, 120 + sd * 22, 252, 13, crust) + K.E(120 + sd * 22, 256, 13, 7, crust, 2.6)) + K.balls(120, 232, 15, 14, crust);
    K.mid += tube([[120, f >= 3 ? 220 : 232], [120, hy + 12]], W, f >= 2 ? crust : K.B);
    if (f >= 2) K.mid += cracks([[120 - W * 0.3, hy + 40], [120 - W * 0.1, hy + 64], [120 - W * 0.24, hy + 90], [120 - W * 0.06, hy + 110]]) + cracks([[120 + W * 0.3, hy + 50], [120 + W * 0.12, hy + 76], [120 + W * 0.28, hy + 100]]);
    else K.mid += [0, 1].map(i => P(`M${120 - W * 0.2 + i * W * 0.36} ${hy + 30} q 4 18 0 30 q -6 -12 0 -30`, hot, 1.4, 'class="tear"')).join('');
    K.mid += K.mirror(sd => limb(120 + sd * W * 0.42, hy + 40, 120 + sd * (W * 0.5 + 18), hy + 80, 13, f >= 2 ? crust : K.B) + hand(120 + sd * (W * 0.5 + 20), hy + 84, 10, lava, sd > 0));
    K.mid += glans(120, hy, W * 0.56, W * 0.42, { eyes: 'crazy', fill: f >= 2 ? K.GL : K.GL });
    if (f >= 4) K.front += [0, 1, 2, 3].map(i => flame(120 - W * 0.4 + i * W * 0.27, hy - W * 0.32, 14 + (i === 1 || i === 2 ? 8 : 0), lava, hot, 'z13-flick', i * 0.14)).join('');
    else if (f >= 1) K.front += flame(120, hy - W * 0.38, 10 + f * 3, lava, hot);
  };

  /* ASTROBITE — en apesanteur : bulle-casque, orbites, nébuleuse, puis Big Bang */
  Z.astrobite = (K) => {
    const { f, v, P, E, C, tube, glans, hand, limb, c } = K;
    K.float = true;
    const suit = c('#f2f4fa'), visor = c('#bfe8ff'), hy = v([150, 124, 112, 104, 100, 96, 100]), W = v([44, 50, 54, 58, 60, 62, 64]);
    if (f === 6) {
      K.back += `<g class="z13-spin" style="transform-origin:120px 140px">${Array.from({ length: 4 }, (_, i) => `<path d="M120 140 ${Array.from({ length: 16 }, (_, j) => { const a = i * Math.PI / 2 + j * 0.28, r = 8 + j * 7; return `L ${(120 + Math.cos(a) * r).toFixed(1)} ${(140 + Math.sin(a) * r * 0.8).toFixed(1)}`; }).join(' ')}" stroke="${K.c(['#c8a8ff', '#7ad0ff', '#ff8ad8', '#ffe066'][i])}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75"/>`).join('')}</g>` + C(120, 140, 30, K.CORE, 0, 'class="z13-pulse" style="transform-origin:120px 140px"');
      K.back += Array.from({ length: 10 }, (_, i) => K.twinkle(20 + (i * 53) % 210, 10 + (i * 37) % 240, 5 + i % 3, '#fff', i * 0.2)).join('');
    }
    if (f === 5) K.back += K.line([[120, 200], [70, 240], [10, 256]], '#ffe066', 22, 'opacity=".35"') + K.line([[120, 200], [60, 236], [0, 246]], '#fff', 8, 'opacity=".6"');
    if (f >= 4 && f < 6) K.back += [[80, 220, 40, '#c8a8ff'], [160, 230, 34, '#ff8ad8'], [120, 250, 30, '#7ad0ff']].map(([x, y, r, col]) => C(x, y, r, c(col), 0, 'opacity=".4"')).join('');
    if (f >= 3 && f < 6) K.back += K.ring(120, hy + 40, 96, 26, '#ffe066', 3, `transform="rotate(-14 120 ${hy + 40})" opacity=".8"`);
    // combinaison
    K.mid += K.mirror(sd => limb(120 + sd * 12, 196, 120 + sd * 24, 222, 14, f === 6 ? K.B : suit) + K.E(120 + sd * 26, 226, 12, 8, c('#9aa3b8'), 2.4));
    K.mid += tube([[120, 206], [120, hy + 10]], W, f === 6 ? K.B : suit) + (f >= 1 && f < 6 ? P(`M${120 - 12} ${hy + 44} h 24 v 18 h -24 Z`, c('#3a7bff'), 2) + C(120 - 5, hy + 53, 2.6, c('#ff3d5e'), 0) + C(120 + 5, hy + 53, 2.6, c('#7dffb2'), 0) : '');
    if (f === 5) K.mid += K.mirror(sd => P(`M${120 + sd * W * 0.5} ${hy + 30} h ${sd * 16} v 40 h ${-sd * 16} Z`, K.STEEL, 2.4) + K.flame(120 + sd * (W * 0.5 + 8), hy + 90, 10, c('#7ad0ff'), c('#fff'), 'z13-flick'));
    K.mid += K.mirror(sd => limb(120 + sd * W * 0.42, hy + 36, 120 + sd * (W * 0.5 + 20), hy + 50, 12, f === 6 ? K.B : suit, -sd * 4) + hand(120 + sd * (W * 0.5 + 22), hy + 48, 9, c('#9aa3b8'), sd > 0));
    K.mid += glans(120, hy, W * 0.58, W * 0.44, { eyes: f === 6 ? 'star' : undefined });
    // bulle-casque
    if (f < 6) K.front += C(120, hy - 2, W * 0.86, K.sil ? 'none' : 'rgba(191,232,255,.28)', 3) + K.hl(120 - W * 0.4, hy - W * 0.44, W * 0.18, W * 0.1) + (f >= 2 ? K.line([[120 + W * 0.5, hy - W * 0.6], [120 + W * 0.7, hy - W * 1.1]], '#9aa3b8', 3) + C(120 + W * 0.7, hy - W * 1.1, 4, c('#ff3d5e'), 1.6, 'class="z13-blinkfx"') : '');
    if (f === 3 || f === 4) K.fx += `<g class="z13-spin" style="transform-origin:120px ${hy + 40}px">${[[0, 14, '#ff8a3d'], [2.1, 10, '#7ad0ff'], [4.2, 8, '#c8a8ff']].map(([a, r, col]) => C(120 + Math.cos(a) * 96, hy + 40 + Math.sin(a) * 26, r, c(col), 2.2)).join('')}</g>`;
    if (f <= 2) K.fx += K.twinkle(40, 80, 6) + K.twinkle(200, 60, 5, '#fff', 0.7);
    K.neck(120, hy + 26, W * 0.84);
  };
})(window.G);
