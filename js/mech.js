// Механизмы для уровней-загадок: провода, весы, колёса, лифты, колокольчики, цветные блоки, лучи.
// Источники (кнопки, колёса, мелодии, весы) подают сигнал в канал ch, устройства (решётки, ветер, лучи, лифты) его слушают.
(function (G) {
'use strict';
const { T, World, clamp } = G.Core, c = v => v * T, W = World.prototype;

W.initMech = function (b) {
  this.phase = this.cpPhase = 0; // какой цвет блоков сейчас твёрдый: 0 бирюзовый, 1 коралловый
  this.scales = b.scales.map(k => { const pan = (x, w) => ({ kind: 'mover', sc: null, ax: c(x), ay: c(k.y), bx: c(x), by: c(k.y), x: c(x), y: c(k.y), w: c(w), h: 20, dx: 0, dy: 0, vx: 0, vy: 0 });
    const s = { a: pan(k.x, k.w), b: pan(k.x2, k.w2 || k.w), y: c(k.y), R: c(k.R || 1.5), m: k.m || 1, d: 0, v: 0, ch: k.ch, on: false, wa: 0, wb: 0 }; s.a.sc = s.b.sc = s; this.movers.push(s.a, s.b); return s; });
  this.wheels = b.wheels.map(k => ({ x: c(k.x + .5), y: c(k.y), ch: k.ch, on: false, a: 0, by: null, mouse: !!k.mouse, chL: k.chL, chR: k.chR }));
  for (const w of this.wheels) if (w.chL) { w.L = { ch: w.chL, x: w.x - 14, y: w.y, on: false }; w.R = { ch: w.chR, x: w.x + 14, y: w.y, on: false }; } // мышиное колесо с двумя проводами: влево и вправо
  this.blocks = b.blocks.map(k => ({ kind: 'block', x: c(k.x), y: c(k.y), w: c(k.w || 1), h: c(k.h || 1), c: k.c, on: k.c === 0, f: k.c === 0 ? 1 : 0, dx: 0, dy: 0, vx: 0, vy: 0 }));
  this.tunes = b.tunes.map(k => ({ seq: k.seq, ch: k.ch, pos: 0, on: false, bad: 0 }));
  this.bells = b.bells.map(k => ({ x: c(k.x + .5), y: c(k.y + .5), c: k.c || 0, tune: k.tune, near: false, a: 0 }));
  this.notes = b.notes.map(k => ({ x: c(k.x), y: c(k.y), show: k.show, lamp: k.lamp, tune: k.tune, k: k.lamp ? 0 : 1 }));
  this.beams = b.beams.map(k => ({ x: c(k.x), y: c(k.y), dx: k.dir === 'l' ? -1 : k.dir === 'r' ? 1 : 0, dy: k.dir === 'd' ? 1 : k.dir === 'u' ? -1 : 0, ch: k.ch, inv: k.inv !== false, T: k.T, duty: k.duty || .5, ph: k.ph || 0, on: true, len: 0 }));
  this.hints = b.hints;
  this.src = {}; for (const s of [...this.buttons, ...this.wheels, ...this.tunes, ...this.scales, ...this.wheels.flatMap(w => w.L ? [w.L, w.R] : [])]) if (s.ch) (this.src[s.ch] ||= []).push(s);
  this.initMice(b); this.initBeasts(b); this.initChase(b);
};
// 'a|b' — сработает любой канал; внутри канала должны быть включены все источники
W.signal = function (ch) { return ch.split('|').some(k => { const s = this.src[k]; return !!s && s.every(q => q.on); }); };

W.weightOn = function (pan) {
  let n = 0; const base = g => { for (let i = 0; g && i < 5; i++) { if (g === pan) return true; g = g.kind === 'cat' ? g.ground : g.kind === 'crate' ? g.on : null; } return false; };
  for (const q of this.cats) if (q.state === 'alive' && q.ground && (base(q.ground) || (!q.ground.kind && q.x > pan.x && q.x < pan.x + pan.w && Math.abs(q.y + q.hh - pan.y) < 6))) n++; // чаша легла на дно вровень с полом — кот всё равно давит
  for (const k of this.crates) if (!k.dead && k.on === pan) n += k.wt;
  for (const m of this.mice) if (m.base === pan && m.st !== 'poof' && m.st !== 'gone') n++; // мышь весит как кот
  return n;
};
W.ride = function (m, nx, ny, dt) { // сдвинуть платформу вместе с пассажирами
  m.dx = nx - m.x; m.dy = ny - m.y; m.vx = m.dx / dt; m.vy = m.dy / dt; const r = this.cats.filter(q => q.state === 'alive' && q.ground === m); m.x = nx; m.y = ny; for (const q of r) { q.y += m.dy; q.gvx = m.vx; }
};
W.stepMech = function (dt) {
  for (const s of this.scales) {
    s.wa = this.weightOn(s.a); s.wb = this.weightOn(s.b); const df = s.wa - s.wb, goal = Math.sign(df) * s.R, v = clamp((goal - s.d) * 6, -1, 1) * Math.min(150, 34 + 36 * Math.abs(df)) * s.m;
    s.v += (v - s.v) * Math.min(1, dt * 7); s.d = clamp(s.d + s.v * dt, -s.R, s.R); this.ride(s.a, s.a.x, s.y + s.d, dt); this.ride(s.b, s.b.x, s.y - s.d, dt); s.on = s.d > s.R * .85;
  }
  for (const w of this.wheels) { if (w.mouse) { w.v = (w.v || 0) + ((w.on ? 11 : 0) - (w.v || 0)) * Math.min(1, dt * 4); w.a += w.v * dt * (w.dir || 1); continue; } const q = this.cats.find(q => q.state === 'alive' && q.ground && q.grip && Math.abs(q.x - w.x) < 34 && Math.abs(q.y + q.hh - w.y) < 8); if (!q !== !w.by) this.emit(q ? 'wheel' : 'wheelOff', { x: w.x, y: w.y }); w.by = q || null; w.on = !!q; w.v = (w.v || 0) + ((q ? 9 : 0) - (w.v || 0)) * Math.min(1, dt * 4); w.a += w.v * dt * (q ? q.face : 1); }
  for (const m of this.movers) if (m.ch) { // лифт: пока есть сигнал — едет, без сигнала медленно возвращается
    if (m.auto && this.signal(m.auto)) { m.wait = (m.wait || 0) - dt; if (m.k >= 1 && m.goal) { m.goal = 0; m.wait = 1.4; } else if (m.k <= 0 && !m.goal) { m.goal = 1; m.wait = 1.4; } if (m.wait > 0) { this.ride(m, m.x, m.y, dt); continue; } } else m.goal = this.signal(m.ch) ? 1 : 0;
    m.k = clamp(m.k + (m.goal ? 1 : -.6) * dt / m.T, 0, 1); const e = m.k * m.k * (3 - 2 * m.k); this.ride(m, m.ax + (m.bx - m.ax) * e, m.ay + (m.by - m.ay) * e, dt);
  }
  for (const w of this.winds) if (w.ch) w.on = this.signal(w.ch);
  for (const b of this.bells) {
    if (b.a > 0) b.a = Math.max(0, b.a - dt * 1.6); let d = 1e9, by = null; for (const q of this.cats) if (q.state === 'alive' && !q.bot && !q.quiet) { const e = Math.hypot(q.x - b.x, q.y - b.y); if (e < d) { d = e; by = q; } } // боты в колокольчики не звонят, чтобы не путать игрока
    if (d < 36 && !b.near) { b.near = by; this.ring(b); } else if (b.near && d > 58 && ((b.near.ground && b.near.ground.kind !== 'cat') || b.near.state !== 'alive')) b.near = false; // один прыжок — один звонок
  }
  for (const t of this.tunes) if (t.bad > 0) t.bad -= dt;
  for (const k of this.blocks) {
    const want = this.phase === k.c;
    if (!want) k.on = false; else if (!k.on && ![...this.cats.filter(q => q.state === 'alive'), ...this.crates.filter(q => !q.dead).map(q => ({ x: q.x + q.w / 2, y: q.y + q.h / 2, hw: q.w / 2, hh: q.h / 2 }))].some(q => q.x + q.hw > k.x + 1 && q.x - q.hw < k.x + k.w - 1 && q.y + q.hh > k.y + 1 && q.y - q.hh < k.y + k.h - 1)) k.on = true; // внутри кота блок не затвердеет
    k.f += ((k.on ? 1 : 0) - k.f) * Math.min(1, dt * 12);
  }
  for (const n of this.notes) if (n.lamp) n.k += ((this.signal(n.lamp) ? 1 : 0) - n.k) * Math.min(1, dt * (this.signal(n.lamp) ? 4 : 1.2));
  for (const b of this.beams) { const p = b.T ? ((this.time / b.T + b.ph) % 1 + 1) % 1 : 0, was = b.on; b.on = !(b.ch && this.signal(b.ch) === b.inv) && (!b.T || p < b.duty); b.warn = b.T && p > .82; b.len = this.cast(b); if (was !== b.on && b.ch) this.emit('beam', { x: b.x, y: b.y, on: b.on }); }
  this.stepMice(dt); this.stepBeasts(dt); this.stepChase(dt);
};
W.cast = function (b) { // луч упирается в стену, ящик, решётку или цветной блок
  let L = 0; const max = Math.max(this.W, this.H) * T;
  while (L < max) { const x = Math.floor((b.x + b.dx * (L + 1)) / T), y = Math.floor((b.y + b.dy * (L + 1)) / T); if (y >= this.H || this.solid(x, y)) break; const n = b.dx > 0 ? (x + 1) * T - b.x : b.dx < 0 ? b.x - x * T : b.dy > 0 ? (y + 1) * T - b.y : b.y - y * T; L = Math.max(L + .01, n); }
  for (const k of this._boxes) { if (b.dx ? b.y > k.y && b.y < k.y + k.h : b.x > k.x && b.x < k.x + k.w) { const d = b.dx > 0 ? k.x - b.x : b.dx < 0 ? b.x - k.x - k.w : b.dy > 0 ? k.y - b.y : b.y - k.y - k.h; if (d > -k.w && d < L) L = Math.max(0, d); } }
  return L;
};
W.beamHit = function (x, y, m) { for (const b of this.beams) if (b.on) { const a = (x - b.x) * b.dx + (y - b.y) * b.dy, p = Math.abs((x - b.x) * b.dy - (y - b.y) * b.dx); if (a > -m && a < b.len + m && p < m) return b; } return null; };
W.ring = function (b) {
  b.a = 1;
  if (b.tune === undefined) { this.phase ^= 1; this.emit('toggle', { x: b.x, y: b.y, c: this.phase }); return; }
  const t = this.tunes[b.tune]; this.emit('bell', { x: b.x, y: b.y, c: b.c }); if (t.on) return;
  if (b.c === t.seq[t.pos]) { if (++t.pos === t.seq.length) { t.on = true; this.addScore(100, b.x, b.y - 20, 'мелодия!'); this.emit('tune', { x: b.x, y: b.y }); } }
  else { t.pos = b.c === t.seq[0] ? 1 : 0; t.bad = .6; this.emit('wrong', { x: b.x, y: b.y }); }
};
W.resetMech = function () { this.phase = this.cpPhase; for (const t of this.tunes) if (!t.on) t.pos = 0; for (const q of this.cats) q.sit = false; this.resetMice(); this.resetBeasts(); this.resetChase(); };
// кот привязан к тому, кто сидит на месте: дальше ему не уйти, и это не «застрял»
W.tethered = function (q) { for (const d of [-1, 1]) for (let i = q.id; ; i += d) { const r = this.ropes[d > 0 ? i : i - 1]; if (!r || !this.ropeOn(r) || r.L < r.len - 26) break; if (this.cats[i + d].sit || this.cats[i + d].stay) return true; } return false; };
W.hintFor = function (x, y) { if (this.lv.hintsY) { const k = this.lv.hintsY.find(k => y >= c(k.y)); return k && k.text; } const h = this.hints.find(h => x >= c(h.x0) && x < c(h.x1)); return h && h.text; };
})(typeof window !== 'undefined' ? window : globalThis);
