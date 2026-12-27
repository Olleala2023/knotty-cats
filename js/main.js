// Меню, ввод, игровой цикл.
(function () {
'use strict';
const $ = s => document.querySelector(s), { World, P, T } = Core, cv = $('#game'), view = new View(cv);
const KEYS = 'kotosvyazka-v1'; let save = {}; try { save = JSON.parse(localStorage.getItem(KEYS)) || {}; } catch { /* хранилище недоступно — играем без рекордов */ }
const store = () => { try { localStorage.setItem(KEYS, JSON.stringify(save)); } catch { /* то же */ } };
let tab = 0, hintT = 0, calmT = 0, lastCp = 0; let toy = null, world = null, mode = 'menu', players = 1, level = 0, acc = 0, last = 0, endT = 0;
const down = new Set(), touch = {};

// Сцена меню: настоящая физика, двое держат, двое качаются
const MENU = { id: 'menu', name: '', w: 40, h: 16, par: 1, theme: 'garden', build(b) { b.start = { x: 20, y: 5 }; b.box(0, 5, 14, 11).box(26, 5, 14, 11); b.door = { x: 60, y: 5 }; } };
function openMenu() {
  mode = 'menu'; world = new World(MENU, 4); toy = new Toy(world, view);
  view.load(world, true); Sound.theme('menu'); document.body.dataset.mode = 'menu'; cards();
}
function hint() { const s = mode === 'play' && world.hintFor(world.cats[world.players[0].active].x, world.cats[world.players[0].active].y); if (!s) return; $('#hint').textContent = s; $('#hint').classList.add('on'); hintT = 9; calmT = 0; }
function start(i) { level = i; tab = LEVELS[i].set || 0; hintT = calmT = lastCp = 0; $('#hint').classList.remove('on'); document.body.toggleAttribute('data-hints', !!LEVELS[i].set); world = new World(LEVELS[i], players); view.load(world, false); mode = 'play'; acc = 0; endT = 0; Sound.init(); Sound.theme(LEVELS[i].theme); document.body.dataset.mode = 'play'; $('#lvl').textContent = LEVELS[i].name; $('#help').innerHTML = helpLine(); $('#toast').textContent = LEVELS[i].name; $('#toast').classList.remove('go'); void $('#toast').offsetWidth; $('#toast').classList.add('go'); document.activeElement?.blur(); }
const K = s => s.split(' ').map(k => `<kbd>${k}</kbd>`).join('');
const helpLine = () => players === 1 ? `${K('← →')} бег <i></i>${K('↑')} прыжок, лезть <i></i>${K('↓')} вцепиться <i></i>${K('Q')} другой кот <i></i>${K('E')} «стоять!» <i></i>${K('R')} «мяу, ко мне!»${mode === 'play' && LEVELS[level].set ? ` <i></i>${K('↓')}+${K('Q')} посадить кота <i></i>${K('H')} подсказка` : ''}` : players === 2 ? `Первый: ${K('W A S D')} ${K('Q')} другой кот ${K('E')} стоять <i></i> Второй: ${K('← ↑ ↓ →')} ${K('.')} другой кот ${K('/')} стоять` : `1: ${K('W A S D')} <i></i>2: ${K('← ↑ ↓ →')} <i></i>3: ${K('I J K L')}${players === 4 ? ` <i></i>4: цифры ${K('8 4 5 6')}` : ` ${K('U')} другой кот`}`;

const MAPS = [
  { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', sw: 'KeyQ', ho: 'KeyE', me: 'KeyR' },
  { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', d: 'ArrowDown', sw: 'Period', ho: 'Slash', me: 'Comma' },
  { l: 'KeyJ', r: 'KeyL', u: 'KeyI', d: 'KeyK', sw: 'KeyU', ho: 'KeyO', me: 'KeyP' },
  { l: 'Numpad4', r: 'Numpad6', u: 'Numpad8', d: 'Numpad5', sw: 'Numpad7', ho: 'Numpad9', me: 'Numpad0' }];
const TOYS = new Set(['pet', 'fish', 'jump', 'land', 'bubble', 'pop']); // что слышно на заставке, пока с котами играют
const menuEl = $('#menu'), inPanel = e => e.target.closest('#panel');
menuEl.addEventListener('pointerdown', e => { Sound.init(); if (mode !== 'menu' || inPanel(e) || e.button) return; const hit = toy.press(e.clientX, e.clientY, e.pointerType !== 'mouse'); menuEl.dataset.hand = hit ? 'hold' : ''; toy.sky = !hit; toy.id = e.pointerId; toy.from = [e.clientX, e.clientY]; });
addEventListener('pointermove', e => { if (mode !== 'menu' || toy.held && e.pointerId !== toy.id) return; if (!toy.held && inPanel({ target: e.target.closest ? e.target : menuEl })) { toy.leave(); return; } toy.move(e.clientX, e.clientY); if (!toy.held) menuEl.dataset.hand = toy.find(e.clientX, e.clientY) ? 'near' : ''; });
addEventListener('pointerup', e => { if (mode !== 'menu' || e.pointerId !== toy.id) return; toy.id = null; const tap = Math.hypot(e.clientX - toy.from[0], e.clientY - toy.from[1]) < 12; if (toy.held || toy.sky && tap) toy.release(); if (e.pointerType !== 'mouse') toy.leave(); menuEl.dataset.hand = ''; });
addEventListener('pointercancel', () => { if (toy) toy.cancel(); menuEl.dataset.hand = ''; }); document.addEventListener('pointerleave', () => { if (toy && !toy.held) toy.leave(); });
menuEl.addEventListener('touchstart', e => { const q = e.touches[0]; if (mode === 'menu' && !inPanel(e) && toy.find(q.clientX, q.clientY, 34)) e.preventDefault(); }, { passive: false }); // схватил кота — страница не прокручивается
const padPrev = {};
function inputs() {
  const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [], res = [];
  for (let p = 0; p < world.players.length; p++) {
    const maps = players === 1 ? [MAPS[0], MAPS[1]] : [MAPS[p]], o = {}; for (const k of 'lrud') o[k] = maps.some(m => down.has(m[k])) ? 1 : 0;
    if (players === 1) { if (down.has('Space')) o.u = 1; for (const k of 'lrud') if (touch[k]) o[k] = 1; }
    const g = pads[p]; if (g) { const b = i => g.buttons[i]?.pressed, x = g.axes[0] || 0, y = g.axes[1] || 0; if (x < -.35 || b(14)) o.l = 1; if (x > .35 || b(15)) o.r = 1; if (b(0) || b(12)) o.u = 1; if (b(2) || b(13) || y > .6) o.d = 1; const pr = padPrev[p] ||= {}; for (const [i, f] of [[3, 'switchCat'], [1, 'toggleHold'], [4, 'meow']]) { if (b(i) && !pr[i]) world[f](p); pr[i] = b(i); } if (b(9) && !pr[9]) pause(); pr[9] = b(9); }
    res.push(o);
  }
  return res;
}
const GAMEKEYS = new Set(['Space', 'Tab', 'Slash', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; Sound.init();
  if (e.code === 'KeyM') return mute(); if (e.code === 'KeyN') return Sound.next();
  if (e.code === 'KeyH') return hint();
  if (e.code === 'Escape') { if (mode === 'play' || mode === 'pause') pause(); else if (mode === 'win') openMenu(); return; }
  if (mode === 'win' && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); return next(); }
  if (mode !== 'play') return; if (GAMEKEYS.has(e.code)) e.preventDefault(); if (e.repeat) return; down.add(e.code);
  const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 }[e.code]; if (players === 1 && n !== undefined) world.switchCat(0, n); if (players === 1 && e.code === 'Tab') world.switchCat(0);
  (players === 1 ? [[MAPS[0], 0], [MAPS[1], 0]] : MAPS.slice(0, players).map((m, i) => [m, i])).forEach(([m, p]) => { if (e.code === m.sw) world.switchCat(p); if (e.code === m.ho) world.toggleHold(p); if (e.code === m.me) world.meow(p); });
});
addEventListener('keyup', e => down.delete(e.code)); addEventListener('blur', () => { down.clear(); if (mode === 'play') pause(); });
addEventListener('resize', () => view.resize());

function pause() { if (mode === 'play') { mode = 'pause'; down.clear(); } else if (mode === 'pause') { mode = 'play'; last = 0; } document.body.dataset.mode = mode; if (mode === 'pause') $('#resume').focus(); }
function mute() { const o = Sound.toggle(); document.querySelectorAll('.mute').forEach(b => { b.textContent = o ? 'Звук включён' : 'Звук выключен'; b.setAttribute('aria-pressed', o); }); }
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const star = on => `<svg class="star${on ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.3l-6 3.3 1.3-6.7-5-4.7 6.8-.8z"/></svg>`;
function win() {
  mode = 'win'; document.body.dataset.mode = 'win'; const r = world.result, id = LEVELS[level].id, old = save[id], rec = !old || r.score > old.score; save[id] = { score: Math.max(r.score, old?.score || 0), time: Math.min(r.time, old?.time ?? 1e9), stars: r.stars.map((s, i) => s || !!old?.stars?.[i]) }; store();
  $('#stars').innerHTML = r.stars.map(star).join(''); $('#wtitle').textContent = level === LEVELS.length - 1 ? 'Все уровни пройдены!' : 'Все дома!'; $('#total').textContent = r.score; $('#rec').textContent = rec ? 'Новый рекорд' : `Рекорд: ${old.score}`;
  $('#rows').innerHTML = [['Рыбки', `${r.fish} из ${r.total}`, r.stars[1] ? 'звезда' : `звезда за ${Math.ceil(r.total * .8)}`], ['Время', fmt(r.time), r.stars[2] ? 'звезда' : `звезда за ${fmt(r.par)}`], ['Бонус за время', '+' + r.timeBonus, ''], ['Без падений', r.clean ? '+' + r.clean : `падений: ${r.deaths}`, ''], ['Лучшая серия', r.combo, '']].map(q => `<tr><th>${q[0]}</th><td>${q[1]}</td><td>${q[2]}</td></tr>`).join('');
  $('#next').textContent = level < LEVELS.length - 1 ? 'Следующий уровень' : 'К выбору уровня'; $('#next').focus();
}
function next() { level < LEVELS.length - 1 ? start(level + 1) : openMenu(); }

function cards() {
  document.querySelectorAll('#sets button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === tab));
  $('#levels').innerHTML = LEVELS.map((l, i) => { if ((l.set || 0) !== tab) return ''; const s = save[l.id]; return `<button class="card" data-i="${i}" style="--c:${Art.THEMES[l.theme].hills[2]}"><canvas width="360" height="200" aria-hidden="true"></canvas><span class="cap"><b>${l.name}</b><small>${l.hint}</small><span class="st" aria-label="Звёзд: ${s ? s.stars.filter(Boolean).length : 0} из 3">${[0, 1, 2].map(k => star(s?.stars[k])).join('')}${s ? `<em>${s.score}</em>` : ''}</span></span></button>`; }).join(''); $('#levels').classList.toggle('many', $('#levels').children.length > 6);
  document.querySelectorAll('.card').forEach(b => { const i = +b.dataset.i, th = Art.THEMES[LEVELS[i].theme], c = b.querySelector('canvas'), g = c.getContext('2d'); g.drawImage(Art.sky(th, 360, 200), 0, 0); const L = view.layers[LEVELS[i].theme] ||= [0, 1, 2].map(k => Art.hillLayer(th, k)); L.forEach((h, k) => g.drawImage(h, 300 * k, 100, 1000, 560, 0, 34 + k * 26, 360, 202)); g.fillStyle = th.soil[0]; g.beginPath(); g.roundRect(-10, 172, 380, 60, 14); g.fill(); g.fillStyle = th.top; g.beginPath(); g.roundRect(-10, 170, 380, 11, 5); g.fill(); [0, 1].forEach(k => { const n = (i + k * 2) % 4, x = k ? 236 : 130; if (!k) { g.strokeStyle = '#3a2140'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(130, 143); g.quadraticCurveTo(183, 176, 236, 143); g.stroke(); g.strokeStyle = '#ff5d6c'; g.lineWidth = 4; g.stroke(); } Art.cat(g, n, { x, y: 171, t: i + k, face: k ? -1 : 1, tail: 0, scale: 1.55, happy: k === i % 2 }); }); b.onclick = () => start(i); });
}
document.querySelectorAll('#players button').forEach(b => b.onclick = () => { players = +b.dataset.n; document.querySelectorAll('#players button').forEach(q => q.setAttribute('aria-pressed', q === b)); $('#keys').innerHTML = helpLine(); Sound.init(); });
document.querySelectorAll('#sets button').forEach(b => b.onclick = () => { tab = +b.dataset.s; cards(); }); document.querySelectorAll('.tune').forEach(b => b.onclick = () => { Sound.init(); Sound.next(); }); Sound.onchange = s => document.querySelectorAll('.now').forEach(b => { b.textContent = `Играет «${s}»`; }); $('#hintbtn').onclick = e => { hint(); e.currentTarget.blur(); };
$('#keys').innerHTML = helpLine(); $('#resume').onclick = pause; $('#retry').onclick = () => { world.toCheckpoint(); pause(); }; $('#again').onclick = $('#wagain').onclick = () => start(level); $('#quit').onclick = $('#wmenu').onclick = openMenu; $('#next').onclick = next; $('#pausebtn').onclick = pause; document.querySelectorAll('.mute').forEach(b => b.onclick = () => { Sound.init(); mute(); });
document.querySelectorAll('#touch button').forEach(b => { const k = b.dataset.k, f = v => e => { e.preventDefault(); if (k.length === 1) touch[k] = v; else if (v && mode === 'play') world[k](0); }; b.addEventListener('pointerdown', f(1)); for (const q of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(q, f(0)); b.addEventListener('contextmenu', e => e.preventDefault()); });

const hud = {}; const set = (id, v) => { if (hud[id] !== v) { hud[id] = v; $(id).textContent = v; } };
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.05, last ? (t - last) / 1000 : .016); last = t; if (!world) return;
  if (mode !== 'pause') {
    const inp = mode === 'menu' ? null : inputs();
    acc += dt; let n = 0; while (acc >= P.DT && n++ < 8) { world.step(inp || toy.step(P.DT)); acc -= P.DT; } if (n >= 8) acc = 0;
    const ev = world.events; world.events = []; view.events(ev); if (mode !== 'menu') ev.forEach(Sound.play); else if (toy.used && toy.t - toy.used < 5) ev.forEach(e => TOYS.has(e.type) && Sound.play(e)); view.eye = mode === 'menu' ? toy.at : null; view.update(dt); if (mode === 'menu' && toy.fish) set('#caught', `Поймано рыбок: ${toy.fish}`);
    if (mode === 'play') { if (hintT > 0 && (hintT -= dt) <= 0) $('#hint').classList.remove('on'); const n = world.checks.filter(c => c.on).length; if (n !== lastCp) { lastCp = n; calmT = 0; } calmT += dt; $('#hintbtn').classList.toggle('call', calmT > 45 && hintT <= 0); } // долго без нового флажка — кнопка подсказки подмигивает
    if (mode === 'play' && world.done && (endT += dt) > .9) win();
  }
  view.draw();
  if (mode === 'play') { set('#score', world.score); set('#fish', `${world.fish.filter(f => f.got).length}/${world.fish.length}`); set('#time', fmt(world.time)); const m = Math.min(5, 1 + Math.floor(world.combo / 4)); set('#combo', m > 1 ? `×${m}` : ''); set('#key', world.doorOpen ? 'Скорее в домик!' : world.key.hide ? 'Ключ у мышиного короля' : world.key.by !== null ? 'Ключ у вас, несите к домику' : 'Найдите ключ'); const p = world.players[0]; set('#who', players === 1 ? Art.CATS[p.active].name + (p.hold ? ' · остальные стоят' : '') : ''); }
}
openMenu(); requestAnimationFrame(frame);
window.__game = { get toy() { return toy; }, get world() { return world; }, view, start: (i, p) => { if (p) players = p; start(i); }, get mode() { return mode; } };
})();
