// Remplace les prototypes de l'affichage par ceux de 'ancien' (d6ff7b9 : fichiers *_base.js) ou 'nouveau' (d7c5039) dans la page du laboratoire.
module.exports.PATCH = async (v) => {
  const w = window; await import('/js/ui/animSync_base.js'); await import('/js/ui/match3d_base.js'); const A0 = await import('/js/ui/animSync_base.js');
  w.__o2 ||= (() => { const V = w.__view.r3d.constructor.prototype, P0 = [...w.__view.r3d.players.values()][0].p3, D = w.__view.disp6.constructor.prototype, P = []; let pr = Object.getPrototypeOf(P0); while (pr && pr !== Object.prototype) { P.push(pr); pr = Object.getPrototypeOf(pr); }
    const sn = (x) => Object.getOwnPropertyDescriptors(x); return { D, V, P, s: { D: sn(D), V: sn(V), P: P.map(sn) } }; })();
  const o = w.__o2, put = (x, d) => { for (const k in d) if (k !== 'constructor') Object.defineProperty(x, k, d[k]); };
  put(o.D, o.s.D); put(o.V, o.s.V); o.P.forEach((x, i) => put(x, o.s.P[i]));
  if (v !== 'ancien') return v + ' (code de la page)';
  put(o.D, Object.getOwnPropertyDescriptors(A0.DisplayBuffer.prototype)); put(o.V, Object.getOwnPropertyDescriptors(w.__evMb(o.V.constructor.name).prototype)); o.P.forEach((x) => put(x, Object.getOwnPropertyDescriptors(w.__evMb(x.constructor.name).prototype)));
  return 'ancien ' + [o.V.constructor.name, ...o.P.map((x) => x.constructor.name)].join();
};
