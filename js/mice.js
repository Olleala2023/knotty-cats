// Мыши и сыр. Мышь кусает, если задеть её боком; прыжок сверху или натянутая верёвка её прогоняет.
// Белая мышь-трусишка (shy) не кусается: убегает от котов на одном с ней полу, а без них возвращается домой.
// Мышь, которая гонится за сыром в зубах, застревает в мышином колесе и крутит его. На лифте и весах мышь ездит, весит как кот.
// Сыр можно взять и положить («вниз»): мышь бежит к нему и, пока ест, не опасна. Сквозь решётки мыши пролезают.
(function (G) {
'use strict';
const { T, P, World, clamp } = G.Core, c = v => v * T, W = World.prototype, sg = Math.sign, hyp = Math.hypot;

W.initMice = function (b) {
  this.mice = b.mice.map(k => { const s = k.king ? 1 : 0; return { x: c(k.x), y: c(k.y) - (s ? 30 : 12), hx: c(k.x), hy: c(k.y) - (s ? 30 : 12), x0: c(k.r ? k.r[0] : Math.min(k.x, k.x2 ?? k.x)), x1: c(k.r ? k.r[1] : Math.max(k.x, k.x2 ?? k.x)), hw: s ? 34 : 15, hh: s ? 30 : 12, dir: 1, vx: 0, vy: 0, st: 'walk', t: 0, a: 0,
    keep: !!k.keep || !!k.shy, king: !!s, shy: !!k.shy, calm: 0, dart: 0, base: null, wheel: null, hp: s ? 3 : 1, inv: 0, ch: k.ch, on: false, drop: 0, cheese: null, v: k.v || (s ? 120 : 85) }; });
  this.cheeses = b.cheeses.map(k => ({ x: c(k.x + .5), y: c(k.y), hx: c(k.x + .5), hy: c(k.y), by: null, st: 'home', left: 0, eat: k.eat || 5, t: 0, cool: 0 })); // y — нижний край
  if (this.key && this.mice.some(m => m.king)) this.key.hide = true;
  for (const m of this.mice) if (m.ch) (this.src[m.ch] ||= []).push(m);
};
W.resetMice = function () { if (!this.cheeses) return; for (const q of this.cheeses) this.cheeseHome(q); for (const m of this.mice) if (m.st !== 'gone') { m.x = m.hx; m.y = m.hy; m.vx = m.vy = 0; m.st = 'walk'; m.cheese = m.base = m.wheel = null; m.calm = m.dart = 0; } };
W.cheeseHome = function (q) { q.by = q.base = null; q.st = 'home'; q.x = q.hx; q.y = q.hy; q.cool = .5; };

// Куда мышь хочет бежать: к вынесенному сыру поблизости. Один сыр — одна мышь
W.scent = function (m) {
  let best = null, bd = m.king ? c(30) : m.shy ? c(4) : c(8.5);
  for (const q of this.cheeses) { if (q.st !== 'floor' && (q.st !== 'held' || m.king || m.shy)) continue; // король ведётся только на сыр, лежащий на полу
    if (this.mice.some(o => o !== m && o.cheese === q && o.st !== 'gone' && o.st !== 'poof')) continue; const d = Math.abs(q.x - m.x); if (Math.abs(q.y - m.y - m.hh) < c(q.st === 'floor' ? 1.2 : 3.2) && d < bd) { bd = d; best = q; } }
  return best;
};
// Опора под мышью: земля, твёрдый блок, ящик или платформа
W.footing = function (x, m) { const b = m.y + m.hh; return this.groundBelow(x, m.y, 1) || this._oneways.some(k => x > k.x && x < k.x + k.w && k.y > b - 6 && k.y < b + T * .8) || this._boxes.some(k => x > k.x && x < k.x + k.w && k.y > b - 6 && k.y < b + T * .8); };
// Кто пугает трусишку: ближайшие коты слева и справа на её полу, если между ними нет преграды
W.fright = function (m) {
  let l = null, r = null; const row = Math.floor(m.y / T);
  for (const o of this.cats) { if (o.state !== 'alive' || Math.abs(o.y + o.hh - m.y - m.hh) > T * .9 || Math.abs(o.x - m.x) > c(3.4)) continue;
    const a = Math.min(o.x, m.x), b = Math.max(o.x, m.x); let wall = false; for (let x = Math.floor(a / T); x <= Math.floor(b / T); x++) if (this.solid(x, row)) wall = true;
    if (wall || this._boxes.some(k => k.x + k.w > a && k.x < b && m.y > k.y && m.y < k.y + k.h)) continue;
    if (o.x <= m.x) { if (!l || o.x > l.x) l = o; } else if (!r || o.x < r.x) r = o; }
  return l || r ? [l, r] : null;
};
W.stepMice = function (dt) {
  if (!this.mice.length && !this.cheeses.length) return;
  const people = this.cats.filter(q => q.state === 'alive' && !q.bot);
  for (const q of this.cheeses) {
    if (q.cool > 0) q.cool -= dt; if (q.st === 'floor' && !q.base) q.base = this.movers.find(k => q.x > k.x && q.x < k.x + k.w && Math.abs(k.y - q.y) < 4) || null; if (q.base && q.st === 'floor') { q.x += q.base.dx; q.y = q.base.y; }
    if (q.st === 'held') { const o = this.cats[q.by]; if (o.state !== 'alive' || this.homing) { this.cheeseHome(q); this.emit('pop', { x: q.x, y: q.y - 12 }); continue; }
      q.x = o.x + o.face * 21; q.y = o.y + 13;
      if (o.down && !o.bot && o.ground && (!o.ground.kind || o.ground.kind === 'mover')) { q.st = 'floor'; q.by = null; q.base = o.ground.kind ? o.ground : null; q.x = o.x; q.y = o.y + o.hh; q.left = q.eat; q.cool = .7; q.away = false; this.emit('cheeseDrop', { x: q.x, y: q.y }); } }
    else if (q.st === 'eaten') { if ((q.t -= dt) <= 0) { this.cheeseHome(q); this.emit('pop', { x: q.x, y: q.y - 12 }); } }
    else if (q.cool <= 0 && !this.mice.some(m => m.st === 'eat' && m.cheese === q)) { const o = people.find(o => !o.quiet && Math.abs(o.x - q.x) < 30 && Math.abs(o.y + o.hh - q.y) < 34 && !this.cheeses.some(z => z.by === o.id));
      if (q.st === 'floor' && !q.away) { if (!people.some(o => Math.abs(o.x - q.x) < 44 && Math.abs(o.y + o.hh - q.y) < 44)) q.away = true; } // положил — сначала отойди, потом можно взять снова
      else if (o && !o.down) { q.st = 'held'; q.by = o.id; this.emit('cheese', { x: q.x, y: q.y - 12, cat: o.id }); } }
  }
  const boxes = this._boxes; this._boxes = boxes.filter(k => k.kind !== 'gate');
  for (const m of this.mice) {
    if (m.st === 'gone') continue; m.a += Math.abs(m.vx) * dt * .09; if (m.inv > 0) m.inv -= dt;
    if (m.st === 'poof') { m.base = m.wheel = null; if ((m.t -= dt) <= 0) { if (m.keep) { m.st = 'walk'; m.x = m.hx; m.y = m.hy; m.vx = m.vy = 0; this.emit('squeak', { x: m.x, y: m.y }); } else m.st = 'gone'; } continue; }
    if (m.cheese && (m.cheese.st !== 'floor' && m.cheese.st !== 'held')) m.cheese = null;
    if (!m.cheese && !(m.inv > .6)) { m.cheese = this.scent(m); if (m.cheese) this.emit('squeak', { x: m.x, y: m.y - 14 }); }
    let want = 0, run = m.v; const q = m.cheese, fr = m.shy && this.fright(m);
    if (m.base && m.base.kind === 'mover') { m.x += m.base.dx; m.y += m.base.dy; }
    if (this.beams.length && this.beamHit(m.x, m.y, 12)) { this.bop(m, null, 'ой!'); continue; }
    if (m.wheel && !(q && q.st === 'held')) m.wheel = null;
    if (!m.wheel && q && q.st === 'held') { const w = this.wheels.find(w => w.mouse && Math.abs(w.x - m.x) < 9 && Math.abs(w.y - m.y - m.hh) < 8 && !this.mice.some(o => o.wheel === w)); if (w && (q.x - w.x) * m.dir > 12) { m.wheel = w; m.x = w.x; this.emit('wheel', { x: w.x, y: w.y }); } }
    if (fr) { // страшно: прочь от кота, а между двумя котами — посередине
      if (m.st !== 'flee') { this.emit('squeak', { x: m.x, y: m.y - 14 }); if (q && q.st === 'floor') q.away = true; } m.cheese = null; m.st = 'flee'; m.calm = 1.2; run = 215; const [l, r] = fr;
      if (l && r) { const d = (l.x + r.x) / 2 - m.x; want = Math.abs(d) > 7 ? sg(d) : 0; } else { want = l ? 1 : -1; if (m.stuck && Math.abs((l || r).x - m.x) < c(.95)) { m.dart = .75; m.dir = -want; } } // загнали в угол вплотную — шмыгнёт между лап
      if (m.dart > 0) { m.dart -= dt; run = 330; want = m.dir; } }
    else if (m.wheel) { const w = m.wheel, d = q.x - w.x; m.st = 'wheel'; if (Math.abs(d) > 16) m.dir = sg(d); m.x = w.x; m.vx = 0; m.a += dt * 14; w.dir = m.dir; if (Math.abs(d) > c(10) || Math.abs(q.y - m.y - m.hh) > c(3.6)) { m.wheel = m.cheese = null; m.st = 'walk'; } }
    else if (m.shy && !q) { if (m.calm > 0) { m.calm -= dt; m.st = 'calm'; } else { m.st = 'walk'; run = 95; const d = m.hx - m.x; want = Math.abs(d) > 6 ? sg(d) : 0; } }
    else if (q) { const d = q.x - m.x; run = m.king ? 190 : 150; if (q.st === 'floor' && Math.abs(d) < (m.king ? 26 : 12) && Math.abs(q.y - m.y - m.hh) < 14) { if (m.st !== 'eat') { m.st = 'eat'; this.emit('nom', { x: q.x, y: q.y }); } q.left -= dt; if (Math.floor(q.left * 1.6) !== Math.floor((q.left + dt) * 1.6)) this.emit('nom', { x: q.x, y: q.y - 6 }); if (q.left <= 0) { q.st = 'eaten'; q.t = 1.2; m.cheese = null; m.st = 'walk'; } } else { m.st = 'run'; if (Math.abs(d) > 5) want = sg(d); if (Math.abs(d) > c(m.king ? 34 : 10) || Math.abs(q.y - m.y - m.hh) > c(q.st === 'floor' && !m.king ? 1.5 : 3.6)) { m.cheese = null; m.st = 'walk'; } } }
    else { m.st = 'walk';
      if (m.king) { run = m.v + (3 - m.hp) * 22; const e = people.filter(o => o.x > m.x0 - T && o.x < m.x1 + T && Math.abs(o.y - m.y) < c(1.6)).sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0]; if (e && !(m.inv > 0)) { m.dir = sg(e.x - m.x) || m.dir; run += 30; } }
      if (m.x >= m.x1) m.dir = -1; else if (m.x <= m.x0) m.dir = 1; want = m.dir; }
    if (want) { m.dir = want; const fx = m.x + want * (m.hw + 5); if (m.vy === 0 && !this.footing(fx, m)) want = 0; } // с края не прыгает
    m.vx += (want * run - m.vx) * Math.min(1, dt * 9); const hit = this.moveX(m, m.vx * dt); m.stuck = !!hit; if (hit) { m.vx = 0; m.dart = 0; if (m.st === 'walk') m.dir = -hit.d; }
    m.vy = Math.min(900, m.vy + this.g * dt); const fy = this.moveY(m, m.vy * dt); if (fy) m.vy = 0; m.base = fy && fy.box ? fy.box : null; if (m.y > this.H * T + 60) { m.st = 'poof'; m.t = 1; }
    if (m.wheel) continue; // в колесе мышь как в клетке: не кусается, и её не тронуть
    // встреча с котами: боты шипят, и мышь их не трогает
    if (!this.homing) for (const o of people) { // дверь открыта — мышам уже не до котов
      if (o.inv > 0 || Math.abs(o.x - m.x) > m.hw + 14 || Math.abs(o.y - m.y) > m.hh + o.hh - 3) continue;
      const over = o.y + o.hh < m.y - m.hh + 17 + Math.max(0, o.vy * dt * 2) && o.vy - m.vy > 40;
      if (m.shy) { if (over) { o.vy = -Math.sqrt(2 * this.g * 58); o.ground = null; o.coyote = 0; o.cut = false; this.emit('squeak', { x: m.x, y: m.y - 14 }); } continue; } // трусишка не кусается, а от прыжка только пищит
      if (o.grip && m.cheese && !m.king) continue; // голодной мыши не до кота, который сидит смирно
      if (over && (!m.king || m.st === 'eat')) { o.vy = -Math.sqrt(2 * this.g * (o.up ? 96 : 58)); o.ground = null; o.coyote = 0; o.cut = false; this.bop(m, o); break; }
      if (m.king && over && m.inv > 0) { o.vy = -520; o.ground = null; continue; }
      if (m.st !== 'eat' && !(m.inv > 0)) { this.kill(o, 'mouse'); if (o.state === 'dead') { m.dir = sg(m.x - o.x) || -m.dir; m.vx = m.dir * 160; if (!m.king) m.inv = .9; } }
    }
    if (!m.king && !m.shy && m.st !== 'poof' && m.st !== 'eat' && !(m.cheese && m.cheese.st === 'held')) { // за сыром в зубах мышь бежит, не замечая верёвки
      const r = this.ropeHit(m.x, m.y, 13); if (r && r.L > r.len * .86) this.bop(m, null); }
  }
  this._boxes = boxes;
  for (const w of this.wheels) if (w.mouse) { const m = this.mice.find(m => m.wheel === w); w.on = !!m; if (w.L) { w.L.on = !!m && m.dir < 0; w.R.on = !!m && m.dir > 0; } }
};
W.bop = function (m, o, say) { // прогнать мышь
  if (m.king) { m.hp--; m.inv = 1.7; m.st = 'walk'; if (m.cheese) { m.cheese.st = 'eaten'; m.cheese.t = 1.6; m.cheese = null; } m.dir = o && o.x > m.x ? -1 : 1; m.vx = m.dir * 330; this.addScore(100, m.x, m.y - 40, m.hp ? `ещё ${m.hp}!` : 'победа!'); this.emit('king', { x: m.x, y: m.y, hp: m.hp });
    if (m.hp <= 0) { m.st = 'gone'; m.on = true; if (this.key) { this.key.hide = false; this.key.x = this.key.x0 = m.x; this.key.y = this.key.y0 = m.y - 30; } } return; }
  if (m.cheese && m.cheese.st === 'floor') m.cheese.away = true; m.cheese = null; m.st = 'poof'; m.t = m.keep ? 3 : .5; if (say) this.emit('pop', { x: m.x, y: m.y }); else this.addScore(o ? 30 : 50, m.x, m.y - 10, o ? 'цап!' : 'подсечка!'); this.emit('mouse', { x: m.x, y: m.y });
};
W.miceOn = function (b) { let n = 0; for (const m of this.mice) if (!m.king && m.st !== 'poof' && m.st !== 'gone' && m.x > b.x - 6 && m.x < b.x + b.w + 6 && Math.abs(m.y + m.hh - b.y) < 20) n++; return n; };
})(typeof window !== 'undefined' ? window : globalThis);
