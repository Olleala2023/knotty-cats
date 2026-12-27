// Ядро игры: физика, верёвка, препятствия, боты. Без графики — поэтому его можно гонять в тестах.
(function (G) {
'use strict';
const T = 48;
const P = { T, G: 2200, JUMP: 735, RUN: 275, ROPE: 205, MINROPE: 40, HW: 17, HH: 17, CLIMB: 175, DT: 1 / 120 };
const EMPTY = 0, SOLID = 1, ICE = 2, SPIKE = 3, SPIKED = 4, ONEWAY = 5;
const cross = (ax, ay, bx, by) => ax * by - ay * bx;
const hyp = Math.hypot, sgn = Math.sign;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  const t = l ? clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1) : 0;
  return hyp(px - ax - dx * t, py - ay - dy * t);
}

// ---------- Конструктор уровня: координаты в клетках ----------
class LevelBuilder {
  constructor(w, h) {
    this.W = w; this.H = h; this.t = new Uint8Array(w * h);
    Object.assign(this, { fish: [], movers: [], saws: [], crates: [], gates: [], buttons: [], springs: [], crumbles: [],
      winds: [], moths: [], signs: [], checks: [], scales: [], wheels: [], blocks: [], bells: [], tunes: [], notes: [], beams: [], mice: [], cheeses: [], spools: [], waters: [], robots: [], rafts: [], dogs: [], owls: [], hogs: [], plugs: [], lamps: [], eyes: [], phantoms: [], ghosts: [], carts: [], arms: [], hints: [], key: null, door: null, start: { x: 2, y: 5 } });
  }
  set(x, y, v) { if (x >= 0 && y >= 0 && x < this.W && y < this.H) this.t[y * this.W + x] = v; return this; }
  box(x, y, w, h, v = SOLID) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, v); return this; }
  ground(x0, x1, y, v = SOLID) { return this.box(x0, y, x1 - x0 + 1, this.H - y, v); }
  spikes(x0, x1, y) { return this.box(x0, y, x1 - x0 + 1, 1, SPIKE); }
  ceilSpikes(x0, x1, y) { return this.box(x0, y, x1 - x0 + 1, 1, SPIKED); }
  plank(x0, x1, y) { return this.box(x0, y, x1 - x0 + 1, 1, ONEWAY); }
  fishAt(...xy) { for (let i = 0; i < xy.length; i += 2) this.fish.push({ x: xy[i], y: xy[i + 1] }); return this; }
  fishRow(x0, x1, y, step = 1) { for (let x = x0; x <= x1; x += step) this.fish.push({ x, y }); return this; }
  fishArc(x0, x1, y, h, n = 5) {
    for (let i = 0; i < n; i++) { const k = i / (n - 1); this.fish.push({ x: x0 + (x1 - x0) * k, y: y - h * 4 * k * (1 - k) }); }
    return this;
  }
  add(kind, o) { this[kind].push(o); return this; }
  hint(x0, x1, text) { this.hints.push({ x0, x1, text }); return this; }
  sign(x, y, text) { this.signs.push({ x, y, text }); return this; }
}

class World {
  constructor(def, players = 1) {
    this.def = def;
    const b = new LevelBuilder(def.w, def.h);
    def.build(b);
    this.lv = b; this.W = b.W; this.H = b.H; this.tiles = b.t;
    this.g = P.G * (def.gravity || 1); this.jumpV = P.JUMP * (def.jump || 1);
    this.time = 0; this.score = 0; this.combo = 0; this.comboT = 0; this.bestCombo = 0; this.deaths = 0;
    this.events = []; this.done = false; this.doorOpen = false; this.homing = false;
    const c = v => v * T;
    this.fish = b.fish.map((f, i) => ({ x: c(f.x + .5), y: c(f.y + .5), got: false, i }));
    this.movers = b.movers.map(m => ({ kind: 'mover', ax: c(m.x), ay: c(m.y), bx: c(m.x2 ?? m.x), by: c(m.y2 ?? m.y), w: c(m.w), h: 20,
      x: c(m.x), y: c(m.y), T: m.T || 5, ph: m.ph || 0, ch: m.ch, auto: m.auto, k: 0, dx: 0, dy: 0, vx: 0, vy: 0 }));
    this.saws = b.saws.map(s => ({ ax: c(s.x + .5), ay: c(s.y + .5), bx: c((s.x2 ?? s.x) + .5), by: c((s.y2 ?? s.y) + .5), r: (s.r || .75) * T, T: s.T || 3, ph: s.ph || 0, x: c(s.x), y: c(s.y) }));
    this.crates = b.crates.map(k => { const w = c(k.w || 1.5), h = c(k.h || k.w || 1.5); return { kind: 'crate', x0: c(k.x), y0: c(k.y + 1) - h, x: c(k.x), y: c(k.y + 1) - h, w, h, need: k.need || 2, wt: k.wt || 2, on: null, vy: 0, vx: 0, dx: 0, dy: 0, push: 0, dead: 0 }; });
    this.gates = b.gates.map(k => ({ kind: 'gate', x: c(k.x), y0: c(k.y), y: c(k.y), w: c(k.w || 1), h: c(k.h), ch: k.ch, keep: k.keep, T: k.T, Tc: k.Tc, open: 0, want: false, dx: 0, dy: 0, vx: 0, vy: 0 }));
    this.buttons = b.buttons.map(k => ({ x: c(k.x), y: c(k.y), w: c(k.w || 1), need: k.need || 1, gate: k.gate, ch: k.ch, who: k.who, crate: !!k.crate, mouse: !!k.mouse, dog: !!k.dog, hog: !!k.hog, time: k.time || 0, left: 0, latch: k.latch !== false && !k.time, on: false, count: 0, press: 0 }));
    this.springs = b.springs.map(k => ({ x: c(k.x), y: c(k.y), w: c(k.w || 2), v: k.v || 1150, a: 0 }));
    this.crumbles = b.crumbles.map(k => ({ kind: 'crumble', x: c(k.x), y: c(k.y), w: c(k.w || 2), h: 22, t: 0, st: 0, dx: 0, dy: 0, vx: 0, vy: 0 }));
    this.winds = b.winds.map(k => ({ x: c(k.x), y: c(k.y), w: c(k.w), h: c(k.h), v: k.v || 380, ch: k.ch, on: !k.ch }));
    this.moths = b.moths.map(k => ({ cx: c(k.x + .5), cy: c(k.y + .5), ax: c(k.ax ?? 1.5), ay: c(k.ay ?? .5), T: k.T || 4, ph: k.ph || 0, x: c(k.x), y: c(k.y), dead: false }));
    this.checks = b.checks.map(k => ({ x: c(k.x + .5), y: c(k.y), on: false }));
    this.key = b.key ? { x: c(b.key.x + .5), y: c(b.key.y + .5), x0: c(b.key.x + .5), y0: c(b.key.y + .5), by: null, used: false } : null;
    this.door = { x: c(b.door.x + .5), y: c(b.door.y) };
    this.cp = { x: c(b.start.x + .5), y: c(b.start.y) };
    this.cats = [];
    for (let i = 0; i < 4; i++) this.cats.push({ id: i, kind: 'cat', x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, hw: P.HW, hh: P.HH, ground: null, gvx: 0, ice: false,
      coyote: 0, buf: 0, state: 'alive', t: 0, inv: 0, face: 1, grip: false, hang: false, hangT: 0, taut: false, pushing: null, pushDir: 0, w: 1, tvx: 0, fmax: 0,
      stay: false, dir: 0, up: false, down: false, prevU: false, ptr: 0, lastJ: -1, stuck: 0, sx: 0, sy: 0, wait: false, land: 0, airT: 0, bot: false, drop: 0, wall: 0, windy: false });
    this.rope = P.ROPE; // клубок меняет длину всех трёх верёвок
    this.ropes = [];
    for (let i = 0; i < 3; i++) this.ropes.push({ a: i, b: i + 1, len: this.rope, pts: [], ax: 0, ay: 0, bx: 0, by: 0, L: 0, taut: false, lam: 0, tension: 0, climb: 0 });
    // Кто кем управляет: недостающих игроков заменяют боты
    const own = { 1: [0, 0, 0, 0], 2: [0, 0, 1, 1], 3: [0, 1, 2, 2], 4: [0, 1, 2, 3] }[players];
    this.players = [];
    for (let p = 0; p < players; p++) {
      const mine = [0, 1, 2, 3].filter(i => own[i] === p);
      this.players.push({ id: p, cats: mine, active: mine[mine.length - 1], hold: false, trail: [], meow: 0 });
    }
    this.initMech(b);
    this.placeAll();
  }

  emit(type, d) { this.events.push(Object.assign({ type }, d)); }

  // ---------- карта ----------
  tile(x, y) { if (x < 0 || x >= this.W) return SOLID; if (y < 0) return EMPTY;
    if (y >= this.H) { const t = this.tiles[(this.H - 1) * this.W + x]; return t === SOLID || t === ICE ? t : EMPTY; } // земля продолжается ниже карты, под неё не занесёт
    return this.tiles[y * this.W + x]; }
  solid(x, y) { const t = this.tile(x, y); return t === SOLID || t === ICE; }

  placeAll() {
    this.cats.forEach((c, i) => {
      if (c.state === 'home') return;
      c.x = this.cp.x + (i - 1.5) * 46; c.y = this.cp.y - c.hh - 1; c.vx = c.vy = 0; c.state = 'alive'; c.inv = this.time ? 1.2 : 0; c.ptr = 0; c.lastJ = -1; c.stuck = 0; c.stay = false;
    });
    for (const p of this.players) { p.trail = []; p.hold = false; }
    this.ropes.forEach(r => this.resetRope(r));
    for (const k of this.crates) { k.x = k.x0; k.y = k.y0; k.vy = 0; k.dead = 0; }
    this.resetMech();
  }
  toCheckpoint() { this.placeAll(); this.emit('respawn', {}); }
  resetRope(r) { const a = this.cats[r.a], b = this.cats[r.b]; r.pts = []; r.ax = a.x; r.ay = a.y; r.bx = b.x; r.by = b.y; r.len = this.rope; r.taut = false; r.reset = true; }

  // ---------- движение с коллизиями ----------
  boxes() { const o = []; for (const g of this.gates) if (g.open < .6) o.push(g); for (const k of this.crates) if (!k.dead) o.push(k); for (const k of this.blocks) if (k.on) o.push(k); return o; }
  oneways() { const o = this.movers.slice(); for (const k of this.crumbles) if (k.st < 2) o.push(k); for (const k of this.phantoms) if (k.on) o.push(k); return o; }

  moveX(c, dx, self) {
    if (!dx) return null;
    c.x += dx; const d = sgn(dx); let hit = null;
    const y0 = Math.floor((c.y - c.hh + 1) / T), y1 = Math.floor((c.y + c.hh - 1) / T);
    const tx = Math.floor((c.x + d * c.hw - (d > 0 ? .001 : 0)) / T);
    for (let ty = y0; ty <= y1; ty++) if (this.solid(tx, ty)) { c.x = d > 0 ? tx * T - c.hw : (tx + 1) * T + c.hw; hit = { tile: true, tx, d }; break; }
    for (const b of this._boxes) {
      if (b === self) continue;
      if (c.y + c.hh - 1 > b.y && c.y - c.hh + 1 < b.y + b.h && c.x + c.hw > b.x && c.x - c.hw < b.x + b.w) {
        c.x = d > 0 ? b.x - c.hw : b.x + b.w + c.hw; hit = { box: b, d };
      }
    }
    return hit;
  }
  moveY(c, dy, land) {
    if (!dy) return null;
    const pb = c.y + c.hh; c.y += dy; const d = sgn(dy); let hit = null;
    const x0 = Math.floor((c.x - c.hw + .5) / T), x1 = Math.floor((c.x + c.hw - .5) / T);
    const ty = Math.floor((c.y + d * c.hh - (d > 0 ? .001 : 0)) / T);
    let ice = 0, any = 0;
    for (let tx = x0; tx <= x1; tx++) {
      const t = this.tile(tx, ty);
      if (t === SOLID || t === ICE || (t === ONEWAY && d > 0 && pb <= ty * T + 1 && !(c.drop > 0))) { any++; if (t === ICE) ice++; }
    }
    if (any) { c.y = d > 0 ? ty * T - c.hh : (ty + 1) * T + c.hh; hit = { tile: true, ice: ice === any }; }
    for (const b of this._boxes) {
      if (c.x + c.hw - .5 > b.x && c.x - c.hw + .5 < b.x + b.w && c.y + c.hh > b.y && c.y - c.hh < b.y + b.h) {
        c.y = d > 0 ? b.y - c.hh : b.y + b.h + c.hh; hit = { box: b };
      }
    }
    if (d > 0 && !(c.drop > 0)) for (const b of this._oneways) {
      if (c.x + c.hw - 2 > b.x && c.x - c.hw + 2 < b.x + b.w && pb <= b.y + 3 && c.y + c.hh > b.y) { c.y = b.y - c.hh; hit = { box: b }; }
    }
    if (d > 0 && land && !hit && (!c.bot || c.sit)) for (const o of this.cats) {
      if (o === c || o.state !== 'alive' || o.ground === c || (o.bot && !o.grip)) continue; // на бегущего бота не встать
      const top = o.y - o.hh + 2;
      if (pb <= top + 3 && c.y + c.hh > top && Math.abs(o.x - c.x) < 24) { c.y = top - c.hh; hit = { box: o }; }
    }
    return hit;
  }

  // ---------- верёвка: перегиб через углы ----------
  corner(vx, vy) { // выпуклый угол = ровно одна твёрдая клетка из четырёх вокруг вершины
    const a = this.solid(vx - 1, vy - 1), b = this.solid(vx, vy - 1), c = this.solid(vx - 1, vy), d = this.solid(vx, vy);
    if (a + b + c + d !== 1) return null;
    const dx = (a || c) ? -1 : 1, dy = (a || b) ? -1 : 1;
    return { x: vx * T - dx * 2, y: vy * T - dy * 2, dx, dy };
  }
  sweep(r, end, nx, ny) {
    let ox = end ? r.bx : r.ax, oy = end ? r.by : r.ay;
    const pts = r.pts;
    for (let guard = 0; guard < 6; guard++) {
      const q0 = pts.length ? (end ? pts[pts.length - 1] : pts[0]) : null;
      const Px = q0 ? q0.x : end ? r.ax : r.bx, Py = q0 ? q0.y : end ? r.ay : r.by;
      const area = cross(ox - Px, oy - Py, nx - Px, ny - Py);
      if (Math.abs(area) < 1e-3) break;
      const s = sgn(area); let best = null, bestA = 1e9;
      const vx0 = Math.floor((Math.min(ox, nx, Px) - 3) / T), vx1 = Math.ceil((Math.max(ox, nx, Px) + 3) / T);
      const vy0 = Math.floor((Math.min(oy, ny, Py) - 3) / T), vy1 = Math.ceil((Math.max(oy, ny, Py) + 3) / T);
      for (let vy = vy0; vy <= vy1; vy++) for (let vx = vx0; vx <= vx1; vx++) {
        const q = this.corner(vx, vy); if (!q) continue;
        const c1 = cross(ox - Px, oy - Py, q.x - Px, q.y - Py) * s;
        if (c1 <= 0 || cross(q.x - Px, q.y - Py, nx - Px, ny - Py) * s <= 0 || cross(nx - ox, ny - oy, q.x - ox, q.y - oy) * s <= 0) continue;
        const l1 = hyp(nx - q.x, ny - q.y) || 1, l2 = hyp(Px - q.x, Py - q.y) || 1;
        if (((nx - q.x) / l1 + (Px - q.x) / l2) * q.dx + ((ny - q.y) / l1 + (Py - q.y) / l2) * q.dy <= 0) continue;
        const a = c1 / l2 + l2 * 1e-5;
        if (a < bestA) { bestA = a; best = q; }
      }
      if (!best) break;
      const q = best;
      q.t = end ? sgn(cross(q.x - Px, q.y - Py, nx - q.x, ny - q.y)) : sgn(cross(q.x - nx, q.y - ny, Px - q.x, Py - q.y));
      const den = cross(q.x - Px, q.y - Py, nx - ox, ny - oy);
      const k = den ? clamp(-cross(q.x - Px, q.y - Py, ox - Px, oy - Py) / den, 0, 1) : 0;
      ox += (nx - ox) * k; oy += (ny - oy) * k;
      if (end) pts.push(q); else pts.unshift(q);
    }
    if (end) { r.bx = nx; r.by = ny; } else { r.ax = nx; r.ay = ny; }
  }
  wrap(r) {
    const a = this.cats[r.a], b = this.cats[r.b];
    this.sweep(r, 0, a.x, a.y); this.sweep(r, 1, b.x, b.y);
    const p = r.pts;
    while (p.length) { const n = p[1] || b, q = p[0]; if (cross(q.x - a.x, q.y - a.y, n.x - q.x, n.y - q.y) * q.t <= 0) p.shift(); else break; }
    while (p.length) { const n = p[p.length - 2] || a, q = p[p.length - 1]; if (cross(q.x - n.x, q.y - n.y, b.x - q.x, b.y - q.y) * q.t <= 0) p.pop(); else break; }
  }
  measure(r) {
    const a = this.cats[r.a], b = this.cats[r.b], p = r.pts, n = p.length;
    const f = n ? p[0] : b, l = n ? p[n - 1] : a;
    const la = hyp(f.x - a.x, f.y - a.y), lb = hyp(l.x - b.x, l.y - b.y);
    r.dax = la ? (f.x - a.x) / la : 0; r.day = la ? (f.y - a.y) / la : 0;
    r.dbx = lb ? (l.x - b.x) / lb : 0; r.dby = lb ? (l.y - b.y) / lb : 0;
    r.la = la; r.lb = lb;
    let L = n ? la + lb : la;
    for (let i = 1; i < n; i++) L += hyp(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
    return r.L = L;
  }
  ropeOn(r) { return this.cats[r.a].state === 'alive' && this.cats[r.b].state === 'alive'; }
  ropesOf(c) { return this.ropes.filter(r => (r.a === c.id || r.b === c.id) && this.ropeOn(r)); }

  // ---------- управление одним котом ----------
  control(c, inp, dt) {
    const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0), press = inp.u && !c.prevU;
    c.dir = dir; c.up = !!inp.u; c.down = !!inp.d; c.prevU = !!inp.u;
    if (dir) c.face = dir;
    if (c.drop > 0) c.drop -= dt;
    c.buf = press ? .11 : c.buf - dt;
    c.coyote = c.ground ? .09 : c.coyote - dt;
    c.grip = !!(c.ground && inp.d);
    c.w = 1;
    if (c.ground) {
      const run = P.RUN * (c.boost || 1); c.boost = 1; // ускорение даёт только бот-логика, на один шаг
      c.tvx = c.grip ? 0 : dir * run + (c.nudge || 0) - (this.giant ? this.suck(c) : 0);
      if (!dir && !c.grip && c.ground.kind === 'cat' && c.ground.grip) c.tvx += clamp((c.ground.x - c.x) * 6, -90, 90); // на спине сидящего кота лапы сами находят середину
      c.fmax = c.ice ? (c.grip ? 2700 : dir ? 850 : 300) : (dir && !c.grip ? 5300 : 3700);
      if (c.grip && !c.ice && Math.abs(c.vx - c.gvx) < 60) { c.w = 0; c.vx = c.gvx; }
    } else {
      const acc = c.hang ? 1000 : 1900;
      const vb = c.cart ? c.cart.v : 0, v = c.vx - vb; // над вагонеткой кот летит вместе с ней
      if (dir) { if (v * dir < P.RUN) c.vx = vb + dir * Math.min(P.RUN, v * dir + acc * dt); }
      else c.vx -= v * (c.hang ? .25 : 2.2) * dt;
    }
    if (c.buf > 0 && c.coyote > 0) {
      if (c.grip && c.ground && c.oneway) { c.drop = .22; c.ground = null; c.buf = 0; c.coyote = 0; c.w = 1; }
      else {
        c.jumped = { x: c.x, y: c.y, ref: c.ground && c.ground.kind && c.ground.kind !== 'cat' ? c.ground : null };
        c.vy = -this.jumpV * (c.ground && c.ground.kind === 'cat' && c.ground.grip ? this.backLift : 1) + (c.ground && c.ground.kind === 'cat' ? Math.min(0, c.ground.vy * .6) : 0) + (c.ground && c.ground.vy < 0 && c.ground.kind === 'mover' ? c.ground.vy * .5 : 0);
        if (!c.cart) c.vx += c.gvx * .6; c.ground = null; c.coyote = 0; c.buf = 0; c.grip = false; c.w = 1; c.cut = true; c.airT = 0;
        this.emit('jump', { cat: c.id, x: c.x, y: c.y + c.hh });
      }
    }
    if (c.cut && !inp.u && c.vy < -260) { c.vy *= .55; c.cut = false; }
    if (c.vy >= 0) c.cut = false;
    // ветер
    c.windy = false;
    for (const w of this.winds) if (w.on && c.x > w.x && c.x < w.x + w.w && c.y > w.y && c.y < w.y + w.h) c.windy = w;
    if (c.windy && !(c.grip)) { c.vy += (-c.windy.v - c.vy) * 5 * dt; if (c.ground && c.vy < -30) c.ground = null; }
    else c.vy = Math.min(c.vy + this.g * dt, 1250);
  }

  // ---------- шаг ----------
  step(inputs, dt = P.DT) {
    if (this.done) return;
    this.time += dt;
    if (this.comboT > 0 && (this.comboT -= dt) <= 0) this.combo = 0;
    this._boxes = this.boxes(); this._oneways = this.oneways();
    this.stepObjects(dt);
    this._boxes = this.boxes(); this._oneways = this.oneways();
    const cats = this.cats, alive = cats.filter(c => c.state === 'alive');

    // кто управляет
    for (const c of cats) c.bot = true;
    for (const p of this.players) {
      if (p.meow > 0) p.meow -= dt;
      let a = cats[p.active];
      if (a.state === 'home') { const n = p.cats.find(i => cats[i].state !== 'home'); if (n !== undefined) { p.active = n; a = cats[n]; } }
      a.bot = false; a.stay = a.sit = false;
      const inp = inputs[p.id] || {};
      const bots = p.cats.filter(i => i !== p.active).sort((x, y) => Math.abs(x - p.active) - Math.abs(y - p.active));
      if (a.state === 'alive') {
        const idle = !(inp.l || inp.r || inp.u || inp.d);
        this.control(a, this.homing && idle ? this.botInput(a, 0, p, a, dt) : inp, dt);
        if (!this.homing) this.record(p, a);
      }
      bots.forEach((i, k) => { const c = cats[i]; if (c.state === 'alive') { c.stay = p.hold || !!c.sit; this.control(c, this.botInput(c, k + 1, p, a, dt), dt); } });
    }

    this.solve(alive, dt);

    // перемещение: нижние раньше верхних, чтобы стопка котов не разваливалась
    for (const c of alive) { c.px = c.x; c.py = c.y; }
    for (const c of alive.slice().sort((a, b) => b.y - a.y)) this.integrate(c, dt);
    for (const r of this.ropes) if (this.ropeOn(r)) this.wrap(r);
    this.correct();
    this.ropeState(dt);
    for (const c of alive) this.touch(c, dt);
    this.stepBubbles(dt);
    this.pickups(dt);
    this.finish();
  }

  integrate(c, dt) {
    const g = c.ground;
    if (g && g.kind === 'cat' && g.state === 'alive') { this.moveX(c, g.x - g.px); this.moveY(c, g.y - g.py); }
    const hx = this.moveX(c, c.vx * dt); c.wall = 0; c.pushing = c.bot ? c.botPush : null;
    if (hx) {
      c.wall = hx.d;
      const pull = this.ropesOf(c).some(r => r.taut && (r.a === c.id ? r.dax : r.dbx) * hx.d > .3);
      const want = c.dir === hx.d || (c.up && c.hang) || pull;
      if (hx.box && hx.box.kind === 'crate' && c.dir === hx.d && c.ground) { c.pushing = hx.box; c.pushDir = hx.d; }
      // подтянуться на уступ
      if (want && c.vy > -260) {
        const top = this.ledge(c, hx);
        if (top !== null) { c.vy = -Math.sqrt(2 * this.g * (c.y + c.hh - top + 9)); c.mantle = .3; c.mdir = hx.d; this.emit('mantle', { x: c.x, y: c.y }); }
      }
      c.vx = 0;
    }
    if (c.mantle > 0) { c.mantle -= dt; if (!hx && c.vx * c.mdir < 130) c.vx = c.mdir * 130; }
    const was = !!g, vy = c.vy;
    const hy = this.moveY(c, c.vy * dt, true);
    if (hy && vy >= 0) {
      if (!was && vy > 200) this.emit('land', { cat: c.id, x: c.x, y: c.y + c.hh, v: vy });
      c.vy = 0; c.ice = !!hy.ice; c.airT = 0;
      c.ground = hy.box || { kind: '' };
      c.gvx = hy.box ? (hy.box.vx || 0) : 0;
      c.oneway = hy.box ? (hy.box.kind === 'mover' && !hy.box.sc) || hy.box.kind === 'crumble' || hy.box.kind === 'phantom' : this.tile(Math.floor(c.x / T), Math.floor((c.y + c.hh + 2) / T)) === ONEWAY;
      if (hy.box && hy.box.kind === 'crumble' && hy.box.st === 0) { hy.box.st = 1; hy.box.t = .95; this.emit('crumble', { x: hy.box.x, y: hy.box.y }); }
    } else { if (hy) c.vy = 0; c.ground = null; c.gvx = 0; c.ice = false; c.airT += dt; }
    if (c.inv > 0) c.inv -= dt;
  }
  ledge(c, h) {
    const feet = c.y + c.hh; let top;
    if (h.tile) {
      let ty = Math.floor((feet - 1) / T);
      while (this.solid(h.tx, ty - 1) && ty * T > c.y - 40) ty--;
      if (!this.solid(h.tx, ty)) return null;
      top = ty * T;
      if (this.solid(h.tx, ty - 1)) return null;
    } else if (h.box.kind === 'crate' || h.box.kind === 'block') top = h.box.y; else return null;
    if (h.box && h.box.kind === 'crate' && c.ground) return null; // стоя на земле, ящик толкаем, а не залезаем
    const cx = Math.floor(c.x / T); if (this.solid(cx, Math.floor((top - 4) / T))) return null;
    return top >= c.y - 15 && top < feet - 1 ? top : null;
  }

  // Последовательные импульсы: верёвки, трение лап и опора решаются вместе — отсюда честная передача рывков
  solve(alive, dt) {
    const rs = [];
    for (const r of this.ropes) { r.lam = 0; if (!this.ropeOn(r)) { r.taut = false; r.tension = 0; continue; } this.measure(r); r.bias = r.climb ? -r.climb : Math.max(0, r.len - r.L) / dt; rs.push(r); }
    for (const c of alive) c.jf = 0;
    for (let it = 0; it < 14; it++) {
      for (const r of rs) {
        const a = this.cats[r.a], b = this.cats[r.b], w = a.w + b.w; if (!w) continue;
        const rate = -(a.vx * r.dax + a.vy * r.day) - (b.vx * r.dbx + b.vy * r.dby);
        const old = r.lam; r.lam = Math.max(0, old + (rate - r.bias) / w); const d = r.lam - old;
        a.vx += r.dax * d * a.w; a.vy += r.day * d * a.w; b.vx += r.dbx * d * b.w; b.vy += r.dby * d * b.w;
      }
      for (const c of alive) if (c.ground) {
        if (c.w) { const m = c.fmax * dt, o = c.jf; c.jf = clamp(o + c.tvx + c.gvx - c.vx, -m, m); c.vx += c.jf - o; }
        if (c.vy > 20 && c.ground) c.vy = 20;
        if (!c.w && c.vy < 0) c.vy = 0;
      }
    }
    for (const r of rs) r.tension += (r.lam / dt / this.g - r.tension) * .2;
  }
  correct() {
    for (let it = 0; it < 4; it++) for (const r of this.ropes) {
      if (!this.ropeOn(r)) continue;
      const e = this.measure(r) - r.len; if (e < .3) continue;
      const a = this.cats[r.a], b = this.cats[r.b];
      const wa = a.w ? (a.ground ? .12 : 1) : 0, wb = b.w ? (b.ground ? .12 : 1) : 0, s = wa + wb; if (!s) continue;
      const k = Math.min(e, 14) * .6 / s;
      if (wa) { this.moveX(a, r.dax * k * wa); this.moveY(a, r.day * k * wa); }
      if (wb) { this.moveX(b, r.dbx * k * wb); this.moveY(b, r.dby * k * wb); }
      this.wrap(r);
    }
  }
  ropeState(dt) {
    for (const r of this.ropes) { r.climb = 0; if (this.ropeOn(r)) { this.measure(r); r.taut = r.L > r.len - 5; } }
    for (const c of this.cats) {
      if (c.state !== 'alive') { c.hang = false; c.taut = false; continue; }
      let sup = null, taut = false;
      for (const r of this.ropesOf(c)) if (r.taut) { taut = true; const dy = r.a === c.id ? r.day : r.dby; if (dy < -.22 && (!sup || dy < sup.dy)) sup = { r, dy, dx: r.a === c.id ? r.dax : r.dbx, l: r.a === c.id ? r.la : r.lb }; }
      c.taut = taut; c.hang = !c.ground && !!sup; c.sup = c.hang ? sup : null;
      c.hangT = c.hang ? c.hangT + dt : Math.min(0, c.hangT + dt);
      if (c.hang && c.hangT > .1) {
        // над головой дно островка: сначала выбраться из-под него наружу, потом лезть дальше
        const hy = Math.floor((c.y - c.hh - 8) / T), sl = this.solid(Math.floor((c.x - c.hw - 1) / T), hy), sr = this.solid(Math.floor((c.x + c.hw + 1) / T), hy), near = sup.r.pts.length ? (sup.r.a === c.id ? sup.r.pts[0] : sup.r.pts[sup.r.pts.length - 1]) : null;
        const roof = sl && sr ? 2 : sl || sr ? 1 : 0, out = roof === 1 ? (sl ? 1 : -1) : near && near.dy < 0 ? -near.dx : 0;
        if (c.up && roof && out && c.vx * out < 170) c.vx = out * 170;
        const hopUp = c.up && !roof && (sup.r.L < 50 || (sup.r.pts.length && sup.l < 30));
        if (hopUp) { // верёвка выбрана до конца: запрыгиваем к соседу
          c.vy = -Math.sqrt(2 * this.g * 58); c.vx += sgn(sup.dx) * 60; sup.r.len = this.rope; sup.r.used = 0; c.hangT = -.25; c.vault = .7; c.vcat = this.cats[sup.r.a === c.id ? sup.r.b : sup.r.a]; this.emit('mantle', { x: c.x, y: c.y });
        } else if (c.up && roof && out && (sup.l < 36 ? (c.tuck = .5) : (c.tuck -= dt) > 0)) { sup.r.len = Math.min(this.rope, sup.r.len + 130 * dt); sup.r.used = .25; } // прижало к дну полки: отпустить чуть верёвки, чтобы обогнуть край
        else if (c.up && c.vy > -420 && sup.l > 24 && sup.r.len > P.MINROPE) { sup.r.len = Math.min(sup.r.len, Math.max(P.MINROPE, sup.r.L - 14, sup.r.len - P.CLIMB * dt)); sup.r.climb = P.CLIMB; sup.r.used = .25; }
        else if (c.down) { sup.r.len = Math.min(this.rope, sup.r.len + 210 * dt); sup.r.used = .25; }
        else sup.r.used = .1;
      }
    }
    for (const r of this.ropes) { if (r.used > 0) { r.used -= dt; continue; } if (r.len > this.rope) r.len = Math.max(this.rope, r.len - 300 * dt);
      // страховка: верёвку зажало препятствием надолго — забираем отставшего в пузырь
      if (this.ropeOn(r) && r.L > r.len + 60) { r.bad = (r.bad || 0) + dt; if (r.bad > .8) { r.bad = 0; const a = this.cats[r.a], b = this.cats[r.b], worst = a.bot !== b.bot ? (a.bot ? a : b) : (!a.ground !== !b.ground ? (a.ground ? b : a) : a.y > b.y ? a : b); this.toBubble(worst); } } else r.bad = 0;
      if (r.len < this.rope) r.len = Math.min(this.rope, r.len + 260 * dt); }
  }

  // ---------- объекты ----------
  stepObjects(dt) {
    const t = this.time;
    for (const m of this.movers) {
      if (m.ch || m.sc || m.robot || m.raft || m.cart) continue; // их двигают stepMech, stepBeasts и stepChase
      const k = clamp(.5 - .72 * Math.cos((t / m.T + m.ph) * Math.PI * 2), 0, 1); // пауза на концах пути
      const nx = m.ax + (m.bx - m.ax) * k, ny = m.ay + (m.by - m.ay) * k;
      m.dx = nx - m.x; m.dy = ny - m.y; m.vx = m.dx / dt; m.vy = m.dy / dt;
      if (Math.abs(m.vx) > 900) m.vx = m.vy = 0;
      const riders = this.cats.filter(c => c.state === 'alive' && c.ground === m);
      m.x = nx; m.y = ny;
      for (const c of riders) { this.moveX(c, 0); c.y += m.dy; c.gvx = m.vx; }
    }
    for (const s of this.saws) { const k = .5 - .5 * Math.cos((t / s.T + s.ph) * Math.PI * 2); s.lx = s.x; s.ly = s.y; s.x = s.ax + (s.bx - s.ax) * k; s.y = s.ay + (s.by - s.ay) * k; }
    for (const m of this.moths) { const a = (t / m.T + m.ph) * Math.PI * 2; m.x = m.cx + Math.sin(a) * m.ax; m.y = m.cy + Math.sin(a * 2) * m.ay; }
    for (const k of this.crumbles) {
      if (k.st === 1 && (k.t -= dt) <= 0) { k.st = 2; k.t = 2.6; this.emit('crumbled', { x: k.x + k.w / 2, y: k.y, w: k.w }); }
      else if (k.st === 2 && (k.t -= dt) <= 0) k.st = 0;
    }
    for (const s of this.springs) if (s.a > 0) s.a = Math.max(0, s.a - dt * 3);
    this.stepMech(dt);
    for (const k of this.crates) this.stepCrate(k, dt);
    for (const b of this.buttons) {
      let n = 0;
      for (const c of this.cats) if (!b.crate && !b.mouse && !b.dog && !b.hog && c.state === 'alive' && c.ground && (b.who === undefined || c.id === b.who) && c.x > b.x - 6 && c.x < b.x + b.w + 6 && Math.abs(c.y + c.hh - b.y) < 44) n++;
      if (b.mouse) n = this.miceOn(b); else if (b.dog) n = this.beastsOn(b, this.dogs); else if (b.hog) n = this.beastsOn(b, this.hogs); else if (b.who === undefined) for (const k of this.crates) if (!k.dead && k.x + k.w > b.x + 8 && k.x < b.x + b.w - 8 && Math.abs(k.y + k.h - b.y) < 6) n += b.need;
      b.count = Math.min(n, b.need);
      if (n >= b.need) b.left = b.time; else if (b.left > 0) b.left = Math.max(0, b.left - dt);
      const on = n >= b.need || (b.latch && b.on) || b.left > 0;
      if (on !== b.on) { b.on = on; this.emit(on ? 'button' : 'buttonOff', { x: b.x + b.w / 2, y: b.y }); }
      b.press += ((b.on ? 1 : n / b.need * .6) - b.press) * Math.min(1, dt * 14);
    }
    this.gates.forEach((g, i) => {
      if (g.ch) g.want = this.signal(g.ch) || (g.keep && g.want); else { const bs = this.buttons.filter(b => b.gate === i); g.want = bs.length > 0 && bs.every(b => b.on); }
      const blocked = !g.want && this.cats.some(c => c.state === 'alive' && c.x + c.hw > g.x && c.x - c.hw < g.x + g.w && c.y + c.hh > g.y0 && c.y - c.hh < g.y0 + g.h);
      if (g.want) g.open = Math.min(1, g.open + dt * (g.T ? 1 / g.T : 1.6)); else if (!blocked) g.open = Math.max(0, g.open - dt * (g.Tc ? 1 / g.Tc : 2));
    });
  }
  stepCrate(k, dt) {
    if (k.dead > 0) { k.dead -= dt; if (k.dead <= 0) { k.dead = 0; k.x = k.x0; k.y = k.y0; k.vy = 0; this.emit('pop', { x: k.x + k.w / 2, y: k.y + k.h / 2 }); } return; }
    let n = 0, d = 0;
    for (const c of this.cats) if (c.state === 'alive' && c.pushing === k) { n += c.pushDir; }
    d = sgn(n); k.count = Math.abs(n);
    const goal = Math.abs(n) >= k.need ? d * 125 : 0; k.vx += (goal - k.vx) * Math.min(1, dt * 10); if (!goal && Math.abs(k.vx) < 4) k.vx = 0;
    const ox = k.x, oy = k.y;
    const body = { x: k.x + k.w / 2, y: k.y + k.h / 2, hw: k.w / 2, hh: k.h / 2, drop: 0 };
    if (k.vx && this.moveX(body, k.vx * dt, k)) k.vx = 0;
    k.vy = Math.min(900, k.vy + this.g * dt);
    const sv = this._boxes; this._boxes = sv.filter(b => b !== k);
    const hy = this.moveY(body, k.vy * dt); k.on = hy ? hy.box || null : null;
    if (this.float(k, body, dt)) k.on = null; else if (hy) { if (k.vy > 260) this.emit('thud', { x: body.x, y: body.y + body.hh }); k.vy = 0; }
    this._boxes = sv;
    k.x = body.x - body.hw; k.y = body.y - body.hh; k.dx = k.x - ox; k.dy = k.y - oy;
    for (const c of this.cats) if (c.state === 'alive' && c.ground === k) { c.x += k.dx; c.y += k.dy; }
    if (k.y > this.H * T + 120) k.dead = 1;
  }

  touch(c, dt) {
    for (const s of this.springs) if (c.x > s.x - 4 && c.x < s.x + s.w + 4 && c.vy >= -40 && c.y + c.hh > s.y - 16 && c.y + c.hh < s.y + 10 && !c.grip) {
      c.vy = -s.v * Math.sqrt(this.g / P.G); c.ground = null; c.coyote = 0; c.cut = false; s.a = 1; c.sprung = .5; this.emit('spring', { x: c.x, y: s.y, cat: c.id });
    }
    if (c.sprung > 0) c.sprung -= dt;
    if (this.flood && this.flood.y < c.y - 60) c.inv = 0;
    if (c.y > this.H * T + 90) { c.inv = 0; return this.kill(c, 'fall'); }
    if (c.inv > 0) return;
    const x0 = Math.floor((c.x - 11) / T), x1 = Math.floor((c.x + 11) / T);
    for (let x = x0; x <= x1; x++) {
      const yb = Math.floor((c.y + c.hh - 2) / T), yt = Math.floor((c.y - c.hh + 2) / T);
      if (this.tile(x, yb) === SPIKE && c.y + c.hh > yb * T + 24) return this.kill(c, 'spike');
      if (this.tile(x, yt) === SPIKED && c.y - c.hh < yt * T + 24) return this.kill(c, 'spike');
    }
    for (const s of this.saws) if (hyp(s.x - c.x, s.y - c.y) < s.r + 11) return this.kill(c, 'saw');
    if (this.beams.length && this.beamHit(c.x, c.y, 15)) return this.kill(c, 'beam');
    if (this.wet(c) || this.touchChase(c)) return;
    for (const m of this.moths) if (!m.dead && hyp(m.x - c.x, m.y - c.y) < 27) return this.kill(c, 'moth');
  }
  kill(c, why) {
    if (c.state !== 'alive' || c.inv > 0) return;
    c.state = 'dead'; c.sit = false; c.t = .55; c.vx = c.vy = 0; c.ground = null;
    if (!c.bot) {
      const p = this.players.find(p => this.cats[p.active] === c), tr = p ? p.trail : []; let i = tr.length - 1; while (i > 0 && !tr[i].g) i--; // хозяин мог смениться в этом же кадре
      tr.length = Math.max(0, i + 1); if (i >= 0 && tr[i]) tr[i].j = false;
      this.deaths++; this.score = Math.max(0, this.score - 50); this.combo = 0; }
    this.emit('death', { cat: c.id, x: c.x, y: Math.min(c.y, this.H * T - 10), why, bot: c.bot });
  }
  toBubble(c) { if (c.state === 'alive') { c.state = 'bubble'; c.sit = false; c.t = 0; c.ground = null; c.stuck = 0; this.emit('bubble', { x: c.x, y: c.y }); } }
  stepBubbles(dt) {
    const alive = this.cats.filter(c => c.state === 'alive');
    for (const c of this.cats) {
      if (c.state === 'dead') { if ((c.t -= dt) <= 0) { c.state = 'bubble'; c.t = 0; c.y = Math.min(c.y, this.H * T + 20); } }
      else if (c.state === 'bubble') {
        c.t += dt;
        if (!alive.length && !this.homing) continue;
        const pl = this.players.find(p => p.cats.includes(c.id)), lead = this.cats[pl.active];
        const key = o => (o === lead ? 0 : 100) + Math.abs(o.id - c.id);
        const firm = c.t > 3 ? alive.filter(o => o.ground) : []; // свой ведущий всё висит — лететь к тому, кто стоит
        const to = (firm.length ? firm : alive.slice()).sort((a, b) => key(a) - key(b))[0] || { x: this.door.x, y: this.door.y - c.hh, ground: 1 }; // дверь открыта, а живых нет — пузырь летит к домику
        const dx = to.x - c.x, dy = to.y - 4 - c.y, d = hyp(dx, dy), v = Math.min(d, (420 + c.t * 500) * dt);
        if (d > .5) { c.x += dx / d * v; c.y += dy / d * v; }
        if (d < 12 && to.ground && !this.nearHazard(to)) {
          c.x = to.x; c.y = to.y; c.state = 'alive'; c.vx = c.vy = 0; c.inv = 1.3; c.ground = null; c.stuck = 0;
          c.ptr = Math.max(0, pl.trail.length - 1); c.lastJ = pl.trail.length;
          for (const r of this.ropes) if (r.a === c.id || r.b === c.id) {
            this.resetRope(r); const o = this.cats[r.a === c.id ? r.b : r.a], d2 = hyp(o.x - c.x, o.y - c.y);
            if (o.state === 'alive' && d2 > this.rope) { if (o.bot && pl.cats.includes(o.id) && d2 > this.rope + 40) this.toBubble(o); else r.len = d2; } // далёкий бот летит следом, живого игрока верёвка подтянет плавно
          }
          this.emit('pop', { x: c.x, y: c.y, cat: c.id });
        }
      }
    }
    if (!alive.length && !this.homing && this.cats.some(c => c.state !== 'home') && this.cats.every(c => c.state !== 'dead')) { this.emit('wipe', {}); this.toCheckpoint(); }
  }
  nearHazard(c) { return this.saws.some(s => hyp(s.x - c.x, s.y - c.y) < s.r + 40) || !!this.beamHit(c.x, c.y, 34) || this.chaseHazard(c.x, c.y, true); }

  // ---------- очки ----------
  addScore(n, x, y, label) {
    this.combo++; this.comboT = 2.6; this.bestCombo = Math.max(this.bestCombo, this.combo);
    const mult = Math.min(5, 1 + Math.floor(this.combo / 4)), s = n * mult;
    this.score += s; this.emit('score', { x, y, s, mult, label });
  }
  ropeHit(x, y, rad) {
    for (const r of this.ropes) {
      if (!this.ropeOn(r) || r.L < r.len * .5) continue;
      const a = this.cats[r.a], b = this.cats[r.b], p = [a, ...r.pts, b];
      for (let i = 1; i < p.length; i++) if (segDist(x, y, p[i - 1].x, p[i - 1].y, p[i].x, p[i].y) < rad) return r;
    }
    return null;
  }
  pickups() {
    const alive = this.cats.filter(c => c.state === 'alive');
    for (const f of this.fish) {
      if (f.got) continue;
      if (alive.some(c => hyp(c.x - f.x, c.y - f.y) < 31)) { f.got = true; this.addScore(10, f.x, f.y); this.emit('fish', { x: f.x, y: f.y, n: this.combo }); }
      else if (this.ropeHit(f.x, f.y, 11)) { f.got = true; this.addScore(20, f.x, f.y, 'верёвкой!'); this.emit('fish', { x: f.x, y: f.y, n: this.combo, rope: true }); }
    }
    for (const m of this.moths) if (!m.dead) { const r = this.ropeHit(m.x, m.y, 15); if (r && r.L > r.len * .7) { m.dead = true; this.addScore(50, m.x, m.y, 'подсечка!'); this.emit('moth', { x: m.x, y: m.y }); } }
    const k = this.key;
    if (k && !k.used && !k.hide) {
      if (k.by === null) { const c = alive.find(c => hyp(c.x - k.x, c.y - k.y) < 36); if (c) { k.by = c.id; this.addScore(100, k.x, k.y, 'ключ!'); this.emit('key', { x: k.x, y: k.y }); } }
      else {
        const c = this.cats[k.by], tx = c.x - c.face * 26, ty = c.y - 34; k.x += (tx - k.x) * .06; k.y += (ty - k.y) * .06;
        if (c.state === 'alive' && hyp(c.x - this.door.x, c.y - this.door.y + 20) < 330 && alive.some(q => hyp(q.x - this.door.x, q.y - this.door.y + 20) < 64)) { // ключ может нести любой кот, лишь бы команда была рядом
          k.used = true; this.doorOpen = true; this.homing = true; for (const p of this.players) p.hold = false; for (const q of this.cats) q.sit = false; this.emit('door', { x: this.door.x, y: this.door.y }); }
      }
    }
    for (const c of alive) for (const f of this.checks) if (!f.on && Math.abs(c.x - f.x) < 34 && Math.abs(c.y + c.hh - f.y) < 70) { this.checks.forEach(o => o.cur = false); f.on = f.cur = true; this.cp = { x: f.x, y: f.y }; this.cpPhase = this.phase; this.cpRope = this.rope; if (this.cheeses) for (const q of this.cheeses) if (q.hx < f.x && q.st === 'held') { this.emit('pop', { x: q.x, y: q.y - 12 }); this.cheeseHome(q); } /* сыр из пройденной комнаты дальше флажка не уносят */ this.emit('check', { x: f.x, y: f.y }); }
    if (this.doorOpen) for (const c of alive) if (c.ground && Math.abs(c.x - this.door.x) < 18 && Math.abs(c.y + c.hh - this.door.y) < 12) { c.state = 'home'; this.emit('home', { x: c.x, y: c.y, cat: c.id }); }
  }
  finish() {
    if (!this.cats.every(c => c.state === 'home')) return;
    this.done = true;
    const got = this.fish.filter(f => f.got).length, par = this.def.par;
    const timeBonus = Math.max(0, Math.round((par * 1.5 - this.time) * 5)), clean = this.deaths === 0 ? 250 : 0;
    this.score += timeBonus + clean;
    this.result = { score: this.score, time: this.time, fish: got, total: this.fish.length, timeBonus, clean, deaths: this.deaths, combo: this.bestCombo,
      stars: [true, got >= Math.ceil(this.fish.length * .8), this.time <= par], par };
    this.emit('win', {});
  }

  // ---------- команды игрока ----------
  switchCat(pid, to) {
    const p = this.players[pid], ok = i => p.cats.includes(i) && this.cats[i].state !== 'home';
    if (to === undefined) { const n = p.cats.length, at = p.cats.indexOf(p.active); for (let k = 1; k <= n; k++) { const i = p.cats[(at - k + n * 2) % n]; if (ok(i)) { to = i; break; } } }
    if (to === undefined || !ok(to) || to === p.active) return;
    const c = this.cats[to], old = this.cats[p.active]; if (old.grip && old.ground && old.state === 'alive' && !this.homing) old.sit = true; // вцепился и переключились — остаётся сидеть
    c.sit = false; c.nudge = 0; /* бывший бот не должен дальше ползти сам */ p.trail.length = Math.min(p.trail.length, c.ptr + 1); p.active = to;
    for (const i of p.cats) { const o = this.cats[i]; o.ptr = Math.min(o.ptr, Math.max(0, p.trail.length - 1)); o.lastJ = Math.min(o.lastJ, o.ptr); o.stuck = 0; }
    this.emit('switch', { cat: to, x: c.x, y: c.y });
  }
  toggleHold(pid) { const p = this.players[pid]; if (p.cats.length < 2) return; const any = p.hold || p.cats.some(i => this.cats[i].sit); p.hold = !any; if (any) for (const i of p.cats) this.cats[i].sit = false; this.emit('hold', { on: p.hold, x: this.cats[p.active].x, y: this.cats[p.active].y }); }
  meow(pid) {
    const p = this.players[pid], a = this.cats[p.active]; if (p.meow > 0 || a.state !== 'alive') return;
    p.meow = 3; p.hold = false; for (const i of p.cats) this.cats[i].sit = false; this.emit('meow', { cat: a.id, x: a.x, y: a.y });
    for (const i of p.cats) { const c = this.cats[i]; if (i !== p.active && c.state === 'alive' && (hyp(c.x - a.x, c.y - a.y) > 90 || c.y > a.y + (c.ground ? 40 : 8))) this.toBubble(c); } // подпрыгнул под полкой — ещё не «рядом»
  }

  // ---------- боты: идут по следу ведущего ----------
  tx(p) { return p.ref ? p.ref.x + p.x : p.x; }
  ty(p) { return p.ref ? p.ref.y + p.y : p.y; }
  record(p, a) {
    const tr = p.trail, push = (x, y, ref, g, j) => tr.push({ x: ref ? x - ref.x : x, y: ref ? y - ref.y : y, ref, g, j });
    if (a.jumped) { push(a.jumped.x, a.jumped.y, a.jumped.ref, true, true); a.jumped = null; a.recG = false; return; }
    const g = a.ground, ref = g && (g.kind === 'mover' || g.kind === 'crate') ? g : null, l = tr[tr.length - 1];
    if (l && hyp(this.tx(l) - a.x, this.ty(l) - a.y) < 8 && !(g && g.kind !== 'cat' && !a.recG)) return;
    if (g && g.kind !== 'cat') for (let i = 0; i < tr.length - 12; i++) { const q = tr[i]; if (q.g && q.ref === ref && hyp(this.tx(q) - a.x, this.ty(q) - a.y) < 24) { // петлю в следе вырезаем
      tr.length = i + 1; for (const k of p.cats) { const c = this.cats[k]; c.ptr = Math.min(c.ptr, i); c.lastJ = Math.min(c.lastJ, i - 1); } break; } }
    if (a.hang && a.hangT > .3) a.hung = true;
    if (a.hung) { let i = tr.length - 1; while (i > 0 && !tr[i].g) i--; const q = tr[i]; // повисел в пропасти и вылез, откуда прыгал: прыжок из следа убираем, чтобы боты не прыгали следом
      if (q && q.g && Math.abs(this.tx(q) - a.x) < 125 && a.y < this.ty(q) + 14) { a.hung = false; if (tr.slice(i).some(k => !k.g && this.ty(k) > this.ty(q) + 60)) { while (i > 0 && tr[i].j) i--; tr.length = i + 1; tr[i].j = false; for (const c of this.cats) if (c.id === a.id || c.bot || p.cats.includes(c.id)) { c.ptr = Math.min(c.ptr, i); c.lastJ = Math.min(c.lastJ, i - 1); } } }
      else if (g && g.kind !== 'cat') a.hung = false; }
    const firm = !!g && g.kind !== 'cat'; push(a.x, a.y, ref, firm, false); a.recG = firm; // голова соседа — не земля, вести туда ботов нельзя
  }
  groundBelow(x, y, n) { const tx = Math.floor(x / T); let ty = Math.floor(y / T); for (let i = 0; i <= n; i++) { const t = this.tile(tx, ty + i); if (t === SOLID || t === ICE || t === ONEWAY) return true; if (t === SPIKE) return false; if (this.blocks.some(k => k.on && x > k.x && x < k.x + k.w && Math.floor(k.y / T) === ty + i)) return true; } return false; }

  // Пилы и мотыльки ходят по расписанию, поэтому бот может заглянуть вперёд: через сколько секунд его заденет
  hazardAt(x, y, t) {
    for (const s of this.saws) { const k = .5 - .5 * Math.cos((t / s.T + s.ph) * Math.PI * 2); if (hyp(s.ax + (s.bx - s.ax) * k - x, s.ay + (s.by - s.ay) * k - y) < s.r + 19) return true; }
    for (const m of this.moths) if (!m.dead) { const a = (t / m.T + m.ph) * Math.PI * 2; if (hyp(m.cx + Math.sin(a) * m.ax - x, m.cy + Math.sin(a * 2) * m.ay - y) < 34) return true; }
    return this.beams.length > 0 && !!this.beamHit(x, y, 22) || this.chaseHazard(x, y);
  }
  hitTime(c, dir, jump) {
    const fly = this.jumpV * 2 / this.g, T1 = jump ? fly + .3 : .55; let far = 1e9; if (!jump && dir) for (const k of this._boxes) if (c.y + c.hh > k.y + 2 && c.y - c.hh < k.y + k.h && (k.x + k.w / 2 - c.x) * dir > 0) far = Math.min(far, Math.max(0, (dir > 0 ? k.x - c.x : c.x - k.x - k.w) - c.hw)); // дальше ящика или решётки не уйти
    // после приземления тоже должно быть чисто
    for (let q = .04; q <= T1; q += .04) { const y = jump ? Math.min(c.y, c.y - this.jumpV * q + this.g * q * q / 2) : c.y; if (this.hazardAt(c.x + dir * Math.min(far, P.RUN * q), y, this.time + q)) return q; }
    return 9;
  }
  botInput(c, k, p, lead, dt) {
    if (c !== lead && c.cart && c.cart === lead.cart && c.cart.st !== 'done') return this.cartBot(c, k, lead);
    if (c !== lead && c.ground && this.owls.length && this.owlFear(c)) { c.fear = (c.fear || 0) + dt; if (c.fear > 4 && lead.ground && lead.state === 'alive' && !this.tethered(c) && !this.owlFear(lead)) { c.fear = 0; this.toBubble(c); } c.stuck = 0; c.wait = true; c.nudge = 0; return { l: 0, r: 0, u: 0, d: 1 }; } c.fear = 0; // сова смотрит — замереть, а если она никогда не моргает — улететь к ведущему
    const j0 = c.lastJ, o = this.botPlan(c, k, p, lead, dt);
    if (c === lead || !c.ground || o.d || c.state !== 'alive' || !(this.saws.some(s => Math.abs(s.x - c.x) < 330 && Math.abs(s.y - c.y) < 330) || this.moths.some(m => !m.dead && Math.abs(m.x - c.x) < 260 && Math.abs(m.y - c.y) < 260) || this.beams.some(b => b.on && Math.abs(clamp(c.x, Math.min(b.x, b.x + b.dx * b.len), Math.max(b.x, b.x + b.dx * b.len)) - c.x) < 260) || this.arms.some(a => a.k > .1 && Math.abs(a.x - c.x) < 200))) return o;
    const d = o.r - o.l; if (this.hitTime(c, d, o.u) === 9) return o;
    c.lastJ = j0; let best = null, bt = -1;
    for (const [dd, u] of [[0, 0], [-d || -1, 0], [d || 1, 0], [0, 1], [d || 1, 1], [-d || -1, 1]]) {
      if (dd && !this.groundBelow(c.x + dd * (u ? 150 : 40), c.y, 2)) continue;
      const h = this.hitTime(c, dd, u); if (h > bt) { bt = h; best = [dd, u]; } if (h === 9) break;
    }
    if (best) { o.l = best[0] < 0 ? 1 : 0; o.r = best[0] > 0 ? 1 : 0; o.u = best[1]; if (best[1]) c.prevU = false; c.nudge = 0; }
    c.dodge = (c.dodge || 0) + dt; if (c.dodge > 5 && lead.ground) { c.dodge = 0; this.toBubble(c); } return o;
  }
  botPlan(c, k, p, lead, dt) {
    const o = { l: 0, r: 0, u: 0, d: 0 }; c.nudge = 0; c.botPush = null; if (c.dodge > 0) c.dodge -= dt * .3; c.wait = false; c.boost = 1;
    if (c.jumped && c !== lead) c.jumped = null;
    const go = dx => { if (dx > 0) o.r = 1; else if (dx < 0) o.l = 1; };
    for (const r of this.ropesOf(c)) { const n = this.cats[r.a === c.id ? r.b : r.a]; if (c.ground && n.hang && r.taut && n.y > c.y + 24 && !(this.safeDrop(n) && (n === lead || lead.y > n.y))) { o.d = 1; c.wait = true; c.stuck = 0; return o; } }
    if (this.homing && c.ground && Math.abs(c.y + c.hh - this.door.y) < 30 && Math.abs(this.door.x - c.x) < 200 && this.groundBelow((c.x + this.door.x) / 2, c.y, 1)) { const dx = this.door.x - c.x; if (Math.abs(dx) > 6) go(dx); return o; } // домик рядом — прямо к нему, без следа
    if (c.stay && c.ground) { o.d = 1; c.wait = true; return o; }
    if (c !== lead && c.ground) {
      if (lead.state !== 'alive' && !this.homing) { o.d = 1; c.wait = true; return o; }
      // ведущий летит вниз и ещё никуда не приземлился: упереться и держать верёвку
      if (!lead.ground && !lead.windy && lead.y > c.y + 20 && !this.safeDrop(lead) && !(c.ground.kind === 'crumble')) { o.d = 1; c.wait = true; return o; }
    }
    if (!c.ground && c.hangT > .18 && c.sup && !(lead !== c && lead.state === 'alive' && lead.y > c.y - 30 && this.safeDrop(c))) {
      o.u = 1; const dx = c.sup.dx; if (Math.abs(dx) > .12) go(dx); else if (c.wall) go(c.wall);
      c.stuck += dt; if (c.stuck > 3.2 && lead !== c && lead.ground) this.giveUp(c); return o;
    }
    if (c !== lead && lead.pushing && c.ground && Math.abs(lead.y - c.y) < 60) { const b = lead.pushing, side = (lead.pushDir > 0 ? b.x - c.hw : b.x + b.w + c.hw) - lead.pushDir * (c.bot ? k * 27 : -14), dx = side - c.x; if (dx * lead.pushDir > -60) { if (Math.abs(dx) > 5) go(dx); if (Math.abs(dx) < 16) { c.botPush = b; c.pushDir = lead.pushDir; c.face = lead.pushDir; } c.stuck = 0; return o; } } // толкают гуськом
    const tr = p.trail, end = tr.length - 1;
    const onBtn = this.buttons.some(b => !b.on && lead.ground && lead.x > b.x - 6 && lead.x < b.x + b.w + 6 && Math.abs(lead.y + lead.hh - b.y) < 44);
    const gap = this.homing ? 0 : k * (onBtn ? 14 : lead.ground && lead.ground.robot ? 18 : lead.ground && lead.ground.kind === 'mover' ? 28 : 44);
    if (end < 1) { const dx = (this.homing ? this.door.x : lead.x) - c.x; if (Math.abs(dx) > gap + 6 && (this.groundBelow(c.x + sgn(dx) * 34, c.y, 4) || !c.ground)) go(dx); return o; }
    // продвинуться по следу
    c.ptr = Math.min(c.ptr, end); let q = c.ptr;
    if (c.ground) { for (let i = q + 1; i <= Math.min(q + 70, end); i++) { const t = tr[i]; if (t.g && hyp(this.tx(t) - c.x, this.ty(t) - c.y) < 22) { if (t.j && c.lastJ < i) { q = i; break; } q = i; } }
      // верёвка протащила кота далеко вперёд: искать след там, где он сейчас, а не бежать назад
      if (q === c.ptr && hyp(this.tx(tr[q]) - c.x, this.ty(tr[q]) - c.y) > 60) for (let i = q + 71; i <= end; i++) { const t = tr[i]; if (t.g && hyp(this.tx(t) - c.x, this.ty(t) - c.y) < 26) { q = i; break; } } }
    else for (let i = q + 1; i <= Math.min(q + 14, end) && !(tr[i - 1].j && i - 1 > c.lastJ); i++) if (hyp(this.tx(tr[i]) - c.x, this.ty(tr[i]) - c.y) < 34) q = i;
    // слез с платформы не там, где ведущий: продолжить с ближайшей твёрдой точки следа, а не ждать платформу
    if (c.ground && !c.ground.kind && tr[q].ref) for (let i = q + 1; i <= end; i++) { const t = tr[i], dx = this.tx(t) - c.x; if (t.g && !t.ref && Math.abs(this.ty(t) - c.y) < 26 && Math.abs(dx) < 170 && this.groundBelow(c.x + dx / 3, c.y, 1) && this.groundBelow(c.x + dx * 2 / 3, c.y, 1)) { q = i; c.lastJ = Math.max(c.lastJ, i - 1); break; } }
    c.ptr = q;
    // уже на другой чаше весов, чем думает след: продолжить с неё
    if (c.ground && c.ground.sc && tr[q].ref !== c.ground) {
      let i = q + 1; while (i <= end && tr[i].ref !== c.ground) i++;
      if (i <= end) { q = i; c.lastJ = Math.max(c.lastJ, i - 1); }
      else for (i = q + 1; i < end; i++) if (tr[i].g && !tr[i].ref && Math.abs(this.tx(tr[i]) - c.x) < 160 && Math.abs(this.ty(tr[i]) - c.y) < 130) { c.ptr = c.lastJ = i - 1; o.u = 1; c.prevU = false; go(this.tx(tr[Math.min(i + 6, end)]) - c.x); return o; } // ведущий на эту чашу не наступал: прыгать сразу к его следу
    }
    c.ptr = q;
    const nextG = i => { while (i < end && !tr[i].g) i++; return i; };
    if (c.vault > 0) { c.vault -= dt; if (c.ground) c.vault = 0; else { const dx = this.vaultX(c) - c.x; if (Math.abs(dx) > 10) go(dx); return o; } } // запрыгнул по верёвке — рулить к тому, кто держал
    if (!c.ground) {
      let from = Math.max(q, c.lastJ) + 1;
      if (c.windy) for (let i = end; i > from; i--) if (!tr[i].g && Math.abs(this.tx(tr[i]) - c.windy.x - c.windy.w / 2) < c.windy.w / 2) { from = i; break; } // в потоке ветра цель — место, где ведущий из него вышел
      const L = nextG(Math.min(from, end)), t = tr[L], x = this.tx(t), y = this.ty(t);
      if (c.windy && c.y > y - 22) go(Math.abs(c.windy.x + c.windy.w / 2 - c.x) > 10 ? c.windy.x + c.windy.w / 2 - c.x : 0);
      else if (Math.abs(x - c.x) > 7) go(x - c.x);
      o.u = c.vy < 0 && c.cut ? 1 : 0;
      return o;
    }
    const rest = (end - q) * 8;
    c.boost = rest > gap + 24 ? 1.3 : 1;
    if (rest <= gap || q >= end) {
      if (c !== lead && lead.ground && !this.homing && (hyp(lead.x - c.x, lead.y - c.y) > gap + 130 || Math.abs(lead.y - c.y) > 90)) { c.stuck += dt; if (c.stuck > 3) this.giveUp(c); } else c.stuck = 0; // след кончился, а ведущий далеко
      if (this.homing) { const dx = this.door.x - c.x; if (Math.abs(dx) > 6) go(dx); return o; }
      if (lead.ground && hyp(lead.x - c.x, lead.y - c.y) > gap + 60 && Math.abs(lead.y - c.y) < 30 && this.groundBelow(c.x + sgn(lead.x - c.x) * 34, c.y, 3)) go(lead.x - c.x);
      else for (const n of this.cats) if (n !== c && n.state === 'alive' && n.ground && !onBtn && Math.abs(n.y - c.y) < 8 && Math.abs(n.x - c.x) < 38) { const s = sgn(c.x - n.x) || (c.id > n.id ? 1 : -1); if (this.groundBelow(c.x + s * 24, c.y, 1)) c.nudge = s * 45; }
      return o;
    }
    let j = -1; for (let i = q; i <= Math.min(q + 4, end); i++) if (tr[i].j && i > c.lastJ) { j = i; break; }
    if (j >= 0) {
      const t = tr[j], dx = this.tx(t) - c.x, after = tr[Math.min(j + 5, end)], jd = sgn(this.tx(after) - this.tx(t));
      const past = jd && dx * jd <= 0 && Math.abs(dx) < 60 && c.vx * jd > 0;
      if (Math.abs(dx) > 11 && !past) { if (t.ref && c.ground !== t.ref && Math.abs(dx) > 70) { this.waitBot(c, dt, lead); return o; } go(dx); }
      else {
        const L = nextG(j + 1 > end ? end : j + 1), e = tr[L], ex = this.tx(e) - c.x, ey = this.ty(e) - c.y;
        const free = this.jumpV * 2 / this.g * P.RUN + 26, moving = e.ref || t.ref;
        if (moving && e.g && (Math.abs(ex) > free * .92 || ey < -this.jumpV * this.jumpV / 2 / this.g)) { this.waitBot(c, dt, lead); return o; }
        o.u = 1; c.prevU = false; c.lastJ = j; go(Math.abs(ex) > 7 ? ex : 0);
      }
    } else {
      const t = tr[Math.min(q + 3, end)], dx = this.tx(t) - c.x;
      if (t.ref && c.ground !== t.ref && Math.abs(dx) > 60) { this.waitBot(c, dt, lead); return o; }
      if (!t.g) go(this.tx(tr[nextG(Math.min(q + 3, end))]) - c.x); else if (Math.abs(dx) > 4) go(dx);
    }
    // застрял — подпрыгнуть, а если не помогло, прилететь к ведущему в пузыре
    if (hyp(c.x - c.sx, c.y - c.sy) > 26) { c.sx = c.x; c.sy = c.y; c.stuck = 0; } else c.stuck += dt;
    if (c.stuck > .8 && Math.floor(c.stuck / .7) !== Math.floor((c.stuck - dt) / .7)) { o.u = 1; c.prevU = false; }
    if (c.stuck > 2.4 && lead !== c && lead.ground) this.giveUp(c);
    return o;
  }
  // под котом есть безопасная земля: значит, ведущий спускается нарочно, держать его не надо
  vaultX(c) { const v = c.vcat, l = this.groundBelow(v.x - 34, v.y, 1), r = this.groundBelow(v.x + 34, v.y, 1); return v.x + (l && !r ? -22 : r && !l ? 22 : 0); } // держащий стоит на краю — приземляться дальше от обрыва
  safeDrop(c) { return this.groundBelow(c.x, c.y, 9) || this.movers.some(m => c.x > m.x - 4 && c.x < m.x + m.w + 4 && m.y > c.y && m.y < c.y + 5 * T); }
  waitBot(c, dt, lead) { c.wait = true; c.stuck += dt; if (c.stuck > 7 && lead !== c && lead.ground) this.giveUp(c); }
  giveUp(c) { if (this.tethered(c)) c.stuck = 0; else this.toBubble(c); }
}

G.Core = { P, T, EMPTY, SOLID, ICE, SPIKE, SPIKED, ONEWAY, LevelBuilder, World, clamp, segDist };
})(typeof window !== 'undefined' ? window : globalThis);
