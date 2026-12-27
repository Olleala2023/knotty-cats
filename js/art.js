// Рисунки: темы, фоны, земля, котики. Всё рисуется кодом, картинок нет.
(function (G) {
'use strict';
const { T, SOLID, ICE, SPIKE, SPIKED, ONEWAY } = G.Core, TAU = Math.PI * 2;
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const THEMES = {
  garden: { sky: ['#6f6bb8', '#f08fa6', '#ffd3a1'], sun: ['#fff3cf', .72, .5, 62], hills: ['#b277b0', '#8d5f9f', '#5f4a86'], top: '#8fd16a', topHi: '#c6f08a', topLo: '#4f9a58', soil: ['#8a5a6d', '#4a3052'], fleck: '#a87582', part: 'petal', partC: ['#ffc2d6', '#ff9fc0', '#fff0f5'], haze: 'rgba(255,190,170,.35)', tree: 'sakura', plank: ['#c98a5a', '#8c5a44'] },
  canyon: { sky: ['#2f8fa8', '#7fd6cf', '#fdf0c4'], sun: ['#fffbe6', .24, .3, 48], hills: ['#7fc2b8', '#4e9c9c', '#2f6f7c'], top: '#7ccf8a', topHi: '#c8f2a2', topLo: '#3d9477', soil: ['#d9825b', '#8a3f45'], fleck: '#eda074', part: 'leaf', partC: ['#c8f2a2', '#ffe08a', '#7ccf8a'], haze: 'rgba(200,245,230,.35)', tree: 'mesa', plank: ['#e0b070', '#a5714a'] },
  factory: { sky: ['#2b1f3d', '#553052', '#a04f4b'], sun: ['#ffcf87', .5, .95, 10], hills: ['#5e3a59', '#472c4b', '#32203c'], top: '#f2b84b', topHi: '#ffe09a', topLo: '#b3742f', soil: ['#6c5877', '#3a2c48'], fleck: '#84708f', part: 'spark', partC: ['#ffd38a', '#ffb067'], haze: 'rgba(255,150,90,.16)', tree: 'factory', plank: ['#a9a2b8', '#6d6580'], brick: true },
  peaks: { sky: ['#3f86e0', '#8cc9f7', '#eafaff'], sun: ['#ffffff', .8, .2, 44], hills: ['#a9cdf0', '#83b2e2', '#5f93cd'], top: '#a5da5a', topHi: '#e3f79a', topLo: '#5fa04a', soil: ['#c9bfae', '#7d7a8c'], fleck: '#e2dacb', part: 'fluff', partC: ['#ffffff', '#fff8d8'], haze: 'rgba(255,255,255,.4)', tree: 'cloud', plank: ['#d8a468', '#97683f'] },
  snow: { sky: ['#0f1a45', '#2c4a8c', '#7fb0cf'], sun: ['#f4f7ff', .8, .2, 34], hills: ['#4a6fa8', '#345489', '#223a6b'], top: '#ffffff', topHi: '#ffffff', topLo: '#b9d4f0', soil: ['#5f7cb0', '#2c3d70'], fleck: '#86a3d0', part: 'snow', partC: ['#ffffff', '#dcecff'], haze: 'rgba(150,200,255,.2)', tree: 'pine', plank: ['#b98563', '#74503f'], aurora: true },
  dawn: { sky: ['#5b7fd0', '#ffb8a8', '#ffe9b8'], sun: ['#fff6da', .3, .55, 56], hills: ['#a8a6dc', '#7f86c4', '#5b64a6'], top: '#9bd66c', topHi: '#dcf59a', topLo: '#4f9d6a', soil: ['#9a6a86', '#4c3560'], fleck: '#b98aa2', part: 'petal', partC: ['#ffd9a8', '#ffe9f2', '#ffc2d6'], haze: 'rgba(255,215,180,.35)', tree: 'sakura', plank: ['#d1955f', '#90604a'] },
  desert: { sky: ['#e8785f', '#ffb56e', '#ffe7ad'], sun: ['#fff4cf', .66, .42, 70], hills: ['#e79a72', '#c86f5e', '#94475a'], top: '#ffd77a', topHi: '#fff0b5', topLo: '#dd9a48', soil: ['#c9694f', '#6e2f4b'], fleck: '#e08a66', part: 'fluff', partC: ['#ffe7ad', '#ffd08a'], haze: 'rgba(255,205,140,.35)', tree: 'mesa', plank: ['#8fc3b8', '#4d8584'] },
  works: { sky: ['#12323f', '#1f5b66', '#5da08a'], sun: ['#d9ffcf', .5, .95, 10], hills: ['#2c6a70', '#20505c', '#173b49'], top: '#8fe0b0', topHi: '#d4ffd8', topLo: '#3f9b83', soil: ['#4e6f7f', '#243c50'], fleck: '#6a8b98', part: 'spark', partC: ['#d9ffcf', '#8ff0d0'], haze: 'rgba(130,255,210,.14)', tree: 'factory', plank: ['#e0b070', '#a5714a'], brick: true },
  dream: { sky: ['#7a6be0', '#d79bf0', '#ffd6ea'], sun: ['#fff6ff', .76, .28, 52], hills: ['#c79bea', '#a37bd8', '#7c5cbd'], top: '#ffb3d9', topHi: '#ffe3f3', topLo: '#d873b4', soil: ['#8a6bd0', '#46308a'], fleck: '#a98ae4', part: 'star', partC: ['#fff', '#ffe27a', '#bff5ff'], haze: 'rgba(255,200,245,.3)', tree: 'cloud', plank: ['#ffd98a', '#c98f4a'] },
  cave: { sky: ['#0e2038', '#1d4660', '#3d7f86'], sun: ['#9ff5e6', .5, .7, 26], hills: ['#2c5c78', '#214863', '#17334b'], top: '#6fe0d0', topHi: '#c9fff2', topLo: '#2f9a9a', soil: ['#4a5688', '#232a52'], fleck: '#6a78b0', part: 'spark', partC: ['#9ff5e6', '#c9b5ff'], haze: 'rgba(110,235,225,.16)', tree: 'mesa', plank: ['#c9a5e0', '#7f5fa5'] },
  cellar: { sky: ['#2b1f3d', '#7a4a4f', '#e0a05e'], sun: ['#ffe2a0', .72, .34, 46], hills: ['#8a5a57', '#6b4350', '#4a2e44'], top: '#e9b765', topHi: '#ffe4a3', topLo: '#a8713f', soil: ['#80584f', '#432b3f'], fleck: '#9b7263', part: 'spark', partC: ['#ffe2a0', '#ffc66e'], haze: 'rgba(255,190,110,.2)', tree: 'factory', plank: ['#cf9559', '#8a5a3c'], brick: true },
  pantry: { sky: ['#4fa3b8', '#bfe3c8', '#fff0c2'], sun: ['#fffbe0', .28, .4, 60], hills: ['#9fcfb8', '#74b0a2', '#4d8a8c'], top: '#ffd66b', topHi: '#fff3b5', topLo: '#d8953d', soil: ['#c98a5a', '#7a4a4a'], fleck: '#dda574', part: 'fluff', partC: ['#fffbe8', '#ffe9b0'], haze: 'rgba(255,240,190,.35)', tree: 'pine', plank: ['#e2a566', '#9c6644'] },
  throne: { sky: ['#1d1238', '#5d2352', '#d2566a'], sun: ['#ffd9b8', .5, .5, 84], hills: ['#7a3560', '#542650', '#34193f'], top: '#e8486a', topHi: '#ff9aa8', topLo: '#a02a50', soil: ['#6b4a78', '#33204c'], fleck: '#8a6596', part: 'spark', partC: ['#ffd23f', '#ff9aa8'], haze: 'rgba(255,120,130,.2)', tree: 'castle', plank: ['#ffd36e', '#b77f35'], brick: true },
  clock: { sky: ['#231447', '#6a2f6b', '#f08a62'], sun: ['#ffe0a3', .5, .62, 92], hills: ['#7d3f72', '#582c60', '#3a1d4a'], top: '#ffcf6b', topHi: '#fff0b8', topLo: '#c98338', soil: ['#77506f', '#3a2350'], fleck: '#946a86', part: 'spark', partC: ['#ffe0a3', '#ffb067'], haze: 'rgba(255,160,110,.22)', tree: 'castle', plank: ['#b7a5d8', '#75609f'], brick: true },
  moon: { sky: ['#120b30', '#33205f', '#7b4a96'], sun: ['#ffe3b8', .74, .3, 84], hills: ['#5a3d85', '#432d6c', '#2d1e52'], top: '#e3cfff', topHi: '#ffffff', topLo: '#a788d6', soil: ['#7f66ad', '#3d2c69'], fleck: '#a08ccc', part: 'star', partC: ['#fff3c4', '#ffffff', '#ffc8ee'], haze: 'rgba(190,130,255,.2)', tree: 'castle', plank: ['#cbb0f0', '#7d62ad'], stars: true, planet: true },
  yard: { sky: ['#4a90dc', '#9fdcf0', '#fff2c4'], sun: ['#fffbe0', .8, .24, 50], hills: ['#9fd6a8', '#6fb489', '#4a8a74'], top: '#8ed65f', topHi: '#d6f58c', topLo: '#4c9a4f', soil: ['#a9714f', '#5d3a40'], fleck: '#c48c66', part: 'fluff', partC: ['#ffffff', '#fff3c0'], haze: 'rgba(255,245,200,.35)', tree: 'houses', walls: ['#ffe0b8', '#ffc9b0', '#d9e6f2'], plank: ['#d99f64', '#94623f'] },
  park: { sky: ['#141a44', '#38407f', '#8f7fc0'], sun: ['#fff3cf', .3, .22, 40], hills: ['#4a5590', '#364479', '#243061'], top: '#6fc79a', topHi: '#b9f0c0', topLo: '#358276', soil: ['#5d5590', '#2b2852'], fleck: '#7a70ad', part: 'star', partC: ['#ffe27a', '#c9f7a0', '#fff'], haze: 'rgba(150,140,230,.22)', tree: 'oak', plank: ['#b98a72', '#735060'], stars: true },
  home: { sky: ['#f0a58a', '#ffd0a8', '#fff0d0'], sun: ['#fff8e0', .5, .3, 6], hills: ['#e8b090', '#c98a7c', '#9c6473'], top: '#62c3c8', topHi: '#b6f0ec', topLo: '#328a98', soil: ['#c9925f', '#7a4c4a'], fleck: '#dfae7c', part: 'fluff', partC: ['#fffaf0', '#ffe9c8'], haze: 'rgba(255,225,180,.3)', tree: 'room', plank: ['#e0a869', '#96643f'], brick: true },
  river: { sky: ['#3d9fc4', '#9fe3d8', '#f2fbd0'], sun: ['#ffffe8', .22, .26, 46], hills: ['#93d2bc', '#62ad9f', '#3c7f86'], top: '#a5dc62', topHi: '#e6fa9c', topLo: '#579e52', soil: ['#8d7a6a', '#494258'], fleck: '#a8957f', part: 'leaf', partC: ['#d6f58c', '#8ed6a0', '#fff3a8'], haze: 'rgba(215,255,235,.4)', tree: 'oak', plank: ['#d1a068', '#8a6245'] },
  storm: { sky: ['#1b2140', '#45507f', '#a58aa0'], sun: ['#e8e0ff', .7, .2, 30], hills: ['#5a628f', '#434a76', '#2d325a'], top: '#7fc48a', topHi: '#c0ecb0', topLo: '#3f8570', soil: ['#5f5a7d', '#2d2a48'], fleck: '#7c76a0', part: 'rain', partC: ['#cfe4ff', '#9fc0ee'], haze: 'rgba(170,170,230,.25)', tree: 'houses', walls: ['#6a6a98', '#5a5a88', '#77709f'], lit: true, plank: ['#b58f86', '#6d5563'] },
  hall: { sky: ['#5a7fb8', '#b9c9dc', '#f7dfc0'], sun: ['#fff6da', .5, .3, 6], hills: ['#a9b3cf', '#8a8fb8', '#666a99'], top: '#e8697c', topHi: '#ffb0b6', topLo: '#a83a5c', soil: ['#b07f5e', '#5f3d4c'], fleck: '#c89a74', part: 'fluff', partC: ['#ffffff', '#e8e0f0', '#d5cbe0'], haze: 'rgba(230,225,245,.3)', tree: 'room', plank: ['#e2ae6c', '#96643f'], brick: true },
  tower: { sky: ['#0e1240', '#37368a', '#8a68b8'], sun: ['#fff3cb', .8, .16, 1], hills: ['#4d4a96', '#393878', '#25265a'], top: '#8fc9e8', topHi: '#dcf5ff', topLo: '#4d86b8', soil: ['#6a6cb0', '#2c2c66'], fleck: '#8486c8', part: 'star', partC: ['#fff3c4', '#ffffff', '#bfe0ff'], haze: 'rgba(160,150,255,.22)', tree: 'castle', plank: ['#ffc98a', '#b57a55'], brick: true, stars: true },
  attic: { sky: ['#2c2250', '#54407c', '#8a6890'], sun: ['#dfe6ff', .5, .2, 5], hills: ['#5c4a80', '#4a3a6c', '#332852'], top: '#c79a6a', topHi: '#f0cfa0', topLo: '#8a5f48', soil: ['#7a5a62', '#3a2844'], fleck: '#94707a', part: 'spark', partC: ['#e8dcff', '#c8b8f0'], haze: 'rgba(170,140,220,.16)', tree: 'room', plank: ['#c08a62', '#75503f'], brick: true },
  mine: { sky: ['#241a3c', '#573a52', '#b8704a'], sun: ['#ffd98a', .5, .9, 16], hills: ['#6e4c58', '#543a4e', '#38283e'], top: '#d9a25a', topHi: '#ffdc96', topLo: '#96603a', soil: ['#775a5c', '#35243a'], fleck: '#e8b85a', part: 'spark', partC: ['#ffdc8a', '#ffb45e', '#9fe8ff'], haze: 'rgba(255,180,100,.18)', tree: 'mesa', plank: ['#c98f58', '#7c5038'] },
  aqua: { sky: ['#0d3f78', '#1f86b0', '#7fe0d0'], sun: ['#d8fff4', .5, .02, 8], hills: ['#2f86a8', '#266a94', '#1c4a78'], top: '#ffd98f', topHi: '#fff4c4', topLo: '#e0a058', soil: ['#d08a6a', '#6a3a62'], fleck: '#f0b088', part: 'spark', partC: ['#e8ffff', '#a8f0ff'], haze: 'rgba(150,255,240,.2)', tree: 'reef', plank: ['#ff9f8a', '#b8566a'] },
};

const CATS = [
  { name: 'Зефирка', fur: '#fff3e6', dark: '#e2c8b4', belly: '#ffffff', patch: '#f0a765', patch2: '#6b5560', eye: '#5bb8e8', scarf: '#ff5f8f', kind: 'calico' },
  { name: 'Туман', fur: '#a9b7d1', dark: '#7f8fb0', belly: '#e9eef8', patch: '#7f8fb0', eye: '#ffd23f', scarf: '#22c79a', kind: 'tabby' },
  { name: 'Уголёк', fur: '#4a4259', dark: '#322b40', belly: '#fdf7ff', patch: '#fdf7ff', eye: '#a6ec5a', scarf: '#ffc531', kind: 'tux' },
  { name: 'Персик', fur: '#ffb163', dark: '#ec8238', belly: '#fff0d9', patch: '#ec8238', eye: '#57c46b', scarf: '#4a8dff', kind: 'tabby' },
];

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const lerpC = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = p(a), y = p(b); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',') + ')'; };
const blob = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };

// ---------- фоновые слои, бесшовные по ширине ----------
const LW = 1800, LH = 700;
function hillLayer(th, i) {
  const c = mk(LW, LH), g = c.getContext('2d'), col = th.hills[i], seed = i * 17 + 3, base = [250, 340, 440][i], amp = [90, 62, 46][i];
  const h = x => { if (th.tree === 'room') return base; const a = x / LW * TAU; return base - amp * (.55 * Math.sin(a * (2 + i) + seed) + .3 * Math.sin(a * (5 + i) + seed * 2) + .15 * Math.sin(a * 11 + seed)); };
  const gr = g.createLinearGradient(0, base - amp, 0, LH); gr.addColorStop(0, col); gr.addColorStop(1, th.hills[Math.min(2, i + 1)]);
  g.fillStyle = gr;
  const wrap = (x, f) => { for (const d of [-LW, 0, LW]) { g.save(); g.translate(x + d, 0); f(); g.restore(); } };
  if (th.tree === 'cloud') {
    for (let k = 0; k < 9; k++) { const x = rnd(k + seed) * LW, y = base + rnd(k * 3 + seed) * 90, s = 40 + rnd(k * 7 + seed) * 55; g.fillStyle = i === 2 ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.55)';
      wrap(x, () => { for (let j = -2; j <= 2; j++) blob(g, j * s * .7, y - (2 - Math.abs(j)) * s * .28, s * (.95 - Math.abs(j) * .2)); g.beginPath(); g.roundRect(-s * 1.95, y - s * .2, s * 3.9, s * .72, s * .36); g.fill(); }); }
    if (i === 0) { g.fillStyle = col; for (let k = 0; k < 6; k++) { const x = k * 300 + 80, w = 190 + rnd(k) * 120, t = 90 + rnd(k + 9) * 110; wrap(x, () => { g.fillStyle = col; g.beginPath(); g.moveTo(-w, LH); g.lineTo(0, t); g.lineTo(w, LH); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(-w * .2, t + (LH - t) * .2); g.lineTo(0, t); g.lineTo(w * .2, t + (LH - t) * .2); g.lineTo(w * .08, t + (LH - t) * .15); g.lineTo(0, t + (LH - t) * .22); g.lineTo(-w * .1, t + (LH - t) * .15); g.fill(); }); } }
    return c;
  }
  if (th.tree === 'mesa') { for (let k = 0; k < 7; k++) { const x = k * 257 + rnd(k + seed) * 120, w = 60 + rnd(k * 2 + seed) * 70, t = base - 60 - rnd(k * 5 + seed) * 130; wrap(x, () => { g.fillStyle = gr; g.beginPath(); g.moveTo(-w * 1.25, LH); g.lineTo(-w, t + 24); g.quadraticCurveTo(-w, t, -w + 24, t); g.lineTo(w - 24, t); g.quadraticCurveTo(w, t, w, t + 24); g.lineTo(w * 1.25, LH); g.fill(); g.fillStyle = 'rgba(255,255,255,.1)'; for (let q = 0; q < 3; q++) g.fillRect(-w, t + 40 + q * 44, w * 2, 9); }); } }
  if (th.tree === 'castle' && i > 0) { for (let k = 0; k < 5; k++) { const x = k * 360 + rnd(k + seed) * 150, w = 26 + rnd(k + seed) * 22, t = base - 90 - rnd(k * 5 + seed) * 90; wrap(x, () => { g.fillStyle = col; g.fillRect(-w, t, w * 2, LH); g.beginPath(); g.moveTo(-w - 9, t); g.lineTo(0, t - w * 2.3); g.lineTo(w + 9, t); g.fill(); g.fillStyle = 'rgba(255,220,140,.75)'; for (let q = 0; q < 3; q++) { g.beginPath(); g.roundRect(-6 + (q % 2 ? 10 : -8), t + 22 + q * 34, 11, 17, 6); g.fill(); } }); } }
  if (th.tree === 'factory') { for (let k = 0; k < 8; k++) { const x = k * 225 + rnd(k + seed) * 90, w = 30 + rnd(k * 2 + seed) * 60, t = 120 + i * 80 + rnd(k * 5 + seed) * 150; wrap(x, () => { g.fillStyle = col; g.fillRect(-w, t, w * 2, LH); if (k % 2) { g.beginPath(); g.arc(0, t, w, Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(255,190,120,.18)'; g.lineWidth = 5; for (let q = 1; q < 4; q++) { g.beginPath(); g.arc(0, t, w * q / 4, 0, TAU); g.stroke(); } } g.fillStyle = `rgba(255,196,110,${.2 + i * .18})`; for (let q = 0; q < 4; q++) if (rnd(k * 9 + q + seed) > .35) { g.beginPath(); g.roundRect(-w * .5, t + 70 + q * 52, w, 20, 5); g.fill(); } }); } }
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, LH); for (let x = 0; x <= LW; x += 8) g.lineTo(x, h(x)); g.lineTo(LW, LH); g.fill();
  const n = [0, 13, 17][i];
  if (th.tree === 'sakura') for (let k = 0; k < n; k++) { const x = (k + rnd(k + seed)) * LW / n, s = 22 + rnd(k * 3 + seed) * 22, y = h(x) + 6; wrap(x, () => { g.strokeStyle = th.hills[2]; g.lineWidth = s * .2; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(s * .2, y - s, -s * .1, y - s * 1.7); g.stroke(); const cols = i === 1 ? ['#c97fae', '#dd95b8'] : ['#d57ba6', '#f0a0bd', '#ffc0d0']; cols.forEach((cc, q) => { g.fillStyle = cc; for (let b = 0; b < 6; b++) blob(g, (rnd(b + k * 7 + q * 3) - .5) * s * 2, y - s * 2 - q * s * .22 + (rnd(b * 5 + k + q) - .5) * s, s * (.62 - q * .13)); }); }); }
  if (th.tree === 'reef' && i > 0) for (let k = 0; k < n; k++) { // кораллы и водоросли
    const x = (k + rnd(k + seed)) * LW / n, s = 26 + rnd(k * 3 + seed) * 26, y = h(x) + 8, col = lerpC(['#ff8fb0', '#ff86c8', '#c98ff0', '#5fe0c0'][k % 4], th.hills[i], i === 1 ? .55 : .3);
    wrap(x, () => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = col;
      if (k % 4 === 3) for (let q = -2; q <= 2; q++) { g.lineWidth = 9; g.beginPath(); g.moveTo(q * 11, y); for (let z = 1; z < 9; z++) g.lineTo(q * 13 + Math.sin(z * .9 + q) * 8, y - z * s * .42 * (1 - Math.abs(q) * .12)); g.stroke(); }
      else if (k % 4 === 1) for (let q = 0; q < 4; q++) { g.beginPath(); g.ellipse((q - 1.5) * s * .55, y - s * (.5 + (q % 2) * .45), s * .4, s * .8, (q - 1.5) * .18, 0, TAU); g.fill(); }
      else { const br = (X, Y, a, l, w) => { const X2 = X + Math.sin(a) * l, Y2 = Y - Math.cos(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(X, Y); g.lineTo(X2, Y2); g.stroke(); if (w > 6) for (const d of [-.55, .5]) br(X2, Y2, a + d, l * .74, w * .7); }; br(0, y, (rnd(k) - .5) * .3, s * 1.05, 18); } }); }
  if (th.tree === 'oak') for (let k = 0; k < n; k++) { const x = (k + rnd(k + seed)) * LW / n, s = 26 + rnd(k * 3 + seed) * 24, y = h(x) + 6; wrap(x, () => { g.fillStyle = lerpC(th.hills[2], '#2a1a3a', .35); g.beginPath(); g.moveTo(-s * .2, y); g.lineTo(-s * .1, y - s * 1.5); g.lineTo(s * .1, y - s * 1.5); g.lineTo(s * .22, y); g.fill(); for (const [q, cc] of [lerpC(th.hills[i], th.topLo, .45), lerpC(th.hills[i], th.top, .5)].entries()) { g.fillStyle = cc; for (let b = 0; b < 7; b++) blob(g, (rnd(b + k * 7 + q * 3) - .5) * s * 2.1 - q * 4, y - s * 2.1 - q * s * .24 + (rnd(b * 5 + k + q) - .5) * s * 1.1, s * (.66 - q * .16)); } }); }
  if (th.tree === 'houses' && i > 0) for (let k = 0; k < 9; k++) { const x = (k + .2 + rnd(k + seed) * .5) * LW / 9, w = 34 + rnd(k * 3 + seed) * 18, H = 46 + rnd(k * 5 + seed) * 34, y = h(x) + 14; wrap(x, () => { g.fillStyle = lerpC(th.walls[k % 3], '#ffffff', 0); g.fillRect(-w, y - H, w * 2, H + 20); g.fillStyle = lerpC(['#e0705f', '#7a86c8', '#d99a4a'][(k + i) % 3], th.hills[2].length === 7 ? th.hills[2] : '#444444', th.lit ? .6 : .15); g.beginPath(); g.moveTo(-w - 10, y - H + 3); g.lineTo(-w * .5, y - H - w * .75); g.lineTo(w * .5, y - H - w * .75); g.lineTo(w + 10, y - H + 3); g.fill(); g.fillRect(w * .2, y - H - w * 1.1, 11, w * .6); g.fillStyle = th.lit ? '#ffd980' : 'rgba(80,120,170,.6)'; for (const q of [-w * .55, w * .2]) { g.beginPath(); g.roundRect(q, y - H + 15, w * .36, 19, 4); g.fill(); } if (i === 2) { g.fillStyle = th.lit ? '#58608f' : '#fff6e4'; for (let q = -5; q < 6; q++) { g.beginPath(); g.moveTo(q * 17 - 5, y + 16); g.lineTo(q * 17 - 5, y - 12); g.lineTo(q * 17, y - 19); g.lineTo(q * 17 + 5, y - 12); g.lineTo(q * 17 + 5, y + 16); g.fill(); } g.fillRect(-92, y - 4, 184, 5); } }); }
  if (th.tree === 'room') for (let k = 0; k < 6; k++) { const x = (k + .3 + rnd(k + seed) * .3) * LW / 6, y = base + 40; wrap(x, () => { const c1 = lerpC(th.hills[i], '#ffffff', .12), c2 = lerpC(th.hills[i], '#3a2140', .25); if (k % 3 === 0) { g.fillStyle = c2; g.fillRect(-62, y - 170, 124, 400); g.fillStyle = c1; for (let q = 0; q < 4; q++) g.fillRect(-54, y - 162 + q * 52, 108, 42); for (let q = 0; q < 4; q++) for (let b = 0; b < 6; b++) { g.fillStyle = ['#d8705f', '#5aa9b0', '#e8b65a', '#8a78b8'][(b + q + k) % 4]; const z = 20 + rnd(b + q * 7 + k) * 18; g.globalAlpha = .75; g.fillRect(-50 + b * 16, y - 120 + q * 52 - z, 12, z); g.globalAlpha = 1; } } else if (k % 3 === 1) { g.fillStyle = c2; g.fillRect(-3, y - 130, 6, 360); const gl = g.createRadialGradient(0, y - 140, 10, 0, y - 140, 120); gl.addColorStop(0, 'rgba(255,244,180,.75)'); gl.addColorStop(1, 'rgba(255,244,180,0)'); g.fillStyle = gl; blob(g, 0, y - 140, 120); g.fillStyle = '#ffe9a8'; g.beginPath(); g.moveTo(-22, y - 172); g.lineTo(22, y - 172); g.lineTo(38, y - 122); g.lineTo(-38, y - 122); g.fill(); } else { g.fillStyle = c2; g.beginPath(); g.roundRect(-100, y - 62, 200, 300, 26); g.fill(); g.fillStyle = c1; for (const q of [-78, 4]) { g.beginPath(); g.roundRect(q, y - 44, 74, 52, 14); g.fill(); } } }); }
  if (th.tree === 'pine') for (let k = 0; k < n * 2; k++) { const x = (k + rnd(k + seed)) * LW / n / 2, s = 26 + rnd(k * 3 + seed) * 30, y = h(x) + 8; wrap(x, () => { for (let q = 0; q < 3; q++) { const yy = y - q * s * .62, w = s * (.72 - q * .17); g.fillStyle = lerpC(th.hills[i], '#0f2148', .35); g.beginPath(); g.moveTo(-w, yy); g.lineTo(0, yy - s); g.lineTo(w, yy); g.fill(); g.fillStyle = 'rgba(235,245,255,.75)'; g.beginPath(); g.moveTo(-w * .42, yy - s * .58); g.lineTo(0, yy - s); g.lineTo(w * .42, yy - s * .58); g.quadraticCurveTo(0, yy - s * .42, -w * .42, yy - s * .58); g.fill(); } }); }
  return c;
}
function sky(th, w, h) {
  const c = mk(w, h), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, th.sky[0]); gr.addColorStop(.55, th.sky[1]); gr.addColorStop(1, th.sky[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const k = h / 700;
  if (th.stars || th.aurora) for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(255,255,255,${.25 + rnd(i * 5) * .7})`; blob(g, rnd(i) * w, rnd(i * 3 + 1) * h * .75, (.5 + rnd(i * 7) * 1.4) * k); }
  if (th.aurora) { g.save(); g.globalCompositeOperation = 'screen'; g.filter = `blur(${Math.round(16 * k)}px)`; for (let q = 0; q < 3; q++) { g.strokeStyle = ['rgba(80,255,190,.35)', 'rgba(110,190,255,.3)', 'rgba(210,130,255,.25)'][q]; g.lineWidth = 50 * k; g.beginPath(); for (let x = -40; x <= w + 40; x += 30) { const y = h * (.2 + q * .08) + Math.sin(x / w * 6 + q * 1.4) * 46 * k; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } g.restore(); }
  const [sc, sx, sy, sr] = th.sun, X = sx * w, Y = sy * h, R = sr * k, gl = g.createRadialGradient(X, Y, R * .5, X, Y, R * 6); gl.addColorStop(0, sc + 'cc'); gl.addColorStop(.25, sc + '55'); gl.addColorStop(1, sc + '00'); g.fillStyle = gl; g.fillRect(0, 0, w, h);
  g.fillStyle = sc; blob(g, X, Y, R);
  if (th.planet) { g.save(); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.clip(); g.fillStyle = 'rgba(232,150,140,.45)'; for (let i = 0; i < 4; i++) g.fillRect(X - R, Y - R + (i * .5 + .22) * R, R * 2, R * .2); const sh = g.createRadialGradient(X - R * .4, Y - R * .4, R * .4, X, Y, R * 1.15); sh.addColorStop(0, 'rgba(70,20,100,0)'); sh.addColorStop(1, 'rgba(70,20,100,.5)'); g.fillStyle = sh; g.fillRect(X - R, Y - R, R * 2, R * 2); g.restore(); g.strokeStyle = 'rgba(255,220,240,.7)'; g.lineWidth = 6 * k; g.beginPath(); g.ellipse(X, Y, R * 1.75, R * .42, -.35, -.35, Math.PI + .35); g.stroke(); }
  if (th.tree === 'factory' || th.tree === 'reef') { for (let i = 0; i < 6; i++) { const x = w * (i + .5) / 6; const q = g.createLinearGradient(x, 0, x, h * .8); const rc = th.tree === 'reef' ? '190,255,245' : '255,200,130'; q.addColorStop(0, `rgba(${rc},.28)`); q.addColorStop(1, `rgba(${rc},0)`); g.fillStyle = q; g.beginPath(); g.moveTo(x - 14 * k, 0); g.lineTo(x + 14 * k, 0); g.lineTo(x + 120 * k, h * .8); g.lineTo(x - 120 * k, h * .8); g.fill(); } }
  return c;
}

// ---------- земля ----------
function terrain(world, th, x0, w, S) { // кусок карты шириной w клеток
  const H = world.H, c = mk(w * T * S, (H + 1) * T * S), g = c.getContext('2d'); g.scale(S, S); g.translate(-x0 * T, 0);
  const so = (x, y) => world.giant && x < 0 ? so(0, y) : y >= H ? (x >= 0 && x < world.W && world.solid(x, H - 1)) : y < 0 ? (x >= 0 && x < world.W ? world.solid(x, 0) : true) : world.solid(x, y);
  const shape = f => { g.beginPath(); for (let y = 0; y <= H; y++) for (let x = x0 - 1; x <= x0 + w; x++) if (so(x, y) && f(x, y)) { const l = so(x - 1, y), r = so(x + 1, y), u = so(x, y - 1), d = so(x, y + 1), R = 13; g.roundRect(x * T, y * T, T, T, [u || l ? 0 : R, u || r ? 0 : R, d || r ? 0 : R, d || l ? 0 : R]); }
    else if (!so(x, y) && f(x, y, 1)) for (const [dx, dy] of [[-1, 1], [1, 1]]) if (so(x + dx, y) && so(x, y + dy) && so(x + dx, y + dy)) { const cx = dx < 0 ? x * T : (x + 1) * T, cy = (y + 1) * T, r = 9; g.moveTo(cx, cy); g.lineTo(cx, cy - r); g.quadraticCurveTo(cx, cy, cx - dx * r, cy); g.closePath(); } };
  const span = Math.max(5, H - 5), depth = (x, y) => { let n = 0; while (n < 9 && so(x, y - 1 - n)) n++; return n; };
  // мягкая тень-контур
  g.save(); g.shadowColor = 'rgba(30,10,50,.38)'; g.shadowBlur = 16 * S; g.shadowOffsetY = 5 * S; shape(() => true); g.fillStyle = th.soil[1]; g.fill(); g.restore();
  g.save(); shape(() => true); g.clip();
  for (let x = x0 - 1; x <= x0 + w; x++) for (let y = 0; y <= H; y++) if (so(x, y)) {
    const d = depth(x, y), ice = world.tile(x, Math.min(y, H - 1)) === ICE; const a = Math.max(0, Math.min(1, (y - 5) / span)), b = Math.max(0, Math.min(1, (y - 4) / span)), gr = g.createLinearGradient(0, y * T, 0, y * T + T);
    const s0 = ice ? '#a8e4fa' : th.soil[0], s1 = ice ? '#3f6fb8' : th.soil[1]; gr.addColorStop(0, lerpC(s0, s1, a)); gr.addColorStop(1, lerpC(s0, s1, b)); g.fillStyle = gr; g.fillRect(x * T, y * T, T + .5, T + .5);
    const s = x * 31 + y * 57;
    if (ice) { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 3; g.lineCap = 'round'; if (rnd(s) > .4) { const px = x * T + rnd(s + 1) * 24 + 6, py = y * T + rnd(s + 2) * 18 + 10; g.beginPath(); g.moveTo(px, py + 14); g.lineTo(px + 12, py); g.moveTo(px + 8, py + 17); g.lineTo(px + 14, py + 10); g.stroke(); } }
    else if (th.brick) { g.strokeStyle = 'rgba(25,12,40,.32)'; g.lineWidth = 2; g.strokeRect(x * T, y * T, T, T / 2); g.beginPath(); g.moveTo(x * T + T / 2, y * T + T / 2); g.lineTo(x * T + T / 2, y * T + T); g.stroke(); if (rnd(s) > .7) { g.fillStyle = 'rgba(255,220,200,.09)'; g.fillRect(x * T + 1, y * T + 1, T - 2, T / 2 - 2); } }
    else { g.globalAlpha = .5 * (1 - a * .6); g.fillStyle = th.fleck; for (let q = 0; q < 3; q++) if (rnd(s + q * 9) > .45) { g.beginPath(); g.ellipse(x * T + rnd(s + q) * T, y * T + rnd(s + q * 3) * T, 3 + rnd(s + q * 4) * 7, 2 + rnd(s + q * 5) * 4, rnd(s + q) * 3, 0, TAU); g.fill(); } g.globalAlpha = 1;
      if (d > 1 && rnd(s + 77) > .955) { g.save(); g.translate(x * T + 24, y * T + 24); g.rotate(rnd(s) * 3); g.strokeStyle = 'rgba(255,245,230,.38)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, 0); g.lineTo(11, 0); for (const q of [-7, -1, 5]) { g.moveTo(q, -6); g.lineTo(q, 6); } g.moveTo(11, 0); g.lineTo(18, -6); g.moveTo(11, 0); g.lineTo(18, 6); g.stroke(); g.restore(); } }
    if (!so(x - 1, y)) { g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(x * T, y * T, 4, T); }
    if (!so(x + 1, y)) { g.fillStyle = 'rgba(30,10,50,.2)'; g.fillRect(x * T + T - 5, y * T, 5, T); }
    if (!so(x, y + 1)) { g.fillStyle = 'rgba(30,10,50,.25)'; g.fillRect(x * T, y * T + T - 7, T, 7); }
  }
  g.restore();
  // верхняя кромка: трава, снег, металл
  for (let y = 0; y < H; y++) for (let x = x0 - 1; x <= x0 + w; x++) {
    if (!so(x, y) || so(x, y - 1) || y === 0) continue;
    const X = x * T, Y = y * T, l = !so(x - 1, y), r = !so(x + 1, y), a = X - (l ? 3 : 0), b = X + T + (r ? 3 : 0), snow = th.tree === 'pine', ice = world.tile(x, y) === ICE;
    if (th.brick) { g.fillStyle = th.topLo; g.beginPath(); g.roundRect(a, Y - 1, b - a, 13, [l ? 7 : 0, r ? 7 : 0, r ? 5 : 0, l ? 5 : 0]); g.fill(); g.fillStyle = th.top; g.beginPath(); g.roundRect(a, Y - 1, b - a, 8, [l ? 7 : 0, r ? 7 : 0, 0, 0]); g.fill(); g.fillStyle = 'rgba(60,30,50,.4)'; for (let q = 0; q < 2; q++) { g.beginPath(); g.moveTo(X + q * 24 + 4, Y + 12); g.lineTo(X + q * 24 + 12, Y + 1); g.lineTo(X + q * 24 + 19, Y + 1); g.lineTo(X + q * 24 + 11, Y + 12); g.fill(); } continue; }
    const cap = (col, h, wob) => { g.fillStyle = col; g.beginPath(); g.moveTo(a, Y + 8); g.lineTo(a, Y + (l ? 6 : -1)); if (l) g.quadraticCurveTo(a, Y - 1, a + 9, Y - 1); g.lineTo(b - (r ? 9 : 0), Y - 1); if (r) g.quadraticCurveTo(b, Y - 1, b, Y + 6); g.lineTo(b, Y + 8); const n = 4, st = (b - a) / n; for (let q = 0; q < n; q++) { const xx = b - q * st, hh = h + rnd(x * 13 + q * 7 + y) * wob; g.quadraticCurveTo(xx, Y + hh, xx - st / 2, Y + hh); g.quadraticCurveTo(xx - st, Y + hh, xx - st, Y + 8); } g.fill(); };
    if (ice) { cap('#8fd6f5', 15, 8); cap('#ffffff', 8, 4); }
    else { cap(th.topLo, 17, 9); cap(th.top, 12, 6); }
    g.fillStyle = th.topHi; g.globalAlpha = .8; g.fillRect(a + (l ? 8 : 0), Y - 1, b - a - (l ? 8 : 0) - (r ? 8 : 0), 3); g.globalAlpha = 1;
    if (!snow && !ice) for (let q = 0; q < 3; q++) { const s = x * 91 + y * 17 + q * 5; if (rnd(s) < .45) continue; const px = X + 5 + rnd(s + 1) * 38, hh = 5 + rnd(s + 2) * 8; g.strokeStyle = rnd(s + 3) > .5 ? th.top : th.topLo; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, Y); g.quadraticCurveTo(px, Y - hh * .6, px + (rnd(s + 4) - .5) * 9, Y - hh); g.stroke(); }
    const f = rnd(x * 7 + y * 29); if (f > .8 && !snow && !ice) { const px = X + 24, cc = th.tree === 'castle' ? '#ffd9f3' : ['#ffffff', '#ffd1e0', '#ffe27a'][Math.floor(f * 100) % 3]; g.strokeStyle = th.topLo; g.lineWidth = 2; g.beginPath(); g.moveTo(px, Y); g.lineTo(px, Y - 13); g.stroke(); g.fillStyle = cc; for (let q = 0; q < 5; q++) blob(g, px + Math.cos(q * TAU / 5) * 3.6, Y - 14 + Math.sin(q * TAU / 5) * 3.6, 2.7); g.fillStyle = '#ffb33e'; blob(g, px, Y - 14, 2.2); }
  }
  // шипы и дощечки
  for (let y = 0; y < H; y++) for (let x = x0; x < x0 + w; x++) {
    const t = world.tile(x, y), X = x * T, Y = y * T;
    if (t === SPIKE || t === SPIKED) { const up = t === SPIKE; for (let q = 0; q < 3; q++) { const px = X + 8 + q * 16, h = 25 + (q === 1 ? 5 : 0), by = up ? Y + T + 1 : Y - 1, ty = up ? by - h : by + h; const gr = g.createLinearGradient(px - 8, 0, px + 8, 0); const icy = th.tree === 'pine'; gr.addColorStop(0, icy ? '#eafaff' : '#ffe9f0'); gr.addColorStop(.5, icy ? '#a5daf7' : '#d794b4'); gr.addColorStop(1, icy ? '#5a94d0' : '#7a3f6d'); g.fillStyle = gr; g.beginPath(); g.moveTo(px - 8, by); g.quadraticCurveTo(px - 2, by + (ty - by) * .5, px, ty); g.quadraticCurveTo(px + 2, by + (ty - by) * .5, px + 8, by); g.fill(); } }
    if (t === ONEWAY) { const l = world.tile(x - 1, y) !== ONEWAY, r = world.tile(x + 1, y) !== ONEWAY; plank(g, X, Y, T, th, l, r); }
  }
  return c;
}
function plank(g, X, Y, w, th, l = true, r = true) {
  g.fillStyle = th.plank[1]; g.beginPath(); g.roundRect(X, Y, w, 17, [l ? 7 : 0, r ? 7 : 0, r ? 8 : 0, l ? 8 : 0]); g.fill(); g.fillStyle = th.plank[0]; g.beginPath(); g.roundRect(X, Y, w, 11, [l ? 7 : 0, r ? 7 : 0, 0, 0]); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(X + (l ? 6 : 0), Y + 1.5, w - (l ? 6 : 0) - (r ? 6 : 0), 2.5);
  g.strokeStyle = 'rgba(60,30,40,.25)'; g.lineWidth = 2; g.beginPath(); for (let q = 24; q < w; q += 24) { g.moveTo(X + q, Y + 1); g.lineTo(X + q, Y + 15); } g.stroke();
}

// ---------- котик ----------  начало координат: лапы
function cat(g, i, v) {
  const k = CATS[i], s = v.scale || 1, wk = v.walk || 0, sw = v.speed || 0;
  g.save(); g.translate(v.x, v.y); g.scale(s, s); if (v.rot) { g.translate(0, -18); g.rotate(v.rot); g.translate(0, 18); }
  g.scale((v.face || 1) * (v.sx || 1), v.sy || 1); g.lineCap = g.lineJoin = 'round';
  const line = 'rgba(58,32,60,.55)';
  // хвост
  const tw = Math.sin(v.t * 3.1 + i) * 5, up = v.scared ? 14 : 0;
  const tail = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-12, -9); g.bezierCurveTo(-24, -7 + v.tail * .3, -26 + tw * .4, -22 - up + v.tail, -21 + tw, -31 - up + v.tail); g.stroke(); };
  tail(line, 10); tail(k.fur, 7.4); g.strokeStyle = k.kind === 'tux' ? k.belly : k.patch; g.lineWidth = 7.4; g.beginPath(); g.moveTo(-22 + tw * .9, -27 - up + v.tail); g.lineTo(-21 + tw, -31 - up + v.tail); g.stroke();
  // лапы
  const paw = (x, ph, c) => { const a = Math.sin(wk + ph) * sw * 6, l = Math.max(0, Math.cos(wk + ph)) * sw * 4.5, dn = v.air ? 3 : 0; g.fillStyle = c; g.strokeStyle = line; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x - 4.6 + a, -10 - l + dn, 9.2, 10, 4.6); g.fill(); g.stroke(); };
  const sock = k.kind === 'tux' || k.kind === 'tabby' ? k.belly : k.fur; paw(-9, 2.2, k.dark); paw(6, 4.4, k.dark);
  // туловище
  g.fillStyle = k.fur; g.strokeStyle = line; g.lineWidth = 1.6; g.beginPath(); g.ellipse(-2, -13, 14, 10.5, -.06, 0, TAU); g.fill(); g.stroke();
  g.save(); g.clip(); if (k.kind === 'tabby') { g.strokeStyle = k.patch; g.lineWidth = 3; for (const q of [-11, -5]) { g.beginPath(); g.moveTo(q, -25); g.lineTo(q - 1.5, -14); g.stroke(); } } if (k.kind === 'calico') { g.fillStyle = k.patch; blob(g, -10, -19, 7); g.fillStyle = k.patch2; blob(g, -15, -11, 5); } g.fillStyle = k.belly; g.beginPath(); g.ellipse(5, -8, 9, 7, 0, 0, TAU); g.fill(); g.restore();
  paw(-7, 0, sock); paw(8, 3.1, sock);
  // шарфик-шлейка
  const hx = 4 + (v.lean || 0), hy = -29 + Math.sin(wk * 2) * sw * 1.2 + (v.grip ? 5 : 0) + Math.sin(v.t * 2.2 + i * 2) * .5;
  g.fillStyle = k.scarf; g.strokeStyle = line; g.lineWidth = 1.4; g.beginPath(); g.ellipse(3, -18, 12.5, 5, -.05, 0, TAU); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-7, -19); g.quadraticCurveTo(-16, -20 + tw * .4, -20 - sw * 5, -14 + tw * .7 - sw * 5); g.lineTo(-15 - sw * 4, -11 + tw * .5 - sw * 4); g.quadraticCurveTo(-11, -15, -5, -15); g.closePath(); g.fill(); g.stroke();
  // голова
  g.save(); g.translate(hx, hy); g.rotate((v.look || 0) * .1);
  const ear = (sx, flat) => { g.save(); g.translate(sx * 12, -9); g.rotate(sx * (.22 + flat)); g.fillStyle = k.kind === 'calico' && sx > 0 ? k.patch : k.fur; if (k.kind === 'calico' && sx < 0) g.fillStyle = k.patch2; g.strokeStyle = line; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-8, 3); g.quadraticCurveTo(-6, -10, -.5, -13); g.quadraticCurveTo(1.5, -13.5, 2.5, -11); g.quadraticCurveTo(7, -5, 8, 4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff9eb5'; g.beginPath(); g.moveTo(-3.6, 1); g.quadraticCurveTo(-2.6, -6, .4, -8.4); g.quadraticCurveTo(3.6, -4, 4, 1); g.fill(); g.restore(); };
  const tw2 = Math.sin(v.t * 1.3 + i * 4) > .96 ? .25 : 0, fl = v.scared ? .5 : v.grip ? .35 : 0; ear(-1, fl + tw2); ear(1, fl);
  g.fillStyle = k.fur; g.strokeStyle = line; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-19, 0); g.bezierCurveTo(-20, -11, -12, -15.5, 0, -15.5); g.bezierCurveTo(12, -15.5, 20, -11, 19, 0); g.bezierCurveTo(19, 10, 11, 13.5, 0, 13.5); g.bezierCurveTo(-11, 13.5, -19, 10, -19, 0); g.closePath(); g.fill(); g.stroke();
  g.save(); g.clip();
  if (k.kind === 'tabby') { g.strokeStyle = k.patch; g.lineWidth = 3.2; for (const q of [-5, 0, 5]) { g.beginPath(); g.moveTo(q * 1.2, -17); g.lineTo(q, -9 - (q ? 0 : -2)); g.stroke(); } g.lineWidth = 2.6; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 20, 0); g.lineTo(q * 15.5, 1); g.moveTo(q * 20, 5); g.lineTo(q * 15, 5.5); g.stroke(); } }
  if (k.kind === 'calico') { g.fillStyle = k.patch; g.beginPath(); g.ellipse(13, -12, 11, 10, .4, 0, TAU); g.fill(); g.fillStyle = k.patch2; g.beginPath(); g.ellipse(-15, -13, 9, 8, -.4, 0, TAU); g.fill(); }
  if (k.kind === 'tux') { g.fillStyle = k.belly; g.beginPath(); g.moveTo(2, -12); g.quadraticCurveTo(5, 0, 13, 6); g.lineTo(10, 16); g.lineTo(-7, 16); g.lineTo(-9, 6); g.quadraticCurveTo(-1, 0, 2, -12); g.fill(); }
  else { g.fillStyle = k.belly; g.beginPath(); g.ellipse(2.5, 8, 8.5, 6.2, 0, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.ellipse(-4, -12, 10, 4, -.2, 0, TAU); g.fill();
  g.restore();
  // щёки, глаза, нос
  g.fillStyle = 'rgba(255,110,140,.42)'; for (const q of [-9.5, 14.5]) { g.beginPath(); g.ellipse(q, 5.5, 3.6, 2.2, 0, 0, TAU); g.fill(); }
  const ex = [-5.5, 10.5], ink = '#2c1b33';
  if (v.happy) { g.strokeStyle = k.kind === 'tux' ? '#fff' : ink; g.lineWidth = 2.3; for (const q of ex) { g.beginPath(); g.arc(q, 0, 4, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } }
  else if (v.effort) { g.strokeStyle = k.kind === 'tux' ? '#fff' : ink; g.lineWidth = 2.3; for (const [q, d] of [[-5.5, 1], [10.5, -1]]) { g.beginPath(); g.moveTo(q - 3.5 * d, -4); g.lineTo(q + 2.5 * d, -1); g.lineTo(q - 3.5 * d, 2); g.stroke(); } }
  else { const o = v.blink ? .1 : 1, big = v.scared ? 1.2 : 1; for (const q of ex) { g.save(); g.translate(q, -1); g.scale(big, big * o); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 5.3, 6.3, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(44,27,51,.6)'; g.lineWidth = 1.1; g.stroke(); const px = (v.lx || 0) * 1.3 + .4, py = (v.ly || 0) * 1.5, pr = v.scared ? 2 : 3.5; g.fillStyle = k.eye; g.beginPath(); g.ellipse(px, py, v.scared ? 3.3 : 4.5, v.scared ? 3.6 : 5.3, 0, 0, TAU); g.fill(); g.fillStyle = ink; g.beginPath(); g.ellipse(px, py, pr * .86, pr * 1.2, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; blob(g, px - 1.4, py - 2.2, 1.6); blob(g, px + 1.4, py + 1.8, .8); g.restore(); } }
  g.fillStyle = '#ff7f9b'; g.beginPath(); g.moveTo(.6, 4); g.quadraticCurveTo(2.5, 3.2, 4.4, 4); g.quadraticCurveTo(3.8, 6.4, 2.5, 6.6); g.quadraticCurveTo(1.2, 6.4, .6, 4); g.fill();
  if (v.scared || v.meow) { g.fillStyle = '#9c3352'; g.beginPath(); g.ellipse(2.5, 10, 2.6, v.meow ? 3.6 : 2.8, 0, 0, TAU); g.fill(); }
  else { g.strokeStyle = ink; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-1.6, 8); g.quadraticCurveTo(.5, 10, 2.5, 7); g.quadraticCurveTo(4.5, 10, 6.6, 8); g.stroke(); }
  g.strokeStyle = k.kind === 'tux' ? 'rgba(255,255,255,.65)' : 'rgba(58,32,60,.4)'; g.lineWidth = .9; for (const [a, b, c, d] of [[-10, 6, -22, 4], [-10, 8, -21, 10], [15, 6, 27, 4], [15, 8, 26, 10]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d + Math.sin(v.t * 4 + a) * .6); g.stroke(); }
  g.restore();
  // бубенчик
  g.fillStyle = '#ffd75e'; g.strokeStyle = 'rgba(120,70,20,.8)'; g.lineWidth = 1.1; g.beginPath(); g.arc(6, -13.6, 3.1, 0, TAU); g.fill(); g.stroke();
  g.restore();
}

G.Art = { THEMES, CATS, hillLayer, sky, terrain, plank, cat, rnd, blob, mk, LW, LH, lerpC };
})(window);
