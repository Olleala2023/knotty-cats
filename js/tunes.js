// Мелодии для синтезатора: ноты записаны буквами, по одной строке на такт. «-» тянуть ноту, «.» пауза.
// Играет их audio.js; здесь только ноты, инструменты и рисунок сопровождения.
(function (G) {
'use strict';
const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, QUAL = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], m6: [0, 3, 7, 9] };
const hz = n => 261.63 * 2 ** (n / 12);
const semi = s => { const m = /^([a-g])([#b]?)(\d)$/.exec(s); if (!m) throw Error('нота ' + s); return NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] ? -1 : 0) + (m[3] - 4) * 12; };
const chord = s => { const m = /^([A-G])([#b]?)(.*)$/.exec(s), r = (NOTE[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] ? -1 : 0) + 12) % 12; return { r, n: QUAL[m[3]].map(q => { let v = r + q; while (v > 6) v -= 12; return v; }).sort((a, b) => a - b) }; };

// ---------- инструменты ----------
let nb = null;
function hiss(x) { if (!nb || nb.sampleRate !== x.sampleRate) { nb = x.createBuffer(1, x.sampleRate, x.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } return nb; }
function osc(x, dst, type, f, t, d, v, a = .006, f1) { const o = x.createOscillator(), g = x.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0006, t + d); o.connect(g); g.connect(dst); o.start(t); o.stop(t + d + .03); }
function air(x, dst, type, f, t, d, v) { const s = x.createBufferSource(), q = x.createBiquadFilter(), g = x.createGain(); s.buffer = hiss(x); q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(q); q.connect(g); g.connect(dst); s.start(t, Math.random() * .5, d + .02); }
const I = {
  box: (x, o, f, t, d, v) => { osc(x, o, 'sine', f, t, Math.max(.9, d * 1.6), v); osc(x, o, 'sine', f * 4, t, .28, v * .16); }, // музыкальная шкатулка
  pluck: (x, o, f, t, d, v) => { osc(x, o, 'triangle', f, t, Math.max(.3, d * 1.1), v); osc(x, o, 'sine', f * 2, t, .16, v * .3); },
  wood: (x, o, f, t, d, v) => { osc(x, o, 'sine', f, t, .42, v * 1.1); osc(x, o, 'sine', f * 3.93, t, .07, v * .4); }, // маримба
  keys: (x, o, f, t, d, v) => { osc(x, o, 'sine', f, t, Math.max(.7, d * 1.5), v); osc(x, o, 'triangle', f * 1.003, t, Math.max(.5, d), v * .35); osc(x, o, 'sine', f * 7, t, .05, v * .12); },
  chip: (x, o, f, t, d, v) => osc(x, o, 'square', f, t, Math.max(.12, d * .9), v * .34),
  pad: (x, o, f, t, d, v) => { osc(x, o, 'triangle', f * .998, t, d * 1.15, v * .6, d * .3); osc(x, o, 'triangle', f * 1.003, t, d * 1.15, v * .6, d * .3); },
  bass: (x, o, f, t, d, v) => { osc(x, o, 'triangle', f, t, d, v); osc(x, o, 'sine', f, t, d, v * .6); }
};
const D = { k: (x, o, t) => osc(x, o, 'sine', 125, t, .16, .5, .003, 44), s: (x, o, t) => air(x, o, 'bandpass', 1700, t, .13, .3), h: (x, o, t) => air(x, o, 'highpass', 6500, t, .035, .1), H: (x, o, t) => air(x, o, 'highpass', 5500, t, .12, .1), r: (x, o, t) => osc(x, o, 'sine', 1650, t, .03, .12), w: (x, o, t) => air(x, o, 'bandpass', 3200, t, .2, .07) };

// ---------- сами мелодии ----------
// bar — восьмых в такте; bass и comp: что играть на каждой восьмой (0 — основной тон, 5 — квинта, x — аккорд); drums — ударные
const TUNES = {
  waltz: { name: 'Вальс клубка', bpm: 138, bar: 6, lead: 'box', sub: 'pluck', bass: '0.....', comp: '..x.x.', drums: ['k...h.', 'k.h.h.'], len: 3, gain: 1.07, rows: `
    F | c5 - f5 - a5 -   ; Dm | a5 - - - f5 -   ; Gm | g5 - bb5 - a5 - ; C7 | g5 - - - e5 -
    F | c5 - f5 - a5 -   ; Dm | d6 - c6 - a5 -  ; C7 | g5 - bb5 - e5 - ; F | f5 - - - . .
    Bb | d6 - - - bb5 -  ; F | c6 - - - a5 -    ; Gm | bb5 - a5 - g5 - ; Dm | a5 - - - f5 -
    Bb | d5 - f5 - bb5 - ; F | a5 - - - c6 -    ; C7 | bb5 - g5 - e5 - ; F | f5 - - - - -` },
  roof: { name: 'Коты на крыше', bpm: 116, bar: 8, swing: .3, lead: 'keys', sub: 'pluck', bass: '0.3.5.3.', comp: '...x...x', drums: ['..h...h.', 'k.hhs.hh'], len: 3, gain: 1.02, rows: `
    Am7 | a4 . c5 e5 - d5 c5 .  ; Am7 | e5 - - . a4 . c5 .  ; Dm7 | d5 . f5 a5 - g5 f5 . ; Dm7 | a5 - - . f5 . d5 .
    E7 | e5 . g#5 b5 - a5 g#5 . ; E7 | b4 - d5 - e5 - . .   ; Am | c5 - b4 a4 - . e4 .   ; E7 | g#4 - b4 - e5 - . .
    F | a5 - - c5 - f5 - .      ; G | b5 - - d5 - g5 - .    ; C | c6 - b5 g5 - e5 - .    ; Am | a5 - - - e5 - c5 .
    Dm7 | d5 - f5 - a5 - f5 .   ; E7 | g#5 - f5 e5 - d5 b4 . ; Am | c5 - a4 - e5 - c5 .  ; Am | a4 - - - . . . .` },
  moon: { name: 'Колыбельная луны', bpm: 74, bar: 8, lead: 'box', sub: 'pad', bass: '0.......', comp: 'x.......', arp: 1, drums: ['', ''], len: 2, gain: 1.12, rows: `
    D | f#5 - - - a5 - - -    ; A | e5 - - - - - c#5 -    ; Bm | d5 - - - f#5 - b5 -  ; F#m | a5 - - - - - . .
    G | b5 - a5 - g5 - d5 -   ; D | f#5 - - - d5 - - -    ; Em | e5 - - - g5 - f#5 -  ; A | e5 - - - - - . .
    G | b5 - - - d6 - - -     ; A | c#6 - - - a5 - - -    ; F#m | a5 - - - c#6 - - -  ; Bm | b5 - - - f#5 - - -
    G | g5 - - - b5 - a5 -    ; D | f#5 - - - a5 - - -    ; A | e5 - - - g5 - e5 -    ; D | d5 - - - - - . .` },
  bazaar: { name: 'Рыбный базар', bpm: 122, bar: 8, lead: 'wood', sub: 'pluck', bass: '0..55..0', comp: 'x..x..x.', drums: ['h.h.h.h.', 'kr.hk.rh'], len: 3, gain: 1.07, rows: `
    GM7 | d5 - - b4 - d5 g5 -  ; GM7 | f#5 - - d5 - - . .   ; Am7 | e5 - - c5 - e5 a5 -  ; D7 | g5 - - f#5 - - . .
    GM7 | d5 - - b4 - d5 g5 -  ; E7 | g#5 - - b5 - - g#5 -  ; Am7 | a5 - - g5 - e5 c5 -  ; D7 | d5 - f#5 - a5 - c6 -
    CM7 | b5 - - g5 - - e5 -   ; Cm6 | eb5 - - g5 - - a5 -  ; Bm7 | f#5 - - d5 - - b4 -  ; E7 | d5 - - e5 - - g#5 -
    Am7 | a5 - - c6 - - b5 -   ; D7 | a5 - - f#5 - - d5 -   ; G | g5 - - - - b4 d5 -     ; G | g4 - - . . . . .` },
  chase: { name: 'Догонялки', bpm: 150, bar: 8, lead: 'chip', sub: 'pluck', bass: '0.0.5.0.', comp: '..x...x.', drums: ['k.h.k.h.', 'k.h.s.hh'], len: 4, gain: 1, rows: `
    C | g5 e5 c5 e5 g5 - c6 -  ; C | b5 g5 e5 g5 - - . .    ; F | a5 f5 c5 f5 a5 - c6 - ; G | b5 a5 g5 d5 - - . .
    C | g5 e5 c5 e5 g5 - c6 -  ; Am | e6 - c6 - a5 - . .    ; F | a5 c6 a5 f5 c5 - f5 - ; G | g5 - b5 - d6 - . .
    Am | c6 - a5 e5 - a5 c6 -  ; Em | b5 - g5 e5 - g5 b5 -  ; F | a5 - f5 c5 - f5 a5 -  ; C | g5 - - e5 - - . .
    Dm | f5 g5 a5 f5 d5 - a5 - ; G | b5 a5 g5 a5 b5 - d6 -  ; C | c6 - g5 - e5 - g5 -   ; C | c6 - - - . . . .` },
  rain: { name: 'Дождик за окном', bpm: 80, bar: 8, swing: .16, lead: 'keys', sub: 'pad', bass: '0....5..', comp: 'x.......', drums: ['w...w...', 'k.hws.hw'], len: 2, gain: 0.9, rows: `
    BbM7 | . . d5 - f5 - a5 -  ; Am7 | g5 - - e5 - - . .    ; Dm7 | . . a4 - d5 - e5 -  ; Dm7 | f5 - - - - - . .
    Gm7 | . . bb4 - d5 - f5 -  ; C7 | e5 - - d5 - c5 - .    ; FM7 | a4 - - - c5 - - -   ; FM7 | . . . . . . . .
    BbM7 | f5 - - - d5 - f5 -  ; C7 | g5 - - - e5 - - -     ; Am7 | e5 - - g5 - - e5 -  ; Dm7 | d5 - - - f5 - - -
    Gm7 | d5 - f5 - g5 - bb5 - ; C7 | a5 - g5 - e5 - c5 -   ; F | f5 - - - - - - -      ; FM7 | . . a4 - c5 - - -` }
};
for (const q of Object.values(TUNES)) { q.bars = q.rows.trim().split(/[;\n]/).map(s => s.trim()).filter(Boolean).map(s => { const [c, m] = s.split('|'), n = m.trim().split(/\s+/); if (n.length !== q.bar) throw Error(q.name + ': в такте ' + n.length + ' долей: ' + s); return { c: chord(c.trim()), n: n.map(v => v === '-' || v === '.' ? v : semi(v)) }; }); q.steps = q.bars.length * q.bar; q.total = q.steps * q.len; q.d = 30 / q.bpm; }

// одна восьмая: step от начала мелодии, t — время в секундах по часам звука
function play(x, dst, q, step, t) {
  const pass = Math.floor(step / q.steps), s = step % q.steps, i = s % q.bar, k = Math.floor(s / q.bar), b = q.bars[k], c = b.c, d = q.d, last = pass === q.len - 1; if (q.swing && i % 2) t += d * q.swing;
  const n = b.n[i]; if (typeof n === 'number') { let l = 1, a = s + 1; while (a < q.steps && q.bars[Math.floor(a / q.bar)].n[a % q.bar] === '-') { l++; a++; } // повторы звучат по-разному: второй раз — другим инструментом, третий — вдвоём
    const f = hz(n); I[pass % 2 && q.sub !== 'pad' ? q.sub : q.lead](x, dst, f, t, d * l, .2); if (last) I.box(x, dst, f * 2, t, d * l, .05); }
  const bs = q.bass[i]; if (bs !== '.') { const r = c.r > 6 ? c.r - 24 : c.r - 12, third = c.n.some(v => (v - c.r + 24) % 12 === 3) ? 3 : 4; I.bass(x, dst, hz(r + (bs === '5' ? 7 : bs === '3' ? third : 0) - (c.r > 6 ? 0 : 12)), t, d * (q.bass.replace(/\./g, '').length > 2 ? 1.7 : q.bar * .8), .27); }
  if (q.comp[i] === 'x') c.n.forEach(v => I[q.sub](x, dst, hz(v), t, q.sub === 'pad' ? d * q.bar : d * 1.2, q.sub === 'pad' ? .06 : .065));
  if (q.arp && (pass || k > 7)) I.pluck(x, dst, hz(c.n[[0, 1, 2, 1][i % 4]] + (i > 3 ? 12 : 0)), t, d, .055);
  const dr = q.drums[pass || k > 7 ? 1 : 0]; if (dr && D[dr[i]]) D[dr[i]](x, dst, t);
}
G.Tunes = { list: TUNES, play };
})(typeof window !== 'undefined' ? window : globalThis);
