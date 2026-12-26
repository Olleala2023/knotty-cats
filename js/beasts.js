// Звери и машины: пёс, сова, ёж; клубок (длина верёвки), робот-пылесос, вода, плоты.
// Пёс бегает в пределах цепи к ближайшему коту, даже если тот сидит на полке. Боится пылесоса, за косточкой (сигнал ch) никого не трогает.
// Сова ловит тех, кто шевелится под её взглядом: замри или спрячься под крышу. Ёж колется всегда, но верёвка сворачивает его в клубок, и его можно катить.
(function (G) {
'use strict';
const { T, World, clamp } = G.Core, c = v => v * T, W = World.prototype, sg = Math.sign, hyp = Math.hypot;

W.initBeasts = function (b) {
  this.cpRope = this.rope;
  this.spools = b.spools.map(k => ({ x: c(k.x + .5), y: c(k.y + .5), len: c(k.len), a: 0 }));
  this.waters = b.waters.map(k => ({ x: c(k.x), w: c(k.w), lo: c(k.y), hi: c(k.y2 ?? k.y), y: c(k.y), bed: c(k.bed ?? k.y + 1), ch: k.ch, flow: !!k.flow, T: k.T || 2.6, k: 0 })); // flow — течение вправо, несёт клубок; y — обычный уровень, y2 — уровень по сигналу, bed — дно
  const deck = (k, o) => { const m = { kind: 'mover', ax: c(k.x), bx: c(k.x), x: c(k.x), w: c(k.w), h: 20, dx: 0, dy: 0, vx: 0, vy: 0, ...o }; m.ay = m.by = m.y; this.movers.push(m); return m; };
  this.robots = b.robots.map(k => deck({ w: 3.4, ...k }, { robot: true, y: c(k.y) - 28, hx: c(k.x), x0: c(k.r[0]), x1: c(k.r[1] - (k.w || 3.4)), v: 0, face: 1, near: 0 }));
  this.rafts = b.rafts.map(k => { const q = this.waters[k.water || 0]; return deck(k, { raft: q, y: q.y - 12 }); });
  this.dogs = b.dogs.map(k => ({ x: c(k.x), y: c(k.y) - 19, hx: c(k.x), hy: c(k.y) - 19, x0: c(k.r[0]), x1: c(k.r[1]), hw: 24, hh: 19, vx: 0, vy: 0, dir: k.dir || -1, st: 'idle', tgt: null, a: 0, cool: 0, ch: k.ch, v: k.v || 235 }));
  this.owls = b.owls.map(k => ({ x: c(k.x + .5), y: c(k.y + .5), x0: c(k.r[0]), x1: c(k.r[1]), y1: c(k.y1), T: k.T, open: k.open || .42, ph: k.ph || 0, ch: k.ch, st: 'shut', lid: 0, look: 0 }));
  this.hogs = b.hogs.map(k => ({ x: c(k.x), y: c(k.y) - 14, hx: c(k.x), hy: c(k.y) - 14, x0: c(Math.min(k.x, k.x2)), x1: c(Math.max(k.x, k.x2)), hw: 17, hh: 14, vx: 0, vy: 0, dir: 1, st: 'walk', t: 0, a: 0, rot: 0, away: 0 }));
};
W.resetBeasts = function () {
  if (!this.dogs) return; this.rope = this.cpRope; for (const r of this.ropes) r.len = this.rope;
  for (const m of this.robots) { m.x = m.hx; m.v = 0; }
  for (const d of this.dogs) { d.x = d.hx; d.y = d.hy; d.vx = d.vy = 0; d.tgt = null; d.st = 'idle'; }
  for (const h of this.hogs) if (h.st !== 'nest') this.hogHome(h);
  for (const q of this.cats) q.spot = 0;
};
W.hogHome = function (h) { h.x = h.hx; h.y = h.hy; h.vx = h.vy = 0; h.st = 'walk'; h.away = 0; };
W.waterAt = function (x) { return this.waters.find(q => x > q.x && x < q.x + q.w); };

// Сова: видит ли кота. Крыша, полка или ящик над головой прячут
W.owlSees = function (o, q) {
  if (q.x < o.x0 || q.x > o.x1 || q.y < o.y || q.y > o.y1) return false; const x = Math.floor(q.x / T);
  for (let y = Math.floor((q.y - q.hh) / T); y > Math.floor(o.y / T); y--) if (this.tile(x, y)) return false;
  return !this._boxes.some(k => q.x > k.x && q.x < k.x + k.w && k.y + k.h < q.y && k.y > o.y);
};
W.owlFear = function (q) { return this.owls.some(o => (o.st === 'open' || o.st === 'warn') && this.owlSees(o, q)); }; // боты замирают сами
W.dogSees = function (d, q) {
  if (q.state !== 'alive' || q.x < d.x0 - c(2.2) || q.x > d.x1 + c(2.2) || q.y < d.y - c(4.8) || q.y > d.y + c(1)) return false;
  if (Math.abs(q.y - d.y) > T) return true; const a = Math.min(q.x, d.x), b = Math.max(q.x, d.x), y = Math.floor(d.y / T);
  for (let x = Math.floor(a / T); x <= Math.floor(b / T); x++) if (this.solid(x, y)) return false;
  return !this._boxes.some(k => k.x + k.w > a && k.x < b && d.y > k.y && d.y < k.y + k.h);
};
W.beastsOn = function (b, list) { if (b.hog) return b.nest ? 1 : 0; return list.filter(m => m.x > b.x - 8 && m.x < b.x + b.w + 8 && Math.abs(m.y + m.hh - b.y) < 20 && m.st !== 'walk').length; };

W.stepBeasts = function (dt) {
  const people = this.cats.filter(q => q.state === 'alive' && !q.bot);
  for (const s of this.spools) { if (s.a > 0) s.a -= dt; if (this.rope !== s.len) for (const o of people) if (hyp(o.x - s.x, o.y - s.y) < 38) { this.emit('spool', { x: s.x, y: s.y, up: s.len > this.rope }); this.rope = s.len; s.a = 1; break; } }
  for (const q of this.waters) if (q.ch) { q.k = clamp(q.k + (this.signal(q.ch) ? 1 : -.6) * dt / q.T, 0, 1); const e = q.k * q.k * (3 - 2 * q.k); q.y = q.lo + (q.hi - q.lo) * e; }
  for (const m of this.rafts) this.ride(m, m.x, Math.min(m.raft.y - 12, m.raft.bed - 20), dt);
  for (const m of this.robots) { // едет, куда жмёт кот, который в него вцепился
    const q = this.cats.find(q => q.state === 'alive' && q.ground === m && q.grip && q.dir), aboard = o => o.ground === m; let go = q ? q.dir * 185 : 0;
    if (go) for (const r of this.ropes) if (this.ropeOn(r) && r.L > r.len - 3) { const a = this.cats[r.a], b = this.cats[r.b]; if (aboard(a) === aboard(b)) continue; const o = aboard(a) ? b : a; if (o.grip && (aboard(a) ? r.dax : r.dbx) * go < 0) go = 0; } // сидящего на берегу верёвкой не утащить
    m.v += (go - m.v) * Math.min(1, dt * 7); let nx = clamp(m.x + m.v * dt, m.x0, m.x1); const d = sg(nx - m.x);
    if (d && (this._boxes.some(k => nx + m.w > k.x && nx < k.x + k.w && m.y + 24 > k.y && m.y + 6 < k.y + k.h && (k.x + k.w / 2 - m.x - m.w / 2) * d > 0) || this.dogs.some(k => Math.abs(k.y - m.y) < T && nx + m.w > k.x - 26 && nx < k.x + 26 && (k.x - m.x - m.w / 2) * d > 0))) nx = m.x;
    if (nx === m.x) m.v = 0; else m.face = d; const on = Math.abs(m.v) > 20; if (on !== m.on) { m.on = on; this.emit('robot', { x: m.x + m.w / 2, y: m.y, on }); } this.ride(m, nx, m.y, dt);
  }
  for (const o of this.owls) {
    const p = o.T ? ((this.time / o.T + o.ph) % 1 + 1) % 1 : 0, was = o.st; o.st = o.ch && this.signal(o.ch) ? 'sleep' : !o.T || p < o.open ? 'open' : (1 - p) * o.T < .75 ? 'warn' : 'shut';
    if (was !== o.st && (o.st === 'warn' || (o.st === 'open' && !o.T))) this.emit('hoot', { x: o.x, y: o.y }); o.t = was === o.st ? (o.t || 0) + dt : 0;
    if (o.st === 'open' && o.t > .22 && !this.homing) for (const q of people) if (!(q.inv > 0) && this.owlSees(o, q)) { o.look = q.x; if (hyp(q.vx - (q.ground ? q.gvx : 0), q.ground ? 0 : q.vy) > 55) { q.spot = (q.spot || 0) + dt * 2; if (q.spot > .28) { q.spot = 0; this.emit('swoop', { x: q.x, y: q.y, fx: o.x, fy: o.y }); this.kill(q, 'owl'); } } }
  }
  for (const q of this.cats) if (q.spot > 0) q.spot = Math.max(0, q.spot - dt);
  const boxes = this._boxes;
  for (const d of this.dogs) {
    d.a += Math.abs(d.vx) * dt * .07; if (d.cool > 0) d.cool -= dt; const calm = d.ch && this.signal(d.ch); let want = 0, run = d.v;
    const bot = this.robots.find(m => Math.abs(m.y + 9 - d.y) < T && Math.abs(m.x + m.w / 2 - d.x) < m.w / 2 + c(3.4));
    if (calm) { if (d.st !== 'bone') this.emit('bone', { x: d.x, y: d.y }); d.st = 'bone'; d.tgt = null; }
    else if (bot) { if (d.st !== 'scare') this.emit('whine', { x: d.x, y: d.y }); d.st = 'scare'; d.tgt = null; want = d.x > bot.x + bot.w / 2 ? 1 : -1; run = 260; }
    else if (d.cool <= 0) {
      const far = q => hyp(q.x - d.x, q.y - d.y), see = this.cats.filter(q => this.dogSees(d, q)).sort((a, b) => far(a) - far(b)), near = see[0];
      if (!d.tgt || !see.includes(d.tgt) || far(near) < far(d.tgt) * .75) { if (near && !d.tgt) this.emit('woof', { x: d.x, y: d.y }); d.tgt = near || null; }
      const h = (d.tgt ? d.tgt.x : d.hx) - d.x; if (Math.abs(h) > 9) want = sg(h); d.st = d.tgt ? 'run' : 'idle'; if (!d.tgt) run = 110;
      if (d.tgt && d.vy === 0 && Math.abs(h) < T * 1.2 && d.y - d.tgt.y > T * .9 && d.y - d.tgt.y < c(3.2)) { d.vy = -520; this.emit('woof', { x: d.x, y: d.y }); }
    }
    if (want) d.dir = want; if ((want > 0 && d.x >= d.x1) || (want < 0 && d.x <= d.x0)) { want = 0; d.vx = 0; } // цепь кончилась
    d.vx += (want * run - d.vx) * Math.min(1, dt * 8); const hit = this.moveX(d, d.vx * dt); if (hit) d.vx = 0; d.x = clamp(d.x, d.x0, d.x1);
    d.vy = Math.min(900, d.vy + this.g * dt); if (this.moveY(d, d.vy * dt)) d.vy = 0;
    if ((d.st === 'run' || d.st === 'idle') && !this.homing) for (const o of people) if (!(o.inv > 0) && Math.abs(o.x - d.x) < d.hw + 13 && Math.abs(o.y - d.y) < d.hh + o.hh - 4) { this.kill(o, 'dog'); d.cool = .8; d.tgt = null; d.st = 'idle'; }
  }
  for (const h of this.hogs) {
    const roll = h.st === 'ball' || h.st === 'nest';
    if (h.st === 'nest') { h.x += (h.nx - h.x) * Math.min(1, dt * 8); h.rot += h.vx * dt * .06; h.vx *= 1 - dt * 5; continue; }
    if (h.st === 'ball') {
      if ((h.t -= dt) <= 0 && Math.abs(h.vx) < 30) { h.st = 'walk'; h.vx = 0; h.x0 = Math.max(0, h.x - c(1.2)); h.x1 = h.x + c(1.2); this.emit('hog', { x: h.x, y: h.y }); }
      for (const o of people) if (o.ground && Math.abs(o.x - h.x) < 35 && Math.abs(o.y - h.y) < 28) { const d = sg(h.x - o.x) || 1; if (o.vx * d > 40 && h.vx * d < o.vx * d * 1.2) { if (Math.abs(h.vx) < 40) this.emit('kick', { x: h.x, y: h.y }); h.vx = o.vx * 1.2; h.t = Math.max(h.t, 5); } }
      for (const m of this.robots) if (h.x > m.x - 20 && h.x < m.x + m.w + 20 && Math.abs(h.y - m.y - 12) < 26 && m.on) h.vx = m.face * 240;
      const nest = this.buttons.find(b => b.hog && !b.on && Math.abs(h.x - b.x - b.w / 2) < b.w / 2 && Math.abs(h.y + h.hh - b.y) < 12); if (nest) { h.st = 'nest'; nest.nest = true; h.nx = nest.x + nest.w / 2; this.addScore(100, h.x, h.y - 20, 'в лунку!'); this.emit('nest', { x: h.x, y: h.y }); continue; }
      h.vx *= 1 - dt * 1.05;
    } else {
      if (h.x >= h.x1) h.dir = -1; else if (h.x <= h.x0) h.dir = 1; if (h.vy === 0 && !this.groundBelow(h.x + h.dir * 24, h.y, 1)) h.dir *= -1; h.vx = h.dir * 48; h.a += dt * 7;
      const r = this.ropeHit(h.x, h.y - 2, 17); if (r && r.L > Math.min(r.len, 205) * .3) this.curl(h, 0); else if (!this.homing) for (const o of people) if (!(o.inv > 0) && Math.abs(o.x - h.x) < 29 && Math.abs(o.y - h.y) < 27) { this.kill(o, 'hog'); break; }
      for (const q of this.hogs) if (q !== h && q.st === 'ball' && Math.abs(q.vx) > 60 && hyp(q.x - h.x, q.y - h.y) < 34) { this.curl(h, q.vx); q.vx *= .3; break; } // клубок сбивает другого ежа
      h.away = Math.abs(h.x - h.hx) > c(6) && !this.cats.some(q => Math.abs(q.x - h.x) < c(7)) ? h.away + dt : 0; if (h.away > 8) { this.emit('pop', { x: h.x, y: h.y }); this.hogHome(h); }
    }
    this._boxes = boxes; const hit = this.moveX(h, h.vx * dt); if (hit) { if (h.st === 'ball') h.vx *= -.5; else h.dir = -hit.d; }
    h.vy = Math.min(900, h.vy + this.g * dt); const v = h.vy; if (this.moveY(h, h.vy * dt)) h.vy = h.st === 'ball' && v > 260 ? -v * .3 : 0;
    const q = this.waterAt(h.x); if (q && h.y > q.y - 13) { if (h.vy > 120) this.emit('splash', { x: h.x, y: q.y }); this.moveY(h, Math.max(-3, q.y - 12.4 - h.y)); h.vy = 0; if (q.flow && h.vx < 130) h.vx += 260 * dt; if (h.st === 'walk') this.curl(h, 0); h.t = Math.max(h.t, 3); } // ёж не тонет
    h.rot += h.vx * dt / 15; if (h.y > this.H * T + 60) { this.emit('pop', { x: h.x, y: h.hy }); this.hogHome(h); }
  }
};
W.curl = function (h, vx) { h.st = 'ball'; h.t = 9; h.vx = vx; this.addScore(30, h.x, h.y - 14, 'клубочек!'); this.emit('hog', { x: h.x, y: h.y }); };
// Кошки не плавают. Вызывается из touch() для каждого кота
W.wet = function (q) { const w = this.waters.length && this.waterAt(q.x); if (!w || q.y + 2 < w.y || q.y > w.bed + 8) return false; this.emit('splash', { x: q.x, y: w.y }); this.kill(q, 'water'); return true; };
// Ящик на воде всплывает
W.float = function (k, body, dt) { const w = this.waters.length && this.waterAt(body.x); if (!w || body.y + body.hh > w.bed + 8) return false; const over = body.y + body.hh * .1 - w.y; if (over <= 0) return false; if (k.vy > 200) this.emit('splash', { x: body.x, y: w.y }); this.moveY(body, -Math.min(over, 170 * dt)); k.vy = 0; return true; };
})(typeof window !== 'undefined' ? window : globalThis);
