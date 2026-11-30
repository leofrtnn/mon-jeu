/* =========================================================
   SLIPLAND V11 — Icônes redessinées : couleurs lumineuses, dégradés, contour blanc « autocollant »
   (plus de contours noirs épais). Remplace les icônes les plus visibles et régénère toute la feuille d'icônes.
   ========================================================= */
(function (G) {
  'use strict';
  const I = G.ICONS; if (!I) return;
  let n = 0;
  // dégradé vertical (id unique dans chaque icône)
  const grad = (a, b) => { const id = 'g' + (++n); return [`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`, `url(#${id})`]; };
  const P = (d, f, s = 'none', w = 1.1) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const L = (d, s, w = 1.2, o = 1) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
  const C = (x, y, r, f, s = 'none', w = 1.1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const shine = (d) => L(d, '#fff', 1.4, .85);
  const def = (...g) => `<defs>${g.map(x => x[0]).join('')}</defs>`;
  const N = {};

  { const a = grad('#ffb3f0', '#c45cf0'), b = grad('#f08cff', '#9b3fe0'); N.gem = def(a, b) + P('M7 4.5h10l4 5L12 21 3 9.5z', a[1], '#7a2aa8') + P('M3 9.5h18L12 21z', b[1], '#7a2aa8') + L('M9 4.5L7.6 9.5 12 21l4.4-11.5L15 4.5', '#7a2aa8', .9) + shine('M7.4 7.2l1-1.4'); }
  // poils de couilles : touffe de poils frisés dorés-bruns
  { const a = grad('#f7c06a', '#b86a24'), b = grad('#ffd98a', '#d68a3a'); N.ore = def(a, b) + P('M4 19.5c-1-3 1-4.5 2.6-5.6-1.8-2.2-.4-4.8 2-5 0-2.6 2.4-4 4.6-3.2 1.4-2 4.6-1.6 5.2.8 2.6.2 3.6 2.8 2.4 4.8 2 1 2.4 3.4.8 4.8 1.2 1.8.6 4-1.4 4.6-1 1.6-3.2 2-4.6 1.2-1.6 1.4-4 1.2-5.2-.2-2.2.6-4.2-.4-5-2.2z', a[1], '#7a3e10', 1.1) + L('M7 15c1.5-1 1-2.6 2.6-3s2.4 1 3.8 0 .6-2.8 2.4-3.2M8.6 18c1.2-.8 2.6-.4 3.6-1.4s2.6-.6 3.6-1.6 1.6-1.8 2.8-1.6', '#7a3e10', 1) + L('M10 8.6c.6-1 1.6-1.4 2.6-1.2', '#fff', 1.2, .8) + P('M16.5 4.5c.6-1.4 2-1.6 2.8-.6', 'none', '#7a3e10', 1); }
  { const a = grad('#ffffff', '#e8dcc0'); N.goutte = def(a) + P('M12 2.5c3.6 4.8 7 8.6 7 12.4a7 7 0 01-14 0c0-3.8 3.4-7.6 7-12.4z', a[1], '#8a7550') + `<path d="M9.2 14.6a3 3 0 002.8 3.4" fill="none" stroke="#ff5fa3" stroke-width="1.6" stroke-linecap="round"/>` + shine('M8.6 12c.3-1.6 1.2-3 2.2-4.2'); }
  { const a = grad('#ffe680', '#f0a412'); N.key = def(a) + C(7.5, 8, 4.6, a[1], '#9a5a00') + C(7.5, 8, 1.6, '#fff8d6') + P('M10.6 11.2l9 9-2 2-1.6-1.6-1.4 1.4-1.6-1.6 1.4-1.4-6-6z', a[1], '#9a5a00') + shine('M5 6.2l1.2-1.2'); }
  { const a = grad('#ffe066', '#f2a516'), b = grad('#d66b3c', '#a8401f'); N.chest = def(a, b) + P('M3 10h18v10H3z', b[1], '#7a2e10') + P('M3 10c0-4 3.5-6 9-6s9 2 9 6z', b[1], '#7a2e10') + P('M3 9.5h18v3H3z', a[1], '#9a5a00') + P('M4.5 4.8h3v15.2h-3zM16.5 4.8h3v15.2h-3z', a[1], '#9a5a00') + P('M10 11h4v4.5h-4z', a[1], '#9a5a00') + C(12, 13, .9, '#7a2e10') + shine('M6 6.4c1.6-.8 3.4-1.2 5-1.3'); }
  { const a = grad('#ffa6cf', '#ff5f9e'), b = grad('#ffe680', '#f0b020'); N.gift = def(a, b) + P('M3.5 10h17v10.5h-17z', a[1], '#b02a62') + P('M2.5 7h19v4h-19z', a[1], '#b02a62') + P('M10.5 7h3v13.5h-3z', b[1], '#9a5a00', .9) + P('M12 7c-2-4-6-4.5-6-2s3 2 6 2c3 0 6 .5 6-2s-4-2-6 2z', b[1], '#9a5a00', .9) + shine('M5 12.5v5'); }
  { const a = grad('#ffe680', '#f2a516'), b = grad('#4a3a2a', '#2a1f18'); N.trophy = def(a, b) + P('M6.5 3.5h11v4.5a5.5 5.5 0 01-11 0z', a[1], '#9a5a00') + L('M6.5 5.5H4a3 3 0 003 4M17.5 5.5H20a3 3 0 01-3 4', '#f2a516', 1.6) + P('M10.5 13h3v3.5h-3z', a[1], '#9a5a00') + P('M7 16.5h10v4.5H7z', b[1], '#1a120c') + P('M12 5.2l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z', '#fff6c2') + shine('M8.6 5v2.6'); }
  { const a = grad('#ffe680', '#f2a516'); N.medal = def(a) + P('M7 2.5h4l2 6H9zM13 2.5h4l-2 6h-4z', '#5aa8ff', '#2a5aa8') + C(12, 15, 6, a[1], '#9a5a00') + P('M12 11.6l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z', '#fff6c2') + shine('M8.6 13.4a3.6 3.6 0 011.6-2'); }
  { const a = grad('#d9ceff', '#a491f0'), b = grad('#ff8fb0', '#f0507e'); N.calendar = def(a, b) + P('M3.5 5.5h17v15h-17z', a[1], '#5a46b0') + P('M3.5 5.5h17v4h-17z', b[1], '#b02a52') + L('M8 3v4M16 3v4', '#5a46b0', 2) + `<g fill="#fff">${[[7, 12.5], [12, 12.5], [17, 12.5], [7, 16.5], [12, 16.5]].map(([x, y]) => `<rect x="${x - 1.6}" y="${y - 1.4}" width="3.2" height="2.8" rx=".8"/>`).join('')}</g>` + `<rect x="15.4" y="15.1" width="3.2" height="2.8" rx=".8" fill="#ffd23f"/>`; }
  { const a = grad('#fff6d6', '#f2d690'), b = grad('#ff7a6a', '#c8382c'); N.scroll = def(a, b) + P('M5 5h14v14H5z', a[1], '#a8803a') + P('M3.5 3.5h17v3h-17zM3.5 17.5h17v3h-17z', b[1], '#8a2018') + L('M8 9.5h8M8 12h8M8 14.5h5', '#a8803a', 1.2) + P('M10 4.2l1-1.2 1 1.2 1-1.2 1 1.2', 'none', '#ffd23f', 1.2); }
  { const a = grad('#ff7a7a', '#d8303a'), b = grad('#ffffff', '#e6eef8'); N.clipboard = def(a, b) + P('M4.5 4.5h15v17h-15z', a[1], '#8a1820') + P('M6.5 7h11v12.5h-11z', b[1], '#8aa0b8', .8) + P('M8.5 2.5h7v3.5h-7z', '#5aa8ff', '#2a5aa8') + L('M8.3 10.5l1.2 1.2 2-2.2M8.3 14.5l1.2 1.2 2-2.2', '#2fbf6b', 1.4) + L('M13 11h3M13 15h3', '#8aa0b8', 1.2); }
  { const a = grad('#ff7a8a', '#d8304a'); N.flag = def(a) + `<ellipse cx="9" cy="20.5" rx="6" ry="1.8" fill="#4fd16b" stroke="#1f8a40" stroke-width="1"/>` + L('M7.5 20.5V3', '#5a6a8a', 2) + P('M8 3.5h11l-3 4 3 4H8z', a[1], '#8a1828') + C(12.5, 7.5, 1.8, '#ffd23f', '#a87000', .8) + shine('M9.5 5h3'); }
  { const a = grad('#ffe680', '#f2a516'); N.ticket = def(a) + P('M3 7.5l14-4 1.2 3.4a2 2 0 001.8 3.2l1.2 3.4-14 4-1.2-3.4a2 2 0 00-1.8-3.2z', a[1], '#9a5a00') + P('M11 8.2l1 2 2.2.2-1.6 1.6.5 2.2-2-1.1-1.9 1.2.4-2.2-1.6-1.5 2.2-.3z', '#fff', '#c8800a', .6) + P('M14 2.5l1.5 1.5 1.8-1.4.4 2.2', 'none', '#ffd23f', 1.2); }
  { const a = grad('#7ac8ff', '#3a7ae8'); N.megaphone = def(a) + P('M4 10h3l9-5v14l-9-5H4z', a[1], '#1f4a9a') + P('M7 14l1.6 5h2.4L9.6 14z', '#9ab8e8', '#1f4a9a') + L('M19 9.5l2-1M19.5 12h2M19 14.5l2 1', '#ffd23f', 1.6); }
  { const a = grad('#5ee0c8', '#20a890'), b = grad('#ffffff', '#e8f4f4'); N.shop = def(a, b) + P('M4.5 11h15v10h-15z', '#e8f0f0', '#3a6a6a') + P('M8.5 14h7v7h-7z', '#7ac8e8', '#2a6a8a') + P('M3 6l2-3.5h14L21 6v3a2.2 2.2 0 01-4.5 0 2.2 2.2 0 01-4.5 0 2.2 2.2 0 01-4.5 0A2.2 2.2 0 013 9z', a[1], '#127a68') + L('M7.5 2.5v6.5M12 2.5v6.5M16.5 2.5v6.5', '#fff', 1.4, .8); }
  { const a = grad('#ffb08a', '#e8704a'); N.bag = def(a) + P('M5.5 8.5c0-3 2.6-5 6.5-5s6.5 2 6.5 5v12.5h-13z', a[1], '#9a3a1a') + P('M8 13h8v5H8z', '#ffd0b8', '#9a3a1a', .9) + L('M9 6.5c0-1.6 1.4-2.4 3-2.4s3 .8 3 2.4', '#9a3a1a', 1.2) + shine('M7.6 10v6'); }
  { const a = grad('#d6ecff', '#7ab0e8'), b = grad('#ffe680', '#e8a010'); N.sword = def(a, b) + P('M19.5 2.5l2 2-10 10-2-2z', a[1], '#2a5aa8') + P('M6.5 12.5l5 5-1.5 1.5-5-5z', b[1], '#8a5000') + P('M7.5 16.5l-4 4 1.5 1.5 4-4z', '#8a5a3a', '#4a2a10') + shine('M18 5l-6 6'); }
  { const a = grad('#d6ecff', '#7ab0e8'), b = grad('#ffe680', '#e8a010'); N.swords = def(a, b) + P('M19.5 2.5l2 2-9.5 9.5-2-2z', a[1], '#2a5aa8') + P('M4.5 2.5l-2 2 9.5 9.5 2-2z', a[1], '#2a5aa8') + P('M6 13l5 5-1.5 1.5-5-5zM18 13l-5 5 1.5 1.5 5-5z', b[1], '#8a5000') + P('M6.5 17l-3.5 3.5 1.2 1.2 3.5-3.5zM17.5 17l3.5 3.5-1.2 1.2-3.5-3.5z', '#8a5a3a', '#4a2a10'); }
  { const a = grad('#8fd0ff', '#3a7ae8'); N.shield = def(a) + P('M12 2.5l8 3v6c0 5-3.4 8.6-8 10.2C7.4 20.1 4 16.5 4 11.5v-6z', a[1], '#1f4a9a') + P('M12 2.5v19.2C7.4 20.1 4 16.5 4 11.5v-6z', '#fff', 'none', 0) .replace('fill="#fff"', 'fill="#fff" fill-opacity=".28"'); }
  { const a = grad('#ff8fa8', '#e83a5e'); N.heart = def(a) + P('M12 20.5S3 15 3 9a4.6 4.6 0 019-1.6A4.6 4.6 0 0121 9c0 6-9 11.5-9 11.5z', a[1], '#9a1a38') + shine('M6.4 8.4a2.4 2.4 0 012-1.8'); }
  { const a = grad('#fff080', '#ffb000'); N.bolt = def(a) + P('M13.5 2.5L5 13.5h6l-1.5 8 9-11.5h-6z', a[1], '#9a5a00') + shine('M11.6 5.4l-3.4 5'); }
  { const a = grad('#fff080', '#ffb000'); N.star = def(a) + P('M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z', a[1], '#9a5a00') + shine('M9.4 9.4l1.4-2.6'); }
  { const a = grad('#fff080', '#f2a516'); N.crown = def(a) + P('M3 8l4.5 4L12 4.5l4.5 7.5L21 8l-2 11H5z', a[1], '#9a5a00') + C(12, 14.5, 1.6, '#ff5f9e') + C(7.5, 15.5, 1.1, '#5ab8ff') + C(16.5, 15.5, 1.1, '#5ab8ff') + C(3, 8, 1.3, '#fff6c2') + C(21, 8, 1.3, '#fff6c2') + C(12, 4.5, 1.3, '#fff6c2'); }
  { const a = grad('#c98a5a', '#8a5030'); N.door = def(a) + P('M5 3h11v18H5z', a[1], '#4a2810') + P('M16 3l3 2v15l-3 1z', '#5a3018', '#4a2810') + C(13.5, 12.5, 1.1, '#ffd23f') + L('M21 12h-3', '#ff5f6e', 1.6) + P('M19.5 10l2 2-2 2', 'none', '#ff5f6e', 1.4); }
  { const a = grad('#8fe0a8', '#2fbf6b'); N.repeat = def(a) + P('M4 11a7 7 0 0112.4-4.5L18 5v5h-5l1.8-1.8A4.6 4.6 0 006.4 11z', a[1], '#1a7a40') + P('M20 13a7 7 0 01-12.4 4.5L6 19v-5h5l-1.8 1.8a4.6 4.6 0 008.4-2.8z', a[1], '#1a7a40'); }
  { const a = grad('#ffd0b0', '#f0a070'), b = grad('#7ac8ff', '#3a7ae8'); N.people = def(a, b) + C(8.5, 7.5, 3.2, a[1], '#9a5a3a') + P('M2.5 20c0-4 2.6-6.5 6-6.5s6 2.5 6 6.5z', b[1], '#1f4a9a') + C(16.5, 8.5, 2.8, a[1], '#9a5a3a') + P('M13.5 13.6c.9-.4 1.9-.6 3-.6 3 0 5 2.2 5 6.5h-5', b[1], '#1f4a9a'); }
  { const a = grad('#ffe680', '#f2a516'); N.coin = def(a) + C(12, 12, 9, a[1], '#9a5a00') + C(12, 12, 6, 'none', '#fff6c2', 1.2) + `<text x="12" y="15.6" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="9.5" fill="#b06a00">Z</text>` + shine('M6.6 9a6 6 0 012.4-2.6'); }
  { const a = grad('#ffffff', '#ffd6e6'); N.home = def(a) + P('M3 11.5L12 3.5l9 8', 'none', '#e8506e', 2.2) + P('M5.5 10v10.5h13V10L12 4.5z', a[1], '#b0405e') + P('M10 14.5h4v6h-4z', '#ff8fb0', '#b0405e', .9); }
  { const a = grad('#c8b6ff', '#8a6ff0'); N.lock = def(a) + L('M8 10.5V7.5a4 4 0 018 0v3', '#5a46b0', 2) + P('M5 10.5h14v10H5z', a[1], '#4a36a0') + C(12, 15.5, 1.6, '#fff'); }
  { const a = grad('#ffd0e8', '#ff8fc8'); N.egg = def(a) + C(8, 18.5, 3.6, '#ffc2d6', '#c0507e') + C(16, 18.5, 3.6, '#ffc2d6', '#c0507e') + P('M9 18V8.5a3 3 0 016 0V18z', '#ffd6e2', '#c0507e') + P('M7.6 8.2C7.6 4.8 9.6 2.6 12 2.6s4.4 2.2 4.4 5.6c0 .9-.6 1.4-1.4 1.4H9c-.8 0-1.4-.5-1.4-1.4z', a[1], '#c0507e') + shine('M10.3 10.5v5'); N.bite = N.egg; }
  Object.assign(I, N);

  /* ---------- régénération de la feuille : contour blanc + traits intérieurs adoucis ---------- */
  // contour « autocollant » : copie blanche épaissie de l'icône, placée derrière
  const halo = (svg) => `<g stroke="#fff" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round" fill="#fff">${svg
    .replace(/<defs>[\s\S]*?<\/defs>/g, '').replace(/<text[\s\S]*?<\/text>/g, '')
    .replace(/stroke="[^"]*"/g, 'stroke="#fff"').replace(/stroke-width="[^"]*"/g, 'stroke-width="3.4"')
    .replace(/fill="(?!none)[^"]*"/g, 'fill="#fff"').replace(/\s(stroke-|fill-|stop-)?opacity="[^"]*"/g, '')}</g>`;
  // anciennes icônes : contour presque noir → violet profond, plus fin
  const soften = (svg) => svg.replace(/#23153f/g, '#4a2f7a').replace(/stroke-width="1\.6"/g, 'stroke-width="1.25"');
  const enc = (svg) => 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29');
  let css = 'x-i{display:inline-block;width:1.15em;height:1.15em;vertical-align:-.22em;background:center/contain no-repeat;flex:none;font-style:normal}x-i.big{width:1.6em;height:1.6em}';
  let vars = ':root{';
  for (const k in I) {
    const body = soften(I[k]);
    const u = `url("${enc('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1.5 -1.5 27 27">' + halo(body) + body + '</svg>')}")`;
    css += `.ic-${k}{background-image:${u}}`; vars += `--ic-${k}:${u};`;
  }
  const st = document.getElementById('icons-css') || document.head.appendChild(document.createElement('style'));
  st.id = 'icons-css'; st.textContent = css + vars + '}';
})(window.G);
