// Рисунки мышей, сыра и мышиного короля.
(function (G) {
'use strict';
const { clamp } = G.Core, A = G.Art, { blob } = A, V = G.View.prototype, TAU = Math.PI * 2, INK = '#3a2140';
const FUR = [['#a9b0c9', '#dfe3f0'], ['#c3a58f', '#efdccb'], ['#8f8aa8', '#cfcbe0'], ['#f3effb', '#ffffff']]; // последняя — белая трусишка

V.cheese = function (g, x, y, s = 1, left = 1) { // клинышек с дырками; y — нижний край, left — сколько не съедено
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.6; g.fillStyle = '#ffd34d'; const w = 36 * (.35 + .65 * left), l = -18, r = l + w;
  g.beginPath(); g.moveTo(l, 0); g.lineTo(l, -11); g.lineTo(l + w * .72, -25); g.quadraticCurveTo(r + 1, -21, r, -11); g.lineTo(r, 0); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#fff0a6'; g.beginPath(); g.moveTo(l, -11); g.lineTo(l + w * .72, -26); g.lineTo(r + 3, -24); g.lineTo(r, -11); g.fill(); g.fillStyle = '#e8a42c'; blob(g, l + 9, -5, 3.4); blob(g, l + 21, -4, 2.6); blob(g, l + 28, -8, 3); blob(g, l + 23, -16, 2.2); g.restore(); g.stroke(); g.beginPath(); g.moveTo(l, -11); g.lineTo(r, -11); g.lineWidth = 1.8; g.stroke(); g.restore();
};
V.mouseArt = function (g, o) { // смотрит вправо, лапками на (0,0); рост около 26
  const { a, run, eat, t, fur, scared, king, shy } = o, bob = eat ? Math.sin(t * 17) * 1.4 : Math.abs(Math.sin(a)) * 2.2, [c, light] = fur; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
  const tail = () => { g.beginPath(); g.moveTo(-14, -8); g.bezierCurveTo(-26, -4, -26, -20 - Math.sin(t * 6) * 4, -37, -14 + Math.sin(t * 5) * 5); g.stroke(); }; g.lineWidth = 5.4; tail(); g.strokeStyle = '#ff9db0'; g.lineWidth = 2.6; tail(); g.strokeStyle = INK;
  if (king) { g.fillStyle = '#d8344f'; g.lineWidth = 2; g.beginPath(); g.moveTo(5, -24 - bob); g.quadraticCurveTo(-20, -24 - bob, -23 - Math.sin(t * 7) * 2, 0); g.lineTo(-2, -1); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff6ea'; for (let i = 0; i < 4; i++) blob(g, -21 + i * 6, -1, 3); }
  g.fillStyle = '#ff9db0'; g.lineWidth = 2; for (const [x, p] of [[-7, 0], [6, Math.PI]]) { g.beginPath(); g.ellipse(x + (eat ? 0 : Math.sin(a * 1.5 + p) * 5), -2, 4.6, 2.7, 0, 0, TAU); g.fill(); g.stroke(); }
  g.translate(0, -bob); g.fillStyle = c; g.lineWidth = 2.4; if (!king) { g.beginPath(); g.ellipse(-2, -11, 15, 10, -.06, 0, TAU); g.fill(); g.stroke(); g.fillStyle = light; g.beginPath(); g.ellipse(0, -6, 9, 4, 0, 0, TAU); g.fill(); } else { g.beginPath(); g.ellipse(1, -12, 13, 11.5, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = light; g.beginPath(); g.ellipse(6, -9, 6, 7, 0, 0, TAU); g.fill(); }
  const hy = king ? -23 : -15; g.fillStyle = c; for (const [x, r] of [[4, 6.4], [14, 6.8]]) { g.fillStyle = c; g.beginPath(); g.arc(x, hy - 8, r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ffb9c6'; blob(g, x, hy - 7.5, r * .55); }
  g.fillStyle = c; g.beginPath(); g.moveTo(1, hy - 4); g.quadraticCurveTo(10, hy - 11, 18, hy - 3); g.quadraticCurveTo(24, hy + 1, 25, hy + 4); g.quadraticCurveTo(16, hy + 11, 5, hy + 7); g.quadraticCurveTo(-1, hy + 3, 1, hy - 4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff6f91'; blob(g, 25, hy + 3, 2.9); g.stroke();
  g.lineWidth = 1.1; for (const q of [-2.5, 1, 4]) { g.beginPath(); g.moveTo(20, hy + 5); g.lineTo(13, hy + 5 + q * 1.4); g.stroke(); }
  if (scared) { g.lineWidth = 2; g.beginPath(); g.moveTo(9, hy - 4); g.lineTo(13, hy - 1); g.lineTo(9, hy + 2); g.stroke(); } else if (eat) { g.lineWidth = 2.2; g.beginPath(); g.arc(13, hy + 1, 3, Math.PI * 1.1, TAU - .2); g.stroke(); }
  else { g.fillStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.arc(12.5, hy - .5, 4, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; if (shy) { g.fillStyle = '#d8446c'; blob(g, 13.4, hy - .2, 2.7); g.fillStyle = '#fff'; blob(g, 14.3, hy - 1.3, 1); } else blob(g, 13.8, hy - .2, 2.1); g.lineWidth = 2.4; if (shy) { g.lineWidth = 1.8; g.beginPath(); g.moveTo(8, hy - 4.6); g.lineTo(14, hy - 7.4); g.stroke(); } else if (run || king) { g.beginPath(); g.moveTo(8, hy - 6.5); g.lineTo(15.5, hy - 3.8); g.stroke(); } } // сердитая бровь
  g.fillStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(17.5, hy + 6.5, 4, 4.5 + (eat ? Math.sin(t * 17) : 0), 1); g.fill(); g.stroke();
  if (king) { g.fillStyle = '#ffd23f'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, hy - 12); g.lineTo(-1, hy - 25); g.lineTo(5, hy - 18); g.lineTo(9, hy - 28); g.lineTo(13, hy - 18); g.lineTo(19, hy - 25); g.lineTo(18, hy - 12); g.closePath(); g.fill(); g.stroke(); for (const [i, x] of [3, 9, 15].entries()) { g.fillStyle = ['#ff5f8f', '#4a8dff', '#22c79a'][i]; blob(g, x, hy - 15.5, 1.9); } }
};
V.drawMice = function (g) {
  const w = this.world, t = this.t; if (!w.mice || this.menu) return;
  for (const q of w.cheeses) { if (!this.on(q.x, q.y)) continue; if (q.st === 'eaten' || q.lamp) continue; if (q.st === 'home') { const gl = g.createRadialGradient(q.x, q.y - 14, 4, q.x, q.y - 14, 46); gl.addColorStop(0, 'rgba(255,232,120,.6)'); gl.addColorStop(1, 'rgba(255,232,120,0)'); g.fillStyle = gl; blob(g, q.x, q.y - 14, 46); this.cheese(g, q.x, q.y - 3 - Math.abs(Math.sin(t * 2.4)) * 4, 1); }
    else if (q.st === 'floor') { this.cheese(g, q.x, q.y, 1, clamp(q.left / q.eat, 0, 1)); g.strokeStyle = 'rgba(255,238,150,.75)'; g.lineWidth = 2.6; g.lineCap = 'round'; for (const k of [-10, 0, 10]) { g.beginPath(); for (let i = 0; i < 7; i++) g.lineTo(q.x + k + Math.sin(t * 5 + i * .9 + k) * 3, q.y - 32 - i * 4); g.stroke(); } } }
  w.mice.forEach((m, i) => { if (m.st === 'gone' || !this.on(m.x, m.y, 80)) return; const s = m.king ? 2.05 : 1.12, pf = m.st === 'poof', f = m.keep ? 1 - clamp((3 - m.t) / .5, 0, 1) : m.t / .5; if (pf && f <= 0) return;
    g.save(); g.translate(m.x, m.y + m.hh); if (pf) { g.globalAlpha = f; g.translate(0, -(1 - f) * 46); g.rotate((1 - f) * 5 * m.dir); } else if (m.inv > 0 && Math.sin(t * 28) > .2) g.globalAlpha = .55; g.scale(m.dir * s, s);
    this.mouseArt(g, { a: m.a, shy: m.shy, run: ['run', 'wheel'].includes(m.st), eat: m.st === 'eat', t: t + i, fur: FUR[m.king ? 2 : m.shy ? 3 : i % 2], scared: pf || m.king && m.inv > 0, king: m.king }); if (m.st === 'flee') { g.fillStyle = '#8fd8ff'; g.lineWidth = 1; for (const k of [0, 1, 2]) { const p = (t * 2.6 + k / 3) % 1; blob(g, -4 - p * 16 - k * 3, -24 - Math.sin(p * 3) * 8, 2.4 * (1 - p * .6)); } } g.restore();
    if (m.king) { for (let k = 0; k < 3; k++) { g.fillStyle = INK; this.heart(g, m.x + (k - 1) * 24, m.y - 92, 11.5); g.fillStyle = k < m.hp ? '#ff5f7f' : '#8b7a9c'; this.heart(g, m.x + (k - 1) * 24, m.y - 92, 8.5); } }
    else if (m.st === 'run') this.label(g, '!', m.x, m.y - 34, 22, '#ffe27a'); else if (m.st === 'flee') this.label(g, 'ой!', m.x, m.y - 36, 17, '#bfe9ff'); else if (m.st === 'calm') this.label(g, '…', m.x, m.y - 34, 20, '#fff'); });
};
V.cheeseFront = function (g) { for (const q of this.world.cheeses || []) if (q.st === 'held' && !q.lamp) this.cheese(g, q.x, q.y, .74); }; // в зубах — поверх кота
V.miceEvent = function (e) {
  if (e.type === 'mouse') this.puff(e.x, e.y, 14, { v: 150, k: 'star', r: 5, c: ['#ffe27a', '#fff', '#ff9db0'], life: .7 }); else if (e.type === 'nom') this.puff(e.x, e.y - 8, 3, { v: 70, g: 420, r: 3, k: 'chip', c: ['#ffd34d', '#e8a42c'], life: .5 });
  else if (e.type === 'cheese') this.puff(e.x, e.y, 12, { v: 130, k: 'star', r: 5, g: 0, c: ['#ffd34d', '#fff'] }); else if (e.type === 'cheeseDrop') this.puff(e.x, e.y, 6, { v: 60, g: 0, r: 5 });
  else if (e.type === 'king') { this.puff(e.x, e.y, e.hp ? 26 : 70, { v: e.hp ? 220 : 340, k: 'star', r: 7, c: ['#ffd23f', '#fff', '#ff5f8f'], life: e.hp ? .8 : 1.4 }); this.shake = e.hp ? 7 : 12; if (!e.hp) this.flash = .3; }
};
})(window);
