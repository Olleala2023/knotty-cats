// Случайные нажатия во всех режимах: ищем падения, NaN и порванную верёвку.  node tests/fuzz.js
require('../js/core.js'); require('../js/mech.js'); require('../js/mice.js'); require('../js/beasts.js'); require('../js/chase.js'); require('../js/levels.js'); require('../js/levels2.js'); require('../js/levels3.js'); require('../js/levels4.js'); require('../js/levels5.js');
const ONLY = +process.argv[2] || 0; // можно указать одно число игроков: node tests/fuzz.js 2
let s = 7 + ONLY; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; let bad = 0, stretch = 0, inside = 0, steps = 0;
for (const [li, def] of LEVELS.entries()) for (let pl = ONLY || 1; pl <= (ONLY || 4); pl++) for (let run = 0; run < 3; run++) {
  const w = new Core.World(def, pl), inp = Array.from({ length: pl }, () => ({}));
  if (run && w.checks.length) { const c = w.checks[run % w.checks.length]; w.cp = { x: c.x, y: c.y }; w.placeAll(); }
  try { for (let i = 0; i < 120 * 60 && !w.done; i++, steps++) {
    if (i % 25 === 0) for (const o of inp) { o.r = R() < .55; o.l = !o.r && R() < .6; o.u = R() < .45; o.d = R() < .15; }
    if (R() < .002) w.switchCat(R() * pl | 0); if (R() < .001) w.toggleHold(R() * pl | 0); if (R() < .0008) w.meow(R() * pl | 0);
    w.step(inp); w.events = [];
    for (const c of w.cats) { if (![c.x, c.y, c.vx, c.vy].every(Number.isFinite)) throw Error('NaN'); if (c.state === 'alive' && w.solid(Math.floor(c.x / 48), Math.floor(c.y / 48))) inside++; }
    for (const r of w.ropes) if (w.ropeOn(r) && r.L > r.len + 60) stretch++;
  } } catch (e) { bad++; console.log('СБОЙ', def.name, pl, run, e.stack.split('\n').slice(0, 3).join(' ')); }
}
console.log(`шагов ${steps}, падений ${bad}, верёвка растянута >60px: ${(stretch / steps * 100).toFixed(2)}% шагов, кот внутри стены: ${(inside / steps * 100).toFixed(3)}%`); process.exit(bad ? 1 : 0);
