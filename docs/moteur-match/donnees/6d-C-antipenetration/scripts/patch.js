// ancien = code de la page (d7c5039) ; d6 = d6ff7b9 (*_base.js) ; nouveau<n> = match3d_new.js, rechargé quand <n> change
module.exports.PATCH = async (v) => {
  const w = window; const N = v.startsWith('nouveau'), H = N ? '__evMn' : '__evMb'; if (N) { if (w.__nv !== v) { await import('/js/ui/match3d_new.js?v=' + v); w.__nv = v; } } else if (v === 'd6') await import('/js/ui/match3d_base.js'); const A0 = await import(N ? '/js/ui/animSync.js' : '/js/ui/animSync_base.js');
  w.__o2 ||= (() => { const V = w.__view.r3d.constructor.prototype, P0 = [...w.__view.r3d.players.values()][0].p3, D = w.__view.disp6.constructor.prototype, P = []; let pr = Object.getPrototypeOf(P0); while (pr && pr !== Object.prototype) { P.push(pr); pr = Object.getPrototypeOf(pr); }
    const sn = (x) => Object.getOwnPropertyDescriptors(x); return { D, V, P, s: { D: sn(D), V: sn(V), P: P.map(sn) } }; })();
  const o = w.__o2, put = (x, d) => { for (const k in d) if (k !== 'constructor') Object.defineProperty(x, k, d[k]); };
  put(o.D, o.s.D); put(o.V, o.s.V); o.P.forEach((x, i) => put(x, o.s.P[i]));
  if (v !== 'd6' && !N) return v + ' (code de la page)';
  if (!N) put(o.D, Object.getOwnPropertyDescriptors(A0.DisplayBuffer.prototype)); put(o.V, Object.getOwnPropertyDescriptors(w[H](o.V.constructor.name).prototype)); o.P.forEach((x) => put(x, Object.getOwnPropertyDescriptors(w[H](x.constructor.name).prototype)));
  return v + ' ' + [o.V.constructor.name, ...o.P.map((x) => x.constructor.name)].join();
};

