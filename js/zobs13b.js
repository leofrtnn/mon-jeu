/* V13 — Recettes des lignées (2/3) : 16 Zobs rares et épiques. */
(function (G) {
  'use strict';
  const Z = G.Z13 = G.Z13 || {};
  // corps debout simple (tige + bourses + jambes) : pièce de base, chaque recette l'habille à sa façon
  const upright = (K, hy, W, o = {}) => {
    const { tube, balls, limb, foot } = K, br = o.br || 14, leg = o.leg !== false;
    let s = '';
    if (leg) s += K.mirror(sd => limb(120 + sd * 12, 234, 120 + sd * (o.stance || 20), 252, o.legW || 12, o.legC || K.B) + foot(120 + sd * (o.stance || 20), 260, o.footW || 20, sd, o.footC || K.B));
    s += balls(120, 232, br, br * 0.92, o.ballC || K.B) + tube([[120, 232], [120 + (o.lean || 0), hy + 10]], W, o.fill || K.B);
    return s;
  };
  const arms = (K, x, hy, W, o = {}) => K.mirror(sd => K.limb(x + sd * W * 0.4, hy + (o.y0 || 36), x + sd * (W * 0.5 + (o.reach || 16)), hy + (o.y1 || 66), o.w || 10, o.fill || K.B, sd * (o.bend || 0)) + K.hand(x + sd * (W * 0.5 + (o.reach || 16) + 2), hy + (o.y1 || 66) + 3, o.hr || 8, o.hand || K.B, sd > 0));

  /* MANDRIN — le bandit qui a tout volé au roi : masque, sac, mains en trop, montagne d'or */
  Z.mandrin = (K) => {
    const { f, v, P, E, C, glans, c } = K;
    const mask = c('#1d1a26'), coin = (x, y, r = 7) => C(x, y, r, K.GOLD, 2) + (K.sil ? '' : `<path d="M${x - r * 0.3} ${y - r * 0.4} v ${r * 0.8}" stroke="#b8860b" stroke-width="1.6"/>`);
    const hy = v([178, 144, 128, 118, 110, 104, 92]), W = v([46, 50, 54, 56, 58, 60, 62]);
    if (f === 6) { K.back += P('M14 262 Q 30 196 70 186 Q 120 150 170 186 Q 210 196 226 262 Z', K.GOLD, 3) + [[50, 236], [80, 214], [120, 196], [160, 214], [190, 236], [100, 240], [140, 244], [66, 254], [176, 254]].map(([x, y]) => coin(x, y, 9)).join('') + K.P('M150 230 l 14 -24 l 16 8 l -8 22 z', c('#ff3d7f'), 2) + K.P('M70 238 l 12 -14 l 12 14 l -12 10 z', c('#7ad0ff'), 2); }
    if (f >= 4 && f < 6) K.back += P(`M${120 - W * 0.5} ${hy + 26} Q ${120 - W * 1.4} 200 ${120 - W * 1.2} 256 L ${120 + W * 1.2} 256 Q ${120 + W * 1.4} 200 ${120 + W * 0.5} ${hy + 26} Z`, f === 5 ? c('#3a1420') : c('#5a1a2a'), 3) + (f === 5 ? [0, 1, 2, 3].map(i => K.flame(120 - W + i * W * 0.66, 258, 14, c('#ff4d1f'), c('#ffd23f'), 'z13-flick', i * 0.1)).join('') : '');
    if (f >= 1 && f < 6) K.back += P(`M${120 + W * 0.4} ${hy + 50} Q ${120 + W + 20} ${hy + 40} ${120 + W + 26} ${hy + 90} Q ${120 + W + 20} ${hy + 120} ${120 + W * 0.5} ${hy + 110} Z`, c('#c9a26a'), 2.8) + K.line([[120 + W * 0.6, hy + 52], [120 + W * 0.7, hy + 46]], '#6b4a26', 3) + (f >= 2 ? coin(120 + W + 4, hy + 60) : '');
    K.mid += upright(K, hy, W, { leg: f < 6 });
    K.mid += arms(K, 120, hy, W, { bend: 8 });
    if (f >= 3) K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.4, hy + 60, 120 + sd * (W * 0.5 + 30), hy + 50, 9, K.B) + K.hand(120 + sd * (W * 0.5 + 32), hy + 48, 7.5, K.B, false) + coin(120 + sd * (W * 0.5 + 32), hy + 38, 6));
    if (f >= 5) K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.4, hy + 80, 120 + sd * (W * 0.5 + 36), hy + 96, 9, K.B) + K.hand(120 + sd * (W * 0.5 + 38), hy + 98, 7.5, K.B, false) + K.P(`M${120 + sd * (W * 0.5 + 38) - 6} ${hy + 90} l 6 -10 l 6 10 z`, c('#7ad0ff'), 1.6));
    if (f >= 4) K.front += K.rot(-20, 120 + W * 0.5 + 18, hy + 69, P(`M${120 + W * 0.5 + 18} ${hy + 64} h 30 v 7 h -30 z`, K.STEEL, 2) + P(`M${120 + W * 0.5 + 14} ${hy + 64} h 8 v 18 h -8 z`, c('#6b4a26'), 2));
    K.mid += glans(120, hy, W * 0.6, W * 0.46, {});
    K.front += P(`M${120 - W * 0.64} ${hy - 6} Q 120 ${hy - 12} ${120 + W * 0.64} ${hy - 6} L ${120 + W * 0.6} ${hy + 9} Q 120 ${hy + 4} ${120 - W * 0.6} ${hy + 9} Z`, mask, 2) + K.mirror(sd => K.E(120 + sd * W * 0.24, hy + 1, 6, 5, c('#fff'), 1.4, 'opacity=".9"') + C(120 + sd * W * 0.24 + 1, hy + 2, 2.6, c('#1d1a26'), 0));
    if (f >= 2 && f < 4) K.front += K.rot(-16, 120, hy - W * 0.4, P(`M${120 - 18} ${hy - W * 0.36} l -2 -18 l 9 9 l 11 -14 l 11 14 l 9 -9 l -2 18 Z`, K.GOLD, 2.2));
    if (f >= 4) K.front += P(`M${120 - W * 0.8} ${hy - W * 0.3} Q 120 ${hy - W * 0.5} ${120 + W * 0.8} ${hy - W * 0.3} L ${120 + W * 0.4} ${hy - W * 0.7} Q 120 ${hy - W * 0.56} ${120 - W * 0.4} ${hy - W * 0.7} Z`, mask, 2.6) + (f >= 6 ? '' : C(120, hy - W * 0.5, 4, K.GOLD, 1.4));
    if (f === 6) K.front += K.rot(-12, 120, hy - W * 0.5, P(`M${120 - 26} ${hy - W * 0.44} l -3 -26 l 13 12 l 16 -22 l 16 22 l 13 -12 l -3 26 Z`, K.GOLD, 2.4) + C(120, hy - W * 0.6, 4, c('#ff3d7f'), 1.4));
  };

  /* BIGORNEAU — un escargot de mer qui ne tient pas en place : coquille, réacteurs, roues, fusée */
  Z.bigorneau = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const shellC = K.hue(160, 40, 62), shellD = K.hue(160, 40, 44), spiral = (x, y, r) => K.line(Array.from({ length: 14 }, (_, i) => { const a = i * 0.7, rr = r * (1 - i / 16); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; }), K.hue(160, 40, 34), 3);
    const R = v([30, 36, 42, 46, 50, 54, 58]), sx = 108, sy = 262 - R - v([18, 20, 22, 24, 30, 30, 34]);
    if (f >= 3) K.back += [0, 1, 2].map(i => K.line([[sx - R - 10, sy - 16 + i * 18], [sx - R - 50 - i * 10, sy - 16 + i * 18]], '#ffffff', 5, 'opacity=".8"')).join('');
    if (f === 5) K.back += P(`M${sx - R} ${sy - 20} Q ${sx - R - 80} ${sy + 10} 0 ${sy + 50} Q ${sx - R - 50} ${sy + 30} ${sx - R} ${sy + 30} Z`, c('#7dffb2'), 2.4, 'opacity=".7"') + K.flame(sx - R - 30, sy + 20, 16, c('#7dffb2'), c('#fff'), 'z13-flick');
    if (f === 6) K.back += [0, 1, 2].map(i => K.ring(30 - i * 16, sy, 16 + i * 10, 40 + i * 16, '#fff', 3, 'opacity=".7"')).join('') + K.flame(sx - R - 20, sy + 4, 22, c('#ff8a1f'), c('#fff1a8'), 'z13-flick');
    // pied gluant (ou roues)
    if (f === 4 || f === 5) K.mid += P(`M${sx - R} 248 Q ${sx} 236 ${sx + 80} 244 L ${sx + 84} 252 Q ${sx} 256 ${sx - R} 252 Z`, K.B, 3) + [sx - R + 10, sx + 64].map(x => C(x, 252, 12, c('#2b2838'), 3) + C(x, 252, 5, K.STEEL, 1.6, `class="z13-spin" style="transform-origin:${x}px 252px;animation-duration:.6s"`)).join('');
    else K.mid += P(`M${sx - R - 10} 260 Q ${sx} ${246 - f} ${sx + 70 + f * 2} 252 Q ${sx + 80 + f * 2} 260 ${sx + 60} 262 Z`, K.B, 3);
    K.mid += tube([[sx + 40, 254], [sx + 54, 220], [sx + 56, v([196, 180, 166, 156, 150, 146, 140])]], [34 + f * 2, 30 + f * 2]);
    // coquille
    if (f === 6) K.mid += P(`M${sx - R} ${sy + R * 0.7} L ${sx - R} ${sy - R * 0.5} Q ${sx} ${sy - R * 1.9} ${sx + R * 0.7} ${sy - R * 0.4} L ${sx + R * 0.7} ${sy + R * 0.7} Z`, K.STEEL, 3) + K.mirror(sd => '') + P(`M${sx - R} ${sy + R * 0.2} l -24 18 l 24 10 z`, c('#ff3d5e'), 2.4) + C(sx - 6, sy - 10, 10, c('#bfe8ff'), 2.4);
    else K.mid += C(sx, sy, R, shellC, 3.2) + spiral(sx, sy, R * 0.8) + K.hl(sx - R * 0.4, sy - R * 0.5, R * 0.2, R * 0.12);
    if (f >= 2 && f < 6) K.mid += P(`M${sx - R * 0.2} ${sy - R * 0.9} l -10 ${R * 0.7} h 10 l -8 ${R * 0.8} l 20 -${R * 0.9} h -10 l 8 -${R * 0.6} z`, c('#ffe066'), 2);
    if (f >= 3 && f < 6) K.mid += K.mirror(sd => '') + [sy - R * 0.4, sy + R * 0.3].map(y => P(`M${sx - R - 4} ${y - 8} h -18 v 16 h 18 z`, K.STEEL, 2.4) + K.flame(sx - R - 24, y + 2, 9, c('#7ad0ff'), c('#fff'), 'z13-flick')).join('');
    const hx = sx + 58, hyy = v([196, 180, 166, 156, 150, 146, 140]) - 6;
    K.mid += K.mirror(sd => K.line([[hx + sd * 8, hyy - 18], [hx + sd * 14, hyy - 40], [hx + sd * 12, hyy - 50]], K.D, 4) + C(hx + sd * 12, hyy - 52, 4, K.D, 1.6));
    K.mid += glans(hx, hyy, 22 + f, 17 + f, { eyes: 'shades', mouth: 'smug' });
    K.anc.hand = { x: hx + 26, y: hyy + 30 }; K.neck(hx, hyy + 18, 34);
  };

  /* BRAQUEMART — barbare des fjords : casque à cornes, hache, bouclier, puis géant des glaces */
  Z.braquemart = (K) => {
    const { f, v, P, E, C, glans, c } = K;
    const hy = v([176, 142, 124, 112, 104, 98, 90]), W = v([50, 56, 62, 68, 72, 76, 82]), fur = c('#8a6a4a'), ice = c('#cfefff'), beard = c('#f0c060');
    if (f >= 3) K.back += P(`M${120 - W * 0.5} ${hy + 20} Q ${120 - W * 1.1} 200 ${120 - W} 254 L ${120 + W} 254 Q ${120 + W * 1.1} 200 ${120 + W * 0.5} ${hy + 20} Z`, f >= 5 ? c('#3a5a8a') : fur, 3) + K.mirror(sd => K.tuft(120 + sd * W * 0.6, hy + 26, 14, sd > 0 ? -30 : -150, '#f4ead8', 3, 4));
    if (f === 6) K.back += [[30, 120, 30], [210, 110, 26], [44, 220, 22], [200, 214, 24]].map(([x, y, s]) => K.poly(x, y, s, 5, 18, ice, 2.6)).join('') + K.mirror(sd => K.g('z13-blinkfx', P(`M${120 + sd * 90} 20 l ${-sd * 10} 26 h ${sd * 10} l ${-sd * 14} 30`, 'none', 4, `stroke="${K.c('#bff3ff')}"`)));
    K.mid += upright(K, hy, W, { br: 15, footC: fur, legC: K.B });
    if (f >= 2) K.mid += P(`M${120 - W / 2} 212 L ${120 + W / 2} 212 L ${120 + W / 2 - 4} 232 L ${120 - W / 2 + 4} 232 Z`, fur, 2.6);
    if (f >= 5) K.mid += P(`M${120 - W * 0.5} ${hy + 36} h ${W} v 50 h ${-W} z`, K.STEEL, 2.6) + K.line([[120 - 14, hy + 50], [120, hy + 70], [120 + 14, hy + 50]], '#7ad0ff', 3);
    K.mid += arms(K, 120, hy, W, { w: 14, hr: 11, bend: 6, reach: 18, y1: 76 });
    // arme : hache, puis marteau brise-glace, puis hache de glace géante
    const ax = 120 + W * 0.5 + 20, ay = hy + 79, L = v([0, 40, 56, 66, 86, 96, 120]);
    if (f >= 1) K.front += K.rot(18, ax, ay, P(`M${ax - 3} ${ay + 18} V ${ay - L} h 6 V ${ay + 18} Z`, c('#7a4a2a'), 2.2) + (f === 4 ? P(`M${ax - 22} ${ay - L - 6} h 44 v 30 h -44 Z`, ice, 2.8) : P(`M${ax + 3} ${ay - L + 4} Q ${ax + 26 + f * 4} ${ay - L - 6} ${ax + 30 + f * 4} ${ay - L + 20 + f * 3} Q ${ax + 16} ${ay - L + 22} ${ax + 3} ${ay - L + 24} Z`, f >= 5 ? ice : K.STEEL, 2.6) + (f >= 6 ? P(`M${ax - 3} ${ay - L + 4} Q ${ax - 34} ${ay - L - 6} ${ax - 38} ${ay - L + 26} Q ${ax - 16} ${ay - L + 22} ${ax - 3} ${ay - L + 24} Z`, ice, 2.6) : '')));
    if (f >= 3) { const bx = 120 - W * 0.5 - 22, by = hy + 80, r = v([0, 0, 0, 24, 26, 28, 30]); K.front += C(bx, by, r, f >= 5 ? c('#3a7bff') : c('#a8743d'), 3) + C(bx, by, r * 0.3, K.STEEL, 2) + K.ring(bx, by, r * 0.75, r * 0.75, '#6b4a26', 2); }
    K.mid += glans(120, hy, W * 0.58, W * 0.42, { mouth: 'flat', brow: 'thick' });
    // barbe (de plus en plus tressée)
    const bl = v([10, 18, 26, 34, 38, 42, 48]);
    K.front += P(`M${120 - W * 0.5} ${hy + W * 0.14} Q ${120 - W * 0.5} ${hy + W * 0.4 + bl} 120 ${hy + W * 0.46 + bl} Q ${120 + W * 0.5} ${hy + W * 0.4 + bl} ${120 + W * 0.5} ${hy + W * 0.14} Q 120 ${hy + W * 0.4} ${120 - W * 0.5} ${hy + W * 0.14} Z`, beard, 2.6) + (f >= 3 ? K.mirror(sd => K.line([[120 + sd * 10, hy + W * 0.4 + bl * 0.6], [120 + sd * 10, hy + W * 0.46 + bl + 6]], '#c08a30', 5) + C(120 + sd * 10, hy + W * 0.46 + bl + 8, 3.5, K.GOLD, 1.2)) : '');
    // casque à cornes, ailes à la forme 6
    K.front += P(`M${120 - W * 0.6} ${hy - 4} Q ${120 - W * 0.62} ${hy - W * 0.6} 120 ${hy - W * 0.62} Q ${120 + W * 0.62} ${hy - W * 0.6} ${120 + W * 0.6} ${hy - 4} Z`, f >= 5 ? ice : K.STEEL, 2.8) + K.line([[120, hy - W * 0.6], [120, hy - 6]], '#8d9aab', 3);
    const hk = v([12, 16, 20, 24, 26, 0, 32]);
    if (f !== 5) K.front += K.mirror(sd => P(`M${120 + sd * W * 0.5} ${hy - W * 0.3} Q ${120 + sd * (W * 0.6 + hk)} ${hy - W * 0.3 - 4} ${120 + sd * (W * 0.5 + hk * 0.8)} ${hy - W * 0.3 - hk * 1.4} Q ${120 + sd * (W * 0.5 + 4)} ${hy - W * 0.36} ${120 + sd * W * 0.36} ${hy - W * 0.44} Z`, c('#f4ead8'), 2.4));
    if (f === 5) K.front += K.mirror(sd => K.g(sd > 0 ? 'z13-flapR' : 'z13-flap', P(`M${120 + sd * W * 0.5} ${hy - W * 0.3} q ${sd * 20} -40 ${sd * 40} -36 q ${-sd * 8} 10 ${-sd * 6} 16 q ${sd * 10} -2 ${sd * 14} 6 q ${-sd * 14} 4 ${-sd * 14} 10 q ${sd * 6} 0 ${sd * 8} 6 q ${-sd * 20} 6 ${-sd * 42} -2 z`, c('#fff'), 2.4), [120 + sd * W * 0.5, hy - W * 0.3]));
    K.breath = 2;
  };

  /* CHIBRATOR — prototype militaire : boîte de conserve, chenilles, canon, forteresse, Oméga */
  Z.chibrator = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const met = K.STEEL, dk = c('#4a5568'), red = c('#ff2e4d');
    const hy = v([182, 146, 128, 116, 104, 96, 86]), W = v([48, 56, 64, 72, 80, 86, 92]);
    if (f === 5 || f === 6) K.back += `<g class="z13-pulse" style="transform-origin:120px 160px">${K.poly(120, 160, 112, 6, 0, K.sil ? 'none' : 'rgba(122,208,255,.18)', 3, 0.92, `stroke="${K.c('#7ad0ff')}"`)}</g>`;
    if (f === 6) K.back += K.mirror(sd => P(`M${120 + sd * W * 0.4} ${hy + 40} L ${120 + sd * 118} ${hy - 20} L ${120 + sd * 110} ${hy + 20} L ${120 + sd * 122} ${hy + 40} L ${120 + sd * W * 0.5} ${hy + 90} Z`, dk, 3) + K.flame(120 + sd * 104, hy + 60, 12, c('#7ad0ff'), c('#fff'), 'z13-flick'));
    // jambes, puis chenilles
    if (f >= 3) K.mid += P(`M${120 - W * 0.9} 226 h ${W * 1.8} q 16 0 16 16 v 4 q 0 16 -16 16 h ${-W * 1.8} q -16 0 -16 -16 v -4 q 0 -16 16 -16 Z`, c('#2b2d38'), 3) + Array.from({ length: 6 }, (_, i) => C(120 - W * 0.8 + i * W * 0.32, 244, 7, met, 2, `class="z13-spin" style="transform-origin:${(120 - W * 0.8 + i * W * 0.32).toFixed(1)}px 244px;animation-duration:2s"`)).join('');
    else K.mid += K.mirror(sd => P(`M${120 + sd * 10} 226 h ${sd * 14} v 26 h ${sd * 6} v 8 h ${-sd * 26} Z`, met, 2.6));
    // torse-boîte
    K.mid += P(`M${120 - W / 2} ${hy + 14} h ${W} v ${226 - hy - 14} h ${-W} Z`, met, 3.2) + K.line([[120 - W / 2 + 6, hy + 40], [120 + W / 2 - 6, hy + 40]], '#8d9aab', 2.4) + [0, 1, 2, 3].map(i => C(120 - W / 2 + 6, hy + 50 + i * 16, 2.4, dk, 0) + C(120 + W / 2 - 6, hy + 50 + i * 16, 2.4, dk, 0)).join('');
    K.mid += C(120, hy + 70, v([8, 10, 12, 14, 16, 18, 20]), K.CORE, 2.6, `class="z13-pulse" style="transform-origin:120px ${hy + 70}px"`);
    if (f >= 2) K.mid += K.mirror(sd => P(`M${120 + sd * W * 0.5} ${hy + 18} h ${sd * 20} q ${sd * 10} 0 ${sd * 10} 12 v 14 h ${-sd * 30} Z`, dk, 2.6));
    // bras : pince à gauche, canon à droite dès la forme 4
    K.mid += K.limb(120 - W * 0.5, hy + 40, 120 - W * 0.5 - 18, hy + 74, 12, dk) + P(`M${120 - W * 0.5 - 26} ${hy + 76} l 8 -8 l 8 8 l -8 14 z`, met, 2.2);
    if (f >= 3) { K.mid += K.limb(120 + W * 0.5, hy + 40, 120 + W * 0.5 + 18, hy + 70, 12, dk) + P(`M${120 + W * 0.5 + 8} ${hy + 64} h ${v([0, 0, 0, 34, 40, 46, 52])} v 16 h ${-v([0, 0, 0, 34, 40, 46, 52])} Z`, met, 2.6) + C(120 + W * 0.5 + 8 + v([0, 0, 0, 34, 40, 46, 52]), hy + 72, 5, red, 1.6, 'class="z13-blinkfx"'); K.anc.hand = { x: 120 + W * 0.5 + 20, y: hy + 72 }; }
    else K.mid += K.limb(120 + W * 0.5, hy + 40, 120 + W * 0.5 + 18, hy + 74, 12, dk) + K.hand(120 + W * 0.5 + 18, hy + 78, 8, met);
    if (f >= 4) K.mid += K.mirror(sd => P(`M${120 + sd * (W * 0.5 + 4)} ${hy + 2} h ${sd * 30} v 26 h ${-sd * 30} Z`, dk, 2.6) + [0, 1, 2].map(i => C(120 + sd * (W * 0.5 + 10 + i * 9), hy + 15, 3.5, red, 1.2)).join(''));
    K.mid += glans(120, hy, W * 0.5, W * 0.36, { shape: 'wide', fill: K.GL });
    if (f === 0) K.front += K.line([[120, hy - W * 0.36], [120, hy - W * 0.36 - 16]], '#8d9aab', 3) + C(120, hy - W * 0.36 - 18, 4, red, 1.4, 'class="z13-blinkfx"');
    if (f >= 5) K.front += P(`M${120 - W * 0.56} ${hy - 6} Q ${120 - W * 0.56} ${hy - W * 0.5} 120 ${hy - W * 0.52} Q ${120 + W * 0.56} ${hy - W * 0.5} ${120 + W * 0.56} ${hy - 6} Z`, dk, 2.6) + P(`M${120 - 6} ${hy - W * 0.5} l 6 -${f === 6 ? 26 : 14} l 6 ${f === 6 ? 26 : 14} z`, red, 2);
  };

  /* PINOCCHIBRE — chaque mensonge le fait pousser : brindille, pantin, nez-branche, arbre à bobards */
  Z.pinocchibre = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const wood = K.c('#c48a4a'), woodD = K.c('#8a5a2a'), lf = K.c('#5ccf4a');
    const hy = v([180, 144, 126, 116, 108, 102, 92]), W = v([42, 46, 50, 52, 54, 56, 58]), nose = v([6, 12, 20, 40, 56, 74, 88]);
    if (f === 6) K.back += [[60, 60, 46, 34], [180, 50, 50, 38], [120, 20, 50, 36]].map(([x, y, rx, ry]) => E(x, y, rx, ry, lf, 3)).join('') + [[50, 50, 'BLA'], [176, 40, 'PFF'], [116, 14, '?!']].map(([x, y, t]) => K.sil ? '' : `<g class="z13-bob"><rect x="${x - 18}" y="${y - 12}" width="36" height="20" rx="8" fill="#fff" stroke="${K.OL}" stroke-width="2"/><text x="${x}" y="${y + 3}" font-size="11" font-weight="900" text-anchor="middle" fill="#3a2a5a">${t}</text></g>`).join('');
    if (f >= 2 && f < 6) K.back += K.mirror(sd => K.line([[120 + sd * (W * 0.5 + 16), hy + 66], [120 + sd * (W * 0.5 + 16), -10]], '#9a8a7a', 1.4, 'opacity=".7"')) + K.line([[120, hy - W * 0.4], [120, -10]], '#9a8a7a', 1.4, 'opacity=".7"');
    if (f === 6) K.mid += P('M86 262 Q 96 200 100 150 L 140 150 Q 144 200 154 262 Z', woodD, 3) + K.mirror(sd => tube([[120 + sd * 20, 150], [120 + sd * 50, 100], [120 + sd * 56, 60]], [14, 6], woodD)) + K.mirror(sd => tube([[120 + sd * 22, 250], [120 + sd * 54, 262]], [12, 6], woodD));
    else {
      K.mid += K.mirror(sd => tube([[120 + sd * 10, 228], [120 + sd * 16, 246], [120 + sd * 18, 258]], 9, wood) + C(120 + sd * 13, 242, 5, woodD, 1.6) + K.E(120 + sd * 22, 259, 11, 5, c('#7a3a2a'), 2));
      K.mid += K.balls(120, 228, 12, 11, wood);
      K.mid += P(`M${120 - W / 2} ${hy + 12} h ${W} v ${228 - hy - 12} h ${-W} Z`, f >= 1 ? c('#e8243c') : wood, 3) + (f >= 1 ? P(`M${120 - W / 2} 196 h ${W} v 30 h ${-W} Z`, c('#3a7bff'), 2.6) + K.mirror(sd => C(120 + sd * 8, 202, 2.6, K.GOLD, 0)) : '');
    }
    K.mid += K.mirror(sd => tube([[120 + sd * W * 0.4, hy + 36], [120 + sd * (W * 0.5 + 10), hy + 52], [120 + sd * (W * 0.5 + 16), hy + 66]], 8, wood) + C(120 + sd * (W * 0.5 + 10), hy + 52, 4, woodD, 1.4) + K.hand(120 + sd * (W * 0.5 + 16), hy + 68, 7, K.c('#fff'), sd > 0));
    K.mid += glans(120, hy, W * 0.6, W * 0.46, { fill: K.GL, mouth: f >= 3 ? 'smug' : undefined });
    if (f >= 1 && f < 6) K.front += P(`M${120 - W * 0.62} ${hy - W * 0.3} Q 120 ${hy - W * 0.36} ${120 + W * 0.62} ${hy - W * 0.3} L ${120 + W * 0.3} ${hy - W * 0.66} Q 120 ${hy - W * 0.72} ${120 - W * 0.3} ${hy - W * 0.66} Z`, c('#ffe066'), 2.4) + K.line([[120 - W * 0.6, hy - W * 0.34], [120 + W * 0.6, hy - W * 0.34]], '#e8243c', 3) + (f >= 4 ? K.line([[120 + W * 0.2, hy - W * 0.6], [120 + W * 0.5, hy - W - 10]], '#e8243c', 3) : '');
    // le nez qui ment
    const nx = 120 + 4, ny = hy + 4;
    K.front += tube([[nx, ny], [nx + nose * 0.5, ny - nose * 0.06], [nx + nose, ny - nose * 0.16]], [10, 6], wood, 2.4);
    if (f >= 4) K.front += K.line([[nx + nose * 0.6, ny - nose * 0.1], [nx + nose * 0.7, ny - nose * 0.1 - 16]], '#8a5a2a', 3) + K.leaf(nx + nose * 0.7, ny - nose * 0.1 - 16, 14, -40, lf) + K.leaf(nx + nose, ny - nose * 0.16, 12, -10, lf);
    if (f >= 5) K.front += K.E(nx + nose * 0.42, ny - nose * 0.06 - 8, 14, 7, c('#a8743d'), 2) + [0, 1, 2].map(i => C(nx + nose * 0.42 - 6 + i * 6, ny - nose * 0.06 - 12, 3.4, c('#e4f0ff'), 1.2)).join('');
    if (f === 0) K.front += K.leaf(120, hy - W * 0.44, 12, -70, lf);
    K.neck(120, hy + 24, W * 0.86);
  };

  /* TRIQUE — le roi du dancefloor : afro, pattes d'eph, paillettes, boule à facettes */
  Z.trique = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([176, 142, 126, 116, 108, 100, 94]), W = v([44, 48, 52, 54, 56, 58, 60]), afro = c('#3a1a4a'), pant = K.hue(150, 70, 55), lean = v([0, 6, 10, 12, 14, 14, 16]);
    const ball = (x, y, r) => C(x, y, r, c('#d8dce8'), 2.6) + (K.sil ? '' : Array.from({ length: 5 }, (_, i) => `<path d="M${x - r} ${y - r + i * r * 0.5} H ${x + r}" stroke="#8d9aab" stroke-width="1.2"/><path d="M${x - r + i * r * 0.5} ${y - r} V ${y + r}" stroke="#8d9aab" stroke-width="1.2"/>`).join('') + `<circle cx="${x - r * 0.4}" cy="${y - r * 0.4}" r="${r * 0.2}" fill="#fff"/>`);
    if (f === 6) K.back += K.mirror(sd => P(`M${120 + sd * 30} -20 L ${120 + sd * 110} 262 L ${120 + sd * 50} 262 Z`, K.sil ? 'none' : (sd > 0 ? 'rgba(255,138,216,.22)' : 'rgba(122,208,255,.22)'), 0)) + [0, 1, 2, 3, 4, 5].map(i => P(`M${-6 + i * 42} 242 h 42 v 22 h -42 z`, c(['#ff8ad8', '#7ad0ff', '#ffe066'][i % 3]), 2, 'class="z13-blinkfx" style="animation-delay:' + i * 0.3 + 's"')).join('');
    if (f >= 5) K.back += K.line([[120, -20], [120, 10]], '#8d9aab', 2) + `<g class="z13-spin" style="transform-origin:120px 30px">${ball(120, 30, f === 6 ? 24 : 20)}</g>`;
    // jambes en pattes d'eph et chaussures compensées
    K.mid += K.mirror(sd => P(`M${120 + sd * 6} 214 L ${120 + sd * 28} 214 L ${120 + sd * (f >= 1 ? 36 : 26)} 252 L ${120 + sd * 4} 252 Z`, f >= 1 ? pant : K.B, 2.6) + P(`M${120 + sd * 4} 252 h ${sd * 32} v ${f >= 4 ? 12 : 8} h ${-sd * 32} Z`, f >= 4 ? K.GOLD : c('#fff'), 2.2));
    K.mid += tube([[120, 220], [120 + lean, hy + 10]], W);
    if (f >= 1) K.mid += P(`M${120 + lean * 0.5 - W / 2} ${hy + 40} L ${120 + lean * 0.5} ${hy + 70} L ${120 + lean * 0.5 + W / 2} ${hy + 40} Z`, c('#fff'), 2) + K.mirror(sd => P(`M${120 + lean * 0.5} ${hy + 40} l ${sd * 22} -6 l ${sd * 4} 14 z`, c('#fff'), 2));
    if (f >= 3) K.mid += Array.from({ length: 10 }, (_, i) => C(120 + lean * 0.4 - W * 0.3 + (i * 37) % (W * 0.6), hy + 60 + (i * 23) % 120, 2.4, c(['#ffe066', '#fff', '#ff8ad8'][i % 3]), 0)).join('');
    // pose disco : un bras vers le ciel, l'autre sur la hanche
    K.mid += K.limb(120 + lean + W * 0.4, hy + 36, 120 + lean + W * 0.5 + 18, hy - 10, 10) + K.hand(120 + lean + W * 0.5 + 20, hy - 14, 8) + K.limb(120 + lean - W * 0.4, hy + 36, 120 - W * 0.5 - 14, hy + 70, 10, K.B, -10) + K.hand(120 - W * 0.5 - 10, hy + 72, 7.5, K.B, false);
    const af = v([16, 22, 28, 32, 38, 40, 44]);
    K.mid += [-1, 0, 1].map(i => C(120 + lean + i * af * 0.7, hy - W * 0.3 - af * 0.3 - (i ? 0 : af * 0.2), af * 0.7, afro, 2.6)).join('') + C(120 + lean, hy - W * 0.1, W * 0.62, afro, 2.6);
    if (f >= 4) K.mid += [[-0.8, '#ff8a3d', 6], [0.7, '#7ad0ff', 5], [0, '#ffe066', 4]].map(([k, col, r], i) => C(120 + lean + k * af, hy - W * 0.3 - af * 0.6, r, c(col), 1.6, `class="z13-bob" style="animation-delay:${i * 0.4}s"`)).join('');
    K.mid += glans(120 + lean, hy, W * 0.56, W * 0.42, {});
    if (f >= 2) K.front += K.star(120 + lean, hy + 54, 9, K.GOLD, 5, 0.45, 1.6);
    if (f >= 2) K.fx += [[30, 60], [210, 80], [40, 170], [200, 190]].slice(0, f - 0).map(([x, y], i) => K.twinkle(x, y, 7, '#fff', i * 0.3)).join('');
  };

  /* PHALLUSSINE — guilde des ombres : capuche, lame noire, corps de fumée, éclipse */
  Z.phallussine = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const cloak = c('#2a2440'), cloakL = c('#4a3f6e'), glow = '#b98aff';
    const hy = v([176, 142, 124, 114, 106, 100, 94]), W = v([44, 48, 52, 56, 58, 60, 62]);
    if (f >= 4) K.float = true;
    if (f === 6) K.back += C(120, 70, 66, c('#0b0614'), 0) + K.ring(120, 70, 70, 70, '#e6d6ff', 6, 'class="z13-pulse" style="transform-origin:120px 70px" opacity=".85"');
    if (f >= 5) K.back += `<g class="z13-spin" style="transform-origin:120px 150px">${[0, 1, 2, 3].map(i => K.rot(i * 90, 120, 150, P('M120 40 Q 150 50 160 80 Q 140 62 120 60 Z', c('#e6d6ff'), 2))).join('')}</g>`;
    // cape-corps (se change en fumée dès la forme 5)
    const bot = f >= 4 ? 236 : 256;
    K.mid += P(`M${120 - W * 0.5} ${hy + 10} Q ${120 - W * 0.9} 200 ${120 - W * 0.9} ${bot} Q ${120 - W * 0.4} ${bot - 8} ${120 - W * 0.2} ${bot + 4} Q 120 ${bot - 6} ${120 + W * 0.2} ${bot + 4} Q ${120 + W * 0.4} ${bot - 8} ${120 + W * 0.9} ${bot} Q ${120 + W * 0.9} 200 ${120 + W * 0.5} ${hy + 10} Z`, cloak, 3);
    if (f >= 4) K.mid += [0, 1, 2].map(i => C(110 + i * 12, bot + 12 + i * 6, 8 - i * 2, cloakL, 0, `class="z13-drift" opacity="${0.6 - i * 0.15}"`)).join('');
    K.mid += K.line([[120, hy + 30], [120, bot - 10]], '#4a3f6e', 3) + P(`M${120 - W / 2} ${hy + 76} h ${W} v 8 h ${-W} z`, c('#1a1528'), 2);
    if (f >= 2) K.mid += C(120, hy + 80, 5, K.GOLD, 1.6);
    // bras ; mains du néant à la forme 6
    const hr = v([7, 8, 8, 9, 9, 16, 18]);
    K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.44, hy + 36, 120 + sd * (W * 0.5 + 20), hy + 70, 10, cloak, sd * 6) + C(120 + sd * (W * 0.5 + 22), hy + 74, hr, f >= 5 ? c('#1a1030') : K.B, 2.6) + (f >= 5 ? K.ring(120 + sd * (W * 0.5 + 22), hy + 74, hr + 4, hr + 4, glow, 2, 'class="z13-pulse"') : ''));
    K.anc.hand = { x: 120 + W * 0.5 + 22, y: hy + 74 };
    const bl = v([0, 0, 24, 46, 52, 56, 60]);
    if (f >= 2) K.front += K.mirror(sd => (f >= 4 || sd > 0) ? K.rot(sd * 30, 120 + sd * (W * 0.5 + 22), hy + 74, P(`M${120 + sd * (W * 0.5 + 22) - 3} ${hy + 72} V ${hy + 72 - bl} Q ${120 + sd * (W * 0.5 + 22)} ${hy + 60 - bl} ${120 + sd * (W * 0.5 + 22) + 3} ${hy + 72 - bl} V ${hy + 72} Z`, f >= 3 ? c('#1a1528') : K.STEEL, 2) + (f >= 3 ? K.line([[120 + sd * (W * 0.5 + 22), hy + 66], [120 + sd * (W * 0.5 + 22), hy + 74 - bl]], glow, 1.6) : '')) : '');
    K.mid += glans(120, hy, W * 0.56, W * 0.42, { noFace: f >= 3, fill: K.GL });
    if (f >= 3) K.mid += K.mirror(sd => E(120 + sd * W * 0.2, hy + 2, 5, 3, c(glow), 0) + (K.sil ? '' : `<ellipse cx="${120 + sd * W * 0.2}" cy="${hy + 2}" rx="9" ry="6" fill="${glow}" opacity=".3"/>`));
    // capuche
    K.front += P(`M${120 - W * 0.74} ${hy + 18} Q ${120 - W * 0.86} ${hy - W * 0.7} 120 ${hy - W * 0.9 - (f >= 3 ? 14 : 0)} Q ${120 + W * 0.86} ${hy - W * 0.7} ${120 + W * 0.74} ${hy + 18} Q ${120 + W * 0.56} ${hy - W * 0.4} 120 ${hy - W * 0.44} Q ${120 - W * 0.56} ${hy - W * 0.4} ${120 - W * 0.74} ${hy + 18} Z`, cloak, 2.8);
    if (f >= 2) K.front += P(`M${120 - W * 0.56} ${hy + 8} Q 120 ${hy + 2} ${120 + W * 0.56} ${hy + 8} L ${120 + W * 0.5} ${hy + W * 0.44} Q 120 ${hy + W * 0.56} ${120 - W * 0.5} ${hy + W * 0.44} Z`, c('#1a1528'), 2.2);
  };

  /* VERGETTE — vœu de pureté : auréole, voile, aurores, puis six ailes boréales */
  Z.vergette = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([176, 142, 124, 112, 104, 98, 92]), W = v([44, 48, 50, 52, 54, 56, 58]), veil = c('#ffffff'), gold = '#ffe066';
    const wing = (sd, k, y0, rot, col) => K.g(sd > 0 ? 'z13-flapR' : 'z13-flap', K.rot(sd * rot, 120, y0, P(`M${120 + sd * 12} ${y0} C ${120 + sd * 50 * k} ${y0 - 50 * k} ${120 + sd * 100 * k} ${y0 - 46 * k} ${120 + sd * 110 * k} ${y0 - 16 * k} C ${120 + sd * 90 * k} ${y0 - 8 * k} ${120 + sd * 96 * k} ${y0 + 8 * k} ${120 + sd * 76 * k} ${y0 + 10 * k} C ${120 + sd * 70 * k} ${y0 + 24 * k} ${120 + sd * 40 * k} ${y0 + 22 * k} ${120 + sd * 12} ${y0 + 14} Z`, col, 2.6) + K.line([[120 + sd * 30 * k, y0 - 6], [120 + sd * 86 * k, y0 - 22 * k]], '#dfe8ff', 2)), [120 + sd * 12, y0]);
    if (f >= 4) K.back += [0, 1, 2].map(i => K.line([[0, 40 + i * 30], [60, 20 + i * 30], [120, 50 + i * 26], [180, 24 + i * 30], [240, 46 + i * 30]], ['#7dffb2', '#7ad0ff', '#c8a8ff'][i], 10, `opacity=".35" class="z13-drift" style="animation-delay:${i * 0.8}s"`)).join('');
    const pairs = f === 6 ? [[1.08, hy + 30, 18, c('#e6f6ff')], [0.96, hy + 56, -2, K.EL], [0.8, hy + 84, -22, c('#e6f6ff')]] : f === 5 ? [[1.02, hy + 34, 12, c('#fff')], [0.84, hy + 66, -14, K.EL]] : f >= 3 ? [[0.62, hy + 40, 8, c('#fff')]] : [];
    pairs.forEach(([k, y, r, col]) => { K.back += wing(-1, k, y, r, col) + wing(1, k, y, r, col); });
    if (f >= 3) K.float = true;
    // robe-tige
    const bot = f >= 3 ? 238 : 254;
    K.mid += P(`M${120 - W * 0.4} ${hy + 16} Q ${120 - W * 0.6} 200 ${120 - W * 0.86} ${bot} Q 120 ${bot + 8} ${120 + W * 0.86} ${bot} Q ${120 + W * 0.6} 200 ${120 + W * 0.4} ${hy + 16} Z`, f >= 2 ? veil : K.B, 3) + K.line([[120, hy + 24], [120, bot]], gold, 3, 'opacity=".8"');
    if (f >= 2) K.mid += K.mirror(sd => K.line([[120 + sd * W * 0.3, hy + 40], [120 + sd * W * 0.6, bot - 4]], '#dfe8ff', 2.4));
    // mains jointes devant
    K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.36, hy + 34, 120 + sd * 6, hy + 66, 9, f >= 2 ? veil : K.B, sd * 10)) + P(`M114 ${hy + 70} Q 120 ${hy + 50} 126 ${hy + 70} Z`, K.B, 2.2);
    K.anc.hand = { x: 120 + W * 0.5, y: hy + 66 };
    if (f >= 2) K.mid += P(`M${120 - W * 0.74} ${hy + 30} Q ${120 - W * 0.84} ${hy - W * 0.7} 120 ${hy - W * 0.76} Q ${120 + W * 0.84} ${hy - W * 0.7} ${120 + W * 0.74} ${hy + 30} Q 120 ${hy + 12} ${120 - W * 0.74} ${hy + 30} Z`, c('#e6f2ff'), 2.6);
    K.mid += glans(120, hy, W * 0.56, W * 0.42, { glow: f >= 5 ? '#bff3ff' : undefined });
    const halos = v([1, 1, 1, 1, 1, 2, 3]);
    for (let i = 0; i < halos; i++) K.front += K.ring(120, hy - W * 0.62 - i * 12, W * 0.5 - i * 6, 7 - i, gold, 5 - i, i === 0 ? '' : `class="z13-bob" style="animation-delay:${i * 0.4}s"`);
    if (f === 6) K.fx += [[30, 40], [210, 30], [20, 150], [220, 150]].map(([x, y], i) => K.twinkle(x, y, 8, '#fff', i * 0.3)).join('');
  };

  /* L'ENGIN — ouvrier du Volcan : casque de chantier, marteau-piqueur, pelleteuse, usine à baffes */
  Z.engin = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([178, 140, 124, 112, 104, 98, 90]), W = v([54, 62, 72, 80, 86, 92, 98]), yel = c('#ffcc33'), dk = c('#3a3a48'), brick = c('#b5523a');
    if (f >= 5) K.back += K.mirror(sd => P(`M${120 + sd * 50} ${hy + 40} h ${sd * 20} v ${-v([0, 0, 0, 0, 0, 90, 120])} h ${-sd * 20} Z`, brick, 3) + K.line([[120 + sd * 50, hy + 10], [120 + sd * 70, hy + 10]], '#8a3a2a', 2) + [0, 1].map(i => C(120 + sd * 60 + i * 6, hy + 40 - v([0, 0, 0, 0, 0, 90, 120]) - 14 - i * 16, 10 + i * 4, c('#d8d0d0'), 2, `class="z13-drift" style="animation-delay:${i * 0.5}s"`)).join(''));
    K.mid += upright(K, hy, W, { br: 17, legW: 16, footW: 24, footC: c('#6b4a26'), stance: 24 });
    K.mid += P(`M${120 - W / 2} 196 h ${W} v 34 q 0 6 -6 6 h ${-W + 12} q -6 0 -6 -6 Z`, c('#3a7bff'), 2.6) + K.mirror(sd => K.line([[120 + sd * W * 0.3, 196], [120 + sd * W * 0.3, hy + 40]], '#3a7bff', 6));
    if (f >= 2) K.mid += P(`M${120 - W / 2 - 2} 190 h ${W + 4} v 10 h ${-W - 4} Z`, c('#6b4a26'), 2.2) + [-0.3, 0, 0.3].map(k => P(`M${120 + W * k - 4} 200 h 8 v 12 h -8 z`, dk, 1.6)).join('');
    if (f >= 5) K.mid += C(120, hy + 70, 20, c('#2b2020'), 3) + C(120, hy + 70, 13, K.CORE, 0, `class="z13-pulse" style="transform-origin:120px ${hy + 70}px"`) + K.line([[106, hy + 62], [134, hy + 62]], '#555', 3);
    // bras de chantier
    const fistR = v([10, 12, 14, 16, 18, 22, 28]);
    K.mid += K.limb(120 - W * 0.44, hy + 40, 120 - W * 0.5 - 22, hy + 84, v([12, 14, 16, 18, 20, 22, 24])) + K.hand(120 - W * 0.5 - 24, hy + 88, fistR, f >= 5 ? K.STEEL : K.B, false);
    if (f === 4) { K.mid += K.limb(120 + W * 0.44, hy + 40, 120 + W * 0.5 + 10, hy + 40, 16, yel) + P(`M${120 + W * 0.5 + 6} ${hy + 30} L ${120 + W * 0.5 + 40} ${hy - 20} l 10 6 L ${120 + W * 0.5 + 16} ${hy + 44} Z`, yel, 2.6) + P(`M${120 + W * 0.5 + 40} ${hy - 26} l 20 20 l -6 24 l -22 -10 z`, dk, 2.6); K.anc.hand = { x: 120 + W * 0.5 + 50, y: hy }; }
    else K.mid += K.limb(120 + W * 0.44, hy + 40, 120 + W * 0.5 + 22, hy + 84, v([12, 14, 16, 18, 20, 22, 24])) + K.hand(120 + W * 0.5 + 24, hy + 88, fistR, f >= 5 ? K.STEEL : K.B);
    if (f === 3) K.front += P(`M${120 + W * 0.5 + 16} ${hy + 70} h 16 v 30 h -16 Z`, yel, 2.4) + P(`M${120 + W * 0.5 + 22} ${hy + 100} h 4 v 20 h -4 z`, K.STEEL, 2) + K.line([[120 + W * 0.5 + 10, hy + 72], [120 + W * 0.5 + 38, hy + 72]], '#3a3a48', 4);
    if (f === 6) K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.44, hy + 70, 120 + sd * (W * 0.5 + 34), hy + 40, 14, K.STEEL) + C(120 + sd * (W * 0.5 + 38), hy + 34, 18, K.STEEL, 3) + K.line([[120 + sd * (W * 0.5 + 30), hy + 30], [120 + sd * (W * 0.5 + 46), hy + 30]], '#6d7684', 2.4));
    K.mid += glans(120, hy, W * 0.56, W * 0.4, { shape: 'wide' });
    K.front += P(`M${120 - W * 0.62} ${hy - 4} Q ${120 - W * 0.62} ${hy - W * 0.56} 120 ${hy - W * 0.58} Q ${120 + W * 0.62} ${hy - W * 0.56} ${120 + W * 0.62} ${hy - 4} Z`, yel, 2.8) + P(`M${120 - W * 0.72} ${hy - 6} h ${W * 1.44} v 6 h ${-W * 1.44} Z`, yel, 2.4) + K.line([[120, hy - W * 0.56], [120, hy - 8]], '#e0a800', 3);
    if (f >= 4) K.front += C(120, hy - W * 0.62, 6, c('#ff8a1f'), 2, 'class="z13-blinkfx"');
    K.breath = 2.8;
  };

  /* ZIGOTO — le clown dont personne ne rit : nez rouge, jonglage, illusions, diable en boîte */
  Z.zigoto = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([176, 142, 124, 114, 106, 98, 64]), W = v([46, 50, 52, 54, 56, 58, 60]), red = c('#ff3d3d');
    const juggle = (n, cx, cy, r, sz = 7) => `<g class="z13-spin" style="transform-origin:${cx}px ${cy}px;animation-duration:3s">${Array.from({ length: n }, (_, i) => C(cx + Math.cos(i * 6.283 / n) * r, cy + Math.sin(i * 6.283 / n) * r * 0.5, sz, c(['#ff3d3d', '#3a7bff', '#ffe066', '#7dffb2', '#ff8ad8'][i % 5]), 2)).join('')}</g>`;
    if (f === 5) K.back += P('M0 262 L 0 120 L 120 30 L 240 120 L 240 262 Z', c('#fff'), 3) + [0, 1, 2, 3, 4, 5].map(i => P(`M${120} 30 L ${i * 48 - 4} 262 L ${i * 48 + 20} 262 Z`, red, 0, 'opacity=".85"')).join('') + K.line([[120, 30], [120, 10]], '#6b4a26', 3) + P('M120 10 l 18 6 l -18 6 z', c('#ffe066'), 1.6);
    if (f === 6) {   // diable en boîte : boîte, ressort, Zob qui jaillit
      K.mid += P('M70 196 h 100 v 66 h -100 Z', c('#3a7bff'), 3) + P('M70 196 L 60 170 L 160 170 L 170 196 Z', c('#ffe066'), 2.6) + K.star(120, 230, 14, red, 5, 0.45, 2);
      K.mid += K.line(Array.from({ length: 12 }, (_, i) => [120 + (i % 2 ? 14 : -14), 186 - i * 8]), '#8d9aab', 5);
      K.back += juggle(5, 120, 100, 104, 10);
    } else if (f < 4) K.mid += upright(K, hy, W, { footW: 30, footC: red, stance: 22 });
    else { K.mid += K.mirror(sd => K.line([[120 + sd * 20, 236], [120 + sd * 20, -20]], '#9a8a7a', 1.4, 'opacity=".7"')) + upright(K, hy, W, { footW: 30, footC: red, stance: 22 }) + K.mirror(sd => C(120 + sd * 16, 210, 4, c('#9a8a7a'), 1.4)); }
    if (f < 6) K.mid += (f >= 1 ? P(`M${120 - W / 2} ${hy + 60} h ${W} v 60 h ${-W} z`, c('#f4f0ff'), 2.4) + [0, 1, 2].map(i => C(120, hy + 72 + i * 18, 5, c(['#ff3d3d', '#3a7bff', '#ffe066'][i]), 1.6)).join('') : '');
    else K.mid += tube([[120, 106], [120, hy + 10]], W);
    K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.4, hy + 34, 120 + sd * (W * 0.5 + 18), hy + 20, 10, K.B, -sd * 6) + K.hand(120 + sd * (W * 0.5 + 20), hy + 16, 8, c('#fff'), sd > 0));
    if (f >= 2 && f < 6) K.fx += juggle(f >= 4 ? 4 : 3, 120, hy - W * 0.9, W * 0.9);
    // collerette
    if (f >= 1) K.mid += Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.05 + i * 0.1125); return K.E(120 + Math.cos(a) * W * 0.6, hy + W * 0.46 + Math.sin(a) * 6, 10, 7, c(i % 2 ? '#fff' : '#ffe066'), 2); }).join('');
    K.mid += glans(120, hy, W * 0.58, W * 0.44, { fill: f >= 4 ? K.c('#f8f4ff') : K.GL, eyes: f === 4 ? 'spiral' : undefined });
    K.front += C(120, hy + 6, v([6, 7, 8, 8, 9, 9, 10]), red, 2.2) + K.hl(117, hy + 3, 2.4, 1.6);
    if (f >= 4) K.front += K.mirror(sd => P(`M${120 + sd * W * 0.22} ${hy - 12} l ${sd * 4} -8 l ${sd * 4} 8 l ${-sd * 4} 8 z`, c('#3a7bff'), 1.4));
    if (f === 2) K.front += P(`M${120 - W * 0.5} ${hy - W * 0.3} h ${W} l -6 -14 h ${-W + 12} z`, c('#3a7bff'), 2.4) + C(120 + W * 0.3, hy - W * 0.4, 6, c('#ff8ad8'), 1.6);
    if (f === 3 || f === 4) K.front += P(`M${120 - W * 0.62} ${hy - W * 0.32} h ${W * 1.24} v -6 h ${-W * 0.2} v ${-W * 0.6} h ${-W * 0.84} v ${W * 0.6} h ${-W * 0.2} Z`, c('#1d1a26'), 2.4) + P(`M${120 - W * 0.42} ${hy - W * 0.48} h ${W * 0.84} v 7 h ${-W * 0.84} Z`, red, 0);
    if (f === 3) K.front += K.rot(-30, 120 + W * 0.5 + 20, hy + 16, P(`M${120 + W * 0.5 + 18} ${hy + 16} v -30 h 4 v 30 z`, c('#1d1a26'), 1.6) + P(`M${120 + W * 0.5 + 18} ${hy - 14} h 4 v 5 h -4 z`, c('#fff'), 0));
    if (f >= 5) K.front += P(`M${120 - 22} ${hy - W * 0.36} l -2 -18 l 9 9 l 11 -14 l 11 14 l 9 -9 l -2 18 Z`, K.GOLD, 2.2);
    if (f <= 1) K.front += P(`M${120 - W * 0.5} ${hy - W * 0.24} Q 120 ${hy - W * 0.9} ${120 + W * 0.5} ${hy - W * 0.24} Z`, c('#ff8a1f'), 2.4) + K.mirror(sd => C(120 + sd * W * 0.56, hy - W * 0.24, 10, c('#ff8a1f'), 2.2));
    K.neck(120, hy + W * 0.46, W);
  };

  /* ZOB LUNAIRE — la lune lui parle : croissant, éclipse, marée, lanterne, pierre de lune */
  Z.zoblunaire = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([168, 140, 124, 112, 104, 96, 92]), W = v([44, 48, 50, 54, 56, 58, 60]), moon = c('#fff6cc'), night = c('#1d2550');
    const crescent = (x, y, r, rot = 0, col = moon, ex = '') => K.rot(rot, x, y, P(`M${x} ${y - r} A ${r} ${r} 0 1 0 ${x} ${y + r} A ${r * 0.72} ${r * 0.8} 0 1 1 ${x} ${y - r} Z`, col, 2.4, ex));
    if (f === 2) K.back += C(120, hy - 10, W * 1.3, c('#1d1a26'), 0, 'opacity=".85"') + K.ring(120, hy - 10, W * 1.32, W * 1.32, '#fff6cc', 4);
    if (f === 4) K.back += C(120, hy + 10, 96, moon, 3) + [[90, hy - 20, 14], [150, hy + 40, 10], [100, hy + 60, 8]].map(([x, y, r]) => C(x, y, r, c('#efe3a0'), 0)).join('');
    if (f === 3) K.mid += P('M10 262 Q 40 230 70 248 Q 100 228 130 248 Q 160 228 190 248 Q 216 232 230 262 Z', c('#4fa3ff'), 3) + K.line([[20, 252], [60, 244], [100, 252]], '#fff', 3, 'class="z13-drift"');
    if (f >= 5) K.back += P(`M${120 - W * 0.5} ${hy + 20} Q 20 160 30 256 L 210 256 Q 220 160 ${120 + W * 0.5} ${hy + 20} Z`, night, 3) + [[60, 200], [80, 150], [170, 180], [190, 236], [140, 220]].map(([x, y], i) => K.twinkle(x, y, 6, '#fff', i * 0.4)).join('');
    if (f === 6) { K.float = true; K.back += `<g class="z13-spin" style="transform-origin:120px 150px">${[0, 1, 2, 3, 4, 5].map(i => crescent(120 + Math.cos(i * 1.047) * 104, 150 + Math.sin(i * 1.047) * 96, 12, i * 60, c('#e6e0ff'))).join('')}</g>`; }
    if (f === 0) { K.mid += crescent(116, 212, 44, 20, K.B) + glans(130, 214, 20, 16, { eyes: 'anime' }); K.neck(130, 230, 30); return; }
    K.mid += upright(K, hy, W, { leg: f !== 6 && f !== 3 });
    if (f === 6) K.mid += P(`M${120 - W / 2} ${hy + 20} L 120 256 L ${120 + W / 2} ${hy + 20} Z`, c('#e6e0ff'), 3) + K.line([[120, hy + 30], [120, 240]], '#fff', 3, 'opacity=".6"');
    K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.4, hy + 36, 120 + sd * (W * 0.5 + 16), hy + 66, 10) + K.hand(120 + sd * (W * 0.5 + 18), hy + 69, 8, K.B, sd > 0));
    if (f >= 5) K.front += K.line([[120 + W * 0.5 + 18, hy + 69], [120 + W * 0.5 + 18, hy + 90]], '#8d9aab', 2.4) + P(`M${120 + W * 0.5 + 8} ${hy + 90} h 20 v 26 h -20 Z`, K.GOLD, 2.4) + crescent(120 + W * 0.5 + 18, hy + 103, 7, 0, moon, 'class="z13-pulse"');
    K.mid += glans(120, hy, W * 0.58, W * 0.44, { fill: f === 6 ? c('#e6e0ff') : K.GL, glow: f >= 5 ? '#fff6cc' : undefined });
    K.front += crescent(120 - 4, hy - W * 0.62, v([0, 12, 14, 16, 18, 20, 24]), -30);
  };

  /* PROFESSEUR PRÉPUCE — l'élasticité appliquée : bras extensibles, robe de recteur, corps de glaise */
  Z.prepuce = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([176, 142, 124, 112, 104, 98, 92]), W = v([48, 52, 56, 58, 62, 70, 74]), gown = c('#2a1a40'), ermine = c('#fff'), clay = c('#b07a54');
    const book = (x, y, col, a = 0) => K.rot(a, x, y, P(`M${x - 12} ${y - 15} h 24 v 30 h -24 Z`, c(col), 2.2) + P(`M${x - 12} ${y + 11} h 24`, 'none', 1.6));
    if (f === 6) K.back += `<g class="z13-spin" style="transform-origin:120px 140px">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * 0.785, x = 120 + Math.cos(a) * 100, y = 140 + Math.sin(a) * 90; return tube([[120 + Math.cos(a) * 30, 140 + Math.sin(a) * 30], [120 + Math.cos(a + 0.3) * 64, 140 + Math.sin(a + 0.3) * 60], [x, y]], [10, 7], K.B) + book(x, y, ['#e8243c', '#3a7bff', '#7dffb2', '#ffe066'][i % 4], i * 30); }).join('')}</g>`;
    if (f === 5) K.mid += K.mirror(sd => tube([[120 + sd * 16, 220], [120 + sd * 30, 246], [120 + sd * 30, 258]], 26, clay) + K.E(120 + sd * 32, 258, 18, 8, clay, 2.6)) + P(`M${120 - W / 2} ${hy + 14} Q ${120 - W * 0.7} 170 ${120 - W * 0.56} 232 L ${120 + W * 0.56} 232 Q ${120 + W * 0.7} 170 ${120 + W / 2} ${hy + 14} Z`, clay, 3.2) + [[100, 180], [140, 160], [124, 210]].map(([x, y]) => K.line([[x - 6, y], [x + 6, y + 4]], '#7a4a2a', 3)).join('');
    else if (f >= 2) K.mid += upright(K, hy, W, { leg: true }) + P(`M${120 - W * 0.5} ${hy + 24} Q ${120 - W * 0.8} 200 ${120 - W * 0.9} 254 L ${120 + W * 0.9} 254 Q ${120 + W * 0.8} 200 ${120 + W * 0.5} ${hy + 24} Z`, gown, 3) + K.line([[120, hy + 30], [120, 250]], '#ffe066', 3);
    else K.mid += upright(K, hy, W);
    if (f >= 3 && f < 5) K.mid += P(`M${120 - W * 0.62} ${hy + 24} Q 120 ${hy + 54} ${120 + W * 0.62} ${hy + 24} L ${120 + W * 0.5} ${hy + 46} Q 120 ${hy + 70} ${120 - W * 0.5} ${hy + 46} Z`, ermine, 2.6) + [-0.3, 0, 0.3].map(k => C(120 + W * k, hy + 46, 2.4, c('#1d1a26'), 0)).join('') + K.line([[120 - W * 0.4, hy + 52], [120, hy + 74], [120 + W * 0.4, hy + 52]], '#ffd23f', 3) + C(120, hy + 78, 6, K.GOLD, 1.6);
    // bras élastiques qui s'allongent
    const L = v([14, 18, 30, 46, 60, 70, 0]);
    if (f < 6) K.mid += K.mirror(sd => tube([[120 + sd * W * 0.4, hy + 36], [120 + sd * (W * 0.5 + L * 0.5), hy + 36 - L * 0.3 * (sd > 0 ? 1 : -0.6)], [120 + sd * (W * 0.5 + L), hy + 60 - L * 0.6 * (sd > 0 ? 1 : 0)]], 9, K.B) + K.hand(120 + sd * (W * 0.5 + L + 2), hy + 62 - L * 0.6 * (sd > 0 ? 1 : 0), 8, K.B, sd > 0) + (f >= 3 ? book(120 + sd * (W * 0.5 + L + 2), hy + 46 - L * 0.6 * (sd > 0 ? 1 : 0), sd > 0 ? '#3a7bff' : '#e8243c', sd * 10) : ''));
    else K.mid += upright(K, hy, W) + P(`M${120 - W * 0.5} ${hy + 24} Q ${120 - W * 0.8} 200 ${120 - W * 0.9} 254 L ${120 + W * 0.9} 254 Q ${120 + W * 0.8} 200 ${120 + W * 0.5} ${hy + 24} Z`, gown, 3);
    K.mid += glans(120, hy, W * 0.58, W * 0.44, {});
    // prépuce-capuche qui recouvre le haut du gland
    K.front += P(`M${120 - W * 0.62} ${hy - 2} Q ${120 - W * 0.66} ${hy - W * 0.58} 120 ${hy - W * 0.62} Q ${120 + W * 0.66} ${hy - W * 0.58} ${120 + W * 0.62} ${hy - 2} Q ${120 + W * 0.4} ${hy - W * 0.26} 120 ${hy - W * 0.3} Q ${120 - W * 0.4} ${hy - W * 0.26} ${120 - W * 0.62} ${hy - 2} Z`, K.B, 2.6) + K.line([[120 - W * 0.4, hy - W * 0.36], [120 + W * 0.4, hy - W * 0.36]], K.D, 2, 'opacity=".6"');
    if (f === 6) K.front += C(120, hy - W * 0.66, 12, K.CORE, 2.4, `class="z13-pulse" style="transform-origin:120px ${hy - W * 0.66}px"`);
  };

  /* DARDEVIL — diablotin au piment : cornes, queue, trident, ailes, trône de braise */
  Z.dardevil = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hy = v([176, 142, 124, 112, 102, 96, 86]), W = v([46, 50, 56, 62, 66, 70, 76]), dk = c('#3a1018'), fire = c('#ff4d1f'), fireL = c('#ffd23f');
    if (f === 6) K.back += P('M30 262 V 90 Q 30 60 50 50 L 60 90 L 80 40 L 100 80 L 120 24 L 140 80 L 160 40 L 180 90 L 190 50 Q 210 60 210 90 V 262 Z', dk, 3) + [0, 1, 2, 3, 4].map(i => K.flame(46 + i * 37, 70 - (i % 2) * 20, 14, fire, fireL, 'z13-flick', i * 0.12)).join('');
    if (f >= 4) { const k = v([0, 0, 0, 0, 0.8, 1, 1.15]); K.back += K.mirror(sd => K.g(sd > 0 ? 'z13-flapR' : 'z13-flap', P(`M${120 + sd * 14} ${hy + 40} L ${120 + sd * 70 * k} ${hy - 30 * k} L ${120 + sd * 110 * k} ${hy - 10 * k} L ${120 + sd * 96 * k} ${hy + 20 * k} L ${120 + sd * 104 * k} ${hy + 50 * k} L ${120 + sd * 80 * k} ${hy + 46 * k} L ${120 + sd * 70 * k} ${hy + 70 * k} L ${120 + sd * 30} ${hy + 64} Z`, dk, 2.8) + K.line([[120 + sd * 24, hy + 46], [120 + sd * 70 * k, hy - 26 * k]], '#6a2030', 2.4), [120 + sd * 14, hy + 40])); }
    // queue pointue
    if (f >= 1) K.back += K.g('z13-wag', tube([[130, 236], [170, 246], [196, 220], [190, 190]], [10, 6], K.B) + P('M190 190 l -12 -6 l 12 -16 l 12 16 z', K.B, 2.4), [130, 236]);
    K.mid += upright(K, hy, W, { footC: dk, legC: K.B });
    if (f >= 5) K.mid += P(`M${120 - W / 2} ${hy + 30} h ${W} v 60 h ${-W} Z`, dk, 2.6) + K.line([[120 - W * 0.3, hy + 50], [120, hy + 70], [120 + W * 0.3, hy + 50]], '#ff8a1f', 3);
    K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.42, hy + 36, 120 + sd * (W * 0.5 + 18), hy + 72, 11, K.B, sd * 6) + K.hand(120 + sd * (W * 0.5 + 20), hy + 76, 9, K.B, sd > 0));
    // trident
    if (f >= 2) { const x = 120 + W * 0.5 + 20, L = v([0, 0, 90, 100, 110, 120, 130]); K.front += P(`M${x - 2.5} ${hy + 110} V ${hy + 110 - L} h 5 V ${hy + 110} Z`, dk, 2) + P(`M${x - 14} ${hy + 104 - L} Q ${x - 14} ${hy + 118 - L} ${x} ${hy + 118 - L} Q ${x + 14} ${hy + 118 - L} ${x + 14} ${hy + 104 - L} L ${x + 10} ${hy + 108 - L} L ${x + 8} ${hy + 92 - L} L ${x + 4} ${hy + 110 - L} L ${x} ${hy + 86 - L} L ${x - 4} ${hy + 110 - L} L ${x - 8} ${hy + 92 - L} L ${x - 10} ${hy + 108 - L} Z`, f >= 5 ? K.GOLD : K.STEEL, 2.2); }
    K.mid += glans(120, hy, W * 0.58, W * 0.42, { shape: 'bullet' });
    const hl = v([8, 12, 16, 20, 24, 28, 34]);
    K.front += K.mirror(sd => P(`M${120 + sd * W * 0.26} ${hy - W * 0.4} Q ${120 + sd * (W * 0.4 + hl * 0.6)} ${hy - W * 0.5} ${120 + sd * (W * 0.36 + hl * 0.5)} ${hy - W * 0.44 - hl} Q ${120 + sd * (W * 0.32 + 2)} ${hy - W * 0.56} ${120 + sd * W * 0.12} ${hy - W * 0.5} Z`, f >= 3 ? dk : c('#fff3d6'), 2.4) + (f >= 3 ? K.flame(120 + sd * (W * 0.36 + hl * 0.5), hy - W * 0.44 - hl + 4, 8, fire, fireL, 'z13-flick', sd > 0 ? 0.2 : 0) : ''));
    if (f === 6) K.front += K.mirror(sd => P(`M${120 + sd * W * 0.44} ${hy - W * 0.2} Q ${120 + sd * (W * 0.7)} ${hy - W * 0.3} ${120 + sd * (W * 0.7)} ${hy - W * 0.7} Q ${120 + sd * W * 0.52} ${hy - W * 0.36} ${120 + sd * W * 0.34} ${hy - W * 0.3} Z`, dk, 2.2));
  };

  /* GLANDALF — le sorcier qui arrive à l'heure : barbe, bâton, lanterne, foudre, anneaux */
  Z.glandalf = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const white = f >= 2, robe = white ? c('#f4f4f8') : c('#8d8d96'), robeD = white ? c('#c9c9d6') : c('#6a6a74'), beard = c('#eef0f4');
    const hy = v([176, 142, 120, 112, 106, 100, 92]), W = v([46, 50, 54, 56, 58, 60, 62]);
    if (f === 6) K.back += P('M70 -20 L 170 -20 L 150 262 L 90 262 Z', K.sil ? 'none' : 'rgba(255,255,240,.3)', 0) + Array.from({ length: 6 }, (_, i) => K.twinkle(60 + (i * 41) % 130, 20 + (i * 59) % 220, 6, '#fff', i * 0.3)).join('');
    if (f >= 5) K.back += `<g class="z13-spin" style="transform-origin:120px ${hy + 40}px">${[0, 1, 2, 3, 4, 5, 6, 7, 8].slice(0, f === 6 ? 9 : 5).map(i => K.ring(120 + Math.cos(i * 0.698) * 100, hy + 40 + Math.sin(i * 0.698) * 90, 9, 9, '#ffd23f', 4)).join('')}</g>`;
    if (f === 6) K.float = true;
    K.mid += P(`M${120 - W * 0.42} ${hy + 18} Q ${120 - W * 0.6} 200 ${120 - W * 0.9} 256 Q 120 264 ${120 + W * 0.9} 256 Q ${120 + W * 0.6} 200 ${120 + W * 0.42} ${hy + 18} Z`, robe, 3) + K.mirror(sd => K.line([[120 + sd * W * 0.2, hy + 40], [120 + sd * W * 0.5, 252]], robeD, 2.6));
    if (f === 3) K.back += P(`M${120 - W * 0.5} ${hy + 20} Q ${120 - W * 1.3} 190 ${120 - W * 1.1} 256 L ${120 + W * 1.1} 256 Q ${120 + W * 1.3} 190 ${120 + W * 0.5} ${hy + 20} Z`, c('#5a6a4a'), 3);
    K.mid += K.mirror(sd => K.limb(120 + sd * W * 0.4, hy + 34, 120 + sd * (W * 0.5 + 16), hy + 70, 11, robe, sd * 4)) + K.hand(120 - W * 0.5 - 18, hy + 73, 8, K.B, false);
    // bâton noueux : lanterne (3), foudre (4)
    const sx = 120 + W * 0.5 + 18, top = hy - v([0, 20, 30, 40, 50, 56, 60]);
    K.mid += P(`M${sx - 3} 256 L ${sx - 4} ${top + 10} Q ${sx - 10} ${top} ${sx - 2} ${top - 8} Q ${sx + 10} ${top - 2} ${sx + 4} ${top + 10} L ${sx + 3} 256 Z`, c('#7a5a3a'), 2.4) + K.hand(sx, hy + 73, 8.5);
    if (f === 2) K.mid += C(sx, top - 2, 8, c('#fff'), 2, 'class="z13-pulse"');
    if (f === 3) K.mid += K.line([[sx, top - 6], [sx + 10, top + 4]], '#8d9aab', 2) + P(`M${sx + 4} ${top + 4} h 14 v 18 h -14 z`, K.GOLD, 2) + C(sx + 11, top + 13, 4, c('#fff6cc'), 0, 'class="z13-blinkfx"');
    if (f >= 4) K.mid += C(sx, top - 4, 10, K.CORE, 2.4) + (f === 4 ? K.g('z13-blinkfx', P(`M${sx + 6} ${top - 14} l 20 -20 l -6 14 l 18 -6 l -26 30 l 6 -14 z`, c('#ffe066'), 2)) : '');
    K.mid += glans(120, hy, W * 0.58, W * 0.42, { eyes: f >= 5 ? 'round' : 'sleepy', mouth: 'beard', glow: f === 6 ? '#fff6cc' : undefined });
    const bl = v([8, 16, 26, 36, 44, 52, 60]);
    K.front += P(`M${120 - W * 0.46} ${hy + W * 0.2} Q ${120 - W * 0.5} ${hy + W * 0.4 + bl} 120 ${hy + W * 0.5 + bl} Q ${120 + W * 0.5} ${hy + W * 0.4 + bl} ${120 + W * 0.46} ${hy + W * 0.2} Q 120 ${hy + W * 0.4} ${120 - W * 0.46} ${hy + W * 0.2} Z`, beard, 2.6) + K.line([[120 - 6, hy + W * 0.5], [118, hy + W * 0.4 + bl * 0.8]], '#c9ccd6', 2);
    // capuchon (pas de chapeau pointu : une capuche de pèlerin)
    K.front += P(`M${120 - W * 0.7} ${hy + 10} Q ${120 - W * 0.8} ${hy - W * 0.76} 120 ${hy - W * 0.8} Q ${120 + W * 0.8} ${hy - W * 0.76} ${120 + W * 0.7} ${hy + 10} Q ${120 + W * 0.54} ${hy - W * 0.36} 120 ${hy - W * 0.4} Q ${120 - W * 0.54} ${hy - W * 0.36} ${120 - W * 0.7} ${hy + 10} Z`, robe, 2.6);
  };

  /* BURNASSE — deux énormes couilles poilues : de la paire de grelots au mammouth des origines */
  Z.burnasse = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const hair = K.D, R = v([26, 32, 40, 46, 50, 54, 0]), fuzz = (cx, cy, r, n = 10) => Array.from({ length: n }, (_, i) => { const a = -Math.PI * 0.9 + i * Math.PI * 1.8 / (n - 1); return K.tuft(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 8, a * 180 / Math.PI, K.sil ? '#0b0614' : K.hue(0, 40, 26), 2, 2.4); }).join('');
    if (f === 6) {   // Burnassaurus : mammouth à quatre pattes fait de deux couilles géantes
      K.mid += [66, 92, 148, 174].map((x, i) => tube([[x, 180], [x, 254]], 26, i % 2 ? K.B : K.D) + E(x, 256, 15, 6, K.D, 2.4)).join('');
      K.mid += C(90, 156, 62, K.B, 3.2) + C(152, 160, 58, K.B, 3.2) + fuzz(90, 156, 62, 14) + fuzz(152, 160, 58, 12) + K.line([[120, 106], [122, 214]], '#5a3a20', 3, 'opacity=".5"');
      K.mid += tube([[180, 130], [204, 120], [214, 90]], [34, 26], K.B) + glans(212, 84, 26, 20, { mouth: 'flat' }) + tube([[210, 104], [228, 150], [214, 190]], [12, 6], K.B) + K.mirror(sd => tube([[212 + sd * 10, 104], [212 + sd * 26, 140], [212 + sd * 10, 160]], [8, 5], c('#fff3d6')));
      K.mid = `<g transform="translate(-18 6) scale(.96)">${K.mid}</g>`; K.anc.head.x -= 18; K.neck(194, 110, 30); K.breath = 3.8; return;
    }
    if (f === 5) K.back += C(120, 40, 42, c('#4fa3ff'), 3) + P('M96 30 q 14 -16 30 -4 q 10 14 -8 22 q -18 4 -22 -18 z M130 52 q 14 -6 20 6', c('#5ccf4a'), 2) + K.ring(120, 40, 42, 12, '#fff', 2, 'opacity=".6"');
    const cy = 262 - R - 6;
    if (f >= 3) K.mid += K.mirror(sd => tube([[120 + sd * R * 1.4, cy], [120 + sd * (R * 1.9), cy - 20], [120 + sd * (R * 2), cy - (f === 5 ? 110 : 40)]], v([0, 0, 0, 16, 20, 22, 0]), K.B) + K.hand(120 + sd * R * 2, cy - (f === 5 ? 116 : 46), 11, K.B, sd > 0));
    if (f >= 3) K.mid += K.mirror(sd => P(`M${120 + sd * R * 0.9} 230 v 30 h ${sd * 22} v -26 Z`, f >= 4 ? c('#8a7a6a') : K.D, 2.6));
    // le petit bout tout en haut (presque une blague)
    K.mid += tube([[120, cy - R * 0.6], [120, cy - R * 0.6 - v([20, 24, 26, 26, 26, 26, 0])]], v([14, 16, 18, 18, 20, 20, 0]), K.B) + glans(120, cy - R * 0.6 - v([20, 24, 26, 26, 26, 26, 0]), v([14, 16, 18, 18, 19, 20, 0]), v([11, 12, 13, 13, 14, 14, 0]), { eyes: 'round', mouth: 'beard', noBlush: true });
    K.mid += C(120 - R * 0.92, cy, R, K.B, 3.2) + C(120 + R * 0.92, cy + 2, R * 0.97, K.B, 3.2) + fuzz(120 - R * 0.92, cy, R, 9) + fuzz(120 + R * 0.92, cy + 2, R * 0.97, 9) + K.hl(120 - R * 1.2, cy - R * 0.4, R * 0.2, R * 0.12);
    if (f >= 4) K.mid += [[-1, 0.2], [1, -0.1], [-1, -0.5], [1, 0.4]].map(([sd, k]) => K.poly(120 + sd * R * 0.92 + sd * R * 0.4, cy + R * k, 7, 5, 20, c('#9a8a7a'), 2)).join('');
    if (f === 2) K.front += P(`M${120 - 30} ${cy + R * 0.6} h 60 v 8 h -60 z`, c('#6b4a26'), 2) + C(120, cy + R * 0.6 + 4, 6, K.GOLD, 1.6);
    K.breath = 3.2;
  };

  /* CHIBROSAURE — de l'œuf au roi des temps primordiaux */
  Z.chibrosaure = (K) => {
    const { f, v, P, E, C, tube, glans, c } = K;
    const belly = c('#f0e6b0'), plate = K.hue(-60, 70, 55);
    if (f === 0) { K.mid += P('M84 230 Q 84 160 120 156 Q 156 160 156 230 Q 156 262 120 262 Q 84 262 84 230 Z', c('#f4efe0'), 3) + [[100, 200], [140, 220], [124, 240]].map(([x, y]) => C(x, y, 6, K.D, 0, 'opacity=".5"')).join('') + P('M86 200 l 12 -10 l 10 12 l 12 -12 l 10 12 l 12 -10 l 12 10 Q 154 160 120 156 Q 86 160 86 200 Z', c('#f4efe0'), 3) + glans(120, 196, 20, 16, { eyes: 'angry', mouth: 'fangs' }); K.neck(120, 210, 30); return; }
    const sc = v([0, 0.72, 0.84, 0.92, 1, 1.06, 1.1]), hx = 120 + 40 * sc, hy = 262 - 160 * sc;
    if (f === 6) K.back += C(40, 40, 22, c('#ff8a1f'), 2.6) + K.line([[60, 54], [120, 100]], '#ffd23f', 8, 'opacity=".5"') + K.flame(40, 30, 16, c('#ffd23f'), c('#fff'), 'z13-flick');
    K.back += tube([[110, 228], [70, 236], [40, 222], [24, 200 - f * 4]], [44 * sc, 10], K.B);
    if (f >= 3) K.back += [0, 1, 2, 3].map(i => K.spike(76 - i * 14, 226 - i * 6, -100, 10 + f, 9, plate)).join('');
    K.mid += K.mirror(sd => tube([[120 + sd * 16, 220], [120 + sd * 26, 240], [120 + sd * 22, 256]], 24 * sc, K.B)) + K.mirror(sd => [-1, 0, 1].map(i => K.spike(120 + sd * 22 + i * 7, 258, 90, 6, 5, c('#fff8e6'), 1.4)).join(''));
    K.mid += K.balls(120, 228, 16 * sc, 14 * sc);
    K.mid += tube([[116, 236], [118, 180], [hx - 10, hy + 30]], [64 * sc, 50 * sc]) + P(`M${120 - 12 * sc} ${230} Q ${110} ${190} ${hx - 14} ${hy + 40} L ${hx + 2} ${hy + 46} Q ${128} ${196} ${132} ${232} Z`, belly, 2.2, 'opacity=".9"');
    if (f >= 5) K.back += [0, 1, 2, 3, 4].map(i => P(`M${96 - i * 4} ${208 - i * 22} l -22 -14 l 14 -18 l 14 20 z`, plate, 2.6)).join('');
    else if (f >= 3) K.mid += [0, 1, 2].map(i => K.spike(100 - i * 2, 200 - i * 24, -170, 14, 10, plate)).join('');
    // petits bras ridicules
    K.mid += K.mirror(sd => K.limb(hx - 14 + sd * 8, hy + 60, hx - 4 + sd * 10, hy + 74, 7) + K.spike(hx - 4 + sd * 10, hy + 76, 60, 6, 4, c('#fff8e6'), 1.2));
    K.mid += glans(hx, hy, 34 * sc + 4, 26 * sc + 3, { shape: 'bullet', mouth: f >= 2 ? 'fangs' : 'smile', rot: 10 });
    if (f >= 2) K.front += P(`M${hx - 24 * sc} ${hy + 18 * sc} Q ${hx + 10} ${hy + 40 * sc} ${hx + 40 * sc} ${hy + 14 * sc} Q ${hx + 16} ${hy + 26 * sc} ${hx - 14 * sc} ${hy + 22 * sc} Z`, K.B, 2.4) + [0, 1, 2, 3].map(i => K.spike(hx - 12 * sc + i * 12 * sc, hy + 20 * sc + i * 2, 80, 7, 5, c('#fff8e6'), 1.2)).join('');
    if (f >= 4) K.front += K.mirror(sd => K.spike(hx + sd * 14, hy - 22 * sc, -90 + sd * 30, 14, 8, plate));
    if (f >= 5) K.fx += K.g('z13-drift', `<text x="${hx + 30}" y="${hy - 30}" font-size="18" font-weight="900" fill="${K.c('#fff')}" stroke="${K.OL}" stroke-width="1.4">ROAAR</text>`);
    K.neck(hx - 6, hy + 24, 40); K.breath = 2;
  };
})(window.G);
