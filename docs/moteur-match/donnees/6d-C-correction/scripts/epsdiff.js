// Épisodes de saut (sondes SK) présents dans une série et pas dans l'autre : node epsdiff.js <dir> <tagA> <tagB>
const fs = require('fs'), [D, A, B] = process.argv.slice(2);
for (const s of [21, 22, 24]) {
  const L = (t) => new Map(JSON.parse(fs.readFileSync(`${D}/${t}${s}.json`, 'utf8')).skC.filter((x) => !x.cut).map((g) => [g.gid, g]));
  const a = L(A), b = L(B);
  for (const [gid, ga] of a) { const gb = b.get(gid); if (!gb) continue;
    const k = (e) => `${e.ph}@${(+e.rel ?? +e.t).toFixed?.(3)}`;
    const ka = ga.eps.map((e) => JSON.stringify(e)), kb = gb.eps.map((e) => JSON.stringify(e));
    const onlyA = ga.eps.filter((e, i) => !kb.includes(ka[i])), onlyB = gb.eps.filter((e, i) => !ka.includes(kb[i]));
    if (onlyA.length || onlyB.length) console.log(s, ga.pid, ga.move, gid, '\n  ' + A + ': ' + JSON.stringify(onlyA) + '\n  ' + B + ': ' + JSON.stringify(onlyB));
  }
}
