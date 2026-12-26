// Третий набор: мыши и сыр. set: 2.
(function (G) {
'use strict';
const wall = (b, x, y, o) => b.box(x, 0, 1, y - 3).add('gates', { x, y: y - 3, h: 3, ...o });
G.LEVELS.push(
{ id: 'cellar', set: 2, name: 'Сырный погреб', hint: 'Мыши любят сыр', w: 72, h: 14, par: 110, theme: 'cellar', build(b) {
  b.start = { x: 3, y: 11 }; b.box(0, 0, 72, 2).ground(0, 71, 11).box(16, 9, 2, 2);
  // 1. Знакомство: прыгнуть сверху или подсечь верёвкой
  b.add('mice', { x: 10, x2: 14.4, y: 11 }).add('mice', { x: 19, x2: 23, y: 11 }).add('checks', { x: 25, y: 11 });
  // 2. В норе не подпрыгнуть: выманить мышь сыром
  b.plank(27, 28, 9).add('cheeses', { x: 27.5, y: 9 }).box(32, 2, 8, 8).add('mice', { x: 33.5, x2: 38, y: 11 }).add('checks', { x: 42, y: 11 });
  // 3. Кнопка для мыши
  b.plank(44, 45, 9).add('cheeses', { x: 44.5, y: 9, eat: 6 }).add('mice', { x: 47.6, x2: 49.4, y: 11, keep: true }).add('buttons', { x: 53, y: 11, w: 1.4, need: 1, mouse: true, latch: false, ch: 'm' }); wall(b, 57, 11, { ch: 'm|M' }); b.add('buttons', { x: 58.4, y: 11, w: 1.4, need: 1, ch: 'M' });
  b.fishRow(5, 8, 10).fishArc(10, 14, 9, 1.2).fishRow(16, 17, 7.6).fishRow(20, 23, 8).fishRow(33, 38, 10).fishRow(47, 51, 7.6).fishRow(60, 64, 8.2);
  b.sign(6, 11, 'Мышь кусается! Прыгай на неё сверху или подсекай натянутой верёвкой').sign(24, 11, 'Возьми сыр. «Вниз» — положить').sign(43, 11, 'Эту кнопку нажмёт только мышь');
  b.hint(0, 26, 'Прыгни мыши на голову. Сбоку она кусает').hint(26, 42, 'Возьми сыр, положи его у входа в нору («вниз») и отойди. Мышь выбежит и станет есть: прыгай на неё').hint(42, 58, 'Перенеси сыр через мышь, положи на кнопку с мышкой и отойди вправо. Пока мышь ест, решётка открыта');
  b.key = { x: 63, y: 7.2 }; b.door = { x: 68, y: 11 };
} },
{ id: 'twocheese', set: 2, name: 'Два сыра', hint: 'Хватит на всех мышей', w: 80, h: 15, par: 130, theme: 'pantry', build(b) {
  b.start = { x: 3, y: 12 }; b.ground(0, 22, 12).ground(26, 79, 12).box(12, 10, 3, 2);
  // 1. Стая
  b.add('mice', { x: 8, x2: 11, y: 12 }).add('mice', { x: 12.6, x2: 14.4, y: 10 }).add('mice', { x: 16, x2: 21, y: 12 }).add('mice', { x: 21, x2: 16, y: 12, v: 110 }).add('checks', { x: 27, y: 12 });
  // 2. Две кнопки, две мыши, два сыра
  b.plank(29, 32, 10).add('cheeses', { x: 29.2, y: 10, eat: 10 }).add('cheeses', { x: 31.6, y: 10, eat: 8 });
  b.add('buttons', { x: 34, y: 12, w: 1.4, need: 1, mouse: true, latch: false, ch: 'm' }).add('mice', { x: 37.4, x2: 39, y: 12, keep: true }).add('mice', { x: 40.6, x2: 42.4, y: 12, keep: true }).add('buttons', { x: 45, y: 12, w: 1.4, need: 1, mouse: true, latch: false, ch: 'm' }); wall(b, 49, 12, { ch: 'm|M' }); b.add('buttons', { x: 50.4, y: 12, w: 1.4, need: 1, ch: 'M' }).add('checks', { x: 54, y: 12 });
  // 3. Мышь сидит за решёткой: сквозь прутья ей не преграда
  b.plank(56, 57, 10).add('cheeses', { x: 56.5, y: 10, eat: 6 }).add('buttons', { x: 60, y: 12, w: 1.4, need: 1, mouse: true, latch: false, ch: 'n' }); wall(b, 63, 12, { ch: 'n|N' }); b.add('mice', { x: 65.4, x2: 67.4, y: 12, keep: true }).add('buttons', { x: 64.2, y: 12, w: 1.4, need: 1, ch: 'N' });
  b.fishRow(4, 7, 11).fishRow(12, 14, 8.4).fishRow(17, 20, 9).fishArc(22.4, 25.6, 10.6, 1.4).fishRow(36, 43, 8.8).fishRow(57, 60, 8.4).fishRow(70, 73, 9.2);
  b.sign(5, 12, 'Мышей много. Не останавливайся').sign(28, 12, 'Две мышиные кнопки — и две голодные мыши').sign(55, 12, 'Мыши пролезают между прутьями');
  b.hint(0, 27, 'Прыгай с мыши на мышь: каждый прыжок подбрасывает').hint(27, 50, 'Положи первый сыр на ближнюю кнопку, быстро неси второй на дальнюю. Обе мыши должны есть одновременно').hint(50, 64, 'Положи сыр на кнопку перед решёткой и отойди: мышь придёт сама и откроет');
  b.key = { x: 72, y: 8.4 }; b.door = { x: 76, y: 12 };
} },
{ id: 'king', set: 2, name: 'Мышиный король', hint: 'У него ваш ключ', w: 56, h: 15, par: 100, theme: 'throne', build(b) {
  b.start = { x: 3, y: 12 }; b.ground(0, 55, 12); b.add('checks', { x: 8, y: 12 });
  b.plank(12, 15, 10).add('cheeses', { x: 13, y: 10, eat: 4 }).plank(24, 27, 10).plank(36, 39, 10).add('cheeses', { x: 37, y: 10, eat: 4 });
  b.add('mice', { x: 31, r: [17, 42], y: 12, king: true, ch: 'k' }); wall(b, 44, 12, { ch: 'k' });
  b.fishRow(5, 7, 11).fishRow(12, 15, 8.8).fishRow(24, 27, 8.4).fishRow(36, 39, 8.8).fishRow(18, 22, 9.4).fishRow(46, 48, 11);
  b.sign(5, 12, 'Король крадёт ключи. Корона колется: просто так на него не прыгнешь').sign(10, 12, 'Но пока он ест сыр, он ничего не замечает');
  b.hint(0, 44, 'Возьми сыр с полки, положи на пол и запрыгни на полку. Когда король начнёт есть, прыгай ему на голову. Так три раза');
  b.key = { x: 31, y: 8 }; b.door = { x: 51, y: 12 };
} },
);
})(typeof window !== 'undefined' ? window : globalThis);
