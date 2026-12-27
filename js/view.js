// Показ мира: камера, верёвка, объекты, частицы.
(function (G) {
'use strict';
const { T, P, clamp } = G.Core, A = G.Art, TAU = Math.PI * 2, { blob, rnd } = A, FONT = '"Balsamiq Sans","Trebuchet MS",sans-serif', INK = '#3a2140';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const N = 17, CH = 16;

class View {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.t = 0; this.layers = {}; this.resize(); }
  resize() {
    const d = Math.min(2, devicePixelRatio || 1); this.w = innerWidth; this.h = innerHeight; this.dpr = d; this.cv.width = this.w * d; this.cv.height = this.h * d; this.skyC = null;
  }
  load(world, menu) {
    this.world = world; this.menu = menu; this.th = A.THEMES[world.def.theme]; this.skyC = null; this.chunks = {}; this.parts = []; this.texts = []; this.shake = 0; this.flash = 0;
    const L = this.layers[world.def.theme] ||= [0, 1, 2].map(i => A.hillLayer(this.th, i)); this.hills = L;
    this.cs = world.cats.map(c => ({ sq: 0, sv: 0, walk: 0, speed: 0, rot: 0, tail: 0, blink: 1 + c.id, face: 1, lx: 0, ly: 0, happy: 0, meow: 0, fade: 1 }));
    this.rv = world.ropes.map(r => ({ n: Array.from({ length: N }, () => ({ x: 0, y: 0, px: 0, py: 0 })), init: false, k: 0, buzz: 0 }));
    this.amb = Array.from({ length: calm ? 0 : 46 }, (_, i) => ({ x: rnd(i) * 1600, y: rnd(i + 50) * 900, z: .4 + rnd(i + 9) * .9, s: rnd(i + 3) * 9 }));
    const f = this.focus(); this.cx = f.x; this.cy = f.y;
  }
  focus() {
    const w = this.world; let cs = w.cats.filter(c => c.state !== 'home'); if (!cs.length) return { x: w.door.x, y: w.door.y - 60 };
    const al = cs.filter(c => c.state !== 'dead'); if (al.length) cs = al;
    let x = cs.reduce((s, c) => s + c.x, 0) / cs.length, y = cs.reduce((s, c) => s + c.y, 0) / cs.length;
    if (w.players.length === 1 && !this.menu) { const a = w.cats[w.players[0].active]; if (a.state === 'alive') { x = x * .3 + a.x * .7 + clamp(a.vx * .28, -80, 80); y = y * .3 + a.y * .7;
      if (a.cart && a.cart.st === 'go' && this.S) x = a.cart.x + Math.min(190, this.w / this.S * .2); // впереди видно брёвна и повороты
      if (this.S) { const vh = this.h / this.S; y = Math.min(y, Math.min(...cs.map(c => c.y)) - 60 + vh * .56); y = Math.max(y, a.y + 80 - vh * .44); } } } // все коты в кадре, но ведущий важнее
    if (w.giant && !w.giant.off && w.giant.st !== 'sleep') x -= 80; // погоню должно быть видно
    return { x, y };
  }
  puff(x, y, n, o = {}) { if (calm) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = o.a !== undefined ? o.a + (Math.random() - .5) * (o.spread || 1) : Math.random() * TAU, v = (o.v || 90) * (.4 + Math.random() * .8); this.parts.push({ x: x + (Math.random() - .5) * (o.w || 8), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 120, r: (o.r || 4) * (.6 + Math.random() * .8), t: 0, life: (o.life || .5) * (.7 + Math.random() * .6), c: Array.isArray(o.c) ? o.c[Math.floor(Math.random() * o.c.length)] : o.c || 'rgba(255,255,255,.85)', k: o.k || 'dot' }); } }
  events(evs) {
    const cs = this.cs, w = this.world;
    for (const e of evs) switch (e.type) {
      case 'jump': cs[e.cat].sv = 5.5; this.puff(e.x, e.y, 6, { v: 70, g: -20, r: 5 }); break;
      case 'land': cs[e.cat].sv = -clamp(e.v / 110, 2, 8); this.puff(e.x, e.y, Math.min(12, e.v / 70 | 0), { a: -Math.PI / 2, spread: 3, v: 80, g: 0, r: 5 }); break;
      case 'mantle': this.puff(e.x, e.y, 4, { v: 50 }); break;
      case 'spring': cs[e.cat].sv = 9; this.puff(e.x, e.y, 12, { a: -Math.PI / 2, spread: 2, v: 190, c: ['#ffd6e6', '#fff', '#ffe27a'] }); break;
      case 'fish': this.puff(e.x, e.y, e.rope ? 14 : 9, { v: 130, k: 'star', r: 5, g: 60, c: ['#ffe27a', '#fff6c9', '#7fe3ff'], life: .6 }); break;
      case 'score': this.texts.push({ x: e.x, y: e.y - 18, t: 0, s: '+' + e.s, l: e.label, m: e.mult }); break;
      case 'key': case 'check': case 'button': this.puff(e.x, e.y - 20, 20, { v: 170, k: 'star', r: 6, c: ['#ffe27a', '#ffffff', '#ff9fc0'], life: .8 }); break;
      case 'door': this.puff(e.x, e.y - 40, 34, { v: 230, k: 'heart', r: 7, c: ['#ff7fa3', '#ffb3c8', '#ffe27a'], life: 1.1 }); this.flash = .35; break;
      case 'home': this.puff(e.x, e.y - 10, 12, { v: 120, k: 'heart', r: 6, g: -60, c: ['#ff7fa3', '#ffb3c8'], life: 1 }); break;
      case 'death': this.puff(e.x, e.y, 22, { v: 200, r: 6, c: [A.CATS[e.cat].fur, A.CATS[e.cat].dark, '#ffffff'], life: .7 }); this.shake = e.bot ? 3 : 8; if (!e.bot) this.texts.push({ x: e.x, y: e.y - 24, t: 0, s: '−50', bad: true }); break;
      case 'bubble': case 'pop': this.puff(e.x, e.y, 12, { v: 130, g: 0, k: 'ring', r: 6, c: 'rgba(200,240,255,.9)' }); break;
      case 'crumbled': this.puff(e.x, e.y, 16, { w: e.w, v: 90, g: 700, r: 6, k: 'chip', c: this.th.plank, life: .8 }); break;
      case 'moth': this.puff(e.x, e.y, 20, { v: 160, r: 5, c: ['#c79bff', '#8a62d6', '#ffe3ff'], life: .8 }); break;
      case 'thud': this.shake = 4; this.puff(e.x, e.y, 10, { w: 70, v: 70, g: 0, r: 6 }); break;
      case 'meow': cs[e.cat].meow = .7; this.puff(e.x, e.y - 30, 7, { v: 120, k: 'ring', g: 0, r: 8, c: '#fff' }); break;
      case 'pet': cs[e.cat].happy = 1.3; cs[e.cat].sv = 5; this.puff(e.x, e.y - 22, 9, { v: 120, k: 'heart', r: 6, g: -70, c: ['#ff7fa3', '#ffb3c8', '#ffe27a'], life: 1 }); break;
      case 'switch': this.puff(e.x, e.y - 20, 9, { v: 110, k: 'star', r: 4, c: [A.CATS[e.cat].scarf, '#fff'] }); cs[e.cat].sv = 4; break;
      case 'win': cs.forEach(c => c.happy = 99); break;
      default: this.mechEvent(e); this.miceEvent(e); this.beastEvent(e); this.chaseEvent(e);
    }
  }
  update(dt) {
    this.t += dt; const w = this.world, f = this.focus(), k = 1 - Math.exp(-dt * 5.5);
    this.cx += (f.x - this.cx) * k; this.cy += (f.y - this.cy) * k; this.shake = Math.max(0, this.shake - dt * 22); this.flash = Math.max(0, this.flash - dt);
    w.cats.forEach((c, i) => {
      const s = this.cs[i]; s.sv += (-s.sq * 260 - s.sv * 15) * dt; s.sq = clamp(s.sq + s.sv * dt * 3, -.35, .4);
      const rv = c.ground ? c.vx - c.gvx : 0; s.speed += (clamp(Math.abs(rv) / 220, 0, 1.1) - s.speed) * Math.min(1, dt * 14); s.walk += Math.abs(rv) * dt * .085 * (rv * s.face < 0 ? -1 : 1);
      s.face += ((c.face || 1) - s.face) * Math.min(1, dt * 18);
      const rot = c.hang && c.sup ? clamp(c.sup.dx * .75 * Math.sign(-c.sup.dy || 1), -.7, .7) + c.vx * .0004 : c.ground ? 0 : clamp(c.vx * c.vy * .0000012, -.25, .25);
      s.rot += (rot - s.rot) * Math.min(1, dt * 11); s.tail += (clamp(-c.vy * .022, -12, 16) - s.tail) * Math.min(1, dt * 9);
      if ((s.blink -= dt) < -.12) s.blink = 1.5 + Math.random() * 3.5; if (s.happy > 0) s.happy -= dt; if (s.meow > 0) s.meow -= dt;
      const eye = this.eye, tx = clamp(eye ? (eye.x - c.x) / 130 : (c.vx || c.face * 60) / 200, -1, 1) * Math.sign(s.face || 1), ty = clamp(eye ? (eye.y - c.y) / 130 : c.vy / 400, -1, 1); s.lx += (tx - s.lx) * Math.min(1, dt * 8); s.ly += (ty - s.ly) * Math.min(1, dt * 8);
      if (c.state === 'home') s.fade = Math.max(0, s.fade - dt * 3); else s.fade = 1;
      if (c.ground && c.grip && Math.abs(c.vx - c.gvx) > 40 && Math.random() < .4) this.puff(c.x, c.y + c.hh, 1, { v: 40, r: 4 });
    });
    this.mechUpdate(dt); this.beastsUpdate(dt); this.chaseUpdate(dt);
    w.ropes.forEach((r, i) => this.rope(r, this.rv[i], dt));
    for (const p of this.parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 1.8 * dt; } this.parts = this.parts.filter(p => p.t < p.life);
    for (const q of this.texts) q.t += dt; this.texts = this.texts.filter(q => q.t < 1.1);
    if (!calm && w.winds.length) for (const q of w.winds) if (q.on && Math.random() < .5) this.parts.push({ x: q.x + Math.random() * q.w, y: q.y + q.h * Math.random(), vx: 0, vy: -q.v * 1.1, g: 0, r: 14 + Math.random() * 26, t: 0, life: .7, c: 'rgba(255,255,255,.55)', k: 'streak' });
  }
  rope(r, v, dt) { // видимая верёвка: лёгкая цепочка точек, натянутую подменяем точным путём
    const w = this.world, a = w.cats[r.a], b = w.cats[r.b], n = v.n; if (!w.ropeOn(r)) { v.init = false; return; }
    const pts = [{ x: a.x + 2, y: a.y + 1 }, ...r.pts, { x: b.x + 2, y: b.y + 1 }]; const seg = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); seg.push(d); L += d; }
    const at = k => { let d = k * L; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const q = seg[i] ? d / seg[i] : 0; return [pts[i].x + (pts[i + 1].x - pts[i].x) * q, pts[i].y + (pts[i + 1].y - pts[i].y) * q]; } d -= seg[i]; } };
    if (!v.init || r.reset) { n.forEach((p, i) => { const [x, y] = at(i / (N - 1)); p.x = p.px = x; p.y = p.py = y; }); v.init = true; r.reset = false; }
    const rest = Math.min(Math.max(r.len, L), L + 46) / (N - 1), h = Math.min(dt, .033);
    for (const p of n) { const vx = (p.x - p.px) * .965, vy = (p.y - p.py) * .965; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 1500 * h * h; }
    for (let it = 0; it < 10; it++) { n[0].x = pts[0].x; n[0].y = pts[0].y; const e = pts[pts.length - 1]; n[N - 1].x = e.x; n[N - 1].y = e.y;
      for (let i = 1; i < N; i++) { const p = n[i - 1], q = n[i], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, k = (d - rest) / d * .5; if (d < rest) continue; const wa = i === 1 ? 0 : 1, wb = i === N - 1 ? 0 : 1, m = wa + wb || 1; p.x += dx * k * wa * 2 / m; p.y += dy * k * wa * 2 / m; q.x -= dx * k * wb * 2 / m; q.y -= dy * k * wb * 2 / m; } }
    for (let i = 1; i < N - 1; i++) { const p = n[i], tx = Math.floor(p.x / T), ty = Math.floor((p.y + 3) / T); if (w.solid(tx, ty)) { if (!w.solid(tx, ty - 1)) p.y = ty * T - 3; else if (!w.solid(Math.floor(p.px / T), ty)) p.x = p.px; }
      else if (w.tile(tx, ty) === G.Core.ONEWAY && a.y < ty * T && b.y < ty * T) p.y = Math.min(p.y, ty * T - 3);
      for (const o of w._oneways || []) if (p.x > o.x && p.x < o.x + o.w && p.y > o.y - 3 && p.y < o.y + 40 && a.y < o.y && b.y < o.y) p.y = o.y - 3; }
    const tk = clamp((L / r.len - .8) / .17, 0, 1); v.k += (tk - v.k) * Math.min(1, dt * 16);
    if (r.taut && r.tension > (v.pt || 0) + 1.6 && r.tension > 2.4) v.buzz = 1; v.pt = (v.pt || 0) + (r.tension - (v.pt || 0)) * Math.min(1, dt * 4); v.buzz = Math.max(0, v.buzz - dt * 3);
    v.d = n.map((p, i) => { const [x, y] = at(i / (N - 1)), z = Math.sin(this.t * 90 + i * 1.9) * v.buzz * 2.2 * Math.sin(i / (N - 1) * Math.PI) * (calm ? 0 : 1); return [p.x + (x - p.x) * v.k, p.y + (y - p.y) * v.k + z]; }); v.t = clamp((r.tension - .8) / 3.5, 0, 1) * (r.taut ? 1 : 0);
  }

  // ---------- рисование ----------
  draw() {
    const g = this.g, w = this.world, d = this.dpr, W = this.w, H = this.h;
    const S = this.menu ? Math.min(W / 760, H / 640) : Math.max(.5, Math.min(H / 620, W / (W < 700 ? 600 : 820))); this.S = S;
    const vw = W / S, vh = H / S, ww = w.W * T, wh = w.H * T;
    let x = this.cx - vw / 2, y = this.cy - vh * (this.menu ? .5 : .56);
    if (this.menu) { x = ww / 2 - vw / 2; y = this.menuY(vh); } else { x = ww < vw ? (ww - vw) / 2 : clamp(x, w.giant ? -6 * T : 0, ww - vw); y = Math.min(y, wh - vh + 20); y = Math.max(y, -200); }
    if (this.shake && !calm) { x += (Math.random() - .5) * this.shake; y += (Math.random() - .5) * this.shake; }
    this.ox = x; this.oy = y;
    g.setTransform(d, 0, 0, d, 0, 0);
    if (!this.skyC) this.skyC = A.sky(this.th, W * d, H * d); g.drawImage(this.skyC, 0, 0, W, H);
    this.hills.forEach((c, i) => { const f = [.12, .25, .42][i], k = S * [.8, .9, 1][i], lw = A.LW * k, lh = A.LH * k; let sx = -((x * f * S) % lw); if (sx > 0) sx -= lw; const sy = H - lh * [.98, .84, .72][i] - (y - (wh - vh)) * S * f * .35 ; for (; sx < W; sx += lw) g.drawImage(c, sx, sy, lw + .7, lh); });
    const hz = g.createLinearGradient(0, H * .35, 0, H); hz.addColorStop(0, 'rgba(255,255,255,0)'); hz.addColorStop(1, this.th.haze); g.fillStyle = hz; g.fillRect(0, 0, W, H);
    g.save(); g.scale(S, S); g.translate(-x, -y); this.vis = [x - 90, x + vw + 90, y - 90, y + vh + 90];
    this.beastsBehind(g); this.chaseBehind(g); this.behind(g);
    const q = Math.min(2, Math.max(1, Math.ceil(S * d * 2) / 2)); for (let cx = Math.floor(Math.max(0, x) / (CH * T)); cx * CH * T < Math.min(ww, x + vw); cx++) { const n = Math.min(CH, w.W - cx * CH), c = this.chunks[cx] ||= A.terrain(w, this.th, cx * CH, n, q); g.drawImage(c, cx * CH * T, 0, n * T + .7, (w.H + 1) * T); }
    if (w.giant && x < 0 && this.chunks[0]) { g.save(); g.scale(-1, 1); g.drawImage(this.chunks[0], -2, 0, CH * T, (w.H + 1) * T); g.restore(); } // пол под спящим великаном: зеркало первого куска
    this.objects(g); this.drawMice(g); this.drawBeasts(g); this.drawChase(g); this.ropes(g); this.cats(g); this.cheeseFront(g); this.beastsFront(g); this.chaseFront(g); this.lanternFront(g); this.front(g);
    g.restore();
    this.ambient(g, W, H, x, y);
    if (this.flash) { g.fillStyle = `rgba(255,250,220,${this.flash})`; g.fillRect(0, 0, W, H); }
    if (!this.vg || this.vg.w !== W || this.vg.h !== H) { const q = g.createRadialGradient(W / 2, H * .48, Math.min(W, H) * .45, W / 2, H / 2, Math.hypot(W, H) * .56); q.addColorStop(0, 'rgba(30,8,50,0)'); q.addColorStop(1, 'rgba(30,8,50,.36)'); this.vg = { w: W, h: H, q }; }
    g.fillStyle = this.vg.q; g.fillRect(0, 0, W, H);
  }
  menuY(vh) { return 5 * T - vh * .345; }
  on(x, y, m = 0) { const v = this.vis; return x > v[0] - m && x < v[1] + m && y > v[2] - m && y < v[3] + m; }
  star(g, x, y, r, a = 0) { g.beginPath(); for (let i = 0; i < 10; i++) { const q = a + i * Math.PI / 5 - Math.PI / 2, k = i % 2 ? r * .48 : r; g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.closePath(); g.fill(); }
  heart(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.7, y - r * .2, x - r * .8, y - r * 1.3, x, y - r * .35); g.bezierCurveTo(x + r * .8, y - r * 1.3, x + r * 1.7, y - r * .2, x, y + r); g.fill(); }
  paw(g, x, y, r) { g.beginPath(); g.ellipse(x, y + r * .35, r * .62, r * .5, 0, 0, TAU); g.fill(); for (const [a, b] of [[-.72, -.2], [-.27, -.62], [.27, -.62], [.72, -.2]]) blob(g, x + a * r, y + b * r, r * .24); }
  label(g, s, x, y, size, fill = '#fff', stroke = INK, lw = 4) { g.font = `700 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = lw; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y); }

  behind(g) {
    const w = this.world, t = this.t;
    this.mechBehind(g);
    for (const q of w.winds) { if (!q.on) { g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 2; g.setLineDash([6, 10]); g.strokeRect(q.x + 4, q.y, q.w - 8, q.h); g.setLineDash([]); continue; } const gr = g.createLinearGradient(q.x, 0, q.x + q.w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.26)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(q.x, q.y, q.w, q.h); }
    for (const s of w.signs || w.lv.signs) { const x = s.x * T + 24, y = s.y * T; if (!this.on(x, y)) continue; g.fillStyle = this.th.plank[1]; g.fillRect(x - 4, y - 30, 8, 31); g.fillStyle = this.th.plank[0]; g.strokeStyle = 'rgba(58,33,64,.55)'; g.lineWidth = 2; g.beginPath(); g.roundRect(x - 21, y - 54, 42, 28, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(58,33,64,.6)'; this.paw(g, x, y - 40, 10); }
    for (const s of w.saws) { g.strokeStyle = 'rgba(58,33,64,.35)'; g.lineWidth = 5; g.lineCap = 'round'; g.setLineDash([2, 12]); g.beginPath(); g.moveTo(s.ax, s.ay); g.lineTo(s.bx, s.by); g.stroke(); g.setLineDash([]); }
    // домик
    const D = w.door; if (D && !this.menu && this.on(D.x, D.y, 80)) { const x = D.x, y = D.y; g.save(); g.translate(x, y);
      if (w.doorOpen) { const gl = g.createRadialGradient(0, -34, 8, 0, -34, 150); gl.addColorStop(0, 'rgba(255,225,130,.75)'); gl.addColorStop(1, 'rgba(255,225,130,0)'); g.fillStyle = gl; g.fillRect(-150, -190, 300, 200); }
      g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round'; g.fillStyle = '#ffe9cf'; g.beginPath(); g.roundRect(-44, -74, 88, 75, 9); g.fill(); g.stroke();
      g.fillStyle = '#ff7f8f'; g.beginPath(); g.moveTo(-58, -66); g.quadraticCurveTo(-54, -104, -42, -118); g.quadraticCurveTo(-32, -112, -22, -100); g.quadraticCurveTo(0, -106, 22, -100); g.quadraticCurveTo(32, -112, 42, -118); g.quadraticCurveTo(54, -104, 58, -66); g.quadraticCurveTo(0, -80, -58, -66); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffd0d6'; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 47, -88); g.lineTo(q * 41, -107); g.lineTo(q * 30, -94); g.closePath(); g.fill(); }
      g.fillStyle = w.doorOpen ? '#fff3b8' : '#7a4a63'; g.beginPath(); g.roundRect(-22, -54, 44, 55, [22, 22, 0, 0]); g.fill(); g.stroke();
      if (!w.doorOpen) { g.fillStyle = '#ffd75e'; blob(g, 0, -28, 7); g.fillStyle = INK; blob(g, 0, -29, 2.6); g.fillRect(-1.3, -28, 2.6, 6); } else { g.fillStyle = '#ff9fc0'; this.heart(g, 0, -26 + Math.sin(t * 4) * 2, 8); }
      g.restore(); }
    for (const c of w.checks) { if (!this.on(c.x, c.y)) continue; const up = c.on ? 1 : 0, wv = Math.sin(t * 5 + c.x) * 3; g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(c.x - 12, c.y); g.lineTo(c.x - 12, c.y - 66); g.stroke(); g.strokeStyle = '#fff4e2'; g.lineWidth = 3; g.stroke(); const fy = c.y - (up ? 64 : 34); g.fillStyle = up ? '#ff6f91' : '#cbbfd0'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(c.x - 11, fy); g.quadraticCurveTo(c.x + 8, fy - 5 + wv, c.x + 27, fy + 3 + wv); g.lineTo(c.x + 20, fy + 13 + wv); g.lineTo(c.x + 27, fy + 24 + wv); g.quadraticCurveTo(c.x + 8, fy + 17 + wv, c.x - 11, fy + 24); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; this.paw(g, c.x + 4, fy + 11 + wv * .6, 7); }
  }
  objects(g) {
    const w = this.world, t = this.t, th = this.th;
    for (const b of w.buttons) { const dn = b.press * 9; g.fillStyle = INK; g.beginPath(); g.roundRect(b.x - 3, b.y - 5, b.w + 6, 8, 4); g.fill(); g.fillStyle = b.who !== undefined ? A.CATS[b.who].scarf : b.on ? '#5fe0a0' : '#ff7f8f'; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.roundRect(b.x + 4, b.y - 14 + dn, b.w - 8, 12, [7, 7, 0, 0]); g.fill(); g.stroke(); if (b.who !== undefined) { const X = b.x + b.w / 2, Y = b.y - 70 + (b.on ? 0 : Math.sin(t * 3 + b.x) * 2.5); g.globalAlpha = b.on ? .45 : 1; g.fillStyle = A.CATS[b.who].scarf; g.beginPath(); g.moveTo(X - 7, Y + 12); g.lineTo(X, Y + 22); g.lineTo(X + 7, Y + 12); g.fill(); g.beginPath(); g.arc(X, Y, 15, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = `700 19px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.on ? '✓' : b.who + 1, X, Y + 1); g.globalAlpha = 1; } if (b.mouse && !b.on) { const X = b.x + b.w / 2, Y = b.y - 40 + Math.sin(t * 3) * 2.5; g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.arc(X, Y, 19, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#a9b0c9'; g.lineWidth = 2; for (const q of [-8, 8]) { g.beginPath(); g.arc(X + q, Y - 6, 6, 0, TAU); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(X - 9, Y - 2); g.quadraticCurveTo(X, Y - 9, X + 9, Y - 2); g.quadraticCurveTo(X + 6, Y + 10, X, Y + 12); g.quadraticCurveTo(X - 6, Y + 10, X - 9, Y - 2); g.fill(); g.stroke(); g.fillStyle = INK; blob(g, X - 4, Y + 1, 1.7); blob(g, X + 4, Y + 1, 1.7); g.fillStyle = '#ff6f91'; blob(g, X, Y + 10, 2.6); } if (b.crate && !b.on) { const X = b.x + b.w / 2, Y = b.y - 46 + Math.sin(t * 3) * 2.5; g.fillStyle = '#d99a5b'; g.lineWidth = 2.6; g.beginPath(); g.roundRect(X - 14, Y - 14, 28, 28, 5); g.fill(); g.stroke(); g.strokeStyle = '#a8683f'; g.lineWidth = 3; g.strokeRect(X - 8, Y - 8, 16, 16); g.strokeStyle = INK; g.fillStyle = INK; g.beginPath(); g.moveTo(X - 6, Y + 18); g.lineTo(X + 6, Y + 18); g.lineTo(X, Y + 25); g.fill(); } if (b.time) { const X = b.x + b.w / 2, Y = b.y - 48, k = b.left / b.time; g.fillStyle = '#fffaf0'; g.lineWidth = 3; g.beginPath(); g.arc(X, Y, 18, 0, TAU); g.fill(); g.stroke(); g.fillStyle = k > .35 ? '#5fe0a0' : '#ff7f8f'; if (k > 0) { g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, 14.5, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.fill(); } g.beginPath(); g.moveTo(X, Y - 10); g.lineTo(X, Y); g.lineTo(X + 7, Y + 3); g.stroke(); } if (!b.on && b.need > 1) this.label(g, b.count + '/' + b.need, b.x + b.w / 2, b.y - 62 + Math.sin(t * 3) * 2, 20); }
    for (const k of w.gates) { const h = k.h * (1 - k.open) + 8; if (k.open > .98) continue; g.save(); g.translate(k.x, k.y0); g.fillStyle = '#6a4a86'; g.strokeStyle = INK; g.lineWidth = 3; for (const q of [6, 20, 34]) { g.beginPath(); g.roundRect(q, -4, 9, h, 4); g.fill(); g.stroke(); } g.fillStyle = '#ffca57'; g.beginPath(); g.roundRect(-3, h * .42, k.w + 6, 26, 8); g.fill(); g.stroke(); g.fillStyle = INK; this.paw(g, k.w / 2, h * .42 + 13, 9); g.restore(); }
    this.mechObjects(g); for (const m of w.movers) { if (m.sc || m.robot || m.raft || m.cart || !this.on(m.x + m.w / 2, m.y, m.w)) continue; g.strokeStyle = 'rgba(58,33,64,.28)'; g.lineWidth = 4; g.setLineDash([3, 11]); g.beginPath(); g.moveTo(m.ax + m.w / 2, m.ay + 10); g.lineTo(m.bx + m.w / 2, m.by + 10); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(255,255,255,.92)'; for (let q = 0; q < 5; q++) blob(g, m.x + m.w * (q + .5) / 5, m.y + 17 + Math.sin(t * 2 + q) * 2, 14 + (q % 2) * 5); g.fillStyle = 'rgba(160,140,200,.3)'; for (let q = 0; q < 4; q++) blob(g, m.x + m.w * (q + 1) / 5, m.y + 26, 8); A.plank(g, m.x, m.y, m.w, th); }
    for (const k of w.crumbles) { if (k.st === 2) { g.globalAlpha = clamp(1 - k.t / .6, 0, .5); } const j = k.st === 1 ? Math.sin(t * 60) * 2 : 0; A.plank(g, k.x + j, k.y, k.w, th); g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(k.x + k.w * .3 + j, k.y); g.lineTo(k.x + k.w * .36 + j, k.y + 7); g.lineTo(k.x + k.w * .31 + j, k.y + 16); g.moveTo(k.x + k.w * .66 + j, k.y + 1); g.lineTo(k.x + k.w * .6 + j, k.y + 9); g.lineTo(k.x + k.w * .68 + j, k.y + 16); g.stroke(); g.globalAlpha = 1; }
    for (const s of w.springs) { const q = Math.sin(s.a * 14) * s.a * 12, x = s.x + s.w / 2, y = s.y; g.strokeStyle = INK; g.lineWidth = 2.4; g.fillStyle = '#fff1dc'; g.beginPath(); g.roundRect(x - 15, y - 12, 30, 14, 5); g.fill(); g.stroke(); g.fillStyle = '#ff6f91'; g.beginPath(); g.moveTo(s.x - 2, y - 9); g.bezierCurveTo(s.x, y - 36 - q, s.x + s.w, y - 36 - q, s.x + s.w + 2, y - 9); g.quadraticCurveTo(x, y - 2, s.x - 2, y - 9); g.fill(); g.stroke(); g.fillStyle = '#fff'; for (const [a, b, r] of [[.25, 15, 5], [.52, 21, 7], [.78, 15, 4.5]]) { g.beginPath(); g.ellipse(s.x + s.w * a, y - b - q * .6, r * 1.2, r * .75, 0, 0, TAU); g.fill(); } }
    for (const k of w.crates) { if (k.dead) continue; g.save(); g.translate(k.x, k.y); g.fillStyle = '#d99a5b'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(1, 1, k.w - 2, k.h - 1, 7); g.fill(); g.stroke(); g.strokeStyle = 'rgba(90,45,40,.4)'; g.lineWidth = 2; for (let q = 1; q < 4; q++) { g.beginPath(); g.moveTo(5, k.h * q / 4); g.lineTo(k.w - 5, k.h * q / 4); g.stroke(); } g.strokeStyle = '#a8683f'; g.lineWidth = 7; g.strokeRect(8, 8, k.w - 16, k.h - 16); g.fillStyle = '#fff3df'; blob(g, k.w / 2, k.h / 2, 19); g.fillStyle = INK; g.font = `700 25px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const left = Math.max(0, k.need - (k.count || 0)); if (w.scales.length) { this.paw(g, k.w / 2 - 8, k.h / 2, 7); g.font = `700 19px ${FONT}`; g.fillText(k.wt, k.w / 2 + 8, k.h / 2 + 1); } else g.fillText(left || '♥', k.w / 2, k.h / 2 + 2); g.restore(); }
    for (const s of w.saws) { if (!this.on(s.x, s.y)) continue; g.save(); g.translate(s.x, s.y); g.save(); g.rotate(t * 9); g.fillStyle = '#e8e4f2'; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.lineTo(Math.cos(a) * s.r * .82, Math.sin(a) * s.r * .82); g.lineTo(Math.cos(a + .36) * s.r * 1.12, Math.sin(a + .36) * s.r * 1.12); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#b9b2cf'; blob(g, 0, 0, s.r * .62); g.restore(); g.fillStyle = '#ff6f7f'; blob(g, 0, 0, s.r * .44); g.fillStyle = '#fff'; blob(g, -5, -1, 4); blob(g, 5, -1, 4); g.fillStyle = INK; blob(g, -4.4, 0, 2); blob(g, 4.4, 0, 2); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(-9, -7); g.lineTo(-2, -4); g.moveTo(9, -7); g.lineTo(2, -4); g.stroke(); g.restore(); }
    for (const f of w.fish) { if (f.got || !this.on(f.x, f.y)) continue; const y = f.y + Math.sin(t * 2.6 + f.i * .7) * 3.5, wg = Math.sin(t * 7 + f.i); g.save(); g.translate(f.x, y); g.rotate(-.12 + wg * .05); g.fillStyle = 'rgba(255,240,160,.3)'; blob(g, 0, 0, 17); g.fillStyle = '#ffc13d'; g.strokeStyle = 'rgba(130,65,30,.85)'; g.lineWidth = 1.8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-15, -6 + wg * 2); g.quadraticCurveTo(-12, 0, -15, 6 + wg * 2); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(1, -11, 12, 0); g.quadraticCurveTo(1, 11, -9, 0); g.fill(); g.stroke(); g.fillStyle = '#fff1a8'; g.beginPath(); g.ellipse(1, -2.6, 5, 1.8, -.1, 0, TAU); g.fill(); g.fillStyle = INK; blob(g, 7, -1, 1.6); g.restore(); }
    for (const m of w.moths) { if (m.dead || !this.on(m.x, m.y)) continue; const fl = Math.sin(t * 22 + m.ph * 9); g.save(); g.translate(m.x, m.y); g.strokeStyle = INK; g.lineWidth = 1.8; g.fillStyle = '#c79bff'; for (const q of [-1, 1]) { g.save(); g.scale(q * (.7 + fl * .3), 1); g.beginPath(); g.moveTo(3, 0); g.quadraticCurveTo(16, -22, 28, -10); g.quadraticCurveTo(26, 4, 14, 5); g.quadraticCurveTo(22, 14, 12, 16); g.quadraticCurveTo(5, 12, 3, 2); g.fill(); g.stroke(); g.fillStyle = '#ffe3ff'; blob(g, 17, -7, 4); g.fillStyle = '#c79bff'; g.restore(); } g.fillStyle = '#5b3d86'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r = i % 2 ? 10 : 14.5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; blob(g, -4, -1, 3.7); blob(g, 4, -1, 3.7); g.fillStyle = INK; blob(g, -3.4, 0, 1.9); blob(g, 3.4, 0, 1.9); g.restore(); }
  }
  ropes(g) {
    const w = this.world;
    w.ropes.forEach((r, i) => { const v = this.rv[i]; if (!w.ropeOn(r) || !v.d) return; const p = v.d; const path = () => { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let q = 1; q < N - 1; q++) { if (v.k > .7) g.lineTo(p[q][0], p[q][1]); else g.quadraticCurveTo(p[q][0], p[q][1], (p[q][0] + p[q + 1][0]) / 2, (p[q][1] + p[q + 1][1]) / 2); } g.lineTo(p[N - 1][0], p[N - 1][1]); };
      g.lineCap = g.lineJoin = 'round'; path(); g.strokeStyle = 'rgba(58,33,64,.85)'; g.lineWidth = 7.4; g.stroke(); g.strokeStyle = A.lerpC('#ff5d6c', '#ffb23e', v.t); g.lineWidth = 4.6; g.stroke(); g.strokeStyle = 'rgba(255,240,220,.75)'; g.lineWidth = 2.1; g.setLineDash([4, 7]); g.stroke(); g.setLineDash([]); });
  }
  cats(g) {
    const w = this.world, t = this.t, solo = w.players.length < 4 && !this.menu;
    const order = w.cats.slice().sort((a, b) => (a.bot ? 0 : 1) - (b.bot ? 0 : 1));
    for (const c of order) {
      const s = this.cs[c.id]; if (c.state === 'dead' || s.fade <= 0) continue;
      const spin = w.wheels.some(k => k.by === c), bub = c.state === 'bubble', scared = !c.ground && !bub && (c.vy > 620 || (c.hang && !c.up && !c.down)), pull = c.ground && (c.grip || c.pushing) && !c.stay || (c.hang && c.up);
      g.globalAlpha = s.fade * (c.inv > 0 && Math.sin(t * 26) > .3 ? .55 : 1);
      A.cat(g, c.id, { x: c.x, y: c.y + c.hh + 1, t, face: (s.face < 0 ? -1 : 1) * Math.max(.88, Math.abs(s.face)), sx: 1 - s.sq * .5, sy: 1 + s.sq * .7, walk: s.walk, speed: s.speed, rot: s.rot, tail: s.tail, blink: s.blink < 0, lx: s.lx, ly: s.ly, air: !c.ground, scared: scared && !w.done, effort: pull && !spin, grip: c.grip && !spin, happy: s.happy > 0 || (w.homing && c.ground), meow: s.meow > 0, scale: 1.02, look: s.ly });
      g.globalAlpha = 1;
      if (bub) { g.save(); g.translate(c.x, c.y - 6); const r = 34 + Math.sin(t * 6) * 1.5, gr = g.createRadialGradient(-10, -12, 4, 0, 0, r); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(.7, 'rgba(180,230,255,.14)'); gr.addColorStop(1, 'rgba(200,240,255,.6)'); g.fillStyle = gr; blob(g, 0, 0, r); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.restore(); }
      else if (solo && c.state === 'alive' && !w.done) {
        const p = w.players.find(p => p.active === c.id), y = c.y - 58 + Math.sin(t * 4) * 2.5;
        if (p) { g.fillStyle = A.CATS[c.id].scarf; g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(c.x - 9, y - 6); g.lineTo(c.x + 9, y - 6); g.lineTo(c.x, y + 6); g.closePath(); g.stroke(); g.fill(); }
        else if (c.stay) { g.fillStyle = '#fff'; blob(g, c.x, y, 10); g.fillStyle = INK; this.paw(g, c.x, y + .5, 7); }
      }
    }
  }
  front(g) {
    const w = this.world, t = this.t, k = w.key; this.mechFront(g);
    if (k && !k.used && !k.hide && !this.menu) { const y = k.y + (k.by === null ? Math.sin(t * 2.4) * 5 : 0), s = k.by === null ? 1.25 : .85; g.save(); g.translate(k.x, y); const gl = g.createRadialGradient(0, 0, 4, 0, 0, 52); gl.addColorStop(0, 'rgba(255,240,150,.75)'); gl.addColorStop(1, 'rgba(255,240,150,0)'); g.fillStyle = gl; blob(g, 0, 0, 52); g.scale(s, s); g.rotate(.3 + Math.sin(t * 2) * .12); g.lineJoin = 'round'; const body = () => { g.beginPath(); g.roundRect(-3.5, 0, 7, 24, 3); g.roundRect(0, 12, 10, 5, 2); g.roundRect(0, 19, 8, 5, 2); g.arc(0, -6, 11, 0, TAU); }; body(); g.strokeStyle = '#7d4a16'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#ffd23f'; g.fill(); g.fillStyle = '#a5651d'; this.paw(g, 0, -6, 7.5); g.restore(); }
    for (const p of this.parts) { const a = 1 - p.t / p.life; g.globalAlpha = clamp(a * 1.4, 0, 1); g.fillStyle = g.strokeStyle = p.c; if (p.k === 'star') this.star(g, p.x, p.y, p.r * (.4 + a), p.t * 5); else if (p.k === 'heart') this.heart(g, p.x, p.y, p.r * (.5 + a * .6)); else if (p.k === 'ring') { g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, p.r * (1.6 - a), 0, TAU); g.stroke(); } else if (p.k === 'streak') { g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x, p.y + p.r); g.stroke(); } else if (p.k === 'chip') { g.save(); g.translate(p.x, p.y); g.rotate(p.t * 9 + p.r); g.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); g.restore(); } else blob(g, p.x, p.y, p.r * (.35 + a * .65)); }
    g.globalAlpha = 1;
    for (const q of this.texts) { const a = clamp((1.1 - q.t) * 3, 0, 1), s = q.t < .12 ? .6 + q.t * 4 : 1.08 - Math.min(.08, q.t - .12); g.save(); g.globalAlpha = a; g.translate(q.x, q.y - q.t * 38); g.scale(s, s); this.label(g, q.s, 0, 0, q.m > 1 ? 24 : 20, q.bad ? '#ff8d9b' : q.m > 1 ? '#ffe27a' : '#fff'); if (q.l) this.label(g, q.l, 0, -21, 15, '#aef3ff'); g.restore(); }
    if (this.menu) return;
    // подсказка с таблички
    let near = null; for (const s of w.lv.signs) for (const p of w.players) { const c = w.cats[p.active]; if (Math.abs(c.x - s.x * T - 24) < 95 && Math.abs(c.y - s.y * T) < 150) near = s; }
    if (near) { const x = near.x * T + 24, y = near.y * T - 150; g.font = `400 18px ${FONT}`; const ls = [], ws = near.text.split(' '); let l = ''; for (const q of ws) { if (g.measureText(l + ' ' + q).width > 260 && l) { ls.push(l); l = q; } else l = l ? l + ' ' + q : q; } ls.push(l); const bw = Math.max(...ls.map(q => g.measureText(q).width)) + 34, bh = ls.length * 23 + 20, L = clamp(x - bw / 2, this.vis[0] + 100, this.vis[1] - 100 - bw); const cover = w.cats.some(c => c.state === 'alive' && c.x > L - 22 && c.x < L + bw + 22 && c.y > y - bh / 2 - 24 && c.y < y + bh / 2 + 24); this.ba = (this.ba ?? 1) + ((cover ? .22 : 1) - (this.ba ?? 1)) * .2; g.globalAlpha = this.ba; g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 9, y + bh / 2 - 2); g.lineTo(x, y + bh / 2 + 12); g.lineTo(x + 9, y + bh / 2 - 2); g.fill(); g.stroke(); g.beginPath(); g.roundRect(L, y - bh / 2, bw, bh, 14); g.stroke(); g.fill(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; ls.forEach((q, i) => g.fillText(q, L + bw / 2, y - bh / 2 + 22 + i * 23)); g.globalAlpha = 1; }
  }
  ambient(g, W, H, x, y) {
    const k = this.th.part, t = this.t, C = this.th.partC;
    for (const [i, p] of this.amb.entries()) { const v = { petal: [26, 34], leaf: [30, 26], spark: [6, -26], fluff: [22, 6], snow: [14, 62], star: [2, -5], rain: [-150, 760] }[k]; const X = (((p.x + t * v[0] * p.z + Math.sin(t * .9 + p.s) * 24 - x * .5 * p.z) % (W + 60)) + W + 60) % (W + 60) - 30, Y = (((p.y + t * v[1] * p.z - y * .5 * p.z) % (H + 60)) + H + 60) % (H + 60) - 30; g.fillStyle = C[i % C.length]; g.globalAlpha = k === 'spark' || k === 'star' ? .3 + .5 * Math.abs(Math.sin(t * 1.7 + p.s)) : .85; const r = p.z * 4;
      if (k === 'petal' || k === 'leaf') { g.save(); g.translate(X, Y); g.rotate(t * p.z + p.s); g.scale(1, .4 + .5 * Math.abs(Math.sin(t * 2 + p.s))); g.beginPath(); g.moveTo(-r * 1.6, 0); g.quadraticCurveTo(0, -r * 1.5, r * 1.6, 0); g.quadraticCurveTo(0, r * 1.5, -r * 1.6, 0); g.fill(); g.restore(); } else if (k === 'rain') { g.globalAlpha = .5; g.strokeStyle = C[i % C.length]; g.lineWidth = 1.2 + p.z * .8; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 4 * p.z, Y - 22 * p.z); g.stroke(); } else if (k === 'star') this.star(g, X, Y, r * .9, p.s); else blob(g, X, Y, k === 'snow' ? r * .8 : r * .55); }
    g.globalAlpha = 1;
  }
}
G.View = View;
})(window);
