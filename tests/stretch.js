// Когда и почему верёвка растянута: сводка по эпизодам
require('../js/core.js'); require('../js/mech.js'); require('../js/mice.js'); require('../js/beasts.js'); require('../js/chase.js'); require('../js/levels.js'); require('../js/levels2.js'); require('../js/levels3.js'); require('../js/levels4.js'); require('../js/levels5.js');
const pl = +process.argv[2] || 1; let s = 7 + pl; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; const eps = [];
for (const def of LEVELS) for (let run = 0; run < 3; run++) {
  const w = new Core.World(def, pl), inp = Array.from({ length: pl }, () => ({})), cur = {};
  if (run && w.checks.length) { const c = w.checks[run % w.checks.length]; w.cp = { x: c.x, y: c.y }; w.placeAll(); }
  for (let i = 0; i < 7200 && !w.done; i++) {
    if (i % 25 === 0) for (const o of inp) { o.r = R() < .55; o.l = !o.r && R() < .6; o.u = R() < .45; o.d = R() < .15; }
    if (R() < .002) w.switchCat(R() * pl | 0); if (R() < .001) w.toggleHold(R() * pl | 0); if (R() < .0008) w.meow(R() * pl | 0);
    w.step(inp); w.events = [];
    w.ropes.forEach((r, k) => { const on = w.ropeOn(r) && r.L > r.len + 60; if (on) { const d = c => `${(c.x / 48).toFixed(1)},${(c.y / 48).toFixed(1)}${c.ground ? 'G' + (c.ground.kind || '') : 'a'}${c.grip ? 'g' : ''}${c.wall ? 'W' + c.wall : ''}${c.bot ? 'b' : ''}`; if (!cur[k]) { cur[k] = { lv: def.id, t: w.time.toFixed(1), n: 0, max: 0, a: d(w.cats[r.a]), b: d(w.cats[r.b]), len: r.len | 0, pts: r.pts.map(p => (p.x / 48).toFixed(1) + ',' + (p.y / 48).toFixed(1)).join(' ') }; eps.push(cur[k]); } cur[k].n++; cur[k].max = Math.max(cur[k].max, r.L - r.len | 0); } else cur[k] = null; });
  }
}
eps.sort((a, b) => b.n - a.n); console.log('игроков', pl, 'эпизодов', eps.length); for (const e of eps.slice(0, 9)) console.log(JSON.stringify(e));
