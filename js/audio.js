// Звук: всё синтезируется на лету.
(function (G) {
'use strict';
let ac = null, out, mus, tun, on = true, timer = 0, step = 0, song = null, nextT = 0; const TUNE = .82; // вровень с записями
const SONGS = { garden: [[0, 4, 7, 9], [9, 0, 4, 7], [5, 9, 0, 4], [7, 11, 2, 4]], canyon: [[2, 5, 9, 0], [7, 11, 2, 5], [0, 4, 7, 11], [9, 0, 4, 7]], factory: [[9, 0, 4, 7], [2, 5, 9, 0], [4, 8, 11, 2], [9, 0, 4, 11]], peaks: [[0, 4, 7, 11], [7, 11, 2, 9], [9, 0, 4, 7], [5, 9, 0, 7]], snow: [[9, 0, 4, 11], [5, 9, 0, 4], [0, 4, 7, 11], [4, 7, 11, 2]], moon: [[5, 9, 0, 4], [4, 7, 11, 2], [2, 5, 9, 0], [0, 4, 7, 11]], dawn: [[0, 4, 7, 11], [5, 9, 0, 4], [9, 0, 4, 7], [7, 11, 2, 5]], desert: [[2, 5, 9, 0], [10, 2, 5, 9], [7, 10, 2, 5], [9, 1, 4, 7]], works: [[4, 7, 11, 2], [0, 4, 7, 11], [9, 0, 4, 7], [11, 2, 6, 9]], dream: [[5, 9, 0, 4], [7, 11, 2, 4], [4, 7, 11, 2], [9, 0, 4, 7]], cave: [[2, 5, 9, 4], [0, 4, 7, 2], [10, 2, 5, 9], [9, 0, 4, 7]], clock: [[9, 0, 4, 7], [5, 9, 0, 4], [2, 5, 9, 0], [4, 8, 11, 2]], cellar: [[2, 5, 9, 12], [10, 14, 17, 9], [7, 10, 14, 5], [9, 13, 16, 7]], pantry: [[5, 9, 12, 16], [2, 5, 9, 12], [10, 14, 17, 9], [0, 4, 7, 10]], throne: [[9, 12, 16, 21], [5, 9, 12, 16], [2, 5, 9, 14], [4, 8, 11, 14]], yard: [[0, 4, 7, 9], [5, 9, 0, 4], [2, 5, 9, 0], [7, 11, 2, 5]], park: [[9, 0, 4, 11], [2, 5, 9, 4], [5, 9, 0, 7], [4, 8, 11, 2]], home: [[5, 9, 0, 4], [10, 2, 5, 9], [2, 5, 9, 0], [0, 4, 7, 10]], river: [[7, 11, 2, 6], [0, 4, 7, 11], [4, 7, 11, 2], [2, 6, 9, 0]], storm: [[2, 5, 9, 12], [10, 14, 17, 9], [7, 10, 14, 5], [9, 13, 16, 7]], hall: [[9, 0, 4, 7], [7, 11, 2, 5], [5, 9, 0, 4], [4, 8, 11, 2]], tower: [[0, 4, 7, 11], [4, 7, 11, 2], [5, 9, 0, 4], [7, 11, 2, 9]], attic: [[9, 0, 4, 11], [8, 11, 2, 5], [5, 9, 0, 4], [4, 8, 11, 2]], mine: [[2, 5, 9, 0], [0, 4, 7, 10], [10, 2, 5, 9], [9, 1, 4, 7]], aqua: [[2, 6, 9, 1], [11, 2, 6, 9], [7, 11, 2, 6], [9, 1, 4, 7]] };
const BPM = { garden: 104, canyon: 96, factory: 118, peaks: 112, snow: 84, moon: 78, dawn: 100, desert: 92, works: 114, dream: 88, cave: 74, clock: 108, cellar: 98, pantry: 110, throne: 122, yard: 108, park: 76, home: 100, river: 94, storm: 120, hall: 132, tower: 90, attic: 72, mine: 126, aqua: 102 };
function init() { if (ac) { if (ac.state === 'suspended') ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } out = ac.createGain(); out.gain.value = on ? .5 : 0; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .3; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2100; mus.connect(lp); lp.connect(out); tun = ac.createGain(); tun.gain.value = TUNE; tun.connect(out); if (!timer) timer = setInterval(tick, 60); }
function tone(f0, f1, d, type = 'sine', v = .3, at = 0, dst = out) { if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dst); o.start(t); o.stop(t + d + .02); }
function noise(d, f, v = .2, at = 0) { if (!ac) return; const n = Math.ceil(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v; s.connect(q); q.connect(g); g.connect(out); s.start(ac.currentTime + at); }
function meow(p = 1, v = .22) { if (!ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(420 * p, t); o.frequency.linearRampToValueAtTime(720 * p, t + .13); o.frequency.exponentialRampToValueAtTime(390 * p, t + .46); f.type = 'bandpass'; f.Q.value = 3.2; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2100, t + .16); f.frequency.linearRampToValueAtTime(800, t + .46); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 2, t + .06); g.gain.exponentialRampToValueAtTime(.001, t + .48); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + .5); }
const hz = n => 261.63 * 2 ** (n / 12), PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], PITCH = [1.25, .92, .8, 1.08];
function play(e) {
  switch (e.type) {
    case 'jump': tone(300 * PITCH[e.cat], 620 * PITCH[e.cat], .13, 'triangle', .16); break;
    case 'land': noise(.07, 320, Math.min(.3, e.v / 3500)); break;
    case 'mantle': noise(.05, 900, .08); break;
    case 'fish': { const n = PENTA[Math.min(PENTA.length - 1, e.n - 1)]; tone(hz(n + 12), hz(n + 12), .2, 'triangle', .2); tone(hz(n + 19), hz(n + 19), .24, 'sine', .14, .05); if (e.rope) tone(hz(n + 24), hz(n + 24), .3, 'sine', .12, .1); break; }
    case 'key': [0, 4, 7, 12].forEach((n, i) => tone(hz(n + 12), hz(n + 12), .3, 'triangle', .2, i * .07)); break;
    case 'door': [0, 7, 12, 16, 19].forEach((n, i) => tone(hz(n), hz(n), .5, 'triangle', .2, i * .08)); break;
    case 'home': meow(PITCH[e.cat] * 1.1, .15); break;
    case 'win': [0, 4, 7, 12, 7, 12, 16, 24].forEach((n, i) => tone(hz(n), hz(n), .5, 'triangle', .22, i * .11)); break;
    case 'spring': tone(150, 760, .28, 'sine', .32); break;
    case 'death': tone(560, 110, .34, 'square', .09); noise(.16, 700, .18); break;
    case 'pop': tone(500, 1300, .08, 'sine', .22); break;
    case 'bubble': tone(300, 700, .16, 'sine', .14); break;
    case 'crumble': noise(.25, 500, .16); break; case 'crumbled': noise(.3, 260, .34); break; case 'thud': noise(.18, 130, .6); break;
    case 'moth': noise(.12, 2400, .2); tone(900, 240, .22, 'triangle', .18); break;
    case 'check': case 'button': [7, 12, 16].forEach((n, i) => tone(hz(n), hz(n), .25, 'triangle', .18, i * .06)); break;
    case 'switch': tone(660, 880, .08, 'triangle', .13); break; case 'hold': tone(e.on ? 420 : 300, e.on ? 300 : 420, .12, 'triangle', .16); break;
    case 'bell': { const n = [0, 4, 7, 12][e.c]; tone(hz(n + 12), hz(n + 12), .9, 'sine', .3); tone(hz(n + 12) * 2.76, hz(n + 12) * 2.76, .35, 'sine', .08); break; }
    case 'toggle': tone(e.c ? 520 : 780, e.c ? 780 : 520, .22, 'triangle', .26); tone(1560, 1560, .5, 'sine', .1, .05); break;
    case 'wrong': tone(220, 150, .3, 'triangle', .24, .12); break; case 'tune': [0, 4, 7, 12, 16].forEach((n, i) => tone(hz(n + 12), hz(n + 12), .5, 'sine', .2, .15 + i * .08)); break;
    case 'wheel': noise(.12, 700, .16); break; case 'beam': tone(e.on ? 200 : 700, e.on ? 700 : 120, .25, 'sawtooth', .07); break;
    case 'mouse': tone(1500, 2300, .09, 'sine', .2); tone(1900, 900, .16, 'triangle', .16, .08); break; case 'squeak': tone(1700, 2100, .07, 'sine', .1); tone(1900, 2300, .06, 'sine', .09, .1); break;
    case 'cheese': [4, 9, 16].forEach((n, i) => tone(hz(n + 12), hz(n + 12), .18, 'triangle', .18, i * .05)); break; case 'cheeseDrop': noise(.07, 420, .24); break; case 'nom': noise(.05, 1500, .14); break;
    case 'king': tone(900, 260, .3, 'sawtooth', .1); noise(.2, 260, .4); if (!e.hp) [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => tone(hz(n), hz(n), .5, 'triangle', .2, .15 + i * .07)); break;
    case 'spool': (e.up ? [0, 5, 9, 14, 17] : [17, 14, 9, 5]).forEach((n, i) => tone(hz(n), hz(n + 2), .16, 'triangle', .18, i * .05)); break; case 'robot': tone(e.on ? 90 : 190, e.on ? 190 : 70, .4, 'sawtooth', .07); noise(.3, 900, .1); break;
    case 'hoot': tone(392, 370, .16, 'sine', .22); tone(330, 300, .42, 'sine', .26, .22); break; case 'swoop': noise(.35, 1100, .3); tone(700, 240, .3, 'triangle', .14); break;
    case 'woof': for (const q of [0, .17]) { tone(330, 130, .11, 'sawtooth', .13, q); noise(.08, 520, .22, q); } break; case 'whine': tone(880, 560, .45, 'sine', .13); break; case 'bone': [7, 12, 16].forEach((n, i) => tone(hz(n), hz(n), .14, 'triangle', .16, i * .07)); break;
    case 'hog': tone(700, 420, .12, 'triangle', .15); noise(.1, 2600, .12); break; case 'kick': noise(.06, 380, .3); tone(260, 420, .09, 'triangle', .15); break; case 'nest': [0, 7, 12, 16, 24].forEach((n, i) => tone(hz(n), hz(n), .35, 'triangle', .2, i * .07)); break; case 'splash': noise(.4, 700, .32); noise(.2, 2200, .16, .04); break;
    case 'giant': tone(55, 210, .9, 'sawtooth', .16); noise(.9, 500, .22); break; case 'chomp': noise(.14, 300, .5); tone(170, 60, .22, 'square', .12, .05); break; case 'unplug': tone(210, 38, .9, 'sawtooth', .16); noise(.12, 3000, .3); [0, 7, 12, 16].forEach((n, i) => tone(hz(n), hz(n), .4, 'triangle', .2, .5 + i * .08)); break;
    case 'flood': noise(.9, 420, .32); tone(120, 200, .8, 'sine', .16); break;
    case 'eye': [9, 16, 21].forEach((n, i) => tone(hz(n), hz(n), .4, 'sine', .18, i * .06)); break; case 'eyeOff': tone(hz(9), hz(2), .25, 'sine', .13); break; case 'ghost': tone(900, 1500, .22, 'sine', .11); break; case 'boo': tone(330, 250, .7, 'sine', .15); tone(336, 247, .7, 'sine', .12); break;
    case 'cart': [0, .12, .24].forEach(q => noise(.06, 900, .26, q)); tone(700, 700, .4, 'triangle', .12, .05); break; case 'fork': noise(.07, 1800, .3); tone(e.up ? 500 : 420, e.up ? 900 : 380, .2, 'triangle', .18); break; case 'tip': noise(.4, 300, .5); tone(420, 90, .4, 'square', .1); break; case 'cartEnd': noise(.3, 1900, .13); [0, 7, 12].forEach((n, i) => tone(hz(n), hz(n), .3, 'triangle', .18, .15 + i * .07)); break;
    case 'armWarn': [0, .13, .26].forEach((q, i) => tone(180 + i * 40, 420 + i * 60, .1, 'sine', .16, q)); break; case 'armUp': tone(140, 480, .22, 'triangle', .22); noise(.18, 700, .2); break; case 'knot': tone(300, 1100, .12, 'triangle', .2); [4, 9, 16].forEach((n, i) => tone(hz(n), hz(n), .25, 'triangle', .18, .1 + i * .06)); break;
    case 'octoWake': tone(80, 160, .7, 'sawtooth', .13); noise(.6, 260, .3); break; case 'octo': tone(700, 180, .4, 'sawtooth', .1); noise(.25, 300, .4); if (!e.left) [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => tone(hz(n), hz(n), .5, 'triangle', .2, .2 + i * .07)); break; case 'spit': tone(380, 130, .16, 'square', .09); break; case 'inkSplat': noise(.2, 420, .34); break;
    case 'meow': meow(PITCH[e.cat], .3); break; case 'pet': meow(PITCH[e.cat] * (1.05 + Math.random() * .25), .2); [9, 16].forEach((n, i) => tone(hz(n + 12), hz(n + 12), .2, 'sine', .1, .1 + i * .07)); break;
  }
}
// ---------- музыка ----------
// Дорожки трёх видов: записанные файлы (лежат рядом с index.html), мелодии из tunes.js и простой перебор аккордов своей темы (own).
// Каждая играет минуту-полторы и плавно уступает место той, что не звучала дольше всех.
const COZY = 'cozy-kittens-loop-105bpm-cmaj.ogg', TOY = 'toy-factory-loop-128bpm-gmaj.mp3', T = G.Tunes.list, FILE = .32, LONG = 80;
const NAMES = { [COZY]: 'Уютные котята', [TOY]: 'Фабрика игрушек', own: 'Тихий перебор' };
const CALM = [COZY, 'waltz', 'rain', 'bazaar', 'moon'], FAST = [TOY, 'chase', 'roof', 'bazaar'], DEEP = ['own', 'moon', 'rain', 'waltz', 'roof'];
const POOL = { menu: [COZY, 'waltz', 'bazaar', 'roof', 'rain', TOY, 'chase', 'moon'] };
for (const k of ['garden', 'snow', 'dawn', 'dream', 'pantry', 'yard', 'home', 'river']) POOL[k] = CALM; for (const k of ['factory', 'works', 'cellar', 'clock', 'storm', 'hall', 'mine', 'throne']) POOL[k] = FAST;
const tapes = {}, bad = new Set(), heard = {}; let cur = null, count = 0, seen = 0, onchange = null;
const isFile = id => id === COZY || id === TOY, name = id => NAMES[id] || T[id].name;
function pick() { // следующая дорожка: из подходящих к месту — та, что звучала раньше всех
  const p = (POOL[song] || DEEP).filter(id => !bad.has(id) && (!cur || cur.id !== id)); return p.reduce((a, b) => (heard[b] || 0) < (heard[a] || 0) ? b : a);
}
function next(id = pick()) {
  if (!song) return; if (cur && cur.bus) { const g = cur.bus; g.gain.setTargetAtTime(0, ac.currentTime, .25); setTimeout(() => g.disconnect(), 2500); }
  cur = { id, t: 0, bus: null }; heard[id] = ++count; step = 0; nextT = 0; if (onchange) onchange(name(id));
}
function reel(dt, quiet) { // записи: плавно громче и тише
  if (cur && isFile(cur.id) && !quiet && !tapes[cur.id]) { const a = tapes[cur.id] = new Audio(cur.id); a.loop = true; a.volume = 0; a.v = 0; a.onerror = () => bad.add(a.id); a.id = cur.id; }
  for (const k in tapes) { const a = tapes[k], want = cur && cur.id === k && !quiet; if (quiet) { a.v = 0; a.pause(); continue; }
    a.v = want ? Math.min(FILE, a.v + dt * FILE / .8) : Math.max(0, a.v - dt * FILE / .8); a.volume = a.v; if (!want && !a.v && !a.paused) { a.pause(); a.currentTime = 0; }
    if (want && a.paused && !a.wait) { a.wait = true; a.play().then(() => { a.wait = false; }, e => { a.wait = false; if (e.name === 'NotSupportedError') bad.add(k); }); } }
}
function tick() {
  const now = performance.now(), dt = Math.min(.3, (now - seen) / 1000); seen = now; if (!ac || !song) return; const quiet = !on || document.hidden; if (!cur && !quiet) next(); reel(dt, quiet); if (quiet) { nextT = 0; return; }
  if (bad.has(cur.id)) next(); cur.t += dt; if (isFile(cur.id)) { if (cur.t > (tapes[cur.id].duration || LONG) - 1) next(); return; }
  if (!cur.bus) { cur.bus = ac.createGain(); cur.bus.gain.value = T[cur.id] ? T[cur.id].gain : 1; cur.bus.connect(cur.id === 'own' ? mus : tun); } if (!nextT || nextT < ac.currentTime) nextT = ac.currentTime + .1;
  const q = T[cur.id]; while (nextT < ac.currentTime + .25) { if (q) { if (step >= q.total + q.bar) { next(); return; } if (step < q.total) G.Tunes.play(ac, cur.bus, q, step, nextT); step++; nextT += q.d; } else { if (cur.t > LONG) { next(); return; } own(nextT - ac.currentTime); } }
}
function own(at) { const d = 30 / BPM[song], S = SONGS[song], c = S[Math.floor(step / 16) % 4], b = step % 16, r = Math.random(), dst = cur.bus;
  if (b % 8 === 0) tone(hz(c[0] - 24), hz(c[0] - 24), d * 6, 'triangle', .42, at, dst); if (b % 8 === 0) c.forEach(n => tone(hz(n - 12), hz(n - 12), d * 8, 'sine', .09, at, dst));
  if (b % 2 === 0 ? r < .85 : r < .28) { const n = c[(b * 3 + (step >> 4)) % 4] + (b % 5 === 0 ? 12 : 0); tone(hz(n), hz(n), d * 2.6, 'triangle', .17, at, dst); } step++; nextT += d; }
G.Sound = { init, play, next: () => { if (ac && on) next(); }, theme(t) { if (t === song) return; song = t; if (ac) next(); }, toggle() { on = !on; if (out) out.gain.value = on ? .5 : 0; if (ac) tick(); return on; }, set onchange(f) { onchange = f; }, get now() { return cur && { id: cur.id, name: name(cur.id), t: cur.t }; }, get music() { return Object.entries(tapes).filter(([, a]) => !a.paused).map(([f, a]) => [f, a.currentTime]); }, get on() { return on; } };
})(window);
