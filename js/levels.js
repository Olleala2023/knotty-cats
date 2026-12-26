// Уровни. Координаты в клетках (1 клетка = 48 px), y растёт вниз.
(function (G) {
'use strict';
const { ICE } = G.Core;
G.LEVELS = [
{ id: 'garden', name: 'Сад на закате', hint: 'Бег, прыжок, верёвка', w: 76, h: 16, par: 60, theme: 'garden', build(b) {
  b.start = { x: 3, y: 12 };
  b.ground(0, 13, 12).box(8, 11, 4, 1).ground(16, 27, 12).plank(20, 23, 10).ground(31, 43, 11).box(37, 8, 3, 3).ground(44, 58, 12).spikes(48, 49, 11);
  b.plank(60, 62, 11).ground(64, 75, 12).plank(66, 68, 10);
  b.fishRow(8, 11, 9.6).fishArc(13, 16, 10.6, 1.4).fishRow(20, 23, 9).fishArc(27.4, 30.6, 10.4, 1.4).fishRow(37, 39, 7).fishArc(46.6, 50.4, 10.6, 2).fishRow(60, 62, 10);
  b.add('checks', { x: 45, y: 12 }).add('moths', { x: 55, y: 9.4, ax: 1.6, ay: .4, T: 5 }).add('mice', { x: 41, x2: 43, y: 11 });
  b.sign(5, 12, 'Бег и прыжок. Верёвка не пустит слишком далеко').sign(18, 12, 'Сорвался? Держи «вверх» и лезь по верёвке').sign(34, 11, 'Прижмись к стене в прыжке: кот подтянется').sign(52, 12, 'Мотылёк колется, но натянутая верёвка его сбивает').sign(65, 12, 'Возьми ключ и отнеси к домику');
  b.key = { x: 67, y: 8.4 }; b.door = { x: 73, y: 12 };
} },
{ id: 'canyon', name: 'Подвесной каньон', hint: 'Спускайся на верёвке', w: 84, h: 20, par: 75, theme: 'canyon', build(b) {
  b.start = { x: 3, y: 8 };
  b.box(0, 8, 12, 12).box(15, 8, 10, 3).ground(27, 44, 13).spikes(33, 34, 12).plank(41, 42, 11).plank(43, 44, 9).box(45, 8, 8, 12).box(63, 8, 7, 12).box(73, 8, 11, 12);
  b.fishRow(6, 9, 7).fishAt(12.6, 9.2, 13.4, 9.8).fishAt(15.5, 11.6, 16.5, 12.1).fishRow(17, 22, 7).fishRow(28, 31, 12).fishArc(32, 35, 11, 1.6).fishAt(41.5, 10, 43.5, 8).fishRow(54, 61, 6, 1).fishAt(71, 8.6, 71, 9.8, 71, 11);
  b.add('checks', { x: 28, y: 13 }).add('checks', { x: 47, y: 8 }).add('saws', { x: 38, y: 12, y2: 8.5, T: 3.4, r: .65 }).add('movers', { x: 53.1, x2: 58.9, y: 8, w: 4, T: 9 }).add('moths', { x: 20, y: 5.6, ax: 2, T: 5 }).add('mice', { x: 19, x2: 22, y: 8 });
  b.sign(8, 8, 'Ключ внизу! Один спускается с края, остальные держат').sign(18, 8, '«Вверх» на верёвке: лезть. «Вниз»: отпускать').sign(49, 8, 'Ждём платформу и едем вместе');
  b.key = { x: 13, y: 10.7 }; b.door = { x: 80, y: 8 };
} },
{ id: 'factory', name: 'Клубочная фабрика', hint: 'Ящики, кнопки, пилы', w: 86, h: 16, par: 90, theme: 'factory', build(b) {
  b.start = { x: 3, y: 12 };
  b.ground(0, 50, 12).box(0, 0, 86, 2).box(19, 2, 1, 7).box(30, 2, 1, 7).box(56, 8, 10, 8).plank(59, 61, 6).ground(66, 85, 12).box(78, 8, 8, 4).spikes(70, 71, 11);
  b.add('crates', { x: 8, y: 11, w: 1.6, need: 2 }).add('buttons', { x: 14, y: 12, w: 2, need: 3, latch: false, gate: 0 }).add('gates', { x: 19, y: 9, h: 3 });
  b.add('buttons', { x: 23, y: 12, w: 4, need: 4, gate: 1 }).add('gates', { x: 30, y: 9, h: 3 });
  b.add('saws', { x: 36, x2: 41, y: 11.5, T: 4.4, r: .6 }).add('saws', { x: 46, y: 5, y2: 10.6, T: 3, r: .7 });
  b.add('movers', { x: 51.05, y: 12, y2: 8, w: 4.9, T: 8 }).add('crates', { x: 74, y: 11, w: 1.6, need: 3 });
  b.add('checks', { x: 32, y: 12 }).add('checks', { x: 67, y: 12 }).add('mice', { x: 43, x2: 48.6, y: 12, v: 60 });
  b.fishRow(9, 12, 9).fishRow(23, 26, 9.2).fishRow(35, 42, 9.6).fishRow(52, 54, 6.4).fishArc(69, 72, 10, 1.4).fishRow(79, 81, 7);
  b.sign(5, 12, 'Ящик тяжёлый: толкайте вдвоём, на кнопку').sign(21, 12, 'Эта кнопка сработает, только когда на ней все четверо').sign(73, 12, 'Ящик ещё и ступенька');
  b.key = { x: 60, y: 4.6 }; b.door = { x: 83, y: 8 };
} },
{ id: 'peaks', name: 'Ветреные вершины', hint: 'Ветер, грибы, острова', w: 90, h: 22, par: 80, theme: 'peaks', build(b) {
  b.start = { x: 3, y: 16 };
  b.box(0, 16, 10, 6).box(10, 12, 9, 10).box(23, 7, 7, 3).box(32, 8, 5, 2).box(48, 9, 8, 13).box(66, 10, 9, 12).box(79, 6, 11, 16);
  b.add('springs', { x: 8, y: 16, w: 2 }).add('winds', { x: 19, y: 4, w: 4, h: 18 }).add('movers', { x: 37.1, x2: 44.4, y: 8, w: 3.5, T: 9 });
  b.add('crumbles', { x: 57, y: 9, w: 2 }).add('crumbles', { x: 60, y: 9, w: 2 }).add('crumbles', { x: 63, y: 9, w: 2 });
  b.add('springs', { x: 69, y: 10, w: 3 }).add('winds', { x: 75, y: 3, w: 4, h: 19 });
  b.add('checks', { x: 11, y: 12 }).add('checks', { x: 49, y: 9 }).add('checks', { x: 67, y: 10 });
  b.add('moths', { x: 27, y: 4.2, ax: 2, T: 5 }).add('moths', { x: 52, y: 6, ax: 2, T: 4 });
  b.fishRow(12, 16, 11).fishAt(20.5, 14, 20.5, 12, 20.5, 10, 20.5, 8, 20.5, 6).fishRow(33, 35, 7).fishRow(39, 45, 7.4, 2).fishAt(57.5, 8, 60.5, 8, 63.5, 8).fishAt(76.5, 12, 76.5, 10, 76.5, 8, 76.5, 5.5).fishRow(81, 83, 5);
  b.sign(5, 16, 'Гриб подбрасывает. Верёвка дёрнет и соседей').sign(16, 12, 'Шагни в поток, и ветер поднимет').sign(54, 9, 'Эти доски крошатся, не стой на них');
  b.key = { x: 70, y: 6 }; b.door = { x: 86, y: 6 };
} },
{ id: 'snow', name: 'Снежная ночь', hint: 'Скользкий лёд', w: 88, h: 18, par: 75, theme: 'snow', build(b) {
  b.start = { x: 3, y: 12 };
  b.ground(0, 12, 12, ICE).ground(15, 28, 12, ICE).spikes(20, 21, 11).ground(37, 50, 13).box(43, 10, 3, 3).box(53, 11, 3, 3, ICE).ground(58, 72, 12, ICE).box(60, 4, 9, 1).ceilSpikes(60, 68, 5).plank(64, 67, 10).box(76, 7, 12, 11);
  b.add('crumbles', { x: 30.5, y: 12, w: 2 }).add('crumbles', { x: 34, y: 12, w: 2 }).add('saws', { x: 62, x2: 68, y: 11.5, T: 5.4, r: .55 }).add('movers', { x: 73.05, y: 12, y2: 7, w: 2.9, T: 8 });
  b.add('checks', { x: 38, y: 13 }).add('checks', { x: 59, y: 12 }).add('moths', { x: 25, y: 9, ax: 1.6, T: 4 }).add('moths', { x: 54, y: 8, ax: 2.4, T: 5 }).add('mice', { x: 40.2, x2: 42.2, y: 13 });
  b.fishRow(6, 9, 11).fishArc(12, 15, 10.6, 1.4).fishArc(18.6, 22.4, 10.6, 2).fishAt(31, 11, 34.5, 11).fishRow(43, 45, 9).fishRow(53, 55, 10).fishRow(64, 67, 9).fishRow(77, 81, 6);
  b.sign(5, 12, 'На льду лапы скользят: тормози заранее').sign(17, 12, '«Вниз» на земле: вцепиться когтями').sign(40, 13, 'Рыбка, снятая верёвкой, стоит вдвое дороже');
  b.key = { x: 65.5, y: 8 }; b.door = { x: 84, y: 7 };
} },
{ id: 'moon', name: 'Лунный замок', hint: 'Слабая гравитация', w: 96, h: 20, par: 90, theme: 'moon', gravity: .55, jump: .85, build(b) {
  b.start = { x: 3, y: 15 };
  b.ground(0, 9, 15).box(14, 13, 6, 2).box(24, 11, 5, 2).box(41, 9, 10, 11).box(50, 0, 1, 6).plank(51, 60, 9).box(62, 9, 3, 2).box(70, 8, 8, 12).box(78, 3, 6, 17).ground(84, 95, 12);
  b.add('movers', { x: 29.4, x2: 37.2, y: 10.4, w: 3.6, T: 9 }).add('buttons', { x: 44, y: 9, w: 4, need: 4, gate: 0 }).add('gates', { x: 50, y: 6, h: 3 });
  b.add('saws', { x: 54, y: 8.4, y2: 3, T: 4.2, r: .65 }).add('saws', { x: 58, y: 3, y2: 8.4, T: 4.2, r: .65 }).add('crumbles', { x: 66.3, y: 8, w: 2.4 });
  b.add('springs', { x: 75, y: 8, w: 3 }).add('moths', { x: 64, y: 3.4, ax: 2, T: 5 }).add('moths', { x: 21.5, y: 8.6, ax: 1.4, T: 4 }).add('moths', { x: 89, y: 7.6, ax: 1.6, T: 5 });
  b.add('checks', { x: 42, y: 9 }).add('checks', { x: 63, y: 9 }).add('checks', { x: 71, y: 8 });
  b.fishArc(9, 14, 13, 2.4, 6).fishRow(15, 18, 12).fishArc(19, 24, 10.5, 2.4, 6).fishRow(31, 39, 8, 2).fishRow(52, 60, 8, 2).fishAt(62.5, 7.6, 66.5, 6.6).fishRow(79, 82, 2).fishArc(84, 88, 9, 3);
  b.sign(5, 15, 'Гравитация слабая: прыжки длинные и плавные').sign(43, 9, 'Всем на кнопку!').sign(72, 8, 'Ключ высоко: разбегись и прыгай');
  b.key = { x: 73, y: 3.6 }; b.door = { x: 92, y: 12 };
} },
];
})(typeof window !== 'undefined' ? window : globalThis);
