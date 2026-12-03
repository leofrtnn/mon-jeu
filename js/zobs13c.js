/* V13 — Recettes des lignées (3/3) : 16 Zobs épiques, légendaires, mythiques et secrets. */
(function (G) {
  'use strict';
  const Z = G.Z13 = G.Z13 || {};
  const upright = (K, hy, W, o = {}) => {
    let s = '';
    if (o.leg !== false) s += K.mirror(sd => K.limb(120 + sd * 12, 234, 120 + sd * (o.stance || 20), 252, o.legW || 12, o.legC || K.B) + K.foot(120 + sd * (o.stance || 20), 260, o.footW || 20, sd, o.footC || K.B));
    return s + K.balls(120, 232, o.br || 14, (o.br || 14) * 0.92, o.ballC || K.B) + K.tube([[120, 232], [120 + (o.lean || 0), hy + 10]], W, o.fill || K.B);
  };
  const arms = (K, hy, W, o = {}) => K.mirror(sd => K.limb(120 + (o.lean || 0) + sd * W * 0.4, hy + 36, 120 + sd * (W * 0.5 + (o.reach || 16)), hy + (o.y1 || 66), o.w || 10, o.fill || K.B, sd * (o.bend || 0)) + K.hand(120 + sd * (W * 0.5 + (o.reach || 16) + 2), hy + (o.y1 || 66) + 3, o.hr || 8, o.hand || K.B, sd > 0));
  const robe = (K, hy, W, col, bot = 254, spread = 0.9) => K.P(`M${120 - W * 0.42} ${hy + 18} Q ${120 - W * 0.6} 200 ${120 - W * spread} ${bot} Q 120 ${bot + 8} ${120 + W * spread} ${bot} Q ${120 + W * 0.6} 200 ${120 + W * 0.42} ${hy + 18} Z`, col, 3);

  /* TÊTE DE NŒUD — le poète noué : une boucle, puis des nœuds, puis l'infini */
  Z.tetedenoeud = (K) => {
    const { f, v, P, C, tube, glans, c } = K;
    const hy = v([170, 120, 112, 104, 98, 92, 86]), W = v([40, 42, 44, 46, 48, 50, 52]);
    if (f === 6) K.back += `<g class="z13-spin" style="transform-origin:120px 150px">${Array.from({ length: 8 }, (_, i) => K.twinkle(120 + Math.cos(i * 0.785) * 108, 150 + Math.sin(i * 0.785) * 96, 7, '#fff', i * 0.2)).join('')}</g>`;
    if (f === 5) K.back += [0, 1, 2].map(i => K.line([[10, 60 + i * 50], [60, 40 + i * 50], [100, 70 + i * 50], [70, 90 + i * 50]], '#cfefff', 5, `opacity=".7" class="z13-drift" style="animation-delay:${i * 0.6}s"`)).join('');
    K.mid += K.mirror(sd => K.limb(120 + sd * 12, 236, 120 + sd * 20, 252, 11) + K.foot(120 + sd * 20, 260, 20, sd, f >= 2 ? c('#2a2a3a') : K.B)) + K.balls(120, 234, 13, 12);
    // la tige fait un nœud : une boucle (1), deux (4), un huit infini (6)
    const loops = f === 0 ? [[120, 232], [120, hy + 10]]
      : f === 6 ? [[120, 236], [120, 224], [70, 214], [36, 186], [56, 152], [96, 160], [120, 190], [144, 220], [184, 226], [204, 192], [184, 160], [144, 166], [120, 180], [120, hy + 10]]
      : f >= 4 ? [[120, 236], [118, 224], [80, 220], [62, 196], [76, 170], [108, 174], [128, 200], [158, 206], [174, 182], [160, 160], [126, 164], [120, hy + 10]]
      : [[120, 236], [118, 226], [84, 214], [76, 186], [98, 166], [130, 172], [138, 200], [112, 208], [104, 186], [120, hy + 10]];
    K.mid += tube(loops, W * v([0.8, 0.5, 0.5, 0.52, 0.5, 0.52, 0.54]));
    if (f >= 1) K.mid += K.shine(loops.slice(-3).map(([x, y]) => [x - 6, y]), 5);
    K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.36, hy + 30, 120 + sd * (W * 0.5 + 16), hy + 54, 9) + K.hand(120 + sd * (W * 0.5 + 18), hy + 57, 7.5, K.B, sd > 0));
    if (f >= 1) K.front += K.rot(-30, 120 + W * 0.5 + 18, hy + 57, P(`M${120 + W * 0.5 + 18} ${hy + 57} q 6 -30 22 -44 q -2 22 -18 46 z`, c('#fff'), 2) + K.line([[120 + W * 0.5 + 18, hy + 57], [120 + W * 0.5 + 18, hy + 70]], '#1d1a26', 2));
    if (f >= 2) K.mid += Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.05 + i * 0.1125); return K.E(120 + Math.cos(a) * W * 0.56, hy + W * 0.4 + Math.sin(a) * 5, 9, 6, c('#fff'), 2); }).join('');
    if (f === 3) K.front += K.g('z13-wag', K.ring(70, hy + 90, 18, 12, '#c9a26a', 4) + K.line([[86, hy + 84], [120 - W * 0.5 - 16, hy + 57]], '#c9a26a', 4), [120 - W * 0.5 - 16, hy + 57]);
    if (f >= 4) K.front += P(`M${120 - W * 0.5 - 30} ${hy + 50} q -10 30 6 40 h 24 q 16 -10 6 -40`, c('#c9a26a'), 2.4) + [0, 1, 2].map(i => K.line([[120 - W * 0.5 - 24 + i * 6, hy + 52], [120 - W * 0.5 - 22 + i * 6, hy + 86]], '#fff', 1.4)).join('');
    K.mid += glans(120, hy, W * 0.62, W * 0.48, {});
    if (f >= 2 && f < 6) K.front += P(`M${120 - 18} ${hy - W * 0.38} l -2 -14 l 8 7 l 12 -12 l 12 12 l 8 -7 l -2 14 Z`, K.GOLD, 2);
    if (f === 6) K.front += K.ring(120, hy - W * 0.62, W * 0.46, 8, '#c8a8ff', 4, 'class="z13-pulse"');
    // le nœud sur la tête, signature de toujours
    K.front += K.mirror(sd => P(`M120 ${hy - W * 0.46} q ${sd * 16} -16 ${sd * 22} -4 q ${-sd * 4} 12 ${-sd * 22} 4 z`, K.hue(180, 60, 55), 2)) + C(120, hy - W * 0.46, 4, K.hue(180, 60, 45), 1.6);
    K.neck(120, hy + W * 0.4, W);
  };

  /* FRÈRE ZOBERT — le moine brasseur : chope, chapelet, tonneau, mitre de mousse */
  Z.zobert = (K) => {
    const { f, v, P, E, C, glans, c } = K;
    const hy = v([176, 140, 124, 112, 104, 96, 86]), W = v([50, 58, 64, 70, 76, 80, 84]), habit = c('#7a5230'), barrel = c('#a8743d'), foam = c('#fffaf0'), beer = c('#ffb400');
    const mug = (x, y, s) => P(`M${x - s} ${y - s * 1.2} h ${s * 2} v ${s * 2.2} q 0 ${s * 0.3} ${-s * 0.3} ${s * 0.3} h ${-s * 1.4} q ${-s * 0.3} 0 ${-s * 0.3} ${-s * 0.3} Z`, beer, 2.2) + P(`M${x + s} ${y - s * 0.6} q ${s * 0.8} 0 ${s * 0.8} ${s * 0.6} q 0 ${s * 0.6} ${-s * 0.8} ${s * 0.6}`, 'none', 2.4) + [0, 1, 2].map(i => C(x - s * 0.6 + i * s * 0.6, y - s * 1.3, s * 0.45, foam, 1.6)).join('');
    if (f === 5) K.mid += P('M66 262 v -64 q 54 -14 108 0 v 64 Z', barrel, 3) + [212, 236].map(y => K.line([[66, y], [174, y]], '#5e3b20', 4)).join('');
    if (f === 6) K.back += [[40, 80, 26], [200, 70, 30], [30, 160, 20], [212, 170, 22]].map(([x, y, r]) => C(x, y, r, foam, 2.4, 'class="z13-drift"')).join('');
    if (f === 3 || f === 4) K.back += P(`M${120 + W * 0.2} ${hy + 30} h ${W * 0.9} v 60 h ${-W * 0.9} Z`, barrel, 3) + K.line([[120 + W * 0.2, hy + 44], [120 + W * 1.1, hy + 44]], '#5e3b20', 3) + K.line([[120 + W * 0.2, hy + 76], [120 + W * 1.1, hy + 76]], '#5e3b20', 3);
    const bot = f === 5 ? 200 : 256;
    if (f !== 5) K.mid += K.mirror(sd => K.E(120 + sd * 18, 258, 14, 6, c('#5e3b20'), 2.4));
    K.mid += robe(K, hy, W, f === 6 ? c('#fff8ec') : habit, bot, 0.84);
    K.mid += K.E(120, hy + (bot - hy) * 0.55, W * 0.44, (bot - hy) * 0.3, f === 6 ? c('#fff8ec') : habit, 0) + K.line([[120 - W * 0.46, hy + 70], [120 + W * 0.46, hy + 70]], f === 6 ? '#ffd23f' : '#e6d6a8', 4);
    if (f >= 2) K.mid += K.line([[120 - W * 0.3, hy + 30], [120 - W * 0.1, hy + 64], [120, hy + 80]], '#6b2a2a', 3, 'stroke-dasharray="2 4"') + K.P(`M${120 - 4} ${hy + 80} h 8 M120 ${hy + 76} v 12`, 'none', 3);
    K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.42, hy + 36, 120 + sd * (W * 0.5 + 14), hy + 66, 12, f === 6 ? c('#fff8ec') : habit, sd * 4)) + K.hand(120 - W * 0.5 - 16, hy + 69, 9, K.B, false) + K.hand(120 + W * 0.5 + 16, hy + 69, 9);
    if (f >= 1) K.front += mug(120 + W * 0.5 + 18, hy + 64, v([0, 9, 10, 11, 12, 13, 15]));
    if (f === 6) K.front += P(`M${120 - W * 0.5 - 18} ${hy + 70} V ${hy - 60} h 5 V ${hy + 70} Z`, K.GOLD, 2) + K.star(120 - W * 0.5 - 16, hy - 66, 10, K.GOLD, 4, 0.4, 2, -90);
    K.mid += glans(120, hy, W * 0.56, W * 0.42, { eyes: f >= 4 ? 'round' : 'sleepy' });
    // tonsure, puis auréole de mousse, puis mitre
    if (f < 4) K.front += P(`M${120 - W * 0.56} ${hy - 4} Q ${120 - W * 0.6} ${hy - W * 0.3} ${120 - W * 0.3} ${hy - W * 0.42} L ${120 - W * 0.24} ${hy - W * 0.3} Q ${120 - W * 0.4} ${hy - W * 0.2} ${120 - W * 0.44} ${hy} Z`, c('#6b4a26'), 2) + K.flipX(P(`M${120 - W * 0.56} ${hy - 4} Q ${120 - W * 0.6} ${hy - W * 0.3} ${120 - W * 0.3} ${hy - W * 0.42} L ${120 - W * 0.24} ${hy - W * 0.3} Q ${120 - W * 0.4} ${hy - W * 0.2} ${120 - W * 0.44} ${hy} Z`, c('#6b4a26'), 2));
    if (f === 4 || f === 5) K.front += [-2, -1, 0, 1, 2].map(i => C(120 + i * 12, hy - W * 0.6 - (2 - Math.abs(i)) * 3, 8, foam, 1.6)).join('');
    if (f === 6) K.front += P(`M${120 - W * 0.44} ${hy - W * 0.3} Q ${120 - W * 0.4} ${hy - W * 1.2} 120 ${hy - W * 1.4} Q ${120 + W * 0.4} ${hy - W * 1.2} ${120 + W * 0.44} ${hy - W * 0.3} Z`, c('#fff8ec'), 2.8) + K.line([[120, hy - W * 1.3], [120, hy - W * 0.34]], '#ffd23f', 4) + K.line([[120 - W * 0.42, hy - W * 0.5], [120 + W * 0.42, hy - W * 0.5]], '#ffd23f', 4);
    K.breath = 3;
  };

  /* BIROUTE LEE — du scarabée au dragon céleste du Kung-Zob */
  Z.biroutelee = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([178, 140, 122, 112, 104, 98, 86]), W = v([46, 50, 52, 56, 58, 60, 62]), suit = c('#ffd23f'), stripe = c('#1d1a26'), fire = c('#ff4d1f'), fireL = c('#ffd23f');
    if (f === 0) { K.mid += E(120, 226, 40, 30, c('#3a5a2a'), 3) + K.line([[120, 198], [120, 254]], '#1d2a14', 3) + K.mirror(sd => [0, 1, 2].map(i => K.line([[120 + sd * 34, 222 + i * 10], [120 + sd * 50, 230 + i * 12]], K.OL, 3)).join('')) + glans(120, 196, 22, 17, { eyes: 'angry', mouth: 'o' }) + K.mirror(sd => K.line([[120 + sd * 8, 182], [120 + sd * 18, 164]], K.OL, 2.4)); K.neck(120, 208, 30); return; }
    // dragon céleste qui s'enroule (6 et 7)
    if (f >= 5) { const dr = c('#e8243c'); K.back += tube([[20, 250], [60, 210], [40, 160], [90, 120], [60, 70], [110, 40], [170, 50]], [26, 10], dr, 3) + [[60, 210], [40, 160], [90, 120], [60, 70]].map(([x, y]) => K.spike(x, y - 12, -90, 10, 8, fireL)).join('') + K.glans(186, 46, 20, 14, { noFace: true, noAnc: true, fill: dr }) + C(190, 42, 3, c('#fff'), 0) + K.mirror(sd => K.line([[192, 54], [210, 70 + sd * 6]], '#ffd23f', 2)); }
    if (f === 4 || f === 6) K.back += K.mirror(sd => K.g(sd > 0 ? 'z13-flapR' : 'z13-flap', [0, 1, 2, 3].map(i => P(`M${120 + sd * 14} ${hy + 40} Q ${120 + sd * (50 + i * 16)} ${hy - 30 + i * 14} ${120 + sd * (90 + i * 6)} ${hy - 10 + i * 24} Q ${120 + sd * (60 + i * 8)} ${hy + 20 + i * 8} ${120 + sd * 14} ${hy + 50} Z`, i % 2 ? fire : fireL, 2)).join(''), [120 + sd * 14, hy + 40]));
    const kick = f === 6;
    if (kick) { K.float = true; K.mid += K.limb(110, 230, 94, 250, 12, suit) + K.foot(94, 256, 18, -1, c('#1d1a26')) + K.limb(130, 226, 196, 196, 14, suit) + K.foot(200, 196, 18, 1, c('#1d1a26')); }
    else K.mid += K.mirror(sd => K.limb(120 + sd * 12, 234, 120 + sd * 28, 252, 12, f >= 1 ? suit : K.B) + K.foot(120 + sd * 28, 260, 18, sd, c('#1d1a26')));
    K.mid += K.balls(120, 232, 13, 12) + tube([[120, 232], [120, hy + 10]], W, f >= 1 ? suit : K.B);
    if (f >= 1) K.mid += K.mirror(sd => K.line([[120 + sd * W * 0.46, hy + 30], [120 + sd * W * 0.46, 230]], '#1d1a26', 5));
    if (f >= 2 && f < 5) K.mid += tube([[120 - W * 0.4, hy + 40], [120 + W * 0.3, hy + 70], [120 - W * 0.3, hy + 100], [120 + W * 0.3, hy + 120]], [10, 5], c('#e8243c'), 2);
    // garde de kung-fu ; poings enflammés dès la forme 4
    K.mid += K.limb(120 - W * 0.4, hy + 36, 120 - W * 0.5 - 22, hy + 30, 10, f >= 1 ? suit : K.B, 10) + K.hand(120 - W * 0.5 - 26, hy + 26, 9, K.B, false) + K.limb(120 + W * 0.4, hy + 36, 120 + W * 0.5 + 10, hy + 60, 10, f >= 1 ? suit : K.B, -8) + K.hand(120 + W * 0.5 + 12, hy + 64, 9);
    if (f >= 3) K.front += K.flame(120 - W * 0.5 - 26, hy + 18, 11, fire, fireL, 'z13-flick') + K.flame(120 + W * 0.5 + 12, hy + 56, 11, fire, fireL, 'z13-flick', 0.2);
    if (f === 1) K.front += K.g('z13-wag', K.line([[120 + W * 0.5 + 12, hy + 64], [120 + W * 0.5 + 18, hy + 86]], '#1d1a26', 2) + P(`M${120 + W * 0.5 + 14} ${hy + 86} h 8 v 22 h -8 z`, c('#1d1a26'), 1.6), [120 + W * 0.5 + 12, hy + 64]);
    K.mid += glans(120, hy, W * 0.58, W * 0.44, { eyes: 'angry', mouth: f >= 2 ? 'fangs' : 'o' });
    K.front += K.tuft(120 + W * 0.1, hy - W * 0.44, 10, -70, '#1d1a26', 3, 4);
  };

  /* JEAN-MICHEL LE GLAND — héros national : cocarde, écharpe, piédestal, statue d'or */
  Z.jeanmichel = (K) => {
    const { f, v, P, E, C, glans, c } = K;
    const statue = f >= 4, gold = f === 6, stone = c('#d8d4c8'), stoneD = c('#a8a494');
    const lift = v([0, 0, 0, 0, 34, 40, 44]), hy = v([176, 140, 124, 112, 96, 88, 78]), W = v([50, 56, 62, 68, 70, 72, 76]);
    const fill = gold ? K.GOLD : statue ? stone : K.B, rose = (x, y, r) => C(x, y, r, c('#2f5bd8'), 2) + C(x, y, r * 0.66, c('#fff'), 0) + C(x, y, r * 0.33, c('#e8243c'), 0);
    if (f >= 5) K.back += K.mirror(sd => K.line([[120 + sd * 96, 262], [120 + sd * 96, 50]], '#8d9aab', 4) + K.g('z13-sway', [0, 1, 2].map(i => P(`M${120 + sd * 96} ${54 + i * 0} h ${sd * 0} `, 'none', 0)).join('') + P(`M${120 + sd * 96} 54 h ${-sd * 14} v 40 h ${sd * 14} Z`, c('#2f5bd8'), 2) + P(`M${120 + sd * 82} 54 h ${-sd * 14} v 40 h ${sd * 14} Z`, c('#fff'), 2) + P(`M${120 + sd * 68} 54 h ${-sd * 14} v 40 h ${sd * 14} Z`, c('#e8243c'), 2), [120 + sd * 96, 54]));
    if (f === 6) K.back += K.mirror(sd => [0, 1, 2, 3].map(i => K.leaf(120 + sd * 50, 40 + i * 16, 18, sd > 0 ? -20 + i * 15 : -160 - i * 15, c('#ffd23f'))).join(''));
    if (statue) K.mid += P(`M60 ${262 - lift + 4} h 120 v ${lift - 4} h -120 Z`, stoneD, 3) + P(`M52 ${262 - lift} h 136 v 8 h -136 Z`, stone, 2.6) + (K.sil ? '' : `<text x="120" y="${262 - lift / 2 + 6}" text-anchor="middle" font-size="11" font-weight="900" fill="#6e6a5c">J.-M.</text>`);
    K.mid += `<g transform="translate(0 ${-lift})">` + upright(K, hy + lift, W, { br: 15, fill, ballC: fill, legC: fill, footC: statue ? fill : c('#1d1a26') });
    if (f >= 3) K.mid += P(`M${120 - W / 2} ${hy + lift + 24} h ${W} v ${232 - hy - lift - 24} h ${-W} Z`, gold ? K.GOLD : statue ? stone : c('#2b2f48'), 2.6) + P(`M${120 - 8} ${hy + lift + 24} l 8 30 l 8 -30`, statue ? stoneD : c('#fff'), 2) + P(`M${120 - W / 2} ${hy + lift + 40} L ${120 + W / 2} ${hy + lift + 90} v 14 L ${120 - W / 2} ${hy + lift + 54} Z`, gold ? K.GOLD : statue ? stoneD : c('#2f5bd8'), 2) + (statue ? '' : P(`M${120 - W / 2} ${hy + lift + 47} L ${120 + W / 2} ${hy + lift + 97}`, 'none', 4, `stroke="${K.c('#fff')}"`));
    K.mid += K.limb(120 - W * 0.4, hy + lift + 36, 120 - W * 0.5 - 16, hy + lift + 70, 13, fill) + K.hand(120 - W * 0.5 - 18, hy + lift + 74, 10, fill, false);
    // bras levé : flambeau dès la forme 5
    K.mid += K.limb(120 + W * 0.4, hy + lift + 36, 120 + W * 0.5 + 18, hy + lift - 10, 13, fill) + K.hand(120 + W * 0.5 + 20, hy + lift - 14, 10, fill);
    if (f >= 5) K.mid += P(`M${120 + W * 0.5 + 14} ${hy + lift - 20} l 12 0 l -2 -24 h -8 z`, K.GOLD, 2) + K.flame(120 + W * 0.5 + 20, hy + lift - 44, 13, c('#ff8a1f'), c('#fff1a8'));
    if (f === 1 || f === 2) K.front += rose(120 - W * 0.24, hy + lift + 50, 8);
    if (f >= 2 && f < 4) K.front += C(120 + W * 0.2, hy + lift + 60, 7, K.GOLD, 2) + P(`M${120 + W * 0.2 - 5} ${hy + lift + 44} h 10 v 10 h -10 z`, c('#e8243c'), 1.6);
    K.mid += glans(120, hy + lift, W * 0.58, W * 0.42, { fill: gold ? K.GOLD : statue ? c('#e8e4d8') : K.GL, eyes: statue && !gold ? 'sleepy' : undefined }) + '</g>';
    K.anc.head = { x: 120, y: hy, rx: W * 0.58, ry: W * 0.42, eR: 7, eDX: W * 0.23 };
    if (f === 0) K.front += P(`M${120 - W * 0.6} ${hy - 4} Q 120 ${hy - W * 0.72} ${120 + W * 0.6} ${hy - 4} Z`, c('#1d1a26'), 2.4) + K.line([[120, hy - W * 0.5], [124, hy - W * 0.64]], '#1d1a26', 3);
    if (f === 6) K.front += P(`M${120 - 26} ${hy - W * 0.36} Q 120 ${hy - W * 0.56} ${120 + 26} ${hy - W * 0.36}`, 'none', 5, `stroke="${K.c('#5ca83a')}"`) + K.mirror(sd => [0, 1, 2].map(i => K.leaf(120 + sd * (10 + i * 8), hy - W * 0.46 + i * 2, 10, sd > 0 ? -30 : -150, c('#5ca83a'))).join(''));
  };

  /* TEUBINATOR — venu du futur : endosquelette, blouson, métal liquide, jugement dernier */
  Z.teubinator = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([170, 140, 124, 112, 104, 96, 88]), W = v([44, 52, 58, 62, 66, 70, 76]), chrome = K.STEEL, leather = c('#1d1a26'), red = c('#ff2e4d');
    const liquid = f === 3 || f === 4, endo = f === 0 || f >= 5;
    if (f >= 5) K.back += K.mirror(sd => [0, 1, 2, 3].map(i => P(`M${120 + sd * 20} ${hy + 40 + i * 6} L ${120 + sd * (110 - i * 10)} ${hy - 50 + i * 30} L ${120 + sd * (90 - i * 10)} ${hy - 30 + i * 34} Z`, chrome, 2.2)).join(''));
    if (f === 6) K.back += K.ring(120, hy + 10, 86, 86, '#ff2e4d', 4, 'class="z13-pulse" style="transform-origin:120px ' + (hy + 10) + 'px" stroke-dasharray="14 8"');
    const body = endo ? chrome : liquid ? K.c('#c9d0da') : K.B;
    K.mid += upright(K, hy, W, { fill: body, ballC: body, legC: f === 2 ? c('#2b2f48') : body, footC: leather, br: 13 });
    if (endo) K.mid += [0, 1, 2, 3, 4].map(i => K.line([[120 - W * 0.36, hy + 40 + i * 16], [120 + W * 0.36, hy + 40 + i * 16]], '#6d7684', 3)).join('') + K.line([[120, hy + 30], [120, 230]], '#6d7684', 4);
    if (f === 1) K.mid += P(`M${120 - 10} ${hy + 60} l 16 6 l -4 16 l -14 -4 z`, chrome, 2);
    if (f === 2) K.mid += P(`M${120 - W / 2 - 2} ${hy + 24} h ${W + 4} v 76 h ${-W - 4} Z`, leather, 2.6) + K.mirror(sd => P(`M120 ${hy + 24} L ${120 + sd * 16} ${hy + 50} L ${120 + sd * 8} ${hy + 24} Z`, c('#3a3548'), 2));
    if (liquid) K.mid += K.shine([[120 - W * 0.2, 220], [120 - W * 0.24, hy + 40]], 10) + K.shine([[120 + W * 0.2, 200], [120 + W * 0.2, hy + 70]], 4);
    K.mid += K.limb(120 - W * 0.4, hy + 36, 120 - W * 0.5 - 16, hy + 70, 12, f === 2 ? leather : body) + K.hand(120 - W * 0.5 - 18, hy + 74, 9, body, false);
    if (f === 3) K.mid += K.limb(120 + W * 0.4, hy + 36, 120 + W * 0.5 + 14, hy + 64, 12, body) + P(`M${120 + W * 0.5 + 8} ${hy + 64} L ${120 + W * 0.5 + 16} ${hy + 120} L ${120 + W * 0.5 + 24} ${hy + 64} Z`, chrome, 2.4);
    else if (f >= 4) { const L = v([0, 0, 0, 0, 44, 50, 58]); K.mid += K.limb(120 + W * 0.4, hy + 36, 120 + W * 0.5 + 14, hy + 64, 13, body) + P(`M${120 + W * 0.5 + 4} ${hy + 56} h ${L} v 18 h ${-L} Z`, c('#4a5568'), 2.6) + [0, 1, 2].map(i => C(120 + W * 0.5 + 4 + L, hy + 59 + i * 6, 2.6, c('#1d1a26'), 0)).join('') + (f >= 5 ? K.line([[120 + W * 0.5 + 4 + L, hy + 65], [250, hy + 50]], '#ff2e4d', 3, 'class="z13-blinkfx"') : ''); K.anc.hand = { x: 120 + W * 0.5 + 14, y: hy + 64 }; }
    else K.mid += K.limb(120 + W * 0.4, hy + 36, 120 + W * 0.5 + 16, hy + 70, 12, f === 2 ? leather : body) + K.hand(120 + W * 0.5 + 18, hy + 74, 9, body);
    K.mid += glans(120, hy, W * 0.58, W * 0.42, { fill: endo ? K.c('#d8dee8') : liquid ? K.c('#e4e8ee') : K.GL, eyes: 'visor', mouth: 'flat' });
    if (f === 1) K.front += P(`M${120 + 2} ${hy - W * 0.3} h ${W * 0.5} v ${W * 0.5} h ${-W * 0.5} Z`, chrome, 2) + C(120 + W * 0.26, hy + 1, 5, red, 1.6, 'class="z13-blinkfx"');
    if (f === 2) K.front += P(`M${120 - W * 0.56} ${hy - 6} h ${W * 1.12} l -4 12 h ${-W * 0.4} l -4 -6 l -4 6 h ${-W * 0.4} Z`, leather, 2) + P(`M${120 - W * 0.56} ${hy - W * 0.26} Q 120 ${hy - W * 0.6} ${120 + W * 0.56} ${hy - W * 0.26} Z`, c('#1d1a26'), 2);
    if (f >= 5) K.front += P(`M${120 - W * 0.5} ${hy - 8} Q ${120 - W * 0.6} ${hy - W * 0.6} 120 ${hy - W * 0.62} Q ${120 + W * 0.6} ${hy - W * 0.6} ${120 + W * 0.5} ${hy - 8} Z`, chrome, 2.6) + P(`M${120 - 4} ${hy - W * 0.6} l 4 -${f === 6 ? 24 : 12} l 4 ${f === 6 ? 24 : 12} z`, red, 1.6);
  };

  /* MAÎTRE ZOBI — petit, vert, sage : canne, rochers en lévitation, méditation, esprit lumineux */
  Z.maitrezobi = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([184, 156, 146, 130, 120, 110, 104]), W = v([42, 44, 46, 48, 50, 52, 54]), habit = c('#c9b48a'), spirit = f === 6;
    const rock = (x, y, r, d = 0) => `<g class="z13-bob" style="animation-delay:${d}s">${K.poly(x, y, r, 6, 14, c('#9a8a7a'), 2.4, 0.7)}</g>`;
    if (f >= 2) K.back += [[44, 200, 12], [196, 190, 10], [60, 120, 8], [186, 110, 9]].slice(0, f >= 4 ? 4 : 2).map(([x, y, r], i) => rock(x, y, r, i * 0.5)).join('');
    if (f >= 4) K.back += C(120, hy + 30, v([0, 0, 0, 0, 82, 96, 110]), K.sil ? 'none' : (spirit ? 'rgba(140,220,255,.25)' : 'rgba(150,255,140,.18)'), 0, 'class="z13-pulse" style="transform-origin:120px ' + (hy + 30) + 'px"');
    if (f >= 3) K.float = true;
    const op = spirit ? 'opacity=".78"' : '';
    let s = '';
    if (f >= 3) s += P(`M${120 - W * 0.9} 226 Q 120 206 ${120 + W * 0.9} 226 Q ${120 + W} 244 120 246 Q ${120 - W} 244 ${120 - W * 0.9} 226 Z`, spirit ? c('#9be3ff') : habit, 3) + K.mirror(sd => K.E(120 + sd * W * 0.6, 236, 10, 6, spirit ? c('#9be3ff') : K.B, 2.2));
    else s += K.mirror(sd => K.E(120 + sd * 14, 258, 11, 5, K.B, 2.2));
    s += robe(K, hy, W, spirit ? c('#9be3ff') : habit, f >= 3 ? 228 : 256, 0.8);
    s += K.mirror(sd => K.limb(120 + sd * W * 0.38, hy + 34, 120 + sd * (W * 0.5 + 10), hy + (f >= 3 ? 64 : 60), 9, spirit ? c('#9be3ff') : habit, sd * 4)) + K.hand(120 - W * 0.5 - 12, hy + 63, 7, K.B, false) + K.hand(120 + W * 0.5 + 12, hy + 63, 7);
    if (f >= 1 && f < 3) s += P(`M${120 + W * 0.5 + 10} ${hy + 50} q 8 -6 4 -14 h 4 q 4 10 -4 16 V 256 h -4 Z`, c('#7a5a3a'), 2);
    if (f === 4 || f === 5) s += C(120 + W * 0.5 + 12, hy + 46, 9, K.CORE, 2, 'class="z13-pulse"');
    // longues oreilles pointues, plus tombantes avec l'âge
    const ed = v([-10, -6, -4, -2, 0, 2, 4]);
    s += K.mirror(sd => P(`M${120 + sd * W * 0.46} ${hy - 6} Q ${120 + sd * (W * 0.9 + 12)} ${hy - 4 + ed} ${120 + sd * (W * 1.2 + 10)} ${hy + ed} Q ${120 + sd * (W * 0.9)} ${hy + 14} ${120 + sd * W * 0.44} ${hy + 10} Z`, K.B, 2.6) + K.line([[120 + sd * W * 0.6, hy + 2], [120 + sd * (W * 1.0), hy + 2 + ed * 0.6]], '#ff9ab0', 3, 'opacity=".55"'));
    s += glans(120, hy, W * 0.6, W * 0.44, { eyes: f >= 5 ? 'round' : 'sleepy', brow: 'worried', glow: spirit ? '#bff3ff' : undefined });
    if (f >= 2) s += K.tuft(120, hy - W * 0.44, 10, -90, '#e8e8e8', 5, 2);
    if (f === 0) s += K.line([[120 + W * 0.3, hy - W * 0.2], [120 + W * 0.5, hy + 14], [120 + W * 0.44, hy + 30]], '#6b4a26', 4);
    K.mid += spirit ? `<g ${op}>${s}</g>` : s;
    if (spirit) K.fx += [[50, 60], [190, 60], [40, 200], [200, 200]].map(([x, y], i) => K.twinkle(x, y, 7, '#bff3ff', i * 0.4)).join('');
    K.neck(120, hy + 24, W * 0.8);
  };

  /* GRAND-PÈRE POPOL — la barbe pousse, les médailles s'accumulent, il devient immémorial */
  Z.popol = (K) => {
    const { f, v, P, E, C, glans, c } = K;
    const hy = v([176, 142, 128, 118, 110, 102, 92]), W = v([48, 52, 54, 58, 60, 64, 68]), beard = c('#f2f2f2'), beardD = c('#cfcfd6'), khaki = c('#6b7a3a');
    if (f === 6) K.back += P('M20 262 Q 20 40 120 30 Q 220 40 220 262 Z', c('#e8e6e0'), 3) + Array.from({ length: 9 }, (_, i) => K.line([[34 + i * 22, 60 + (i % 3) * 10], [30 + i * 22, 250]], '#cfcfd6', 3)).join('') + K.mirror(sd => K.tube([[120 + sd * 60, 250], [120 + sd * 100, 262]], [14, 6], c('#8a6a4a')));
    K.mid += upright(K, hy, W, { footC: c('#4a3a2a'), legC: f >= 3 ? khaki : K.B });
    if (f >= 3 && f < 6) K.mid += P(`M${120 - W / 2} ${hy + 24} h ${W} v ${232 - hy - 24} h ${-W} Z`, khaki, 2.6) + [0, 1, 2, 3].slice(0, f - 1).map(i => C(120 - W * 0.3 + i * 10, hy + 46, 5, c(['#ffd23f', '#c0c0c0', '#e8243c', '#3a7bff'][i]), 1.6) + P(`M${120 - W * 0.3 + i * 10 - 3} ${hy + 34} h 6 v 7 h -6 z`, c(['#e8243c', '#3a7bff', '#fff', '#ffd23f'][i]), 1.2)).join('');
    // canne et dos voûté
    K.mid += K.limb(120 - W * 0.4, hy + 36, 120 - W * 0.5 - 14, hy + 66, 11, f >= 3 && f < 6 ? khaki : K.B) + K.hand(120 - W * 0.5 - 16, hy + 69, 8, K.B, false);
    K.mid += K.limb(120 + W * 0.4, hy + 36, 120 + W * 0.5 + 16, hy + 70, 11, f >= 3 && f < 6 ? khaki : K.B) + K.hand(120 + W * 0.5 + 18, hy + 73, 8);
    if (f >= 1) K.mid += P(`M${120 + W * 0.5 + 16} ${hy + 70} V 258 h 5 V ${hy + 70} q 0 -14 -12 -14 v 5 q 7 0 7 9 Z`, c('#6b4a26'), 2);
    K.mid += glans(120, hy, W * 0.58, W * 0.42, { eyes: f >= 1 && f < 6 ? 'glasses' : 'tired', mouth: 'beard', brow: 'thick' });
    // la barbe, jusqu'au sol puis au-delà
    const bl = v([4, 22, 40, 56, 80, 110, 130]);
    K.front += P(`M${120 - W * 0.5} ${hy + W * 0.18} Q ${120 - W * 0.6 - bl * 0.1} ${hy + W * 0.4 + bl} 120 ${hy + W * 0.46 + bl} Q ${120 + W * 0.6 + bl * 0.1} ${hy + W * 0.4 + bl} ${120 + W * 0.5} ${hy + W * 0.18} Q 120 ${hy + W * 0.4} ${120 - W * 0.5} ${hy + W * 0.18} Z`, beard, 2.6) + [-1, 0, 1].map(i => K.line([[120 + i * W * 0.2, hy + W * 0.5], [120 + i * W * 0.24, hy + W * 0.3 + bl]], beardD, 2)).join('');
    if (f === 0) K.front += P(`M${120 - W * 0.6} ${hy - 6} Q 120 ${hy - W * 0.8} ${120 + W * 0.6} ${hy - 6} Z`, khaki, 2.4);
    if (f >= 3 && f < 6) K.front += P(`M${120 - W * 0.56} ${hy - W * 0.3} Q 120 ${hy - W * 0.66} ${120 + W * 0.56} ${hy - W * 0.3} L ${120 + W * 0.66} ${hy - W * 0.24} H ${120 - W * 0.3} Z`, khaki, 2.4) + K.star(120, hy - W * 0.46, 5, K.GOLD, 5, 0.45, 1.2);
    if (f >= 5) K.front += K.ring(120, hy - W * 0.62, W * 0.44, 7, '#ffe066', 4);
    K.breath = 3.4;
  };

  /* PHALLUS DIVIN — descendu des cieux : chérubin, rayons, prophète, olympien, créateur */
  Z.phallusdivin = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([160, 134, 120, 112, 104, 96, 90]), W = v([42, 48, 52, 54, 58, 60, 64]), toga = c('#fffaf0'), gold = K.GOLD;
    K.float = true;
    if (f >= 2) K.back += `<g class="rays10" style="transform-origin:120px ${hy}px">${Array.from({ length: 12 }, (_, i) => K.rot(i * 30, 120, hy, P(`M116 ${hy - W * 0.7} L 120 ${hy - W * 0.7 - v([0, 0, 20, 26, 30, 40, 50])} L 124 ${hy - W * 0.7} Z`, c('#ffe066'), 0))).join('')}</g>`;
    if (f === 5) K.back += C(120, hy + 20, 100, c('#fff3b0'), 0, 'opacity=".7"');
    if (f <= 1) K.back += K.mirror(sd => K.g(sd > 0 ? 'z13-flapR' : 'z13-flap', P(`M${120 + sd * 14} ${hy + 40} q ${sd * 30} -30 ${sd * 44} -10 q ${-sd * 6} 10 ${-sd * 18} 10 q ${sd * 6} 10 ${-sd * 8} 14 z`, c('#fff'), 2.4), [120 + sd * 14, hy + 40]));
    // nuage
    K.mid += [[80, 244, 26], [120, 250, 30], [160, 244, 26], [100, 232, 22], [140, 232, 22]].map(([x, y, r]) => C(x, y, r * v([0.6, 0.8, 0.9, 1, 1, 1.1, 1.2]), c('#fff'), 2.4)).join('');
    K.mid += K.tube([[120, 236], [120, hy + 10]], W, f >= 3 ? toga : K.B);
    if (f >= 3) K.mid += P(`M${120 - W / 2} ${hy + 20} L ${120 + W / 2} ${hy + 60} v 20 L ${120 - W / 2} ${hy + 40} Z`, f >= 4 ? c('#7a5ac8') : c('#e6d6a8'), 2.2) + K.line([[120 - W / 2, hy + 90], [120 + W / 2, hy + 90]], '#ffd23f', 3);
    K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.4, hy + 36, 120 + sd * (W * 0.5 + 18), hy + (f >= 6 ? 30 : 64), 10, f >= 3 ? toga : K.B, sd * 4) + K.hand(120 + sd * (W * 0.5 + 20), hy + (f >= 6 ? 26 : 67), 8, K.B, sd > 0));
    if (f === 1 || f === 2) K.front += P(`M${120 + W * 0.5 + 14} ${hy + 54} q 8 -20 20 -10 v 30 q -12 6 -20 -20 z`, gold, 2) + [0, 1, 2].map(i => K.line([[120 + W * 0.5 + 20 + i * 4, hy + 48], [120 + W * 0.5 + 20 + i * 4, hy + 74]], '#fff', 1)).join('');
    if (f === 3) K.front += P(`M${120 - W * 0.5 - 30} ${hy + 54} h 24 v 34 h -24 Z`, c('#f4e6c0'), 2) + K.mirror(sd => C(120 - W * 0.5 - 18 + sd * 14, hy + 54 + (sd > 0 ? 34 : 0), 4, c('#c9a26a'), 1.6));
    if (f === 4) K.front += P(`M${120 + W * 0.5 + 10} ${hy + 76} q -4 -30 10 -36 q 14 6 10 36 z`, gold, 2.2) + [0, 1, 2].map(i => K.line([[120 + W * 0.5 + 15 + i * 4, hy + 44], [120 + W * 0.5 + 15 + i * 4, hy + 72]], '#fff', 1)).join('');
    if (f === 6) K.front += `<g class="z13-spin" style="transform-origin:120px ${hy - W * 1.2}px">${C(120, hy - W * 1.2, 20, c('#4fa3ff'), 2.6)}${P(`M${108} ${hy - W * 1.2 - 6} q 10 -8 18 0 q 4 10 -8 12 z`, c('#5ccf4a'), 1.6)}</g>` + K.ring(120, hy - W * 1.2, 30, 8, '#ffe066', 2);
    K.mid += glans(120, hy, W * 0.58, W * 0.44, { glow: f >= 5 ? '#fff6cc' : undefined });
    if (f >= 4) K.front += K.mirror(sd => [0, 1, 2].map(i => K.leaf(120 + sd * (8 + i * 9), hy - W * 0.4 + i * 3, 11, sd > 0 ? -20 : -160, c('#ffd23f'))).join(''));
    else K.front += K.ring(120, hy - W * 0.62, W * 0.4, 6, '#ffe066', 4);
  };

  /* QUEUE DE COMÈTE — étincelle, traînée, vitesse lumière, pulsar, trou noir */
  Z.comete = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    K.float = true;
    const ice = c('#bff3ff'), hx = v([120, 150, 160, 164, 150, 160, 120]), hyy = v([170, 120, 116, 112, 110, 108, 120]), R = v([22, 26, 28, 30, 32, 34, 30]);
    if (f === 6) { K.back += `<g class="z13-spinR" style="transform-origin:120px 140px">${[0, 1, 2].map(i => K.rot(i * 120, 120, 140, P(`M120 140 Q 200 ${110 - i * 10} 230 140 Q 190 120 120 140 Z`, c(['#c8a8ff', '#7ad0ff', '#ff8ad8'][i]), 0, 'opacity=".55"'))).join('')}</g>` + C(120, 140, 48, c('#0b0614'), 3) + K.ring(120, 140, 54, 54, '#fff', 3, 'opacity=".8"'); }
    if (f === 4) K.back += `<g class="z13-spin" style="transform-origin:${hx}px ${hyy}px;animation-duration:3s">${K.mirror(sd => P(`M${hx} ${hyy} L ${hx + sd * 130} ${hyy - 20} L ${hx + sd * 130} ${hyy + 20} Z`, K.sil ? 'none' : 'rgba(191,243,255,.35)', 0))}</g>`;
    // queue de comète (s'allonge à chaque forme)
    const L = v([20, 80, 110, 140, 120, 150, 0]);
    if (f >= 1 && f < 6) K.back += P(`M${hx - R * 0.6} ${hyy - R * 0.8} Q ${hx - L * 0.6} ${hyy - R * 1.2} ${hx - L} ${hyy + 40} Q ${hx - L * 0.5} ${hyy + R * 0.4} ${hx - R * 0.2} ${hyy + R} Z`, K.EL, 2.6) + K.line([[hx - R, hyy], [hx - L * 0.7, hyy + 24]], '#fff', 4, 'opacity=".7"');
    if (f >= 3 && f < 6) K.back += [0, 1, 2, 3].map(i => K.line([[hx - R - 20, hyy - 30 + i * 20], [hx - R - 70 - i * 14, hyy - 30 + i * 20]], '#fff', 3, 'opacity=".75"')).join('');
    if (f === 5) K.mid += P(`M${hx + R + 30} ${hyy} L ${hx + R} ${hyy - 18} L ${hx + R} ${hyy + 18} Z`, ice, 2.6);
    if (f === 0) { K.mid += K.star(120, 220, 26, c('#bff3ff'), 4, 0.4, 2.6, -90) + glans(120, 222, 15, 12, {}); K.neck(120, 234, 20); return; }
    // corps-tige allongé dans le sens de la course
    const bx = f === 6 ? 120 : hx - R * 1.6;
    K.mid += f === 6 ? tube([[60, 200], [90, 186], [120, 160], [120, hyy + R * 0.6]], [18, 30], K.B) : tube([[bx - 20, hyy + 30], [bx, hyy + 16], [hx - R * 0.5, hyy + 6]], [20, 32], K.B);
    K.mid += K.mirror(sd => '') + glans(hx, hyy, R * 1.1, R * 0.86, { rot: f === 6 ? 0 : 20, eyes: 'angry', mouth: 'grin', glow: f >= 4 ? '#bff3ff' : undefined });
    if (f >= 2 && f < 6) K.front += K.limb(hx - 4, hyy + R * 0.8, hx + R + 14, hyy + R * 0.6, 8) + K.hand(hx + R + 16, hyy + R * 0.6, 7);
    K.neck(hx, hyy + R * 0.8, R);
  };

  /* ZEUS DU ZOB — roi des dieux : éclair, nuage d'orage, foudre à deux mains, trône de l'Olympe */
  Z.zeus = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([168, 140, 124, 112, 104, 96, 86]), W = v([46, 56, 64, 70, 74, 78, 84]), toga = c('#fffaf0'), beard = c('#f2f2f6'), bolt = (x, y, s, a = 0) => K.rot(a, x, y, P(`M${x} ${y - s} l ${s * 0.5} ${s * 0.9} h ${-s * 0.3} l ${s * 0.4} ${s * 1.1} l ${-s * 0.9} ${-s * 1.2} h ${s * 0.36} Z`, c('#ffe066'), 2));
    if (f >= 5) K.back += [40, 80, 160, 200].map(x => P(`M${x - 12} 262 V ${f === 6 ? 50 : 90} h 24 V 262 Z`, c('#f0ece0'), 2.6) + [0, 1].map(i => K.line([[x - 4 + i * 8, 250], [x - 4 + i * 8, (f === 6 ? 56 : 96)]], '#d0ccbe', 2)).join('') + P(`M${x - 16} ${f === 6 ? 50 : 90} h 32 v -8 h -32 z`, c('#f0ece0'), 2)).join('') + (f === 6 ? P('M20 42 L 120 6 L 220 42 Z', c('#f0ece0'), 3) : '');
    if (f >= 2) K.back += [[80, 40, 22], [110, 30, 28], [146, 36, 24], [170, 46, 18]].map(([x, y, r]) => C(x, y + (f >= 5 ? -10 : 0), r, c('#9aa3b8'), 2.4)).join('') + K.g('z13-blinkfx', bolt(100, 72, 14, 10) + bolt(150, 76, 12, -10));
    if (f === 4) K.mid += [[70, 250, 28], [120, 256, 32], [170, 250, 28]].map(([x, y, r]) => C(x, y, r, c('#fff'), 2.4)).join('');
    K.mid += upright(K, hy, W, { br: 15, footC: c('#a8743d'), leg: f !== 4 });
    if (f >= 1) K.mid += P(`M${120 - W / 2} ${hy + 24} L ${120 + W / 2} ${hy + 70} V 230 H ${120 - W / 2} Z`, toga, 2.6) + K.line([[120 - W / 2, hy + 30], [120 + W / 2, hy + 76]], '#ffd23f', 3);
    // bras musclés ; éclairs en main
    K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.42, hy + 36, 120 + sd * (W * 0.5 + 20), hy + (sd > 0 ? 10 : 72), v([10, 13, 15, 17, 18, 19, 20]), K.B, sd * 6) + K.hand(120 + sd * (W * 0.5 + 22), hy + (sd > 0 ? 6 : 76), v([8, 9, 10, 11, 11, 12, 12]), K.B, sd > 0));
    K.front += bolt(120 + W * 0.5 + 26, hy - 14, v([10, 18, 20, 22, 24, 28, 32]), 15);
    if (f >= 3) K.front += bolt(120 - W * 0.5 - 22, hy + 60, v([0, 0, 0, 18, 20, 22, 26]), -20);
    K.mid += glans(120, hy, W * 0.56, W * 0.42, { mouth: 'beard', brow: 'thick', glow: f === 6 ? '#ffe066' : undefined });
    const bl = v([4, 12, 18, 24, 28, 32, 38]);
    K.front += P(`M${120 - W * 0.5} ${hy + W * 0.1} Q ${120 - W * 0.62} ${hy + W * 0.4 + bl} 120 ${hy + W * 0.5 + bl} Q ${120 + W * 0.62} ${hy + W * 0.4 + bl} ${120 + W * 0.5} ${hy + W * 0.1} Q 120 ${hy + W * 0.36} ${120 - W * 0.5} ${hy + W * 0.1} Z`, beard, 2.6) + K.mirror(sd => K.line([[120 + sd * W * 0.2, hy + W * 0.4], [120 + sd * W * 0.3, hy + W * 0.3 + bl]], '#cfd0dc', 2.4));
    if (f >= 1) K.front += K.mirror(sd => [0, 1, 2].map(i => K.leaf(120 + sd * (W * 0.2 + i * 8), hy - W * 0.38 + i * 4, 11, sd > 0 ? -20 : -160, c('#ffd23f'))).join(''));
    if (f === 6) K.front += K.mirror(sd => K.g('z13-blinkfx', bolt(120 + sd * 30, hy - W * 0.66, 12, sd * 20))) + bolt(120, hy - W * 0.76, 14);
    if (f === 0) K.front += bolt(150, hy - 20, 9, 10);
  };

  /* BITEZILLA — réveillée par l'atome : bébé lézard, plaques radioactives, mécha, roi des monstres */
  Z.bitezilla = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([182, 140, 120, 108, 98, 90, 84]), W = v([50, 58, 66, 74, 80, 84, 90]), glow = c('#7dffb2'), plate = f >= 2 ? glow : K.D, mech = f === 3;
    if (f === 5 || f === 6) K.back += [[24, 262, 22, 70], [50, 262, 18, 46], [196, 262, 24, 80], [222, 262, 16, 50]].map(([x, y, w, h]) => P(`M${x - w / 2} ${y} v ${-h} h ${w} v ${h} Z`, c('#8d9aab'), 2) + [0, 1, 2].map(i => P(`M${x - w / 2 + 4} ${y - h + 8 + i * 14} h 5 v 5 h -5 z M${x + 1} ${y - h + 8 + i * 14} h 5 v 5 h -5 z`, c('#ffe066'), 0)).join('')).join('');
    K.back += tube([[110, 236], [70, 246], [40, 232], [24, 210]], [40, 12], mech ? K.STEEL : K.B);
    const body = mech ? K.STEEL : K.B;
    K.mid += K.mirror(sd => tube([[120 + sd * 18, 222], [120 + sd * 26, 244], [120 + sd * 24, 256]], 26, body) + [-1, 0, 1].map(i => K.spike(120 + sd * 24 + i * 7, 258, 90, 6, 5, c('#fff8e6'), 1.2)).join(''));
    K.mid += tube([[120, 236], [120, hy + 10]], W, body) + P(`M${120 - W * 0.24} 232 Q ${120 - W * 0.3} ${hy + 60} ${120 - W * 0.16} ${hy + 30} L ${120 + W * 0.16} ${hy + 30} Q ${120 + W * 0.3} ${hy + 60} ${120 + W * 0.24} 232 Z`, mech ? c('#c9d0da') : c('#c9d6a0'), 2, 'opacity=".9"');
    // plaques dorsales (qui brillent dès la forme 3)
    K.back += [0, 1, 2, 3, 4].slice(0, v([2, 3, 4, 4, 5, 5, 5])).map(i => K.mirror(sd => P(`M${120 + sd * W * 0.3} ${hy + 30 + i * 26} l ${sd * (18 + f * 2)} -10 l ${-sd * 4} 22 z`, plate, 2.4, f >= 2 && !K.sil ? 'class="z13-blinkfx"' : ''))).join('');
    if (mech) K.mid += [0, 1, 2].map(i => C(120 - W * 0.36, hy + 50 + i * 40, 3, c('#4a5568'), 0) + C(120 + W * 0.36, hy + 50 + i * 40, 3, c('#4a5568'), 0)).join('') + C(120, hy + 80, 10, K.CORE, 2);
    K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.4, hy + 40, 120 + sd * (W * 0.5 + 12), hy + 60, 12, body) + [-1, 0, 1].map(i => K.spike(120 + sd * (W * 0.5 + 14) + i * 5, hy + 64, 90, 7, 4, c('#fff8e6'), 1.2)).join(''));
    K.mid += glans(120, hy, W * 0.56, W * 0.42, { shape: 'bullet', mouth: 'fangs', eyes: mech ? 'visor' : undefined, glow: f >= 4 ? '#7dffb2' : undefined });
    if (f >= 4) K.front += P(`M${120 + 10} ${hy + W * 0.24} L 250 ${hy - 20} L 250 ${hy + 40} Z`, K.sil ? 'none' : 'rgba(125,255,178,.45)', 0, 'class="z13-blinkfx"');
    if (f === 6) K.front += K.mirror(sd => tube([[120 + sd * W * 0.3, hy + 30], [120 + sd * (W * 0.7), hy - 10], [120 + sd * (W * 0.9), hy - 30]], [24, 18], K.B) + glans(120 + sd * (W * 0.9), hy - 40, 20, 15, { shape: 'bullet', mouth: 'fangs', noAnc: true, rot: sd * 14 }));
    K.breath = 2.6;
  };

  /* MONSIEUR ZIGOUNETTE — le gentleman du temps : chapeau, thé, montre à gousset, maître des horloges */
  Z.zigounette = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([176, 142, 124, 112, 104, 96, 90]), W = v([44, 48, 52, 54, 56, 58, 60]), coat = c('#2b2440'), cup = (x, y) => P(`M${x - 9} ${y} h 18 q 0 12 -9 12 q -9 0 -9 -12 Z`, c('#fff'), 2) + P(`M${x - 14} ${y + 12} h 28`, 'none', 2.4) + K.line([[x - 2, y - 4], [x + 2, y - 12]], '#fff', 2, 'opacity=".7" class="z13-drift"');
    const clock = (x, y, r, spin = true) => C(x, y, r, c('#fffaf0'), 3) + K.ring(x, y, r - 4, r - 4, '#c9a26a', 2) + Array.from({ length: 12 }, (_, i) => K.line([[x + Math.cos(i * 0.5236) * (r - 8), y + Math.sin(i * 0.5236) * (r - 8)], [x + Math.cos(i * 0.5236) * (r - 4), y + Math.sin(i * 0.5236) * (r - 4)]], '#3a2a1a', 2)).join('') + `<g class="${spin ? 'z13-spin' : ''}" style="transform-origin:${x}px ${y}px">${K.line([[x, y], [x, y - r * 0.7]], '#1d1a26', 3)}</g>` + K.line([[x, y], [x + r * 0.4, y + 2]], '#1d1a26', 3);
    if (f >= 4) K.back += clock(120, hy + 10, v([0, 0, 0, 0, 80, 94, 108]));
    if (f >= 5) K.back += `<g class="z13-spin" style="transform-origin:120px ${hy + 10}px">${[0, 1, 2, 3].map(i => cup(120 + Math.cos(i * 1.57) * 112, hy + 10 + Math.sin(i * 1.57) * 100)).join('')}</g>`;
    if (f === 6) K.back += K.mirror(sd => K.poly(120 + sd * 92, 230, 22, 10, 0, c('#c9a26a'), 2.4) + C(120 + sd * 92, 230, 8, c('#8a6a3a'), 2));
    K.mid += upright(K, hy, W, { footC: c('#1d1a26'), legC: f >= 2 ? c('#4a4a5a') : K.B });
    if (f >= 2) K.mid += P(`M${120 - W / 2} ${hy + 26} h ${W} v 60 l -10 40 h -6 l -4 -40 h ${-W + 40} l -4 40 h -6 l -10 -40 Z`, coat, 2.6) + P(`M${120 - 8} ${hy + 26} l 8 22 l 8 -22`, c('#fff'), 2);
    if (f === 4) K.back += P(`M${120 - W * 0.5} ${hy + 26} Q ${120 - W * 1.2} 200 ${120 - W} 256 L ${120 + W} 256 Q ${120 + W * 1.2} 200 ${120 + W * 0.5} ${hy + 26} Z`, c('#6a1a3a'), 3);
    K.mid += K.limb(120 - W * 0.4, hy + 36, 120 - W * 0.5 - 14, hy + 66, 10, f >= 2 ? coat : K.B) + K.hand(120 - W * 0.5 - 16, hy + 69, 8, c('#fff'), false) + K.limb(120 + W * 0.4, hy + 36, 120 + W * 0.5 + 14, hy + 56, 10, f >= 2 ? coat : K.B, -6) + K.hand(120 + W * 0.5 + 16, hy + 58, 8, c('#fff'));
    if (f >= 1 && f < 4) K.front += cup(120 + W * 0.5 + 16, hy + 46);
    if (f >= 2) K.mid += P(`M${120 - W * 0.5 - 16} ${hy + 70} V 256 h 4 V ${hy + 70} Z`, c('#1d1a26'), 1.6) + C(120 - W * 0.5 - 14, hy + 70, 4, K.GOLD, 1.4);
    if (f >= 3) K.front += K.line([[120 - W * 0.2, hy + 60], [120 + W * 0.1, hy + 74]], '#ffd23f', 2) + clock(120 + W * 0.16, hy + 80, 8, false);
    K.mid += glans(120, hy, W * 0.58, W * 0.44, {});
    if (f >= 0) K.front += f === 0 ? P(`M${120 - W * 0.5} ${hy - W * 0.24} Q 120 ${hy - W * 0.9} ${120 + W * 0.5} ${hy - W * 0.24} Z`, c('#1d1a26'), 2.4) + P(`M${120 - W * 0.66} ${hy - W * 0.24} h ${W * 1.32} v 5 h ${-W * 1.32} z`, c('#1d1a26'), 2) : P(`M${120 - W * 0.68} ${hy - W * 0.28} h ${W * 1.36} v 6 h ${-W * 1.36} Z M${120 - W * 0.42} ${hy - W * 0.28} v ${-v([0, 30, 34, 36, 40, 44, 50])} h ${W * 0.84} v ${v([0, 30, 34, 36, 40, 44, 50])} Z`, c('#1d1a26'), 2.4) + P(`M${120 - W * 0.42} ${hy - W * 0.28 - 12} h ${W * 0.84} v 7 h ${-W * 0.84} Z`, c('#8f5bff'), 0);
    if (f === 6) K.fx += K.g('z13-pulse', `<text x="120" y="${hy - W * 0.28 - 60}" text-anchor="middle" font-size="26" font-weight="900" fill="${K.c('#ffe066')}" stroke="${K.OL}" stroke-width="1.5">∞</text>`, [120, hy - W * 0.28 - 68]);
  };

  /* ZIZI TOP — la barbe et le blues : harmonica, guitare poilue, barbe électrique, bolide */
  Z.zizitop = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const lift = f === 6 ? 40 : 0, hy = v([176, 142, 126, 116, 108, 100, 96]) - lift, W = v([46, 50, 54, 56, 58, 60, 62]), beard = c('#a8743d'), beardL = c('#c99a5a');
    if (f === 6) K.mid += P('M10 236 q 10 -30 50 -32 h 110 q 30 0 50 22 l 10 10 v 18 h -220 Z', c('#e8243c'), 3) + P('M70 204 l 14 -24 h 70 l 16 24 Z', c('#bfe8ff'), 2.6) + [52, 188].map(x => C(x, 250, 18, c('#1d1a26'), 3) + C(x, 250, 8, K.STEEL, 1.6, `class="z13-spin" style="transform-origin:${x}px 250px;animation-duration:.8s"`)).join('') + K.flame(232, 236, 10, c('#ff8a1f'), c('#fff1a8'), 'z13-flick');
    if (f === 5) K.back += K.mirror(sd => K.g('z13-blinkfx', P(`M${120 + sd * 40} ${hy + 70} l ${sd * 16} 20 l ${-sd * 8} 2 l ${sd * 16} 24`, 'none', 4, `stroke="${K.c('#7ad0ff')}"`)));
    K.mid += `<g>${f === 6 ? K.tube([[120, 200], [120, hy + 10]], W) : upright(K, hy, W, { footC: c('#6b4a26'), legC: c('#3a3a5a') })}</g>`;
    K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.4, hy + 36, 120 + sd * 16, hy + 80, 10, K.B, sd * 14) + K.hand(120 + sd * 16, hy + 83, 8, K.B, sd > 0));
    if (f >= 3 && f < 6) K.front += K.g('z13-strum', K.rot(-30, 120, hy + 90, P(`M${96} ${hy + 76} q -14 20 4 32 q 16 10 32 -4 q 14 -16 -2 -30 q -18 -12 -34 2 Z`, beardL, 2.6) + [0, 1, 2, 3].map(i => K.tuft(100 + i * 8, hy + 80 + (i % 2) * 6, 6, -90, '#6b4a26', 2, 2)).join('') + P(`M${126} ${hy + 84} L ${178} ${hy + 64} l 2 6 L ${130} ${hy + 92} Z`, c('#6b4a26'), 2)), [120, hy + 90]);
    // barbe : de la barbichette à la cascade électrique
    const bl = v([10, 26, 42, 58, 80, 96, 84]);
    K.mid += glans(120, hy, W * 0.6, W * 0.46, { mouth: 'flat' });
    K.front += P(`M${120 - W * 0.56} ${hy + W * 0.06} Q ${120 - W * 0.74} ${hy + W * 0.4 + bl * 0.6} ${120 - W * 0.2} ${hy + W * 0.4 + bl} L 120 ${hy + W * 0.5 + bl + 6} L ${120 + W * 0.2} ${hy + W * 0.4 + bl} Q ${120 + W * 0.74} ${hy + W * 0.4 + bl * 0.6} ${120 + W * 0.56} ${hy + W * 0.06} Q 120 ${hy + W * 0.4} ${120 - W * 0.56} ${hy + W * 0.06} Z`, beard, 2.6) + [-2, -1, 0, 1, 2].map(i => K.line([[120 + i * W * 0.12, hy + W * 0.44], [120 + i * W * 0.14, hy + W * 0.3 + bl]], '#7a5230', 2)).join('');
    if (f === 2) K.front += P(`M${120 - 12} ${hy + W * 0.36} h 24 v 7 h -24 Z`, K.STEEL, 1.6);
    if (f === 5) K.front += [-1, 1].map(sd => K.g('z13-blinkfx', K.line([[120 + sd * W * 0.3, hy + W * 0.5], [120 + sd * W * 0.4, hy + W * 0.5 + 20], [120 + sd * W * 0.26, hy + W * 0.5 + 30], [120 + sd * W * 0.36, hy + W * 0.5 + 54]], '#bff3ff', 3))).join('');
    K.front += P(`M${120 - W * 0.6} ${hy - 8} Q 120 ${hy - 14} ${120 + W * 0.6} ${hy - 8} L ${120 + W * 0.56} ${hy + 6} Q ${120 + W * 0.2} ${hy + 12} ${120 + 4} ${hy + 2} Q ${120 - W * 0.2} ${hy + 12} ${120 - W * 0.56} ${hy + 6} Z`, c('#14101f'), 2);
    if (f >= 1) K.front += P(`M${120 - W * 0.9} ${hy - W * 0.24} Q 120 ${hy - W * 0.1} ${120 + W * 0.9} ${hy - W * 0.24} Q ${120 + W * 0.6} ${hy - W * 0.36} ${120 + W * 0.44} ${hy - W * 0.36} Q ${120 + W * 0.3} ${hy - W * 0.9} 120 ${hy - W * 0.76} Q ${120 - W * 0.3} ${hy - W * 0.9} ${120 - W * 0.44} ${hy - W * 0.36} Q ${120 - W * 0.6} ${hy - W * 0.36} ${120 - W * 0.9} ${hy - W * 0.24} Z`, c('#3a2a1e'), 2.6) + K.line([[120 - W * 0.44, hy - W * 0.38], [120 + W * 0.44, hy - W * 0.38]], '#c9a26a', 3);
    if (f >= 2) K.fx += K.g('z13-drift', `<text x="196" y="${hy}" font-size="20" font-weight="900" fill="${K.c('#7ad0ff')}" stroke="${K.OL}" stroke-width="1.4">♪</text>`);
  };

  /* SEIGNEUR DÉBANDADE — l'ancien tyran tout mou : il ploie, coule, puis devient l'éternel retour */
  Z.debandade = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const jelly = c('#9a7ac8'), crown = (x, y, s, rot = 0) => K.rot(rot, x, y, P(`M${x - s} ${y} l -2 ${-s * 0.9} l ${s * 0.5} ${s * 0.4} l ${s * 0.5} ${-s * 0.7} l ${s * 0.5} ${s * 0.7} l ${s * 0.5} ${-s * 0.4} l -2 ${s * 0.9} Z`, c('#5a5a6a'), 2));
    if (f === 6) {   // ouroboros : il se mord la queue
      K.mid += tube(Array.from({ length: 22 }, (_, i) => { const a = Math.PI * 0.62 + i * 0.27; return [120 + Math.cos(a) * 76, 150 + Math.sin(a) * 76]; }), [16, 40], K.B, 3);
      K.mid += K.balls(120 + Math.cos(Math.PI * 0.62) * 76, 150 + Math.sin(Math.PI * 0.62) * 76 + 10, 12, 10);
      K.mid += glans(120 + Math.cos(Math.PI * 0.5) * 76 + 8, 150 + Math.sin(Math.PI * 0.5) * 76 - 4, 28, 22, { rot: -60, eyes: 'sad', mouth: 'o' }) + crown(120, 54, 18) + `<g class="z13-spinR" style="transform-origin:120px 150px">${[0, 1, 2, 3, 4, 5].map(i => C(120 + Math.cos(i * 1.047) * 40, 150 + Math.sin(i * 1.047) * 40, 6, jelly, 1.6, 'opacity=".7"')).join('')}</g>`;
      K.neck(150, 226, 40); K.breath = 4; return;
    }
    const droop = v([70, 60, 50, 54, 30, 40]), W = v([46, 50, 54, 58, 60, 64]);
    if (f === 5) K.back += P('M30 262 V 150 Q 30 110 60 120 Q 70 80 100 100 Q 120 70 140 100 Q 170 80 180 120 Q 210 110 210 150 V 262 Z', jelly, 3, 'opacity=".8"') + [50, 190, 120].map((x, i) => P(`M${x} ${150 + i * 6} q -6 16 0 24 q 6 -8 0 -24`, c('#c8a8ff'), 1.6, 'class="tear"')).join('');
    if (f >= 4) K.back += P(`M${120 - W * 0.3} 150 Q ${120 - W * 1.3} 190 ${120 - W * 1.1} 256 Q 120 248 ${120 + W * 1.1} 256 Q ${120 + W * 1.3} 190 ${120 + W * 0.3} 150 Z`, f === 5 ? c('#5a3a8a') : c('#3a2a5a'), 3);
    K.mid += K.balls(120, 238, v([16, 17, 18, 19, 20, 21]), 15) + K.mirror(sd => K.E(120 + sd * 22, 258, 12, 5, K.B, 2.4));
    // tige molle qui retombe (de moins en moins avec la repentance… puis la fureur la redresse à moitié)
    const top = [120 + droop * 0.6, 150 + droop * 0.4];
    K.mid += tube([[120, 236], [120, 196], [120 + droop * 0.2, 160], top], W);
    if (f >= 3) K.mid += K.mirror(sd => tube([[120 + sd * W * 0.4, 200], [120 + sd * (W * 0.6 + 14), 220], [120 + sd * (W * 0.7 + 10), 252]], [12, 8], K.B) + C(120 + sd * (W * 0.7 + 10), 254, 6, jelly, 1.6));
    else K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.4, 196, 120 + sd * (W * 0.5 + 10), 226, 10) + K.hand(120 + sd * (W * 0.5 + 12), 229, 8, K.B, sd > 0));
    K.mid += [0, 1, 2].map(i => P(`M${120 + i * 10 - 6} ${232 - i * 20} q -5 12 0 18 q 5 -6 0 -18`, jelly, 1.4, 'class="tear"')).join('');
    K.mid += glans(top[0] + droop * 0.16, top[1] + droop * 0.2, W * 0.56, W * 0.42, { rot: droop * 0.9, eyes: 'sad', mouth: f === 3 ? 'fangs' : 'flat' });
    if (f !== 2) K.front += crown(top[0] + droop * 0.16 + Math.sin(droop * 0.9 * Math.PI / 180) * W * 0.4, top[1] + droop * 0.2 - Math.cos(droop * 0.9 * Math.PI / 180) * W * 0.4, 12 + f * 2, droop * 0.9);
    if (f === 2) K.front += K.ring(top[0] + droop * 0.4, top[1] - 4, 18, 5, '#ffe066', 3, 'opacity=".7"');
    if (f === 4) K.fx += K.g('z13-drift', K.poly(60, 80, 8, 4, 45, c('#c8a8ff'), 2) + K.poly(190, 60, 6, 4, 45, c('#c8a8ff'), 2));
  };

  /* ZOB ÉCLIPSÉ — n'apparaît qu'aux éclipses : couronne solaire, flammes noires, syzygie, horizon */
  Z.zobeclipse = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([170, 140, 124, 112, 104, 96, 104]), W = v([44, 48, 50, 54, 56, 58, 60]), dark = c('#1d1530'), corona = c('#ffe9a8');
    K.float = f >= 2;
    const cor = (x, y, r, n) => `<g class="z13-spin" style="transform-origin:${x}px ${y}px">${Array.from({ length: n }, (_, i) => K.rot(i * 360 / n, x, y, P(`M${x - 5} ${y - r} L ${x} ${y - r - 12 - (i % 2) * 10} L ${x + 5} ${y - r} Z`, corona, 0))).join('')}</g>`;
    if (f === 6) { K.back += C(120, 120, 104, K.sil ? 'none' : 'rgba(255,233,168,.15)', 0) + K.ring(120, 120, 92, 92, '#ffe9a8', 8, 'opacity=".9"') + K.ring(120, 120, 100, 30, '#ff8ad8', 4, 'transform="rotate(-20 120 120)" opacity=".7"') + C(120, 120, 84, dark, 0); }
    if (f >= 1 && f < 6) K.back += cor(120, hy, W * 0.7 + 6, 16);
    if (f === 4 || f === 5) K.back += [-1, 0, 1].map(i => C(120 + i * 70, 40, 14 - Math.abs(i) * 3, c(i ? '#9aa3b8' : '#ffe9a8'), 2)).join('') + K.line([[40, 40], [200, 40]], '#ffe9a8', 2, 'stroke-dasharray="4 6"');
    if (f === 0) { K.mid += C(120, 222, 34, dark, 3) + glans(120, 222, 22, 17, { eyes: 'star' }); K.neck(120, 238, 30); return; }
    K.mid += f >= 2 ? P(`M${120 - W * 0.42} ${hy + 18} Q ${120 - W * 0.6} 190 ${120 - W * 0.3} 236 Q 120 ${f === 6 ? 250 : 226} ${120 + W * 0.3} 236 Q ${120 + W * 0.6} 190 ${120 + W * 0.42} ${hy + 18} Z`, dark, 3) : upright(K, hy, W, { fill: dark, ballC: dark, legC: dark, footC: dark });
    K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.4, hy + 36, 120 + sd * (W * 0.5 + 18), hy + 56, 10, dark, -sd * 6) + K.hand(120 + sd * (W * 0.5 + 20), hy + 56, 8, dark, sd > 0));
    if (f === 5) K.front += P(`M${120 - 20} ${hy + 50} Q 120 ${hy + 86} ${120 + 20} ${hy + 50} Q 120 ${hy + 64} ${120 - 20} ${hy + 50} Z`, c('#0b0614'), 2) + [0, 1, 2, 3].map(i => K.spike(106 + i * 9, hy + 52, 90, 7, 5, c('#fff'), 1)).join('');
    K.mid += glans(120, hy, W * 0.6, W * 0.46, { fill: c('#2a2244'), eyes: 'star', glow: '#ffe9a8' });
    if (f >= 3 && f < 6) K.front += [-2, -1, 0, 1, 2].map(i => K.flame(120 + i * 11, hy - W * 0.4 + Math.abs(i) * 4, 8 + (2 - Math.abs(i)) * 3, c('#2a1a40'), c('#8f5bff'), 'z13-flick', i * 0.1)).join('');
  };

  /* BRAISOUILLE — mascotte du festival : maracas, grande jupe, fiesta, feu d'artifice, supernova */
  Z.braisouille = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([176, 140, 124, 112, 104, 96, 90]), W = v([46, 50, 54, 56, 58, 60, 62]), fire = c('#ff4d1f'), fireL = c('#ffd23f');
    const mara = (x, y, a) => K.rot(a, x, y, P(`M${x - 1.6} ${y} v 16 h 3.2 v -16 z`, c('#6b4a26'), 1.4) + K.E(x, y - 8, 8, 10, c('#2fae4a'), 2) + K.line([[x - 6, y - 8], [x + 6, y - 8]], '#ffe066', 2));
    const burst = (x, y, r, col, d) => `<g class="z13-pulse" style="transform-origin:${x}px ${y}px;animation-delay:${d}s">${Array.from({ length: 10 }, (_, i) => K.line([[x + Math.cos(i * 0.628) * r * 0.3, y + Math.sin(i * 0.628) * r * 0.3], [x + Math.cos(i * 0.628) * r, y + Math.sin(i * 0.628) * r]], col, 3)).join('')}</g>`;
    if (f === 6) K.back += C(120, 130, 110, K.sil ? 'none' : 'rgba(255,210,63,.3)', 0, 'class="z13-pulse" style="transform-origin:120px 130px"') + Array.from({ length: 16 }, (_, i) => K.rot(i * 22.5, 120, 130, P('M116 40 L 120 6 L 124 40 Z', fireL, 0))).join('');
    if (f >= 4) K.back += burst(40, 60, 26, '#ff8ad8', 0) + burst(200, 50, 22, '#7ad0ff', 0.6) + burst(60, 170, 18, '#ffe066', 1.1);
    if (f === 3) K.back += K.line([[0, 40], [60, 60], [120, 50], [180, 60], [240, 40]], '#6b4a26', 2) + [20, 50, 80, 110, 140, 170, 200].map((x, i) => P(`M${x - 9} ${50 + (i % 2) * 6} h 18 l -9 16 z`, c(['#ff3d3d', '#ffe066', '#2fae4a', '#3a7bff'][i % 4]), 1.6)).join('');
    // jupe de danse, de flammes à la forme 6
    if (f >= 2) { const sk = v([0, 0, 50, 58, 64, 76, 86]); K.mid += P(`M${120 - W * 0.4} ${hy + 60} Q ${120 - sk} 220 ${120 - sk * 1.2} 252 Q ${120 - sk * 0.6} 240 120 254 Q ${120 + sk * 0.6} 240 ${120 + sk * 1.2} 252 Q ${120 + sk} 220 ${120 + W * 0.4} ${hy + 60} Z`, f >= 5 ? fire : c('#e8243c'), 3) + [0.4, 0.75].map(k => K.line([[120 - sk * k * 1.2, 230 + k * 10], [120, 236 + k * 10], [120 + sk * k * 1.2, 230 + k * 10]], f >= 5 ? '#ffd23f' : '#fff', 3)).join('') + (f >= 5 ? [-1, 0, 1].map(i => K.flame(120 + i * sk * 0.8, 254, 12, fire, fireL, 'z13-flick', i * 0.1)).join('') : ''); }
    else K.mid += K.mirror(sd => K.limb(120 + sd * 12, 234, 120 + sd * 22, 252, 11) + K.foot(120 + sd * 22, 260, 18, sd)) + K.balls(120, 232, 13, 12);
    K.mid += tube([[120, f >= 2 ? hy + 90 : 232], [120, hy + 10]], W);
    // bras levés pour danser
    K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.4, hy + 36, 120 + sd * (W * 0.5 + 18), hy - 4, 10, K.B, sd * 6) + K.hand(120 + sd * (W * 0.5 + 20), hy - 8, 8, K.B, sd > 0));
    if (f >= 1 && f < 5) K.front += mara(120 - W * 0.5 - 20, hy - 10, -20) + mara(120 + W * 0.5 + 20, hy - 10, 20);
    if (f === 5) K.front += K.rot(20, 120 + W * 0.5 + 20, hy - 8, [0, 1, 2, 3, 4].map(i => K.rot(-40 + i * 20, 120 + W * 0.5 + 20, hy - 8, P(`M${120 + W * 0.5 + 18} ${hy - 8} L ${120 + W * 0.5 + 14} ${hy - 40} L ${120 + W * 0.5 + 26} ${hy - 40} Z`, i % 2 ? c('#1d1a26') : fire, 1.6))).join(''));
    K.mid += glans(120, hy, W * 0.58, W * 0.44, {});
    K.front += [0, 1, 2].map(i => K.flame(120 - 12 + i * 12, hy - W * 0.38, v([8, 10, 12, 13, 14, 16, 20]) + (i === 1 ? 4 : 0), fire, fireL, 'z13-flick', i * 0.15)).join('');
    if (f >= 3) K.front += K.E(120 + W * 0.36, hy - W * 0.3, 9, 6, c('#ff3d7f'), 1.8) + C(120 + W * 0.36, hy - W * 0.3, 3, c('#ffe066'), 0);
    K.breath = 1.4;
  };
})(window.G);
