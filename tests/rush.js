// Можно ли проскочить загадку, не решив её? Бежим вправо, прыгаем где попало и смотрим, докуда добрались.  node tests/rush.js [номер уровня]
require('../js/core.js'); require('../js/mech.js'); require('../js/mice.js'); require('../js/beasts.js'); require('../js/chase.js'); require('../js/levels.js'); require('../js/levels2.js'); require('../js/levels3.js'); require('../js/levels4.js'); require('../js/levels5.js');
const only = +process.argv[2] || 0;
LEVELS.forEach((def, li) => { if (!def.set || (only && li + 1 !== only)) return; const far = [], won = []; const why = {};
  for (let run = 0; run < 12; run++) { let s = 31 + run * 977; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, w = new Core.World(def, run % 4 + 1), inp = w.players.map(() => ({})); let mx = 0;
    for (let i = 0; i < 120 * 90 && !w.done; i++) { if (i % 18 === 0) for (const o of inp) { o.r = R() < .82; o.l = !o.r && R() < .7; o.u = R() < .5; o.d = 0; } if (R() < .0006) w.meow(R() * w.players.length | 0); w.step(inp); w.events = []; for (const c of w.cats) if (c.state === 'alive') mx = Math.max(mx, c.x / 48); }
    far.push(+mx.toFixed(0)); if (w.done) won.push(w.time.toFixed(0) + 'с/' + w.players.length); }
  console.log(`${li + 1} ${def.name}: дальше всего ${far.join(' ')} из ${def.w}; пройден наугад ${won.length}/12 ${won.join(' ')}`); });
