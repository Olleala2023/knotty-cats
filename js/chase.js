// Погони и высота: пылесос-великан и вилка, поднимающаяся вода, фонарик с привидениями, вагонетка, осьминог.
// Устроено как mech.js и beasts.js: init из описания уровня, step раз в кадр физики, reset при возврате к флажку.
(function (G) {
'use strict';
const { T, P, World, clamp } = G.Core, c = v => v * T, W = World.prototype, sg = Math.sign, hyp = Math.hypot;

W.initChase = function (b) {
  const src = o => { if (o.ch) (this.src[o.ch] ||= []).push(o); return o; };
  this.dark = !!b.dark; this.airy = b.airy; this.backLift = b.backLift || 1; this.g0 = this.g;
  // великан: x — край пасти; отрезок погони начинается, когда кот пробежал from, и кончается в to
  this.giant = b.giant ? { x: c(b.giant.x), hx: c(b.giant.x), y: c(b.giant.y), legs: b.giant.legs.map(l => ({ from: c(l.from), to: c(l.to), v: c(l.v), y: c(l.y), calm: !!l.calm })), leg: 0, st: 'sleep', t: 0, v: 0, off: false } : null;
  this.plugs = b.plugs.map(k => src({ x: c(k.x), y: c(k.y), ch: k.ch, k: 0, on: false }));
  // вода снизу: такие же отрезки, только вверх
  this.flood = b.flood ? { y: c(b.flood.y), hy: c(b.flood.y), legs: b.flood.legs.map(l => ({ from: c(l.from), to: c(l.to), v: c(l.v) })), leg: 0, go: false } : null;
  b.cheeses.forEach((k, i) => { this.cheeses[i].lamp = !!k.lamp; });
  this.lamps = b.lamps.map(k => ({ x: c(k.x), y: c(k.y), R: c(k.R || 3.6), ch: k.ch, on: !k.ch, f: k.ch ? 0 : 1 }));
  this.eyes = b.eyes.map(k => src({ x: c(k.x), y: c(k.y), ch: k.ch, latch: !!k.latch, on: false, f: 0 }));
  this.phantoms = b.phantoms.map(k => ({ kind: 'phantom', x: c(k.x), y: c(k.y), w: c(k.w || 2), h: 20, shade: !!k.shade, on: !!k.shade, t: 0, f: k.shade ? 1 : 0, dx: 0, dy: 0, vx: 0, vy: 0 }));
  this.ghosts = b.ghosts.map((k, i) => ({ x: c(k.x), y: c(k.y), hx: c(k.x), hy: c(k.y), x0: c(k.r[0]), x1: c(k.r[1]), v: k.v || 88, vx: 0, vy: 0, st: 'drift', t: i * 1.7, dir: 1 }));
  this.carts = b.carts.map(k => { const w = c(k.w || 5), m = { kind: 'mover', cart: null, x: 0, y: 0, w, h: 20, dx: 0, dy: 0, vx: 0, vy: 0 };
    const q = { m, w, pts: k.pts.map(p => [c(p[0]), c(p[1])]), alt: k.alt && { x0: c(k.alt.x0), x1: c(k.alt.x1), pts: k.alt.pts.map(p => [c(p[0]), c(p[1])]) }, x: 0, v: 0, vmax: c(k.v || 6.4), st: 'idle', t: 0, lean: 0, tip: 0, up: false,
      bends: (k.bends || []).map(n => ({ x0: c(n[0]), x1: c(n[1]), side: n[2], st: 0 })) };
    m.cart = q; q.x = q.pts[0][0]; m.ax = m.bx = q.x - w / 2; m.ay = m.by = this.railY(q, q.x); m.x = m.ax; m.y = m.ay; this.movers.push(m);
    q.logs = (k.logs || []).map(l => ({ x: c(l[0]), lo: !!l[1], y: this.railY(q, c(l[0]), !!l[2]) - (l[1] ? 10 : 37), up: !!l[2] })); return q; });
  this.arms = b.arms.map(k => src({ x: c(k.x), y: c(k.y), h: c(k.h || 3.2), ch: k.ch, st: 'hide', t: k.ph || 1.5, k: 0, tie: 0, on: false, boss: false, open: true, by: null, sway: 0 }));
  this.octo = b.octo ? src({ x: c(b.octo.x), y: c(b.octo.y), floor: c(b.octo.floor), from: c(b.octo.from), ch: b.octo.ch, phases: b.octo.phases, n: 0, st: 'sleep', t: 0, hurt: 0, spit: 4, on: false, look: 0, arms: b.octo.holes.map(x => ({ x: c(x), y: c(b.octo.floor), h: c(3.2), st: 'hide', t: 0, k: 0, tie: 0, on: false, boss: true, open: false, by: null, sway: 0 })) }) : null;
  if (this.octo) { this.arms.push(...this.octo.arms); if (this.key) this.key.hide = true; }
  this.ink = [];
};
W.resetChase = function () {
  if (!this.arms) return; const g = this.giant, f = this.flood;
  if (g && !g.off) { g.leg = Math.max(0, g.legs.findIndex(l => l.to > this.cp.x)); g.x = g.leg ? g.legs[g.leg - 1].to : g.hx; g.y = g.legs[g.leg].y; g.st = 'sleep'; g.t = g.v = 0; }
  for (const k of this.plugs) if (!k.on) k.k = 0;
  if (f) { f.leg = f.legs.findIndex(l => l.to < this.cp.y); if (f.leg < 0) f.leg = f.legs.length; f.y = f.leg ? f.legs[f.leg - 1].to : f.hy; f.go = false; }
  for (const k of this.ghosts) { k.x = k.hx; k.y = k.hy; k.vx = k.vy = 0; k.st = 'drift'; }
  for (const q of this.carts) { if (this.cp.x > q.pts[q.pts.length - 1][0] - c(3)) continue; q.x = q.pts[0][0]; q.v = q.t = q.lean = q.tip = 0; q.st = 'idle'; q.up = false; for (const n of q.bends) n.st = 0; q.m.x = q.x - q.w / 2; q.m.y = this.railY(q, q.x); q.m.vx = q.m.vy = q.m.dx = q.m.dy = 0; }
  for (const q of this.cats) q.cart = null;
  const o = this.octo; if (o && o.st !== 'gone') { o.n = 0; o.st = 'sleep'; o.t = 0; o.hurt = 0; }
  for (const a of this.arms) if (!a.on || a.boss) { a.st = 'hide'; a.t = 1.5; a.k = a.tie = 0; a.on = false; a.by = null; if (a.boss) a.open = false; }
  this.ink = [];
};

// ---------- свет ----------
W.lit = function (x, y, pad = 0) {
  for (const q of this.cheeses) if (q.lamp && q.st !== 'eaten' && hyp(q.x - x, q.y - 14 - y) < c(3.7) + pad) return q;
  for (const l of this.lamps) if (l.on && hyp(l.x - x, l.y - y) < l.R + pad) return l;
  return null;
};
// ---------- рельсы ----------
W.railY = function (q, x, up) {
  const p = up && q.alt && x > q.alt.x0 && x < q.alt.x1 ? q.alt.pts : q.pts;
  let i = 1; while (i < p.length - 1 && x > p[i][0]) i++; const a = p[i - 1], b = p[i], k = clamp((x - a[0]) / (b[0] - a[0]), 0, 1); return a[1] + (b[1] - a[1]) * k * k * (3 - 2 * k);
};
W.aboard = function (q) { return this.cats.filter(o => o.state === 'alive' && (o.cart === q || this.rides(o, q.m))); };
W.rides = function (o, m) { for (let g = o.ground, i = 0; g && i < 5; i++) { if (g === m) return true; g = g.kind === 'cat' ? g.ground : null; } return false; };

W.stepChase = function (dt) {
  const people = this.cats.filter(q => q.state === 'alive');
  // чем выше, тем легче лапам
  if (this.airy && people.length) { const y = people.reduce((s, q) => s + q.y, 0) / people.length, k = clamp((c(this.airy.y0) - y) / c(this.airy.y0 - this.airy.y1), 0, 1); this.g = this.g0 * (1 + (this.airy.g - 1) * k); }
  const g = this.giant;
  if (g && !g.off) {
    const l = g.legs[g.leg]; g.t += dt; if (l) g.y += (l.y - g.y) * Math.min(1, dt * 2);
    if (g.st === 'sleep') { g.v = 0; if (l && people.some(q => q.x > l.from)) { g.st = 'wake'; g.t = 0; this.emit('giant', { x: g.x, y: g.y - 100 }); } }
    else if (g.st === 'wake') { if (g.t > .9) g.st = 'go'; }
    else if (g.st === 'eat') { g.v = 0; if (g.t > (people.some(q => q.x > g.x + c(12)) ? .5 : 1.5)) g.st = 'go'; }
    else if (g.st === 'go') {
      const far = people.length ? Math.max(...people.map(q => q.x)) - g.x : 0, nx = g.legs[g.leg + 1], late = !l.calm || nx && people.some(q => q.x > nx.from), goal = !late ? l.v : far > c(13) ? c(11) : Math.max(l.v, c(3.5)) * (far > c(10) ? 1.75 : far > c(8) ? 1.4 : 1) /* далеко отстал — нагоняет, рядом — даёт шанс */; g.v += (goal - g.v) * Math.min(1, dt * 3); g.x += g.v * dt;
      for (const k of this.crates) if (!k.dead && k.x < g.x && k.x + k.w > g.x - c(3)) { k.dead = 1e9; g.st = 'eat'; g.t = 0; this.emit('chomp', { x: g.x, y: k.y + k.h / 2 }); break; }
      if (g.x >= l.to) { g.x = l.to; g.leg++; const n = g.legs[g.leg]; if (!n || !people.some(q => q.x > n.from)) { g.st = 'sleep'; g.v = 0; } this.emit('thud', { x: g.x, y: g.y }); }
    }
  }
  for (const k of this.plugs) if (!k.on) { const r = this.ropeHit(k.x, k.y, 20), ok = r && r.L > r.len * .93; k.k = clamp(k.k + (ok ? dt / .45 : -dt * .8), 0, 1); if (k.k >= 1) { k.on = true; if (g) { g.off = true; g.v = 0; g.t = 0; } this.addScore(150, k.x, k.y - 20, 'выдернули!'); this.emit('unplug', { x: k.x, y: k.y }); } }
  const f = this.flood;
  if (f) { const l = f.legs[f.leg]; if (l) { if (!f.go && people.some(q => q.y < l.from)) { f.go = true; this.emit('flood', { x: this.W * T / 2, y: f.y }); } if (f.go) { f.y -= (l.to > this.cp.y ? c(7) : l.v) * dt; /* пройденный этаж вода догоняет быстро */ if (f.y <= l.to) { f.y = l.to; f.leg++; f.go = false; } } } }
  this.stepLight(dt, people); this.stepCarts(dt); this.stepOcto(dt, people);
};

W.stepLight = function (dt, people) {
  for (const l of this.lamps) { if (l.ch) l.on = this.signal(l.ch); l.f += ((l.on ? 1 : 0) - l.f) * Math.min(1, dt * 7); }
  for (const e of this.eyes) { const on = !!this.lit(e.x, e.y) || (e.latch && e.on); if (on !== e.on) { e.on = on; this.emit(on ? 'eye' : 'eyeOff', { x: e.x, y: e.y }); } e.f += ((on ? 1 : 0) - e.f) * Math.min(1, dt * 6); }
  for (const k of this.phantoms) { const L = !!this.lit(clamp(this.nearLamp(k), k.x, k.x + k.w), k.y), want = k.shade ? !L : L; k.t = want === k.on ? 0 : k.t + dt; if (k.t > (want ? .04 : .22)) { k.on = want; k.t = 0; } k.f += ((k.on ? 1 : 0) - k.f) * Math.min(1, dt * 9); }
  for (const h of this.ghosts) {
    h.t += dt; let tx = h.hx + Math.sin(h.t * .7) * 40, ty = h.hy + Math.sin(h.t * 1.1) * 14, v = 45; const L = this.lit(h.x, h.y, 14);
    if (L) { const d = hyp(h.x - L.x, h.y - L.y) || 1; tx = h.x + (h.x - L.x) / d * 100; ty = h.y + (h.y - L.y) / d * 100; v = 210; if (h.st !== 'flee') this.emit('ghost', { x: h.x, y: h.y }); h.st = 'flee'; h.calm = .5; }
    else { let best = null, bd = c(7.5); for (const q of people) { if (q.x < h.x0 || q.x > h.x1 || this.lit(q.x, q.y)) continue; const d = hyp(q.x - h.x, q.y - h.y); if (d < bd) { bd = d; best = q; } }
      if (h.calm > 0) h.calm -= dt; else if (best) { if (h.st !== 'hunt') this.emit('boo', { x: h.x, y: h.y }); h.st = 'hunt'; tx = best.x; ty = best.y; v = h.v; } else h.st = 'drift'; }
    const dx = tx - h.x, dy = ty - h.y, d = hyp(dx, dy) || 1, s = Math.min(v, d * 3); h.vx += (dx / d * s - h.vx) * Math.min(1, dt * 4); h.vy += (dy / d * s - h.vy) * Math.min(1, dt * 4);
    let nx = clamp(h.x + h.vx * dt, h.x0, h.x1), ny = h.y + h.vy * dt; if (h.st !== 'flee' && this.lit(nx, ny, 12)) { nx = h.x; ny = h.y; h.vx *= .8; h.vy *= .8; } // в круг света не войдёт
    h.x = nx; h.y = Math.max(c(1), ny); if (Math.abs(h.vx) > 8) h.dir = sg(h.vx);
  }
};
W.nearLamp = function (k) { let x = k.x + k.w / 2, bd = 1e9; const see = (lx, ly) => { const d = hyp(lx - k.x - k.w / 2, ly - k.y); if (d < bd) { bd = d; x = lx; } }; for (const q of this.cheeses) if (q.lamp && q.st !== 'eaten') see(q.x, q.y); for (const l of this.lamps) if (l.on) see(l.x, l.y); return x; };

W.stepCarts = function (dt) {
  for (const q of this.carts) {
    const m = q.m, end = q.pts[q.pts.length - 1][0], on = this.aboard(q);
    if (q.st === 'idle') { q.t = on.length === 4 && on.every(o => o.ground) ? q.t + dt : 0; if (q.t > .7) { q.st = 'go'; q.t = 0; this.emit('cart', { x: q.x, y: m.y }); } }
    if (q.st === 'go') {
      const slope = (this.railY(q, q.x + 30, q.up) - this.railY(q, q.x - 30, q.up)) / 60; q.slope = slope; const left = end - q.x, goal = Math.min(q.vmax * (1 + clamp(slope, -.5, .7) * .5), 60 + left * 1.6);
      q.v += (goal - q.v) * Math.min(1, dt * 1.6); let nx = q.x + q.v * dt; const gate = this._boxes.find(k => k.kind === 'gate' && k.x >= q.x + q.w / 2 - 2 && nx + q.w / 2 > k.x && k.y0 < m.y && k.y0 + k.h > m.y - 20);
      if (gate) { nx = q.x; if (q.v > 60) this.emit('thud', { x: q.x + q.w / 2, y: m.y }); q.v = 0; q.st = 'back'; }
      if (q.alt && q.x < q.alt.x0 && nx >= q.alt.x0) { q.up = q.lean < 0; this.emit('fork', { x: nx, y: m.y, up: q.up }); }
      if (q.alt && nx > q.alt.x1) q.up = false;
      q.lean += ((on.length ? on.reduce((s, o) => s + (o.x - q.x) / (q.w / 2), 0) / on.length : 0) - q.lean) * Math.min(1, dt * 9);
      let bad = false; for (const n of q.bends) if (nx > n.x0 && nx < n.x1) { bad = q.lean * n.side < .34; n.st = bad ? 2 : 1; q.side = n.side; } q.bad = bad;
      q.tip = clamp(q.tip + (bad ? dt / .75 : -dt * 1.6), 0, 1); if (q.tip >= 1) { q.tip = 0; this.emit('tip', { x: q.x, y: m.y }); for (const o of on) { o.inv = 0; this.kill(o, 'tip'); } }
      q.x = nx; if (left < 6) { q.st = 'done'; q.v = 0; this.emit('cartEnd', { x: q.x, y: m.y }); }
    } else if (q.st === 'back') { q.v = Math.max(-c(3), q.v - 200 * dt); q.x = Math.max(q.pts[0][0], q.x + q.v * dt); if (q.x <= q.pts[0][0]) { q.v = 0; q.st = 'idle'; q.t = -1; } }
    this.ride(m, q.x - q.w / 2, this.railY(q, q.x, q.up), dt);
    for (const o of this.cats) { // пока едем, из вагонетки не выпасть: у неё борта
      if (this.rides(o, m)) o.cart = q; else if (o.cart === q && (o.state !== 'alive' || (o.ground && o.ground !== m) || q.st !== 'go')) o.cart = null;
      if (o.cart === q && q.st === 'go') { if (!o.ground) o.x += 0; const a = m.x + o.hw - 2, b = m.x + m.w - o.hw + 2; if (o.x < a) { o.x = a; o.vx = Math.max(o.vx, m.vx); } else if (o.x > b) { o.x = b; o.vx = Math.min(o.vx, m.vx); } if (!o.ground && o.y > m.y - o.hh) { o.y = m.y - o.hh - .5; o.vy = Math.min(o.vy, 40); } }
    }
  }
};

W.stepOcto = function (dt, people) {
  const o = this.octo;
  for (const a of this.arms) {
    a.t -= dt; a.sway += dt; const idle = a.boss ? !a.open : a.on;
    if (idle) { a.k += ((a.on && !a.boss ? .5 : 0) - a.k) * Math.min(1, dt * 5); if (!a.on) a.st = 'hide'; a.by = null; continue; }
    if (a.st === 'hide') { a.k = Math.max(0, a.k - dt * 3); a.by = null; if (a.t <= 0 && people.some(q => Math.abs(q.x - a.x) < c(14))) { a.st = 'warn'; a.t = .9; this.emit('armWarn', { x: a.x, y: a.y }); } else if (a.t < 0) a.t = 0; }
    else if (a.st === 'warn') { if (a.t <= 0) { a.st = 'up'; a.t = 5; this.emit('armUp', { x: a.x, y: a.y }); } }
    else if (a.st === 'up') {
      a.k = Math.min(1, a.k + dt * 4.5); const r = this.armRope(a); a.by = r; a.tie = clamp(a.tie + (r ? dt / 1.1 : -dt * .7), 0, 1);
      if (a.tie >= 1) { a.st = 'tied'; a.t = 7.5; a.tie = 1; this.addScore(50, a.x, a.y - a.h, 'узел!'); this.emit('knot', { x: a.x, y: a.y - 60 }); if (!a.boss) a.on = true; }
      else if (a.t <= 0 && !r) { a.st = 'hide'; a.t = 2.2; a.tie = 0; }
    } else if (a.st === 'tied') { a.by = this.armRope(a); if (a.t <= 0) { a.st = 'hide'; a.t = 1.6; a.tie = 0; } } // узел развязался
  }
  if (!o) return; o.t += dt; if (o.hurt > 0) o.hurt -= dt;
  const mv = this.players.map(p => this.cats[p.active]).filter(q => q.state === 'alive' && Math.abs(q.vx) > 60 && q.x > o.from);
  if (o.st === 'sleep') { if (people.length && people.every(q => q.x > o.from)) { o.st = 'fight'; o.t = 0; o.spit = 4; this.emit('octoWake', { x: o.x, y: o.y }); this.openArms(); } }
  else if (o.st === 'fight') {
    const set = o.phases[o.n].map(i => o.arms[i]);
    if (set.every(a => a.st === 'tied')) { o.n++; o.hurt = 1.6; this.addScore(100, o.x, o.y, o.n < o.phases.length ? `ещё ${o.phases.length - o.n}!` : 'победа!'); this.emit('octo', { x: o.x, y: o.y, left: o.phases.length - o.n });
      for (const a of o.arms) { a.open = false; a.st = 'hide'; a.t = 2.6; a.tie = 0; }
      if (o.n >= o.phases.length) { o.st = 'gone'; o.on = true; this.ink = []; if (this.key) { this.key.hide = false; this.key.x = this.key.x0 = o.x; this.key.y = this.key.y0 = o.floor - 90; } } else this.openArms(); }
    o.spit -= dt; if (o.spit <= 0) { o.spit = 1; if (mv.length && !o.arms.some(a => a.by)) { const q = mv.reduce((a, b) => Math.abs(a.vx) > Math.abs(b.vx) ? a : b), t = 1.25; o.spit = 5; this.ink.push({ x: o.x, y: o.y + 20, vx: (q.x + q.vx * .35 - o.x) / t, vy: (o.floor - 20 - o.y - 450 * t * t) / t, tx: q.x + q.vx * .35, t: 0, T: t }); this.emit('spit', { x: o.x, y: o.y }); } }
  }
  const tgt = mv[0] || people[0]; if (tgt) o.look += (clamp((tgt.x - o.x) / 300, -1, 1) - o.look) * Math.min(1, dt * 4);
  for (const k of this.ink) { k.t += dt; k.x += k.vx * dt; k.vy += 900 * dt; k.y += k.vy * dt; if (k.y > o.floor - 12) { k.dead = true; this.emit('inkSplat', { x: k.x, y: o.floor }); } } this.ink = this.ink.filter(k => !k.dead);
};
W.openArms = function () { const o = this.octo; o.arms.forEach((a, i) => { a.open = o.phases[o.n].includes(i); a.st = 'hide'; a.t = 2.6; }); };
// какая верёвка обхватила щупальце: коты по разные стороны, верёвка натянута и проходит ниже верхушки
W.armRope = function (a) {
  for (const r of this.ropes) { if (!this.ropeOn(r) || r.L < r.len * .84) continue; const p = [this.cats[r.a], ...r.pts, this.cats[r.b]]; if ((p[0].x - a.x) * (p[p.length - 1].x - a.x) >= 0) continue;
    for (let i = 1; i < p.length; i++) { const A = p[i - 1], B = p[i]; if ((A.x - a.x) * (B.x - a.x) > 0) continue; const y = A.y + (B.y - A.y) * (a.x - A.x) / ((B.x - A.x) || 1); if (y > a.y - a.h * Math.max(a.k, .3) && y < a.y + 6) return r; } }
  return null;
};
W.armHit = function (x, y, m) { for (const a of this.arms) if ((a.st === 'up' || a.st === 'warn' && a.t < .12) && a.k > .15 && Math.abs(x - a.x) < m && y > a.y - a.h * a.k - 6 && y < a.y + 10) return a; return null; };

// ---------- что опасно ----------
W.touchChase = function (q) {
  const g = this.giant; if (g && !g.off && g.st !== 'sleep' && q.x - q.hw < g.x) { this.kill(q, 'giant'); return true; }
  const f = this.flood; if (f && q.y + 4 > f.y) { this.emit('splash', { x: q.x, y: f.y }); this.kill(q, 'water'); return true; }
  if (this.arms.length && this.armHit(q.x, q.y, 24)) { this.kill(q, 'arm'); return true; }
  for (const k of this.ink) if (hyp(k.x - q.x, k.y - q.y) < 30) { k.dead = true; this.emit('inkSplat', { x: k.x, y: k.y }); this.kill(q, 'ink'); return true; }
  for (const h of this.ghosts) if (h.st !== 'flee' && hyp(h.x - q.x, h.y - q.y) < 27 && !this.lit(q.x, q.y)) { this.kill(q, 'ghost'); return true; }
  const k = q.cart; if (k && k.st === 'go') for (const l of k.logs) if (l.up === k.up || l.x < (k.alt ? k.alt.x0 : 1e9) || l.x > k.alt.x1) { const low = q.grip && q.ground, y = q.y + (low ? 9 : 0); if (hyp(l.x - q.x, l.y - y) < 11 + (low ? 8 : 13)) { this.kill(q, 'log'); return true; } }
  return false;
};
W.chaseHazard = function (x, y, near) { const g = this.giant, f = this.flood; return !!(this.arms.length && this.armHit(x, y, 34)) || !!near && (!!(g && !g.off && g.st !== 'sleep' && x < g.x + 110) || !!(f && f.go && y > f.y - 60)); };
// засасывает: у самой пасти бежать труднее
W.suck = function (q) { const g = this.giant; if (!g || g.off || g.st !== 'go') return 0; const d = q.x - g.x; return d > c(2.6) ? 0 : (1 - Math.max(0, d) / c(2.6)) * 70; };
// бот в вагонетке повторяет за ведущим: пригибается, прыгает и держится рядом
W.cartBot = function (q, k, lead) {
  const o = { l: 0, r: 0, u: 0, d: 0 }, m = q.cart.m; o.d = lead.down ? 1 : 0; q.stuck = 0; if (lead.ground) q.cj = false; else if (!q.cj && lead.vy < -200) { o.u = 1; q.prevU = false; q.cj = true; } if (!q.ground) o.u = lead.up ? 1 : 0;
  const side = lead.x - (m.x + m.w / 2) > 0 ? -1 : 1, x = clamp(lead.x + side * k * 26, m.x + q.hw + 1, m.x + m.w - q.hw - 1), dx = x - q.x; if (!o.d && Math.abs(dx) > 7) { if (dx > 0) o.r = 1; else o.l = 1; } return o;
};
})(typeof window !== 'undefined' ? window : globalThis);
