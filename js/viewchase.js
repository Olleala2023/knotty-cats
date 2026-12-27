// Рисунки погонь и высоты: великан, вода, луна, темнота и привидения, вагонетка, осьминог.
(function (G) {
'use strict';
const { T, clamp } = G.Core, A = G.Art, { blob, rnd } = A, V = G.View.prototype, TAU = Math.PI * 2, INK = '#3a2140';
const ell = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); }, both = g => { g.fill(); g.stroke(); };
const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const glow = (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };

// ---------- пылесос-великан ---------- край пасти на x = 0, колёса на y = 0, смотрит вправо
V.giantArt = function (g, o) {
  const { t, x, st, off } = o, go = st === 'go' || st === 'eat', j = go ? Math.sin(t * 55) * 1.8 : 0, sag = off ? 14 : 0;
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
  g.lineWidth = 34; g.beginPath(); g.moveTo(-430, -250); g.bezierCurveTo(-560, -420, -640, -120, -760, -210); g.stroke(); g.strokeStyle = '#8f86a8'; g.lineWidth = 25; g.stroke(); g.strokeStyle = '#6c6385'; g.lineWidth = 25; g.setLineDash([5, 12]); g.lineCap = 'butt'; g.stroke(); g.setLineDash([]); g.lineCap = 'round';
  g.strokeStyle = INK; g.lineWidth = 6;
  for (const [wx, r] of [[-370, 62], [-120, 40]]) { g.fillStyle = '#4b3a63'; blob(g, wx, -r + 2, r); g.stroke(); g.fillStyle = '#ffd36e'; blob(g, wx, -r + 2, r * .55); g.stroke(); g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 3; i++) { const a = x / r + i * TAU / 6, c = Math.cos(a) * r * .5, s = Math.sin(a) * r * .5; g.moveTo(wx - c, -r + 2 - s); g.lineTo(wx + c, -r + 2 + s); } g.stroke(); g.lineWidth = 6; }
  g.save(); g.translate(0, j + sag);
  // корпус
  const bd = g.createLinearGradient(0, -400, 0, -40); bd.addColorStop(0, '#ff8a74'); bd.addColorStop(.5, '#e2504f'); bd.addColorStop(1, '#9c2f4c');
  g.fillStyle = bd; g.beginPath(); g.moveTo(-440, -70); g.bezierCurveTo(-520, -330, -380, -410, -230, -405); g.bezierCurveTo(-110, -400, -52, -340, -46, -262); g.lineTo(-46, -44); g.quadraticCurveTo(-240, -30, -440, -70); g.closePath(); both(g);
  g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.28)'; ell(g, -290, -372, 120, 22, -.08); g.fill(); g.fillStyle = '#fff1dc'; g.fillRect(-520, -148, 500, 26); g.fillStyle = 'rgba(60,20,50,.22)'; g.fillRect(-520, -84, 500, 60); g.restore();
  g.lineWidth = 5; g.fillStyle = '#5d4a7c'; for (let i = 0; i < 4; i++) { box(g, -400 + i * 34, -250, 17, 74, 8); both(g); }
  // насадка-пасть
  g.lineWidth = 6; g.fillStyle = '#6f5f94'; g.beginPath(); g.moveTo(-72, -222); g.lineTo(-10, -268); g.lineTo(-10, -4); g.lineTo(-72, -42); g.closePath(); both(g);
  g.fillStyle = '#1d1030'; ell(g, -10, -136, 24, 131); both(g); if (!off) { g.save(); g.clip(); glow(g, -30, -136, 80, '255,90,90', go ? .55 : .25); g.restore(); }
  g.fillStyle = '#fff6e6'; g.lineWidth = 3.4; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = (.18 + i * .2) * Math.PI * .5, y = -136 + s * Math.cos(a) * 122, q = -10 + Math.sin(a) * 19; g.beginPath(); g.moveTo(q - 9, y - s * 5); g.lineTo(q + 1, y - s * 30); g.lineTo(q + 6, y - s * 2); g.closePath(); both(g); }
  // глаза-фары
  g.lineWidth = 6; for (const [ex, r] of [[-196, 38], [-104, 43]]) {
    g.fillStyle = off || st === 'sleep' ? '#8d7da8' : '#fff3b8'; blob(g, ex, -318, r); g.stroke();
    if (off) { g.lineWidth = 7; g.beginPath(); g.moveTo(ex - 14, -332); g.lineTo(ex + 14, -304); g.moveTo(ex + 14, -332); g.lineTo(ex - 14, -304); g.stroke(); g.lineWidth = 6; }
    else if (st === 'sleep') { g.beginPath(); g.arc(ex, -324, r * .55, .25, Math.PI - .25); g.stroke(); }
    else { g.fillStyle = '#d42d4a'; blob(g, ex + r * .38, -313, r * .42); g.fillStyle = INK; blob(g, ex + r * .46, -312, r * .2); g.fillStyle = '#fff'; blob(g, ex + r * .26, -321, r * .13); g.lineWidth = 11; g.beginPath(); g.moveTo(ex - r * .95, -318 - r * 1.05); g.lineTo(ex + r * .9, -318 - r * .5); g.stroke(); g.lineWidth = 6; } }
  g.restore();
};
// ---------- фонарь ---------- y — нижний край
V.lantern = function (g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 2.6;
  g.beginPath(); g.arc(0, -29, 9, Math.PI, 0); g.stroke(); g.fillStyle = '#ffe98a'; box(g, -9, -25, 18, 20, 5); both(g); const f = Math.sin(this.t * 11) * 1.2; g.fillStyle = '#ff9d3a'; g.beginPath(); g.moveTo(-4.5, -8); g.quadraticCurveTo(-5, -15, f, -22); g.quadraticCurveTo(5.5, -15, 4.5, -8); g.closePath(); g.fill(); g.fillStyle = '#fff8d8'; ell(g, 0, -10.5, 2.4, 4); g.fill();
  g.fillStyle = '#c9803f'; box(g, -12, -30, 24, 6, 3); both(g); box(g, -12, -6, 24, 7, 3); both(g); g.restore();
};
V.ghostArt = function (g, o) {
  const { t, st, dir } = o, scare = st === 'flee', hunt = st === 'hunt'; g.scale(dir, 1); g.lineJoin = 'round'; g.strokeStyle = 'rgba(70,50,130,.85)'; g.lineWidth = 2.6; g.fillStyle = scare ? 'rgba(205,230,255,.72)' : hunt ? 'rgba(255,226,240,.94)' : 'rgba(232,232,255,.88)';
  g.beginPath(); g.moveTo(-22, 20); g.bezierCurveTo(-26, -14, -17, -31, 1, -31); g.bezierCurveTo(19, -31, 26, -12, 21, 20); for (let i = 0; i < 4; i++) { const a = 21 - i * 10.75; g.quadraticCurveTo(a - 2.7, 29 + Math.sin(t * 6 + i) * 3, a - 5.4, 20); g.quadraticCurveTo(a - 8, 13, a - 10.75, 20); } g.closePath(); both(g);
  if (hunt) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(14 * s + 2, -4); g.quadraticCurveTo(26 * s, -14, 33 * s, -5 + Math.sin(t * 9) * 3); g.quadraticCurveTo(27 * s, 0, 16 * s + 2, 5); both(g); }
  g.fillStyle = '#3b2b66'; for (const q of [-4, 10]) { ell(g, q, -12, scare ? 3 : 4, scare ? 3 : 5.4); g.fill(); } g.fillStyle = 'rgba(255,130,165,.5)'; blob(g, -10, -4, 3.6); blob(g, 16, -4, 3.6); g.fillStyle = '#3b2b66';
  if (hunt) { ell(g, 3, 1, 5, 7); g.fill(); g.fillStyle = '#ff7f9b'; ell(g, 3, 5, 3, 2.4); g.fill(); } else if (scare) { g.strokeStyle = '#3b2b66'; g.lineWidth = 2; g.beginPath(); g.moveTo(-3, 2); for (let i = 1; i < 5; i++) g.lineTo(-3 + i * 3.2, 2 + (i % 2 ? -3 : 0)); g.stroke(); } else { g.strokeStyle = '#3b2b66'; g.lineWidth = 2; g.beginPath(); g.arc(3, -3, 4, .3, Math.PI - .3); g.stroke(); }
};
// ---------- вагонетка и рельсы ----------
V.rails = function (g, w, q, up) {
  const p = up ? q.alt.pts : q.pts, D = 40, a = p[0][0] - (up ? 0 : q.w * .5 + 14), b = p[p.length - 1][0] + (up ? 0 : q.w * .5 + 14), y = x => w.railY(q, clamp(x, p[0][0], p[p.length - 1][0] - .01), up) + D;
  const X0 = Math.max(a, this.vis[0]), X1 = Math.min(b, this.vis[1]); if (X0 >= X1) return; g.lineCap = 'round';
  for (let x = Math.ceil(X0 / 96) * 96; x < X1; x += 96) { const yy = y(x), z = up ? w.railY(q, x) + D : w.H * T; if (z - yy < 20) continue; g.strokeStyle = 'rgba(35,20,45,.75)'; g.lineWidth = 13; g.beginPath(); g.moveTo(x, yy + 8); g.lineTo(x, z); g.stroke(); g.strokeStyle = this.th.plank[1]; g.lineWidth = 8; g.stroke(); if (!up) { g.lineWidth = 5; g.beginPath(); for (let k = yy + 14; k < z; k += 100) { g.moveTo(x, k); g.lineTo(x + 96, k + 90); g.moveTo(x + 96, k); g.lineTo(x, k + 90); } g.globalAlpha = .55; g.stroke(); g.globalAlpha = 1; } }
  for (let x = Math.ceil(X0 / 24) * 24; x < X1; x += 24) { g.save(); g.translate(x, y(x) + 6); g.rotate(Math.atan((y(x + 5) - y(x - 5)) / 10)); g.fillStyle = this.th.plank[0]; g.strokeStyle = INK; g.lineWidth = 1.8; box(g, -7, 0, 14, 8, 3); both(g); g.restore(); }
  const line = () => { g.beginPath(); for (let x = X0; x < X1; x += 12) g.lineTo(x, y(x) + 3); g.lineTo(X1, y(X1) + 3); }; line(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#c9cfe0'; g.lineWidth = 4; g.stroke();
};
V.log = function (g, l, D) { // торец бревна: высокое висит на цепях, низкое лежит на козлах
  g.lineCap = g.lineJoin = 'round'; if (!l.lo) { g.strokeStyle = INK; g.lineWidth = 5; for (const s of [-9, 9]) { g.beginPath(); g.moveTo(l.x + s, l.y - 8); g.lineTo(l.x + s * 2.4, l.y - 190); g.stroke(); } g.strokeStyle = '#c9cfe0'; g.lineWidth = 2.2; g.setLineDash([5, 5]); for (const s of [-9, 9]) { g.beginPath(); g.moveTo(l.x + s, l.y - 8); g.lineTo(l.x + s * 2.4, l.y - 190); g.stroke(); } g.setLineDash([]); g.fillStyle = this.th.plank[1]; g.strokeStyle = INK; g.lineWidth = 3; box(g, l.x - 44, l.y - 202, 88, 17, 6); both(g); }
  else { g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(l.x - 4, l.y + 4); g.lineTo(l.x - 14, l.y + D); g.moveTo(l.x + 4, l.y + 4); g.lineTo(l.x + 14, l.y + D); g.stroke(); g.strokeStyle = this.th.plank[1]; g.lineWidth = 4; g.stroke(); }
  g.fillStyle = '#7b4a35'; g.strokeStyle = INK; g.lineWidth = 3; blob(g, l.x, l.y, 14.5); g.stroke(); g.fillStyle = '#f0bd7c'; blob(g, l.x, l.y, 10); g.strokeStyle = 'rgba(123,74,53,.8)'; g.lineWidth = 1.6; for (const r of [3, 6.4]) { g.beginPath(); g.arc(l.x, l.y, r, 0, TAU); g.stroke(); }
  this.label(g, l.lo ? '↑' : '↓', l.x, l.lo ? l.y - 78 + Math.sin(this.t * 6) * 3 : l.y - 40 + Math.sin(this.t * 6) * 3, 25, l.lo ? '#8ff0b0' : '#ffd36e');
};
V.arrow = function (g, x, y, d, s = 1, c = '#ffd23f') { g.save(); g.translate(x, y); g.scale(d * s, s); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4; g.fillStyle = c; g.beginPath(); g.moveTo(-20, -8); g.lineTo(0, -8); g.lineTo(0, -19); g.lineTo(22, 0); g.lineTo(0, 19); g.lineTo(0, 8); g.lineTo(-20, 8); g.closePath(); both(g); g.restore(); };
// ---------- щупальце ---------- основание в (0,0), растёт вверх
V.armArt = function (g, h, o) {
  const { t, tied, calm } = o, n = 14, L = [], R = [], C = []; for (let i = 0; i <= n; i++) { const k = i / n, sw = Math.sin(t * (tied ? 9 : 2.8) + k * 3.2) * (tied ? 3 : 15) * k * (calm ? .5 : 1) + Math.sin(k * 5.4 - 1) * 9 * k, x = sw + (k > .82 ? (k - .82) * 95 : 0), y = -h * (k - (k > .9 ? (k - .9) * .9 : 0)), r = 17 * (1 - k * .72); C.push([x, y, r]); L.push([x - r, y]); R.push([x + r, y]); }
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 3.4; const q = g.createLinearGradient(-17, 0, 17, 0); q.addColorStop(0, '#c05ad8'); q.addColorStop(1, '#8a3fb8'); g.fillStyle = q; g.beginPath(); g.moveTo(...L[0]); for (const p of L.slice(1)) g.lineTo(...p); g.quadraticCurveTo(C[n][0] + 4, C[n][1] - 9, ...R[n]); for (const p of R.slice(0, n).reverse()) g.lineTo(...p); g.closePath(); both(g);
  g.lineWidth = 1.8; for (let i = 1; i < n - 1; i++) { const [x, y, r] = C[i]; g.fillStyle = '#ffd0ee'; ell(g, x - r * .42, y, r * .33, r * .27); both(g); }
};
V.knot = function (g, y, t) { g.save(); g.translate(0, y); g.lineCap = 'round'; for (const [c, l] of [[INK, 9], ['#ff5d6c', 5.6]]) { g.strokeStyle = c; g.lineWidth = l; for (const d of [-6, 6]) { g.beginPath(); g.ellipse(0, d, 19, 5, .12, 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-34, -26, -38, 14, 0, 0); g.bezierCurveTo(34, -26, 38, 14, 0, 0); g.moveTo(0, 0); g.lineTo(-13, 20 + Math.sin(t * 5) * 2); g.moveTo(0, 0); g.lineTo(13, 20 - Math.sin(t * 5) * 2); g.stroke(); } g.fillStyle = '#ffb3a8'; blob(g, 0, 0, 4.4); g.restore(); };
V.octoArt = function (g, o) { // центр головы в (0,0)
  const { t, look, hurt, gone, sleep } = o, C = hurt ? '#ff8fae' : '#a94fd0', D = hurt ? '#e0567f' : '#7a35a8', br = 1 + Math.sin(t * 1.9) * .02; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
  for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, k = i % 3, x = s * (24 + k * 27), sw = Math.sin(t * 2.2 + i) * 9; for (const [c, l] of [[INK, 27 - k * 3], [D, 20 - k * 3]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(x * .8, 40); g.bezierCurveTo(x * 1.2, 96, x * 1.9 + sw, 74 - k * 8, x * 2 + sw + s * 6, 108 - k * 27); g.stroke(); } }
  g.strokeStyle = INK; g.save(); g.scale(br, 2 - br); const q = g.createRadialGradient(-34, -62, 10, 0, -10, 135); q.addColorStop(0, hurt ? '#ffd0dd' : '#dc9af2'); q.addColorStop(.55, C); q.addColorStop(1, D); g.fillStyle = q; g.lineWidth = 5; g.beginPath(); g.moveTo(-74, 46); g.bezierCurveTo(-124, -46, -76, -122, 0, -122); g.bezierCurveTo(76, -122, 124, -46, 74, 46); g.quadraticCurveTo(0, 74, -74, 46); g.closePath(); both(g);
  g.fillStyle = 'rgba(255,255,255,.26)'; ell(g, -38, -84, 25, 13, -.5); g.fill(); g.fillStyle = 'rgba(90,30,130,.4)'; for (const [x, y, r] of [[50, -76, 9], [66, -50, 6], [34, -96, 5], [-72, -28, 6]]) blob(g, x, y, r);
  g.lineWidth = 4; for (const s of [-1, 1]) { const x = s * 35; if (hurt || gone) { g.beginPath(); g.moveTo(x + s * 13, -27); g.lineTo(x - s * 12, -14); g.lineTo(x + s * 13, -1); g.stroke(); continue; } g.fillStyle = '#fff8e0'; ell(g, x, -14, 23, 26); g.save(); g.clip(); g.fill(); g.fillStyle = '#ffc531'; blob(g, x + look * 9, -10, 14); g.fillStyle = INK; box(g, x + look * 10 - 9, -14, 18, 7.5, 4); g.fill(); g.fillStyle = D; g.fillRect(x - 26, -44, 52, sleep ? 34 : 13); g.restore(); ell(g, x, -14, 23, 26); g.stroke(); if (!sleep) { g.lineWidth = 6.5; g.beginPath(); g.moveTo(x + s * 24, -44); g.lineTo(x - s * 21, -30); g.stroke(); g.lineWidth = 4; } }
  g.fillStyle = '#5a1f4f'; if (hurt) { ell(g, 0, 30, 12, 14); both(g); } else { g.beginPath(); g.moveTo(-17, 31); g.quadraticCurveTo(0, sleep ? 38 : 19, 17, 31); g.stroke(); } g.restore();
};

// ---------- слои ----------
V.chaseBehind = function (g) {
  const w = this.world, t = this.t; if (!w.arms || this.menu) return;
  if (w.airy) { // луна над башней
    const x = 17.6 * T, y = 7 * T, r = 5.6 * T; if (this.on(x, y, r * 2)) { glow(g, x, y, r * 2, '255,240,190', .5); g.fillStyle = '#fff3cb'; blob(g, x, y, r); g.save(); g.clip(); g.fillStyle = 'rgba(222,178,140,.38)'; for (const [a, b, q] of [[-.5, -.35, .2], [.3, -.55, .13], [.45, .1, .24], [-.15, .2, .15], [-.62, .3, .12], [.05, -.15, .08]]) blob(g, x + a * r, y + b * r, q * r); g.fillStyle = 'rgba(150,90,150,.2)'; ell(g, x + r * .5, y + r * .4, r, r * 1.1, .5); g.fill(); g.restore(); }
    for (let y = Math.floor(this.vis[2] / 480) * 480; y < this.vis[3]; y += 480) for (const x of [6, 17]) { const X = x * T, Y = y + (x > 9 ? 240 : 40); if (Y < 14 * T || Y > 68 * T) continue; g.save(); g.translate(X, Y); g.fillStyle = 'rgba(20,14,54,.55)'; g.strokeStyle = 'rgba(200,180,255,.28)'; g.lineWidth = 7; g.beginPath(); g.moveTo(-34, 60); g.lineTo(-34, -20); g.arc(0, -20, 34, Math.PI, 0); g.lineTo(34, 60); g.closePath(); both(g); g.lineWidth = 4; g.beginPath(); g.moveTo(0, -52); g.lineTo(0, 60); g.moveTo(-34, 8); g.lineTo(34, 8); g.stroke(); g.restore(); }
  }
  for (const q of w.carts) { this.rails(g, w, q); if (q.alt) this.rails(g, w, q, true); }
  for (const k of w.plugs) { if (!this.on(k.x, k.y, 500)) continue; const bot = w.H * T; g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 26; g.beginPath(); g.moveTo(k.x + 12, k.y + 34); g.lineTo(k.x + 12, bot); g.stroke(); g.strokeStyle = this.th.plank[1]; g.lineWidth = 19; g.stroke(); }
};
V.drawChase = function (g) { // между землёй и котами
  const w = this.world, t = this.t; if (!w.arms || this.menu) return; g.lineJoin = g.lineCap = 'round';
  for (const k of w.phantoms) { if (!this.on(k.x + k.w / 2, k.y, k.w)) continue; if (!k.shade && k.f > .02) { g.save(); g.globalAlpha = k.f; A.plank(g, k.x, k.y, k.w, { plank: ['#ffe9a0', '#d79a4a'] }); g.strokeStyle = '#fff8d8'; g.lineWidth = 2.4; box(g, k.x, k.y, k.w, 17, 7); g.stroke(); g.restore(); } }
  for (const e of w.eyes) { if (!this.on(e.x, e.y)) continue; if (e.f > .05) glow(g, e.x, e.y, 70, '120,255,190', .55 * e.f); g.strokeStyle = INK; g.lineWidth = 3.4; g.fillStyle = '#8b6db0'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .39; g.lineTo(e.x + Math.cos(a) * 30, e.y + Math.sin(a) * 30); } g.closePath(); both(g); ell(g, e.x, e.y, 20, 20); g.fillStyle = '#fff8e6'; g.save(); g.clip(); g.fill(); g.fillStyle = A.lerpC('#8a80a8', '#2fce8a', e.f); blob(g, e.x, e.y + 5 - e.f * 5, 10); g.fillStyle = INK; blob(g, e.x, e.y + 5 - e.f * 5, 5); g.fillStyle = '#6a4d92'; g.fillRect(e.x - 21, e.y - 21, 42, 34 * (1 - e.f)); g.restore(); ell(g, e.x, e.y, 20, 20); g.stroke(); }
  for (const l of w.lamps) { if (!this.on(l.x, l.y, 200)) continue; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(l.x, l.y - 22); g.lineTo(l.x, this.vis[2]); g.stroke(); g.fillStyle = A.lerpC('#8d86a4', '#fff0a0', l.f); g.lineWidth = 3; blob(g, l.x, l.y, 15); g.stroke(); g.fillStyle = '#6c5a8c'; box(g, l.x - 10, l.y - 27, 20, 14, 4); both(g); g.beginPath(); g.moveTo(l.x - 5, l.y - 3); g.lineTo(l.x - 2, l.y + 4); g.lineTo(l.x + 2, l.y - 3); g.lineTo(l.x + 5, l.y + 4); g.lineWidth = 2; g.stroke(); }
  for (const q of w.cheeses) if (q.lamp && q.st !== 'held' && q.st !== 'eaten' && this.on(q.x, q.y, 80)) { glow(g, q.x, q.y - 14, 60, '255,225,120', .7); this.lantern(g, q.x, q.y + (q.st === 'home' ? Math.sin(t * 3) * 2 : 0), 1.15); }
  for (const k of w.plugs) this.plugArt(g, k);
  const v = w.giant; if (v && this.on(v.x - 250, v.y - 200, 520)) { g.save(); g.translate(v.x, v.y); this.giantArt(g, { t, x: v.x, st: v.st, off: v.off }); g.restore(); if (v.st === 'sleep' && !v.off) for (let i = 0; i < 3; i++) { const p = (t * .4 + i / 3) % 1; g.globalAlpha = Math.sin(p * Math.PI); this.label(g, 'z', v.x - 80 + p * 46, v.y - 380 - p * 60, 22 + p * 16, '#fff'); g.globalAlpha = 1; } }
  const o = w.octo; if (o && this.on(o.x, o.y, 400)) { const up = o.st === 'gone' ? clamp(this.octoOut || 0, 0, 3) ** 2 * 150 : 0; if (up < 900) { g.save(); g.translate(o.x + Math.sin(t * .8) * 10, o.y + Math.sin(t * 1.4) * 7 - up); const sh = o.hurt > 0 ? Math.sin(t * 50) * 4 : 0; g.translate(sh, 0); this.octoArt(g, { t, look: o.look, hurt: o.hurt > 0, gone: o.st === 'gone', sleep: o.st === 'sleep' }); if (o.st !== 'gone') this.keyIcon(g, 0, 78); g.restore(); if (o.st === 'fight') for (let i = 0; i < o.phases.length; i++) { g.fillStyle = i < o.n ? '#6a5a80' : '#ff5d7c'; g.strokeStyle = '#fff'; g.lineWidth = 2.6; const x = o.x + (i - 1) * 30, y = Math.max(o.y - 150, this.vis[2] + 112); g.beginPath(); this.heart(g, x, y, 9); g.stroke(); this.heart(g, x, y, 9); } } }
  for (const a of w.arms) { if (!this.on(a.x, a.y, 260)) continue; const shut = a.boss && !a.open, hot = a.st === 'warn', d = hot ? Math.sin(t * 45) * 2 : 0;
    g.fillStyle = '#23163c'; g.strokeStyle = INK; g.lineWidth = 3.4; ell(g, a.x, a.y + 3, 27, 7); both(g); const h = a.h * a.k;
    if (a.k > .04) { g.save(); g.beginPath(); g.rect(a.x - 150, a.y - a.h - 80, 300, a.h + 84); g.clip(); g.translate(a.x, a.y + 4); this.armArt(g, h + 4, { t: t + a.x, tied: a.st === 'tied' || a.on, calm: a.tie > .1 }); if (a.st === 'tied' || a.on) this.knot(g, -h * .52, t); g.restore(); if (a.st === 'up' && a.tie > .02) { const y = a.y - h + 6, X = a.x + 30; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(X, y, 13, 0, TAU); g.stroke(); g.strokeStyle = '#8ff0b0'; g.lineWidth = 6; g.beginPath(); g.arc(X, y, 13, -Math.PI / 2, -Math.PI / 2 + TAU * a.tie); g.stroke(); }
      if (a.st === 'tied' && a.boss) { const y = a.y - h + 6, X = a.x + 30; g.strokeStyle = 'rgba(58,33,64,.7)'; g.lineWidth = 9; g.beginPath(); g.arc(X, y, 11, 0, TAU); g.stroke(); g.strokeStyle = a.t < 2.5 ? '#ff7f8f' : '#ffe27a'; g.lineWidth = 5; g.beginPath(); g.arc(X, y, 11, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(a.t / 7.5, 0, 1)); g.stroke(); } }
    g.fillStyle = shut ? '#7b7396' : '#a79cc4'; g.strokeStyle = INK; g.lineWidth = 3; if (shut || a.k < .04) { box(g, a.x - 25, a.y - 6 + d - (hot ? 5 : 0), 50, 9, 4); both(g); g.lineWidth = 2; g.beginPath(); for (const s of [-12, 0, 12]) { g.moveTo(a.x + s, a.y - 4 + d - (hot ? 5 : 0)); g.lineTo(a.x + s, a.y + 1 + d - (hot ? 5 : 0)); } g.stroke(); } else { g.beginPath(); g.ellipse(a.x, a.y + 3, 27, 7, 0, .1, Math.PI - .1); g.lineWidth = 5; g.stroke(); }
    if (hot) this.label(g, '!', a.x, a.y - 40 + d, 30, '#ff8d9b'); }
  for (const q of w.carts) this.cartBack(g, q);
};
V.keyIcon = function (g, x, y) { glow(g, x, y, 46, '255,235,130', .7); g.save(); g.translate(x, y); g.rotate(Math.sin(this.t * 2) * .15); g.lineCap = 'round'; for (const [c, l] of [[INK, 10], ['#ffd23f', 5.4]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.arc(0, -9, 8, 0, TAU); g.moveTo(0, 0); g.lineTo(0, 19); g.moveTo(0, 12); g.lineTo(8, 12); g.moveTo(0, 19); g.lineTo(7, 19); g.stroke(); } g.restore(); };
V.plugArt = function (g, k) {
  if (!this.on(k.x, k.y, 300)) return; const t = this.t, x = k.x + 12, y = k.y + 18, off = k.on, pull = k.k * 12, sh = k.k > .05 && !off ? Math.sin(t * 50) * 2 * k.k : 0; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 3.4; g.fillStyle = '#fff6e4'; box(g, x - 25, y - 2, 50, 46, 10); both(g); g.fillStyle = off ? '#ff7f8f' : '#6fe39a'; g.lineWidth = 2.4; blob(g, x + 15, y + 34, 5); g.stroke(); g.fillStyle = INK; blob(g, x - 9, y + 12, 3.6); blob(g, x + 7, y + 12, 3.6);
  const px = x - 1 + (off ? -34 : 0) + sh, py = y + 6 - pull + (off ? 40 + Math.sin(t * 3) * 3 : 0), ex = k.x - 118, ey = k.y + 190; for (const [c, l] of [[INK, 10], ['#5d4a7c', 5.6]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(px, py - 24); g.bezierCurveTo(px - 4, py - 62, px - 62, py - 40, px - 58, py + 40); g.quadraticCurveTo(px - 58, ey - 30, ex, ey); g.lineTo(ex, k.y + 420); g.stroke(); }
  g.save(); g.translate(px, py); g.rotate(off ? -.5 : 0); g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = '#d8d3e6'; for (const s of [-8, 8]) { box(g, s - 2.6, -4, 5.2, 13, 2); both(g); } g.fillStyle = '#ff5d6c'; box(g, -16, -24, 32, 22, 8); both(g); g.restore(); if (!off && k.k < .05) this.label(g, '!', k.x - 4, k.y - 62 + Math.sin(t * 5) * 4, 28, '#ffd36e');
};
V.cartPose = function (g, q) { const m = q.m, s = clamp(q.slope || 0, -.5, .5) * (q.st === 'go' ? .3 : 0) + (q.tip || 0) * .42 * -(q.side || 0) + (q.st === 'go' ? Math.sin(this.t * 26) * .006 : 0); g.translate(m.x + m.w / 2, m.y); g.rotate(s); };
V.cartBack = function (g, q) { const m = q.m; if (!this.on(m.x + m.w / 2, m.y, m.w)) return; const h = m.w / 2; g.save(); this.cartPose(g, q); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 3.4; g.fillStyle = '#5a4468'; g.beginPath(); g.moveTo(-h - 5, -27); g.lineTo(h + 5, -27); g.lineTo(h - 6, 20); g.lineTo(-h + 6, 20); g.closePath(); both(g); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-h + 6, -4, m.w - 12, 22); g.restore(); };
V.cartFront = function (g, q) {
  const m = q.m, t = this.t, w = this.world; for (const l of q.logs) if (this.on(l.x, l.y, 220)) this.log(g, l, l.lo ? 46 : 0);
  for (const n of q.bends) { const x = n.x0 - 1.6 * T, y = w.railY(q, x) + 44; if (!this.on(x, y, 200)) continue; g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 150); g.stroke(); g.save(); g.translate(x, y - 176); g.rotate(Math.PI / 4); g.fillStyle = '#ffd23f'; g.lineWidth = 4; box(g, -29, -29, 58, 58, 8); both(g); g.restore(); this.arrow(g, x, y - 176, n.side, .85, '#fff'); }
  if (q.alt) { const x = q.alt.x0 - 1.4 * T, y = w.railY(q, x) + 44; if (this.on(x, y, 220)) { g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 160); g.stroke(); g.fillStyle = this.th.plank[0]; g.lineWidth = 3.4; box(g, x - 52, y - 196, 104, 60, 10); both(g); this.label(g, '← наверх', x, y - 180, 17, '#ffe27a'); this.label(g, 'прямо →', x, y - 153, 17); } }
  if (!this.on(m.x + m.w / 2, m.y, m.w)) return; const h = m.w / 2, r = 13; g.save(); this.cartPose(g, q); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 3.6;
  const gr = g.createLinearGradient(0, -10, 0, 30); gr.addColorStop(0, q.bad ? '#ff8a74' : '#f0b04c'); gr.addColorStop(1, q.bad ? '#b8354e' : '#b06a34'); g.fillStyle = gr; g.beginPath(); g.moveTo(-h - 4, -3); g.lineTo(h + 4, -3); g.lineTo(h - 9, 28); g.lineTo(-h + 9, 28); g.closePath(); both(g); g.fillStyle = '#7d8198'; box(g, -h - 9, -9, m.w + 18, 9, 4); both(g);
  g.fillStyle = 'rgba(58,33,64,.55)'; for (let i = -3; i <= 3; i++) blob(g, i * h * .28, 9, 2.6); g.fillStyle = '#fff1dc'; this.paw(g, 0, 15, 12);
  for (const x of [-h * .58, h * .58]) { g.save(); g.translate(x, 30); g.rotate(q.x / r); g.fillStyle = '#4b3a63'; blob(g, 0, 0, r); g.stroke(); g.fillStyle = '#c9cfe0'; blob(g, 0, 0, 5); g.lineWidth = 2.6; g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(0, -r); g.lineTo(0, r); g.stroke(); g.lineWidth = 3.6; g.restore(); }
  g.restore();
  if (q.st === 'go') { const n = q.bends.find(n => q.x > n.x0 - 3.4 * T && q.x < n.x1), k = Math.sin(t * 12) * 4; if (n) { const ok = q.x > n.x0 && !q.bad; this.arrow(g, q.x + n.side * (h + 46 + k), m.y - 34, n.side, 1.5, ok ? '#8ff0b0' : q.bad ? '#ff7f8f' : '#ffd23f'); } else if (q.alt && q.x > q.alt.x0 - 3.6 * T && q.x < q.alt.x0) { this.arrow(g, q.x - h - 44 - k, m.y - 40, -1, 1.2, q.lean < 0 ? '#8ff0b0' : '#fff'); } }
  else if (q.st === 'idle' && w.cats.some(c => c.cart === q)) { const n = w.aboard(q).length; if (n < 4) this.label(g, `${n} из 4`, q.x, m.y - 92, 24, '#ffe27a'); }
};
V.chaseFront = function (g) { // поверх котов: вагонетка, вихрь, вода, темнота, привидения
  const w = this.world, t = this.t; if (!w.arms || this.menu) return; const [x0, x1, y0, y1] = this.vis; g.lineCap = g.lineJoin = 'round';
  for (const q of w.carts) this.cartFront(g, q);
  const v = w.giant; if (v && !v.off && (v.st === 'go' || v.st === 'eat')) { for (let i = 0; i < 12; i++) { const p = (t * 1.6 + rnd(i) * 3) % 1, a = (rnd(i + 20) - .5) * 1.5, d = (1 - p) * 250 + 6; g.strokeStyle = `rgba(255,255,255,${.6 * p})`; g.lineWidth = 3.4; g.beginPath(); g.moveTo(v.x + Math.cos(a) * d, v.y - 130 + Math.sin(a) * d); g.quadraticCurveTo(v.x + Math.cos(a + .1) * d * .8, v.y - 130 + Math.sin(a + .1) * d * .8, v.x + Math.cos(a) * d * .66, v.y - 130 + Math.sin(a) * d * .66); g.stroke(); } }
  if (v && !v.off && v.st !== 'sleep' && v.x < x0 + 76 && w.cats.some(c => c.state === 'alive')) { const x = x0 + 128, y = v.y - 150, s = 1 + Math.sin(t * 9) * .1; this.arrow(g, x, y, -1, 1.5 * s, '#ff7f8f'); this.label(g, `${Math.max(1, Math.round((Math.min(...w.cats.filter(c => c.state === 'alive').map(c => c.x)) - v.x) / T))}`, x + 44, y + 1, 24, '#fff'); }
  for (const k of w.ink) { const a = Math.atan2(k.vy, k.vx); g.save(); g.translate(k.x, k.y); g.rotate(a); g.fillStyle = '#2b1746'; g.strokeStyle = '#8f5fd0'; g.lineWidth = 3; g.beginPath(); g.moveTo(-32, 0); g.quadraticCurveTo(-8, -15, 5, -14); g.arc(5, 0, 14, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(-8, 15, -32, 0); both(g); g.fillStyle = 'rgba(255,255,255,.6)'; blob(g, 7, -5, 3); g.restore(); const fy = w.octo.floor; g.strokeStyle = '#ff8d9b'; g.lineWidth = 3.4; g.setLineDash([7, 7]); ell(g, k.tx, fy - 4, 26 + Math.sin(t * 10) * 3, 6); g.stroke(); g.setLineDash([]); }
  const f = w.flood; if (f && f.y < y1 + 20 && f.y < (w.H - 4) * T) { const Y = f.y, wave = x => Y + Math.sin(x * .04 + t * 2.1) * 4.5 + Math.sin(x * .085 - t * 1.5) * 2.4, a = Math.max(x0, T), b = Math.min(x1, (w.W - 1) * T), top = () => { g.beginPath(); for (let x = a; x < b; x += 14) g.lineTo(x, wave(x)); g.lineTo(b, wave(b)); };
    top(); g.lineTo(b, y1 + 40); g.lineTo(a, y1 + 40); g.closePath(); const q = g.createLinearGradient(0, Y, 0, Y + 420); q.addColorStop(0, 'rgba(96,205,240,.66)'); q.addColorStop(1, 'rgba(38,66,160,.9)'); g.fillStyle = q; g.fill(); top(); g.strokeStyle = 'rgba(240,253,255,.95)'; g.lineWidth = 5; g.stroke(); g.fillStyle = 'rgba(255,255,255,.45)'; for (let i = 0; i < 16; i++) { const p = (t * .22 + rnd(i)) % 1; blob(g, a + rnd(i + 7) * (b - a), Y + 330 * (1 - p) + 12, 2.5 + (i % 3) * 1.6); }
    if (f.go) for (let x = T * 2.5; x < b; x += T * 5) { const k = (t * 1.2 + x) % 1; g.globalAlpha = 1 - k; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 12, Y + 46 - k * 22); g.lineTo(x, Y + 34 - k * 22); g.lineTo(x + 12, Y + 46 - k * 22); g.stroke(); g.globalAlpha = 1; } }
  if (w.dark) this.darkness(g);
};
V.darkness = function (g) { // тёмный слой с вырезанными кругами света; поверх него — всё, что светится само
  const w = this.world, t = this.t, [x0, x1, y0, y1] = this.vis, k = .5, W = Math.ceil((x1 - x0) * k), H = Math.ceil((y1 - y0) * k); let c = this.dk; if (!c || c.width !== W || c.height !== H) c = this.dk = A.mk(W, H); const d = c.getContext('2d');
  d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H); d.fillStyle = 'rgba(13,8,38,.84)'; d.fillRect(0, 0, W, H); d.globalCompositeOperation = 'destination-out'; d.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
  const hole = (x, y, r, a) => { const q = d.createRadialGradient(x, y, r * .3, x, y, r); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(.8, `rgba(0,0,0,${a * .82})`); q.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = q; d.fillRect(x - r, y - r, r * 2, r * 2); };
  const L = []; for (const q of w.cheeses) if (q.lamp && q.st !== 'eaten') L.push([q.x, q.y - 14, 3.7 * T + Math.sin(t * 7) * 2, 1]); for (const l of w.lamps) if (l.f > .03) L.push([l.x, l.y, l.R, l.f]);
  for (const [x, y, r, a] of L) hole(x, y, r * 1.12, a); for (const q of w.cats) if (q.state === 'alive') hole(q.x, q.y, 74, .55); if (w.door && w.doorOpen) hole(w.door.x, w.door.y - 40, 170, .8);
  g.drawImage(c, x0, y0, x1 - x0, y1 - y0);
  for (const [x, y, r, a] of L) { glow(g, x, y, r * 1.12, '255,214,110', .26 * a); g.strokeStyle = `rgba(255,236,160,${.34 * a})`; g.lineWidth = 2.4; g.setLineDash([3, 9]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.setLineDash([]); }
  for (const q of w.phantoms) { if (!this.on(q.x + q.w / 2, q.y, q.w)) continue; g.save(); if (q.shade) { g.globalAlpha = .2 + q.f * .8; g.shadowColor = '#b08cff'; g.shadowBlur = 16 * q.f; g.fillStyle = q.f > .3 ? '#7d5fd0' : 'rgba(0,0,0,0)'; g.strokeStyle = '#d5c0ff'; g.lineWidth = 2.6; if (q.f < .5) g.setLineDash([5, 7]); box(g, q.x, q.y, q.w, 16, 7); both(g); } else if (q.f < .6) { g.globalAlpha = (.3 + Math.sin(t * 2 + q.x) * .1) * (1 - q.f); g.strokeStyle = '#ffe9a0'; g.lineWidth = 2; g.setLineDash([3, 11]); box(g, q.x, q.y, q.w, 16, 7); g.stroke(); } g.restore(); }
  for (const e of w.eyes) if (e.f < .9) { g.globalAlpha = (1 - e.f) * (.45 + Math.sin(t * 2.4) * .15); g.strokeStyle = '#9fe8c8'; g.lineWidth = 2.4; g.beginPath(); g.arc(e.x, e.y, 34, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  for (const h of w.ghosts) { if (!this.on(h.x, h.y, 80)) continue; glow(g, h.x, h.y, 72, h.st === 'hunt' ? '255,150,200' : '190,190,255', .38); g.save(); g.translate(h.x, h.y + Math.sin(t * 3 + h.hx) * 3); this.ghostArt(g, { t: t + h.hx, st: h.st, dir: h.dir }); g.restore(); }
};
V.lanternFront = function (g) { for (const q of this.world.cheeses || []) if (q.lamp && q.st === 'held') { glow(g, q.x, q.y - 12, 70, '255,225,120', .5); this.lantern(g, q.x, q.y + 6, .92); } };
V.chaseUpdate = function (dt) {
  const w = this.world; if (!w.arms || this.menu) return; const v = w.giant, o = w.octo;
  if (v && !v.off && v.st === 'go') { if (Math.random() < dt * 22) this.puff(v.x - 100 - Math.random() * 260, v.y - 4, 1, { v: 70, g: -30, r: 10, life: .8 }); this.shake = Math.max(this.shake, clamp(1.6 - (Math.min(...w.cats.map(c => c.x)) - v.x) / 420, 0, 1.4)); }
  if (o && o.st === 'gone') { this.octoOut = (this.octoOut || 0) + dt; } else this.octoOut = 0;
  for (const a of w.arms) if (a.st === 'warn' && Math.random() < dt * 14) this.puff(a.x, a.y - 8, 1, { a: -Math.PI / 2, spread: .8, v: 90, g: -120, r: 6, k: 'ring', w: 34, c: 'rgba(210,245,255,.95)', life: .8 });
  for (const q of w.carts) if (q.st === 'go' && q.v > 120 && Math.random() < dt * (q.bad ? 40 : 10)) this.puff(q.x + (Math.random() < .5 ? -1 : 1) * q.w * .29, q.m.y + 42, 1, { a: -2.4, spread: .9, v: 170, g: 500, r: 3, k: 'star', c: ['#ffe27a', '#ffb23e'], life: .4 });
};
V.chaseEvent = function (e) {
  const say = (s, m) => this.texts.push({ x: e.x, y: e.y - 40, t: 0, s, ...m }), dust = (n, o) => this.puff(e.x, e.y, n, { v: 130, g: 0, r: 7, ...o }), stars = (n, o) => this.puff(e.x, e.y, n, { v: 210, k: 'star', r: 6, c: ['#ffe27a', '#fff', '#8ff0b0'], life: .9, ...o });
  switch (e.type) {
    case 'giant': this.shake = 7; say('в-в-в-ж-ж!', { bad: true }); break; case 'chomp': this.shake = 6; dust(20, { k: 'chip', c: ['#d99a5b', '#a5714a'], g: 500 }); say('хрум!', { bad: true }); break;
    case 'unplug': this.shake = 6; stars(40, { v: 280 }); break; case 'flood': this.shake = 4; break;
    case 'eye': stars(12); break; case 'eyeOff': dust(5); break; case 'ghost': dust(6, { c: ['#dcdcff', '#fff'] }); say('ой!'); break; case 'boo': say('у-у-у…', { bad: true }); break;
    case 'cart': say('поехали!', { m: 2 }); dust(10); break; case 'fork': say(e.up ? 'наверх!' : 'прямо', { m: e.up ? 2 : 1 }); break; case 'tip': this.shake = 8; say('перевернулись!', { bad: true }); break; case 'cartEnd': say('приехали!', { m: 2 }); stars(16); break;
    case 'armUp': dust(9, { a: -Math.PI / 2, spread: 2, c: ['#bfeaff', '#fff'] }); break; case 'knot': stars(18, { c: ['#ff5d6c', '#ffb3a8', '#ffe27a'] }); break;
    case 'octoWake': this.shake = 6; say('буль!', { bad: true }); break; case 'octo': this.shake = 8; this.flash = e.left ? .12 : .35; stars(e.left ? 20 : 44, { c: ['#dc9af2', '#fff', '#ffe27a'], v: 260 }); break;
    case 'spit': dust(6, { c: ['#4a2b74', '#8f5fd0'] }); break; case 'inkSplat': dust(14, { c: ['#2b1746', '#5a3592', '#8f5fd0'], g: 500, v: 170 }); break;
  }
};
})(window);
