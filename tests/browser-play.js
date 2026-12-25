// Прохождение уровня прямо на странице с раскадровкой. В консоли: await playSheet(1)
window.playSheet = async (lv, players = 1, every = 0, from = 0) => {
  if (!window.__S) { let t = await (await fetch('tests/play.js?' + Date.now())).text(); t = t.slice(t.indexOf('const { World'), t.indexOf('const NP')); window.__S = (0, eval)(`(()=>{${t};return {Pilot,S}})()`); }
  const { Pilot, S } = __S, v = __game.view; __game.start(lv - 1, players); const w = __game.world, p = new Pilot(lv - 1, 0, players); p.w = w; const shots = []; let n = 0, next = from; const step = every || 2.4;
  const orig = w.step.bind(w); w.step = i => { const seen = w.events.length; orig(i); v.events(w.events.slice(seen)); if (n++ % 2 === 0) v.update(1 / 60); if (w.time >= next) { next += step; v.draw(); shots.push([w.time.toFixed(1) + ' с, счёт ' + w.score, v.cv.toDataURL('image/jpeg', .8)]); } };
  let err = ''; try { S[lv - 1](p); } catch (e) { err = e.message; } w.step = orig;
  if (window.SAVE) for (const [i, s] of shots.entries()) await fetch('http://localhost:8792/' + `${window.TAG || "u"}${lv}-${String(i + 1).padStart(2, '0')}.jpg`, { method: 'POST', body: new Blob([await (await fetch(s[1])).blob()], { type: 'text/plain' }) });
  let d = document.getElementById('sheet'); if (!d) { d = document.createElement('div'); d.id = 'sheet'; d.style.cssText = 'position:fixed;inset:0;z-index:99;background:#222;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;color:#fff;font:13px sans-serif;overflow:auto;align-content:start'; document.body.append(d); d.onclick = () => d.remove(); }
  d.innerHTML = shots.map(s => `<div><img src="${s[1]}" style="width:100%;display:block">${s[0]}</div>`).join(''); return { err, time: w.time.toFixed(1), done: w.done, log: p.log.filter(x => /death|bubble|wipe/.test(x)), shots: shots.length };
};
