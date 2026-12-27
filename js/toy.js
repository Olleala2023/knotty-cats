// Заставка-игрушка: котов можно хватать мышкой или пальцем, раскачивать, подбрасывать и гладить, а с неба ронять рыбок.
// Физика та же, что в уровнях; здесь только «рука», возвращение котов на места и рыбки.
(function (G) {
'use strict';
const { T, clamp } = G.Core, hyp = Math.hypot;
const HOME = [[13.55, 5], [17.5, 7.6], [22.5, 7.6], [26.45, 5]].map(([x, y], i) => ({ x: x * T, y: y * T - (i % 3 ? 0 : 18) })), TOP = 5 * T, L = 14 * T, R = 26 * T;

class Toy {
  constructor(world, view) {
    this.w = world; this.v = view; this.held = null; this.at = null; this.fish = 0; this.used = 0; this.t = 0; this.out = [0, 0, 0, 0];
    world.cats.forEach((c, i) => { c.x = HOME[i].x; c.y = HOME[i].y; c.inv = 0; c.face = i < 2 ? 1 : -1; }); world.ropes.forEach(r => world.resetRope(r));
    world.kill = c => world.toBubble(c); world.toCheckpoint = () => {}; world.stepBubbles = dt => this.bubbles(dt);
  }
  // ---------- рука ----------
  point(x, y) { return { x: this.v.ox + x / this.v.S, y: this.v.oy + y / this.v.S }; }
  find(x, y, pad = 0) { const p = this.point(x, y); let best = null, bd = Math.max(40, pad / this.v.S); for (const c of this.w.cats) { const d = hyp(c.x - p.x, c.y - 4 - p.y); if (d < bd) { bd = d; best = c; } } return best; }
  move(x, y) { this.at = this.point(x, y); }
  leave() { this.at = null; }
  press(x, y, touch) {
    this.used = this.t; this.move(x, y); const c = this.find(x, y, touch ? 34 : 22); if (!c) return false;
    if (c.state !== 'alive') this.wake(c); this.held = { c, t: this.t, x0: this.at.x, y0: this.at.y, dx: c.x - this.at.x, dy: c.y - this.at.y, far: 0, pull: 0 }; return true;
  }
  release() {
    const h = this.held; this.held = null; this.used = this.t; if (!h) { if (this.at) this.drop(this.at.x, this.at.y); return; }
    const c = h.c; this.out[c.id] = 0; if (this.t - h.t < .3 && h.far < 12) this.pet(c); else if (hyp(c.vx, c.vy) > 420) this.w.emit('jump', { cat: c.id, x: c.x, y: c.y + c.hh });
  }
  cancel() { this.held = null; this.at = null; }
  pet(c) { this.w.emit('pet', { cat: c.id, x: c.x, y: c.y }); if (c.ground) { c.vy = -430; c.ground = null; } else c.vx += (c.id % 2 ? 1 : -1) * 190; }
  drop(x, y) { const w = this.w; if (w.fish.length > 14) w.fish.shift(); w.fish.push({ x, y, i: this.t * 7 | 0, got: false, x0: x, t: 0 }); }

  // ---------- шаг: нажатия за котов ----------
  step(dt) {
    const w = this.w, h = this.held; this.t += dt;
    if (h) { const c = h.c; if (c.state !== 'alive') this.held = null; else if (this.at) {
      h.far = Math.max(h.far, hyp(this.at.x - h.x0, this.at.y - h.y0)); const dx = this.at.x + h.dx - c.x, dy = this.at.y + h.dy - c.y, d = hyp(dx, dy) || 1, v = Math.min(1500, d * 15);
      if (c.ground && dy < -4) c.ground = null; c.vx = dx / d * v; c.vy = dy / d * v; this.out[c.id] = 0; h.pull = d > 60 ? h.pull + dt : 0; } }
    for (const r of w.ropes) if (r.len > w.rope) r.len = Math.max(w.rope, r.len - 170 * dt); // после пузыря верёвка длиннее обычной, а под висящим котом сама не укорачивается
    for (const f of w.fish) { f.t += dt; const low = w.solid(Math.floor(f.x / T), Math.floor((f.y + 13) / T)); if (!low) { f.y += 125 * dt; f.x = f.x0 + Math.sin(f.t * 2.4) * 16; } if (f.got) this.fish++; }
    w.fish = w.fish.filter(f => !f.got && f.y < w.H * T && f.t < 14);
    return w.cats.map((c, i) => this.think(c, i, dt));
  }
  think(c, i, dt) {
    if (this.held && this.held.c === c || c.state !== 'alive') return {};
    const up = c.ground && c.y < TOP; if (c.y > 11.5 * T) { this.w.toBubble(c); return {}; }
    if (i % 3 === 0) { // крайние держат верёвку у обрыва
      if (this.held && this.held.pull > .45) return {}; // тянут изо всех сил — лапы не удержали
      if (up && (i ? c.x > R - 12 : c.x < L + 12)) { this.out[i] = 0; const d = HOME[i].x - c.x; if (Math.abs(d) > 7) return { r: d > 0, l: d < 0 }; c.face = i ? -1 : 1; return { d: 1 }; }
      if (!this.held && (this.out[i] += dt) > 3) { this.out[i] = 0; this.w.toBubble(c); } return c.hang ? { u: 1, r: !!i, l: !i } : up ? { d: 1 } : {};
    }
    if (up) { this.out[i] += dt; if (this.out[i] > 7) { this.out[i] = 0; this.w.toBubble(c); return {}; } return this.out[i] < 2.4 ? { d: 1 } : { r: c.x < 20 * T, l: c.x >= 20 * T, u: this.out[i] > 2.7 && this.out[i] % .8 < .3 }; } // посидел наверху — и снова на качели
    this.out[i] = 0; const s = Math.sin(this.t * 2.05); return { r: s > .25, l: s < -.25 };
  }
  // ---------- пузыри несут котов по местам ----------
  ready(i) { const c = this.w.cats[i]; return c.state === 'alive' && c.ground && c.y < TOP && Math.abs(c.x - HOME[i].x) < 60; }
  bubbles(dt) {
    for (const c of this.w.cats) if (c.state === 'bubble') { c.t += dt; const q = HOME[c.id], mid = c.id % 3, dx = q.x - c.x, dy = q.y + (mid ? Math.sin(this.t * 3 + c.id) * 5 : -2) - c.y, d = hyp(dx, dy), v = Math.min(d, (300 + c.t * 420) * dt); if (d > .5) { c.x += dx / d * v; c.y += dy / d * v; }
      if (d < 12 && (!mid || this.ready(0) && this.ready(3))) this.wake(c); }
  }
  wake(c) {
    const w = this.w; c.state = 'alive'; c.vx = c.vy = 0; c.ground = null; c.inv = 0; this.out[c.id] = 0;
    for (const r of w.ropes) if (r.a === c.id || r.b === c.id) { w.resetRope(r); const o = w.cats[r.a === c.id ? r.b : r.a]; r.len = Math.max(w.rope, hyp(o.x - c.x, o.y - c.y)); }
    w.emit('pop', { x: c.x, y: c.y, cat: c.id });
  }
}
G.Toy = Toy;
})(window);
