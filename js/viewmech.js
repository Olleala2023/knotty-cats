// Рисунки механизмов: провода и лампочки, весы, колёса, цветные блоки, колокольчики, картины, лучи.
(function (G) {
'use strict';
const { T, clamp } = G.Core, A = G.Art, { blob } = A, V = G.View.prototype, TAU = Math.PI * 2, INK = '#3a2140';
const TONE = ['#ff5f8f', '#22c79a', '#ffc531', '#4a8dff'], SIDE = [['#35c9c4', '#1b8f96', '#a9f3ec'], ['#ff7f6b', '#c94b4f', '#ffd0bd']];
const WIRE = ['#ffd23f', '#6fe0ff', '#ff9fd0', '#a6f07a', '#ffb067', '#c9a5ff'];

V.glyph = function (g, c, x, y, r) { // у каждого цвета свой значок: различить можно и без цвета
  if (c === 0) this.heart(g, x, y, r * .8); else if (c === 1) this.paw(g, x, y, r * 1.05); else if (c === 2) this.star(g, x, y, r * 1.1); else { g.beginPath(); g.arc(x, y, r * .9, .7, TAU - .7); g.arc(x + r * .5, y, r * .62, TAU - 1.1, 1.1, true); g.closePath(); g.fill(); }
};
V.wireColor = function (ch) { const k = [...new Set(Object.keys(this.world.src).map(q => q.toLowerCase()))].sort(); return WIRE[Math.max(0, k.indexOf(ch.toLowerCase())) % WIRE.length]; };
V.links = function () { // какие источники с какими устройствами соединены
  const w = this.world; if (this.lk && this.lkW === w) return this.lk; const dev = [];
  for (const k of w.gates) if (k.ch) dev.push({ ch: k.ch, x: k.x + k.w / 2, y: k.y0 + k.h, d: k }); for (const k of w.winds) if (k.ch) dev.push({ ch: k.ch, x: k.x + k.w / 2, y: k.y + k.h, d: k });
  for (const k of w.beams) if (k.ch) dev.push({ ch: k.ch, x: k.x + (k.dx ? T * .6 : 0), y: k.y, d: k }); for (const k of w.movers) if (k.ch) dev.push({ ch: k.ch + (k.auto ? '|' + k.auto : ''), x: k.ax + k.w / 2, y: k.ay + 24, d: k });
  for (const k of w.waters || []) if (k.ch) dev.push({ ch: k.ch, x: k.x + k.w / 2, y: k.bed, d: k }); for (const k of w.dogs || []) if (k.ch) dev.push({ ch: k.ch, x: (k.x0 + k.x1) / 2 + 30, y: k.hy + 19, d: k });
  for (const k of w.notes) if (k.lamp) dev.push({ ch: k.lamp, x: k.x, y: k.y, d: k });
  const at = s => s.seq || s.king ? null : s.a && s.a.sc ? { x: s.a.x + s.a.w / 2, y: s.y + 26 } : { x: s.x + (s.w || 0) / 2, y: s.y };
  this.lk = dev.flatMap(d => d.ch.split('|').flatMap(ch => (w.src[ch] || []).filter(s => s !== w.octo).map(s => ({ s, d, p: at(s), c: this.wireColor(ch) })))); this.lkW = w; return this.lk;
};

V.mechBehind = function (g) {
  const w = this.world, t = this.t;
  for (const s of w.scales) { // шкивы и верёвки чаш
    const ax = s.a.x + s.a.w / 2, bx = s.b.x + s.b.w / 2, top = s.y - s.R - T * 4.6; if (!this.on((ax + bx) / 2, s.y, 500)) continue;
    g.lineCap = 'round'; for (const [c, l] of [[INK, 7], ['#e9cf9d', 3.6]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); for (const p of [s.a, s.b]) { const x = p.x + p.w / 2; g.moveTo(x, top); g.lineTo(x, p.y - 74); g.moveTo(p.x + 7, p.y + 3); g.lineTo(x, p.y - 74); g.lineTo(p.x + p.w - 7, p.y + 3); } g.moveTo(ax, top); g.lineTo(bx, top); g.stroke(); }
    for (const x of [ax, bx]) { g.save(); g.translate(x, top + 3); g.rotate((s.d / 16) * 1); g.fillStyle = '#ffca57'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.fill(); g.stroke(); g.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.moveTo(Math.cos(a) * 15, Math.sin(a) * 15); g.lineTo(-Math.cos(a) * 15, -Math.sin(a) * 15); } g.lineWidth = 2; g.stroke(); g.fillStyle = INK; blob(g, 0, 0, 4); g.restore(); }
  }
  for (const n of w.notes) { // картина-подсказка
    if (!this.on(n.x, n.y, 160)) continue; const tn = w.tunes[n.tune], m = n.show.length, W = m * 42 + 26, x = n.x + (tn.bad > 0 ? Math.sin(t * 50) * 4 : 0), y = n.y; g.save(); g.translate(x, y);
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-W * .3, -36); g.lineTo(0, -62); g.lineTo(W * .3, -36); g.stroke(); g.fillStyle = '#b9743f'; g.beginPath(); g.roundRect(-W / 2 - 9, -45, W + 18, 90, 12); g.fill(); g.stroke();
    g.fillStyle = A.lerpC('#33264d', '#fffaf0', n.k); g.beginPath(); g.roundRect(-W / 2, -36, W, 72, 7); g.fill(); g.lineWidth = 2; g.stroke();
    if (n.lamp && n.k > .05) { const gl = g.createRadialGradient(0, 0, 20, 0, 0, 190); gl.addColorStop(0, `rgba(255,236,150,${.5 * n.k})`); gl.addColorStop(1, 'rgba(255,236,150,0)'); g.fillStyle = gl; blob(g, 0, 0, 190); }
    g.strokeStyle = `rgba(58,33,64,${.16 + .1 * n.k})`; g.lineWidth = 1.5; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(-W / 2 + 7, i * 15); g.lineTo(W / 2 - 7, i * 15); g.stroke(); }
    g.globalAlpha = n.k; n.show.forEach((c, i) => { const X = (i - (m - 1) / 2) * 42; g.fillStyle = TONE[c]; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.arc(X, 0, 17, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; this.glyph(g, c, X, 0, 9.5); }); g.globalAlpha = 1;
    if (n.k < .3) this.label(g, '?', 0, 0, 34, '#8f7fb5'); g.restore();
    for (let i = 0; i < m; i++) { g.fillStyle = tn.on || i < tn.pos ? '#7df0a8' : '#e6dcea'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(n.x + (i - (m - 1) / 2) * 18, y + 60, 6, 0, TAU); g.fill(); g.stroke(); }
  }
  for (const k of w.wheels) { if (!this.on(k.x, k.y)) continue; g.save(); g.translate(k.x, k.y - 41); g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 8; g.beginPath(); g.moveTo(-26, 41); g.lineTo(0, 0); g.lineTo(26, 41); g.stroke(); g.strokeStyle = '#b98a63'; g.lineWidth = 4; g.stroke(); g.fillStyle = k.on ? 'rgba(255,226,122,.5)' : 'rgba(255,255,255,.28)'; blob(g, 0, 0, 40); g.rotate(k.a); g.strokeStyle = 'rgba(58,33,64,.45)'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; g.moveTo(0, 0); g.lineTo(Math.cos(a) * 40, Math.sin(a) * 40); } g.stroke(); g.restore(); }
};
V.mechObjects = function (g) {
  const w = this.world, t = this.t;
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const l of this.links()) { if (!l.p) continue; const { p, d, c, s } = l; if (Math.max(p.x, d.x) < this.vis[0] || Math.min(p.x, d.x) > this.vis[1]) continue; const y = Math.max(p.y, d.d.show ? p.y : d.y) + 13, path = () => { g.beginPath(); g.moveTo(p.x, p.y + 4); g.lineTo(p.x, y); g.lineTo(d.x, y); g.lineTo(d.x, d.d.show ? d.y + 46 : d.y); g.stroke(); };
    g.strokeStyle = 'rgba(40,18,55,.55)'; g.lineWidth = 6; path(); g.strokeStyle = s.on ? c : 'rgba(225,210,235,.55)'; g.lineWidth = 2.6; if (s.on) { g.setLineDash([9, 7]); g.lineDashOffset = -t * 46 * (d.x > p.x ? 1 : -1); } path(); g.setLineDash([]); }
  for (const k of w.gates) if (k.ch) { const ls = this.links().filter(l => l.d.d === k), need = ls.filter(l => k.ch.split('|')[0] === l.s.ch), all = k.want, n = need.length; need.forEach((l, i) => { const x = k.x + k.w / 2 + (i - (n - 1) / 2) * 25, y = k.y0 - 22; g.fillStyle = '#4b3560'; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y, 11.5, 0, TAU); g.fill(); g.stroke(); const on = all || l.s.on; g.fillStyle = on ? '#7df0a8' : '#ff8d9b'; blob(g, x, y, 7.5); g.fillStyle = 'rgba(255,255,255,.7)'; blob(g, x - 2.4, y - 2.6, 2.2); }); }
  for (const k of w.blocks) { if (!this.on(k.x + k.w / 2, k.y + k.h / 2, k.w)) continue; const [a, b, h] = SIDE[k.c], f = k.f;
    g.globalAlpha = .16 + .84 * f; const gr = g.createLinearGradient(0, k.y, 0, k.y + k.h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.beginPath(); g.roundRect(k.x, k.y, k.w, k.h, 10); g.fill();
    if (f > .05) { g.save(); g.clip(); g.globalAlpha = f * .5; g.fillStyle = h; for (let y = 0; y < k.h; y += T) for (let x = 0; x < k.w; x += T) { if (k.c) { g.beginPath(); g.moveTo(k.x + x + 4, k.y + y + T - 6); g.lineTo(k.x + x + T - 14, k.y + y + 6); g.lineTo(k.x + x + T - 4, k.y + y + 6); g.lineTo(k.x + x + 14, k.y + y + T - 6); g.fill(); } else blob(g, k.x + x + T / 2, k.y + y + T / 2, 9); } g.restore(); g.globalAlpha = f; g.fillStyle = h; g.beginPath(); g.roundRect(k.x + 4, k.y + 3, k.w - 8, 6, 3); g.fill(); }
    g.globalAlpha = 1; g.strokeStyle = f > .5 ? INK : b; g.lineWidth = f > .5 ? 3 : 2.5; if (f <= .5) g.setLineDash([9, 9]); g.beginPath(); g.roundRect(k.x + 1, k.y + 1, k.w - 2, k.h - 2, 10); g.stroke(); g.setLineDash([]); }
  for (const s of w.scales) for (const [p, n] of [[s.a, s.wa], [s.b, s.wb]]) { if (!this.on(p.x + p.w / 2, p.y)) continue; A.plank(g, p.x, p.y, p.w, this.th); const x = p.x + p.w / 2, y = p.y + 34; g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.roundRect(x - 25, y - 13, 50, 26, 13); g.fill(); g.stroke(); g.fillStyle = INK; this.paw(g, x - 10, y, 8); g.font = '700 18px "Balsamiq Sans","Trebuchet MS",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x + 10, y + 1); }
  for (const b of w.bells) { if (!this.on(b.x, b.y)) continue; const sw = Math.sin(b.a * 19) * b.a * .7 + Math.sin(t * 1.6 + b.x) * .05, tog = b.tune === undefined; g.save(); g.translate(b.x, b.y - 26); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-16, -14); g.lineTo(16, -14); g.moveTo(0, -14); g.lineTo(0, -4); g.stroke(); g.rotate(sw);
    g.fillStyle = INK; blob(g, 0, 43, 6); const bell = () => { g.beginPath(); g.moveTo(-23, 38); g.quadraticCurveTo(-16, 28, -16, 14); g.quadraticCurveTo(-15, -5, 0, -5); g.quadraticCurveTo(15, -5, 16, 14); g.quadraticCurveTo(16, 28, 23, 38); g.closePath(); };
    bell(); if (tog) { g.save(); g.clip(); g.fillStyle = SIDE[0][0]; g.fillRect(-26, -8, 26, 50); g.fillStyle = SIDE[1][0]; g.fillRect(0, -8, 26, 50); g.restore(); bell(); } else { g.fillStyle = TONE[b.c]; g.fill(); } g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-8, 10, 3, 9, .15, 0, TAU); g.fill();
    g.fillStyle = '#fff'; if (tog) { g.strokeStyle = '#fff'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-9, 17); g.lineTo(9, 17); g.moveTo(4, 12); g.lineTo(9, 17); g.lineTo(4, 22); g.moveTo(9, 28); g.lineTo(-9, 28); g.moveTo(-4, 23); g.lineTo(-9, 28); g.lineTo(-4, 33); g.stroke(); } else this.glyph(g, b.c, 1, 20, 9); g.restore(); }
  for (const b of w.beams) { const X = b.x + b.dx * b.len, Y = b.y + b.dy * b.len; g.save(); g.translate(b.x, b.y); g.rotate(Math.atan2(b.dy, b.dx)); g.fillStyle = '#6a4a86'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(-20, -17, 26, 34, 8); g.fill(); g.stroke(); g.fillStyle = b.on ? '#ff5d6c' : '#8b7a9c'; g.beginPath(); g.arc(5, 0, 8.5, 0, TAU); g.fill(); g.stroke(); g.restore();
    if (b.on) { const q = 1 + Math.sin(t * 31) * .14; for (const [c, l] of [['rgba(255,80,110,.25)', 26], ['rgba(255,95,120,.75)', 11], ['#fff2f0', 4]]) { g.strokeStyle = c; g.lineWidth = l * q; g.beginPath(); g.moveTo(b.x + b.dx * 10, b.y + b.dy * 10); g.lineTo(X, Y); g.stroke(); } g.fillStyle = '#ffe27a'; for (let i = 0; i < 4; i++) { const a = t * 13 + i * 1.7; this.star(g, X + Math.cos(a) * 9 - b.dx * 5, Y + Math.sin(a * 1.3) * 11 - b.dy * 5, 4 + i, a); } }
    else if (b.warn) { g.strokeStyle = 'rgba(255,95,120,.5)'; g.lineWidth = 2; g.setLineDash([5, 8]); g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(X, Y); g.stroke(); g.setLineDash([]); } }
};
V.mechFront = function (g) { // обод колеса поверх бегущего кота
  for (const k of this.world.wheels) { if (!this.on(k.x, k.y)) continue; g.save(); g.translate(k.x, k.y - 41); g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 41, 0, TAU); g.stroke(); g.strokeStyle = k.on ? '#ffd23f' : '#d9a06a'; g.lineWidth = 4.6; g.stroke(); g.rotate(k.a); g.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; blob(g, Math.cos(a) * 41, Math.sin(a) * 41, 2.6); } g.restore(); if (k.mouse) this.mouseSign(g, k); }
};
V.mouseSign = function (g, k) { // табличка над мышиным колесом; у колеса с двумя проводами — цветные стрелки
  const x = k.x, y = k.y - 104; g.save(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.6; g.fillStyle = k.on ? '#ffe27a' : '#fff6ea'; const w = k.L ? 34 : 19; g.beginPath(); g.roundRect(x - w, y - 14, w * 2, 28, 9); g.fill(); g.stroke();
  g.fillStyle = '#c9c3dc'; g.lineWidth = 2; for (const d of [-1, 1]) { g.beginPath(); g.arc(x + d * 7, y - 5, 5, 0, TAU); g.fill(); g.stroke(); } g.beginPath(); g.arc(x, y + 2, 8, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; blob(g, x - 3, y + 1, 1.5); blob(g, x + 3, y + 1, 1.5); g.fillStyle = '#ff6f91'; blob(g, x, y + 5, 2);
  if (k.L) for (const [d, q] of [[-1, k.L], [1, k.R]]) { g.fillStyle = this.wireColor(q.ch); g.globalAlpha = q.on ? 1 : .55; g.beginPath(); g.moveTo(x + d * 29, y); g.lineTo(x + d * 18, y - 8); g.lineTo(x + d * 18, y + 8); g.closePath(); g.fill(); g.stroke(); } g.restore();
};
V.mechUpdate = function (dt) { for (const k of this.world.wheels) if (k.by) { const s = this.cs[k.by.id]; s.speed += (1.05 - s.speed) * Math.min(1, dt * 14); s.walk += dt * 21; if (Math.random() < .25) this.puff(k.x, k.y - 4, 1, { v: 60, r: 3.5, g: 0 }); } };
V.mechEvent = function (e) {
  if (e.type === 'bell') this.puff(e.x, e.y, 9, { v: 130, k: 'ring', g: 0, r: 6, c: TONE[e.c] }); else if (e.type === 'toggle') { this.puff(e.x, e.y, 22, { v: 230, k: 'star', r: 6, g: 0, c: [SIDE[e.c][0], SIDE[e.c][2], '#fff'], life: .8 }); this.shake = 3; }
  else if (e.type === 'tune') this.puff(e.x, e.y, 30, { v: 230, k: 'star', r: 7, c: ['#ffe27a', '#fff', ...TONE], life: 1.1 }); else if (e.type === 'wrong') { this.puff(e.x, e.y, 10, { v: 90, r: 5, c: '#8f7fb5' }); this.texts.push({ x: e.x, y: e.y - 30, t: 0, s: 'не так', bad: true }); }
};
V.TONE = TONE;
})(window);
