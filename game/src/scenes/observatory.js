// Plate III — Clockwork Observatory. A brass-filled dome room at night: an arched window onto a
// constellation, a telescope, an orrery, a wall of books and a candle on the desk. Ten differences.

import { VIEW } from '../config.js';
import { circle, ellipse, g, line, linearGradient, path, polygon, radialGradient, rect, sceneDefs, plateFinish } from '../svg.js';
import { gear, leaf, sparkle, starField, wisp } from '../paint.js';
import { mulberry32 } from '../random.js';

const W = VIEW.width;
const H = VIEW.height;

/** A brass-framed star chart hanging on the right wall. */
function wallChart() {
  const cx = 880;
  const cy = 234;
  return g(
    { class: 'wall-chart' },
    circle(cx, cy, 92, { fill: '#ffe7b0', opacity: 0.06 }),
    rect(814, 156, 132, 156, { rx: 8, fill: '#c98f3f', stroke: '#5a3a1c', 'stroke-width': 4 }),
    rect(822, 164, 116, 140, { rx: 4, fill: '#121a3d', stroke: '#8a5a24', 'stroke-width': 2.2 }),
    rect(828, 170, 104, 128, { rx: 2, fill: 'none', stroke: '#3a4a8a', 'stroke-width': 1.2, opacity: 0.8 }),
    g(
      { fill: 'none', stroke: '#4a5a9a', 'stroke-width': 1.3, opacity: 0.7 },
      circle(cx, cy, 44),
      ellipse(cx, cy, 46, 18, { transform: `rotate(-18 ${cx} ${cy})` }),
      ellipse(cx, cy, 18, 46, { transform: `rotate(-18 ${cx} ${cy})` }),
    ),
    g(
      { fill: '#ffe9b8' },
      circle(852, 196, 2.6), circle(880, 182, 2), circle(912, 204, 2.8), circle(872, 226, 2.2),
      circle(902, 242, 2.4), circle(862, 262, 2), circle(898, 276, 2.6), circle(922, 264, 1.8),
    ),
    g(
      { stroke: '#e0b15a', 'stroke-width': 1.4, opacity: 0.75, fill: 'none' },
      path('M 852 196 L 880 182 L 912 204 L 902 242 L 872 226 Z'),
      path('M 872 226 L 862 262 L 898 276 L 922 264'),
    ),
    sparkle(912, 204, 7, { fill: '#fff3c9' }),
    circle(880, 314, 3, { fill: '#f0c06a', stroke: '#5a3a1c', 'stroke-width': 1.6 }),
    sparkle(cx, 150, 5, { fill: '#ffd166' }),
  );
}

export const seed = 303;

/** Plate III differences: the largest and subtlest set, each with a canonical hit circle. */
export const diffs = [
  { id: 'constellation-star', cx: 352, cy: 168, r: 52, name: 'a star in the constellation', hint: 'the left side of the night sky' },
  { id: 'shooting-star', cx: 540, cy: 88, r: 40, name: 'a shooting star', hint: 'high in the window' },
  { id: 'clock-hands', cx: 112, cy: 92, r: 42, name: 'a clock hand', hint: 'the wall clock above the shelves' },
  { id: 'telescope-lens', cx: 538, cy: 312, r: 42, name: 'the telescope lens', hint: 'the far end of the telescope' },
  { id: 'saturn-ring', cx: 938, cy: 462, r: 40, name: 'a ring around a planet', hint: 'the orrery on the right' },
  { id: 'candle-flame', cx: 322, cy: 526, r: 54, name: 'a candle flame', hint: 'the desk' },
  { id: 'book-spine', cx: 144, cy: 427, r: 46, name: 'a book spine', hint: 'the middle shelf' },
  { id: 'small-gear', cx: 588, cy: 482, r: 38, name: 'a small brass gear', hint: 'the wall between desk and telescope' },
  { id: 'moon-crescent', cx: 655, cy: 130, r: 42, name: 'the crescent moon', hint: 'the right side of the night sky' },
  { id: 'floor-mouse', cx: 568, cy: 704, r: 40, name: 'a mouse on the rug', hint: 'the rug under the desk' },
];

/** An ornate round wall clock; its minute hand points differently in Plate B. */
function wallClock(muted) {
  const cx = 112;
  const cy = 92;
  const ticks = [];
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const r0 = i % 3 === 0 ? 23 : 26;
    ticks.push(line(
      cx + Math.cos(a) * r0, cy + Math.sin(a) * r0,
      cx + Math.cos(a) * 30, cy + Math.sin(a) * 30,
      { stroke: '#5a3a1c', 'stroke-width': i % 3 === 0 ? 2.6 : 1.5, 'stroke-linecap': 'round' },
    ));
  }
  const minuteTip = muted ? [cx + 22, cy + 13] : [cx, cy - 27];
  return g(
    { class: 'wall-clock' },
    circle(cx + 4, cy + 5, 42, { fill: '#05040f', opacity: 0.35 }),
    circle(cx, cy, 41, { fill: '#c98f3f', stroke: '#5a3a1c', 'stroke-width': 4 }),
    circle(cx, cy, 33, { fill: '#f5ead2', stroke: '#8a5a24', 'stroke-width': 2.4 }),
    circle(cx, cy, 33, { fill: 'none', stroke: '#d9b46a', 'stroke-width': 1, opacity: 0.7 }),
    ticks,
    // Hour hand points at ten in both panels.
    line(cx, cy, cx - 13, cy - 8, { stroke: '#2a1f44', 'stroke-width': 5.2, 'stroke-linecap': 'round' }),
    // Minute hand: straight up in Plate A, at two o'clock in Plate B.
    line(cx, cy, minuteTip[0], minuteTip[1], { stroke: '#2a1f44', 'stroke-width': 4.2, 'stroke-linecap': 'round' }),
    circle(cx, cy, 4.4, { fill: '#f0c06a', stroke: '#2a1f44', 'stroke-width': 1.6 }),
    circle(cx, cy - 41, 4, { fill: '#f0c06a', stroke: '#5a3a1c', 'stroke-width': 2 }),
  );
}

/** Brass armillary sphere perched on top of the bookcase. */
function armillary() {
  return g(
    { class: 'armillary' },
    polygon('96,222 128,222 120,212 104,212', { fill: '#b97a35', stroke: '#5a3a1c', 'stroke-width': 2 }),
    rect(108, 208, 8, 8, { fill: '#c98f3f', stroke: '#5a3a1c', 'stroke-width': 1.6 }),
    circle(112, 186, 27, { fill: 'none', stroke: '#c98f3f', 'stroke-width': 4 }),
    ellipse(112, 186, 27, 10, { fill: 'none', stroke: '#f0c06a', 'stroke-width': 3, transform: 'rotate(-26 112 186)' }),
    ellipse(112, 186, 10, 27, { fill: 'none', stroke: '#c98f3f', 'stroke-width': 2.6 }),
    line(112, 152, 112, 220, { stroke: '#c98f3f', 'stroke-width': 3, transform: 'rotate(26 112 186)', 'stroke-linecap': 'round' }),
    circle(112, 186, 6.5, { fill: '#59c8d8', stroke: '#1b2249', 'stroke-width': 1.8 }),
    circle(112, 186, 2.4, { fill: '#e6fbff' }),
  );
}

/** A standalone book spine standing at baseY. */
function book(x, baseY, w, h, color, band, tilt = 0) {
  return g(
    tilt ? { transform: `rotate(${tilt} ${x + w / 2} ${baseY})` } : {},
    rect(x, baseY - h, w, h, { rx: 2, fill: color, stroke: '#1a1224', 'stroke-width': 2 }),
    rect(x + 3, baseY - h + 8, w - 6, 3, { rx: 1.5, fill: band, opacity: 0.85 }),
    rect(x + 3, baseY - 15, w - 6, 3, { rx: 1.5, fill: band, opacity: 0.65 }),
    line(x + w * 0.32, baseY - h + 14, x + w * 0.32, baseY - 18, { stroke: '#131030', 'stroke-width': 1.4, opacity: 0.35 }),
  );
}

/** The full bookcase with three shelf rows; the coral/teal spine on the middle row differs. */
function bookcase(muted) {
  const rows = [];
  const topBooks = [
    [48, 20, 88, '#3a5a8a', '#f0c06a'],
    [70, 16, 78, '#6b3f7a', '#ffd166'],
    [88, 22, 92, '#2f6b5a', '#f0c06a'],
    [112, 18, 80, '#5a3a2a', '#ffd166'],
    [132, 20, 90, '#8a3f52', '#f0c06a'],
    [154, 18, 82, '#2a3f6a', '#ffe9b8'],
  ];
  for (const [x, w, h, color, band] of topBooks) rows.push(book(x, 352, w, h, color, band));
  rows.push(book(176, 352, 14, 70, '#c9a04a', '#3a2a1a', 10));

  const midBooks = [
    [46, 22, 84, '#2f4f7a', '#f0c06a'],
    [70, 18, 74, '#6b4636', '#ffe9b8'],
    [90, 20, 88, '#7a3f6a', '#f0c06a'],
    [112, 18, 76, '#3a6b6a', '#ffe9b8'],
    [132, 24, 86, muted ? '#3a9d94' : '#e06a5a', muted ? '#ffe9b8' : '#ffd166'],
    [158, 18, 80, '#5a3a2a', '#f0c06a'],
    [176, 14, 72, '#8a5a8a', '#ffe9b8', 8],
  ];
  for (const [x, w, h, color, band, tilt] of midBooks) rows.push(book(x, 470, w, h, color, band, tilt || 0));

  const lowBooks = [
    [48, 24, 82, '#8a3f52', '#f0c06a'],
    [74, 18, 90, '#2a3f6a', '#ffe9b8'],
    [94, 22, 76, '#3a6b5a', '#f0c06a'],
    [118, 20, 84, '#6b4636', '#ffd166'],
    [140, 22, 74, '#4a3f7a', '#f0c06a'],
  ];
  for (const [x, w, h, color, band] of lowBooks) rows.push(book(x, 588, w, h, color, band));
  // Rolled star chart leaning in the corner.
  rows.push(
    g(
      { transform: 'rotate(-8 176 588)' },
      rect(168, 530, 16, 58, { rx: 7, fill: '#e8d6b0', stroke: '#8a6a3a', 'stroke-width': 2 }),
      line(172, 540, 172, 578, { stroke: '#b79762', 'stroke-width': 1.6 }),
      line(180, 540, 180, 578, { stroke: '#b79762', 'stroke-width': 1.6 }),
      rect(169, 546, 14, 5, { rx: 1.5, fill: '#c98f3f' }),
    ),
  );
  return g(
    { class: 'layer-bookshelf' },
    rect(28, 222, 176, 410, { fill: '#4a2f2a', stroke: '#1a1224', 'stroke-width': 4 }),
    rect(42, 236, 148, 364, { fill: '#241a2c' }),
    rect(36, 352, 160, 10, { fill: '#6b4636', stroke: '#2a1814', 'stroke-width': 2 }),
    rect(36, 470, 160, 10, { fill: '#6b4636', stroke: '#2a1814', 'stroke-width': 2 }),
    rect(36, 588, 160, 10, { fill: '#6b4636', stroke: '#2a1814', 'stroke-width': 2 }),
    rows,
    // Plinth with a brass drawer knob.
    rect(28, 608, 176, 26, { fill: '#3a2620', stroke: '#1a1224', 'stroke-width': 3 }),
    line(28, 614, 204, 614, { stroke: '#c98f3f', 'stroke-width': 1.6, opacity: 0.6 }),
    circle(116, 621, 4, { fill: '#f0c06a', stroke: '#5a3a1c', 'stroke-width': 1.8 }),
    // Cornice.
    rect(20, 214, 192, 18, { rx: 3, fill: '#6b4636', stroke: '#1a1224', 'stroke-width': 3 }),
    line(28, 219, 204, 219, { stroke: '#c98f3f', 'stroke-width': 2, opacity: 0.75 }),
  );
}

/** The telescope tube in its own rotated frame: lens end at local x=248, pivot at 0,0. */
function telescopeTube(p, lensColor) {
  return g(
    { transform: 'translate(722 478) rotate(-138)' },
    circle(248, 0, 34, { fill: lensColor, opacity: 0.18 }),
    rect(16, -22, 226, 44, { rx: 9, fill: `url(#${p}brass)`, stroke: '#5a3a1c', 'stroke-width': 3 }),
    rect(34, -26, 12, 52, { rx: 4, fill: '#a86a2c', stroke: '#5a3a1c', 'stroke-width': 2.5 }),
    rect(118, -25, 10, 50, { rx: 4, fill: '#b97a35', stroke: '#5a3a1c', 'stroke-width': 2.2 }),
    line(48, -12, 112, -12, { stroke: '#ffe9b8', 'stroke-width': 3, opacity: 0.4, 'stroke-linecap': 'round' }),
    // Finder scope on top.
    rect(84, -42, 76, 14, { rx: 6, fill: '#c98f3f', stroke: '#5a3a1c', 'stroke-width': 2.5 }),
    rect(96, -30, 8, 10, { fill: '#7a4a1e' }),
    rect(140, -30, 8, 10, { fill: '#7a4a1e' }),
    // Objective end ring and lens.
    rect(226, -27, 18, 54, { rx: 5, fill: '#b97a35', stroke: '#5a3a1c', 'stroke-width': 3 }),
    ellipse(248, 0, 8, 19, { fill: lensColor, stroke: '#5a3a1c', 'stroke-width': 2.5 }),
    ellipse(246, -5, 2.6, 5.5, { fill: '#ffffff', opacity: 0.7 }),
    // Eyepiece at the pivot end.
    rect(0, -13, 24, 26, { rx: 6, fill: '#7a4a1e', stroke: '#4a2c12', 'stroke-width': 2.5 }),
    ellipse(0, 0, 5, 12, { fill: '#2a1f30', stroke: '#c98f3f', 'stroke-width': 2 }),
  );
}

/** Telescope mount and tripod legs. */
function telescopeStand() {
  return g(
    { class: 'telescope-stand' },
    ellipse(722, 712, 72, 10, { fill: '#05040f', opacity: 0.4 }),
    // Back, right and left legs.
    line(722, 486, 730, 714, { stroke: '#3a2420', 'stroke-width': 10, 'stroke-linecap': 'round' }),
    line(722, 486, 782, 704, { stroke: '#5a3a2a', 'stroke-width': 11, 'stroke-linecap': 'round' }),
    line(722, 486, 664, 700, { stroke: '#6b4636', 'stroke-width': 11, 'stroke-linecap': 'round' }),
    line(718, 496, 670, 672, { stroke: '#a87448', 'stroke-width': 2.4, opacity: 0.5, 'stroke-linecap': 'round' }),
    line(726, 496, 774, 680, { stroke: '#a87448', 'stroke-width': 2.4, opacity: 0.5, 'stroke-linecap': 'round' }),
    circle(664, 700, 7, { fill: '#c98f3f', stroke: '#5a3a1c', 'stroke-width': 2.4 }),
    circle(782, 704, 7, { fill: '#c98f3f', stroke: '#5a3a1c', 'stroke-width': 2.4 }),
    circle(730, 714, 6, { fill: '#a86a2c', stroke: '#5a3a1c', 'stroke-width': 2 }),
    // Brass equatorial mount.
    rect(706, 464, 32, 30, { rx: 6, fill: '#c98f3f', stroke: '#5a3a1c', 'stroke-width': 3 }),
    circle(722, 478, 8, { fill: '#f0c06a', stroke: '#5a3a1c', 'stroke-width': 2.4 }),
    path('M 706 490 Q 722 502 738 490', { fill: 'none', stroke: '#8a5a24', 'stroke-width': 4, 'stroke-linecap': 'round' }),
  );
}

/** The orrery on its side table; the ring around the outermost planet is the difference. */
function orrery(p, muted) {
  const cx = 906;
  const cy = 494;
  const saturn = g(
    {},
    circle(938, 462, 16, { fill: `url(#${p}sunGlow)`, opacity: 0.5 }),
    muted('saturn-ring') ? '' : ellipse(938, 462, 17, 8.4, { fill: 'none', stroke: '#ffd166', 'stroke-width': 3.2, transform: 'rotate(-20 938 462)' }),
    circle(938, 462, 6.8, { fill: '#f4d48a', stroke: '#8a5a24', 'stroke-width': 2 }),
  );
  return g(
    { class: 'layer-orrery' },
    ellipse(908, 690, 74, 9, { fill: '#05040f', opacity: 0.4 }),
    rect(852, 572, 12, 112, { rx: 2, fill: '#4a2f2a', stroke: '#2a1814', 'stroke-width': 2 }),
    rect(952, 572, 12, 112, { rx: 2, fill: '#4a2f2a', stroke: '#2a1814', 'stroke-width': 2 }),
    rect(846, 616, 124, 8, { rx: 2, fill: '#3a2620' }),
    rect(840, 556, 136, 15, { rx: 4, fill: '#6b4636', stroke: '#2a1814', 'stroke-width': 3 }),
    line(848, 560, 968, 560, { stroke: '#c98f3f', 'stroke-width': 2, opacity: 0.65 }),
    // Orrery base and sun.
    polygon('886,556 926,556 920,534 892,534', { fill: '#b97a35', stroke: '#5a3a1c', 'stroke-width': 2.6 }),
    rect(902, 498, 8, 38, { fill: '#c98f3f', stroke: '#5a3a1c', 'stroke-width': 2 }),
    g(
      { transform: `rotate(-12 ${cx} ${cy})` },
      ellipse(cx, cy, 30, 11, { fill: 'none', stroke: '#c98f3f', 'stroke-width': 2 }),
      ellipse(cx, cy, 54, 20, { fill: 'none', stroke: '#c98f3f', 'stroke-width': 2, opacity: 0.85 }),
      ellipse(cx, cy, 76, 28, { fill: 'none', stroke: '#c98f3f', 'stroke-width': 1.6, opacity: 0.6, 'stroke-dasharray': '4 5' }),
    ),
    circle(cx, cy, 24, { fill: `url(#${p}sunGlow)`, opacity: 0.55 }),
    circle(cx, cy, 11, { fill: `url(#${p}sunBall)`, stroke: '#8a5a24', 'stroke-width': 2 }),
    circle(878, 484, 4.6, { fill: '#59c8d8', stroke: '#1b2249', 'stroke-width': 1.6 }),
    circle(920, 480, 4, { fill: '#b9e4ff', stroke: '#1b2249', 'stroke-width': 1.5 }),
    circle(954, 488, 5.4, { fill: '#ff8a6a', stroke: '#1b2249', 'stroke-width': 1.6 }),
    saturn,
  );
}

/** Desk with stacked books, open star journal, inkwell and the candle. */
function desk(p, muted) {
  const flame = muted('candle-flame')
    ? g(
        {},
        wisp(322, 526, 28, '#cfd4e8', 0.4),
        line(322, 528, 322, 534, { stroke: '#3a2f44', 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
      )
    : g(
        {},
        circle(322, 520, 52, { fill: `url(#${p}candleGlow)` }),
        line(322, 520, 322, 534, { stroke: '#3a2f44', 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
        path('M 322 508 Q 333 521 322 533 Q 311 521 322 508 Z', { fill: '#ffb347' }),
        path('M 322 514 Q 328 522 322 529 Q 316 522 322 514 Z', { fill: '#fff3c4' }),
      );
  return g(
    { class: 'layer-desk' },
    ellipse(340, 708, 150, 12, { fill: '#05040f', opacity: 0.4 }),
    rect(244, 612, 16, 94, { rx: 2, fill: '#4a2f2a', stroke: '#2a1814', 'stroke-width': 2.5 }),
    rect(444, 612, 16, 94, { rx: 2, fill: '#4a2f2a', stroke: '#2a1814', 'stroke-width': 2.5 }),
    rect(234, 598, 236, 14, { rx: 2, fill: '#3f2822' }),
    rect(222, 584, 260, 14, { rx: 4, fill: '#6b4636', stroke: '#2a1814', 'stroke-width': 3 }),
    line(230, 588, 474, 588, { stroke: '#c98f3f', 'stroke-width': 2, opacity: 0.55 }),
    // Stack of three books on the left of the desk.
    rect(262, 576, 44, 8, { rx: 2, fill: '#3a9d94', stroke: '#1a1224', 'stroke-width': 1.8 }),
    rect(266, 568, 38, 8, { rx: 2, fill: '#e0a84a', stroke: '#1a1224', 'stroke-width': 1.8 }),
    rect(270, 562, 30, 6, { rx: 2, fill: '#8a4a6a', stroke: '#1a1224', 'stroke-width': 1.8 }),
    // Candle and holder.
    ellipse(322, 584, 22, 4.5, { fill: '#8a5a24', stroke: '#4a2c12', 'stroke-width': 2 }),
    rect(310, 574, 24, 8, { rx: 3, fill: '#c98f3f', stroke: '#5a3a1c', 'stroke-width': 2 }),
    rect(318, 558, 8, 18, { fill: '#c98f3f', stroke: '#5a3a1c', 'stroke-width': 1.8 }),
    rect(312, 554, 20, 5, { rx: 2.5, fill: '#f0c06a', stroke: '#5a3a1c', 'stroke-width': 1.8 }),
    rect(315, 530, 14, 26, { rx: 2, fill: '#f7ecd2', stroke: '#b7a98a', 'stroke-width': 1.6 }),
    path('M 316 534 Q 319 542 317 548', { fill: 'none', stroke: '#fff8e8', 'stroke-width': 2.4, opacity: 0.8, 'stroke-linecap': 'round' }),
    path('M 324 530 Q 327 538 325 544', { fill: 'none', stroke: '#d9c9a8', 'stroke-width': 2, opacity: 0.8, 'stroke-linecap': 'round' }),
    flame,
    // Open star journal.
    polygon('380,584 380,562 408,558 408,584', { fill: '#f5ead2', stroke: '#b7a98a', 'stroke-width': 2 }),
    polygon('408,584 408,558 436,562 436,584', { fill: '#efe2c6', stroke: '#b7a98a', 'stroke-width': 2 }),
    line(408, 558, 408, 584, { stroke: '#8a6a3a', 'stroke-width': 2.4 }),
    g(
      { stroke: '#8a6a3a', 'stroke-width': 1.4, opacity: 0.55 },
      line(386, 567, 402, 565), line(386, 572, 400, 570.5), line(386, 577, 403, 575),
    ),
    g(
      { fill: '#c98f3f' },
      circle(416, 568, 1.6), circle(422, 573, 1.6), circle(428, 567, 1.6), circle(424, 579, 1.4),
    ),
    g(
      { stroke: '#c98f3f', 'stroke-width': 1.1, opacity: 0.9 },
      line(416, 568, 422, 573), line(422, 573, 428, 567), line(422, 573, 424, 579),
    ),
    // Inkwell and quill.
    ellipse(452, 584, 13, 4, { fill: '#c98f3f', stroke: '#5a3a1c', 'stroke-width': 2 }),
    rect(444, 566, 16, 14, { rx: 3, fill: '#2a3a55', stroke: '#c98f3f', 'stroke-width': 2 }),
    rect(447, 562, 10, 5, { rx: 2, fill: '#3a4a66', stroke: '#c98f3f', 'stroke-width': 1.6 }),
    path('M 454 566 Q 462 540 476 520', { fill: 'none', stroke: '#c98f3f', 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
    path('M 458 556 Q 470 540 480 522 Q 470 524 462 540 Z', { fill: '#59c8d8', stroke: '#2a8a9a', 'stroke-width': 1.5 }),
    line(462, 540, 476, 524, { stroke: '#b9f0f8', 'stroke-width': 1.2, opacity: 0.7 }),
  );
}

/** Little mouse silhouette on the rug; its presence is the difference. */
function floorMouse() {
  return g(
    { class: 'mouse' },
    path('M 554 704 Q 540 710 532 699', { fill: 'none', stroke: '#c9baa6', 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
    ellipse(568, 705, 15, 8.6, { fill: '#ddd3c4', stroke: '#4a4258', 'stroke-width': 1.8 }),
    circle(585, 700, 5.6, { fill: '#ddd3c4', stroke: '#4a4258', 'stroke-width': 1.8 }),
    circle(584, 695, 3.4, { fill: '#ddd3c4', stroke: '#4a4258', 'stroke-width': 1.6 }),
    circle(584, 695, 1.7, { fill: '#e8a0a8' }),
    circle(588, 699, 1.3, { fill: '#2a2438' }),
    circle(591, 701, 1.3, { fill: '#e8a0a8' }),
    line(589, 702, 598, 704, { stroke: '#4a4258', 'stroke-width': 1, opacity: 0.7 }),
    line(588, 704, 596, 707, { stroke: '#4a4258', 'stroke-width': 1, opacity: 0.7 }),
  );
}

/** Render the plate. `changed` is a Set of diff ids that differ from Plate A. */
export function renderScene(panelKey, changed) {
  const p = panelKey;
  const muted = (id) => changed.has(id);
  const rand = mulberry32(seed);

  const windowArch = 'M 265 440 L 265 245 A 235 235 0 0 1 735 245 L 735 440 Z';
  const cutCx = muted('moon-crescent') ? 664 : 646;

  const defs = [
    sceneDefs(p, { grain: '#05040f' }),
    linearGradient(`${p}wall`, [[0, '#2b3364'], [0.55, '#1b224a'], [1, '#121631']], { x1: 0, y1: 0, x2: 0, y2: 1 }),
    linearGradient(`${p}sky`, [[0, '#070d28'], [0.5, '#162a66'], [0.85, '#35478f'], [1, '#4a58a0']], { x1: 0, y1: 0, x2: 0, y2: 1 }),
    linearGradient(`${p}floor`, [[0, '#41305c'], [1, '#201731']], { x1: 0, y1: 0, x2: 0, y2: 1 }),
    linearGradient(`${p}brass`, [[0, '#f6d58a'], [0.45, '#d19a45'], [1, '#8a5a24']], { x1: 0, y1: 0, x2: 0, y2: 1 }),
    radialGradient(`${p}moonglow`, [[0, '#fff0c4', 0.5], [0.5, '#ffe7b0', 0.18], [1, '#ffe7b0', 0]]),
    radialGradient(`${p}nebulaA`, [[0, '#8a5fc0', 0.32], [1, '#8a5fc0', 0]]),
    radialGradient(`${p}nebulaB`, [[0, '#4a7fdf', 0.28], [1, '#4a7fdf', 0]]),
    radialGradient(`${p}candleGlow`, [[0, '#ffcf7a', 0.62], [0.45, '#ffb347', 0.24], [1, '#ffb347', 0]]),
    radialGradient(`${p}sunGlow`, [[0, '#ffe08a', 0.75], [1, '#ffe08a', 0]]),
    radialGradient(`${p}sunBall`, [[0, '#fff3c4'], [0.55, '#ffcf6a'], [1, '#e08a2a']], { cx: '36%', cy: '32%', r: '72%' }),
    `<clipPath id="${p}winClip"><path d="${windowArch}"/></clipPath>`,
    `<mask id="${p}moonMask"><circle cx="655" cy="130" r="24" fill="#fff"/><circle cx="${cutCx}" cy="130" r="21" fill="#000"/></mask>`,
  ].join('');

  // 1. Dark wall with subtle panel grooves.
  const wall = g(
    { class: 'layer-wall' },
    rect(0, 0, W, H, { fill: `url(#${p}wall)` }),
    g(
      { fill: 'none', stroke: '#34407a', 'stroke-width': 2, opacity: 0.28 },
      path('M 20 500 Q 130 470 240 500'),
      path('M 760 500 Q 880 470 990 500'),
      path('M 0 560 L 1000 560'),
    ),
    ellipse(500, 180, 340, 220, { fill: `url(#${p}nebulaA)`, opacity: 0.25 }),
  );

  // 2. Night sky seen through the arched window (clipped).
  const ambientStarsA = starField(rand, {
    x: 285, y: 25, width: 430, height: 350, count: 26, fill: '#fff1c4', minR: 0.7, maxR: 2, minOpacity: 0.35, maxOpacity: 0.9,
    avoid: diffs, sparkles: 0.2,
  });
  const ambientStarsB = starField(rand, {
    x: 285, y: 25, width: 430, height: 350, count: 22, fill: '#cfe0ff', minR: 0.7, maxR: 1.8, minOpacity: 0.3, maxOpacity: 0.85,
    avoid: diffs, sparkles: 0.25,
  });

  // Constellation: star B (352,168) and its three links vanish in Plate B.
  const constellationPoints = [[320, 128], [352, 168], [392, 150], [420, 205], [372, 232]];
  const constellationStars = constellationPoints.map(([x, y], i) => {
    if (i === 1 && muted('constellation-star')) return '';
    const isDiffStar = i === 1;
    return g(
      {},
      isDiffStar ? circle(x, y, 15, { fill: `url(#${p}moonglow)`, opacity: 0.9 }) : '',
      isDiffStar ? sparkle(x, y, 7, { fill: '#fff6d6' }) : '',
      circle(x, y, isDiffStar ? 4.4 : 3.4, { fill: '#fff6d6' }),
      circle(x, y, isDiffStar ? 2 : 1.4, { fill: '#ffffff' }),
    );
  });
  const constellationLinks = [
    [0, 1], [1, 2], [2, 3], [3, 4],
  ].map(([a, b]) => {
    if (muted('constellation-star') && (a === 1 || b === 1)) return '';
    const [x1, y1] = constellationPoints[a];
    const [x2, y2] = constellationPoints[b];
    return line(x1, y1, x2, y2, { stroke: '#cfe0ff', 'stroke-width': 1.6, opacity: 0.5, 'stroke-linecap': 'round' });
  });
  const constellation = g({ class: 'constellation' }, constellationLinks, constellationStars);

  // Shooting star streak (A only).
  const shootingStar = muted('shooting-star')
    ? ''
    : g(
        {},
        line(514, 104, 562, 72, { stroke: '#fff1c4', 'stroke-width': 2.2, opacity: 0.45, 'stroke-linecap': 'round' }),
        polygon('562,69 567,74 518,107 512,104 514,100', { fill: '#fff1c4', opacity: 0.92 }),
        sparkle(562, 72, 8, { fill: '#fffbe8' }),
        circle(562, 72, 2.2, { fill: '#ffffff' }),
      );

  const windowSky = g(
    { class: 'layer-sky', 'clip-path': `url(#${p}winClip)` },
    rect(250, 0, 500, 445, { fill: `url(#${p}sky)` }),
    ellipse(430, 140, 170, 100, { fill: `url(#${p}nebulaA)` }),
    ellipse(610, 300, 130, 90, { fill: `url(#${p}nebulaB)` }),
    g({ class: 'twinkle' }, ambientStarsA),
    g({ class: 'twinkle slow' }, ambientStarsB),
    // Crescent moon: opens left in A, opens right in B.
    circle(655, 130, 58, { fill: `url(#${p}moonglow)` }),
    circle(655, 130, 24, { fill: '#ffe7b0', mask: `url(#${p}moonMask)` }),
    constellation,
    shootingStar,
    // Distant hills silhouette along the bottom of the window.
    path('M 260 440 L 260 414 Q 320 392 380 412 Q 450 386 520 410 Q 600 390 670 414 Q 710 404 745 420 L 745 440 Z', { fill: '#0b1230' }),
    path('M 260 440 L 260 428 Q 350 414 440 428 Q 560 414 650 430 Q 700 424 745 434 L 745 440 Z', { fill: '#070c22' }),
  );

  // 3. Window frame and sill.
  const windowFrame = g(
    { class: 'layer-window-frame' },
    path(windowArch, { fill: 'none', stroke: '#2a2148', 'stroke-width': 22, 'stroke-linejoin': 'round' }),
    path(windowArch, { fill: 'none', stroke: '#c98f3f', 'stroke-width': 4, 'stroke-linejoin': 'round' }),
    path(windowArch, { fill: 'none', stroke: '#f6d58a', 'stroke-width': 1.4, opacity: 0.6, 'stroke-linejoin': 'round' }),
    rect(236, 438, 528, 15, { rx: 3, fill: '#3b2c60', stroke: '#c98f3f', 'stroke-width': 2.5 }),
    rect(226, 450, 548, 8, { rx: 3, fill: '#241c42', stroke: '#121030', 'stroke-width': 2 }),
    // Brass compass on the sill (decoration).
    circle(310, 430, 10, { fill: '#f5ead2', stroke: '#c98f3f', 'stroke-width': 3 }),
    path('M 310 423 L 313 430 L 310 437 L 307 430 Z', { fill: '#c98f3f' }),
    circle(310, 430, 1.8, { fill: '#2a1f44' }),
    // Tiny fern pot on the sill (decoration).
    polygon('446,438 470,438 467,422 449,422', { fill: '#cf6a4a', stroke: '#8c3f2c', 'stroke-width': 2 }),
    leaf(458, 422, 26, 6, -110, { fill: '#3ea27a' }),
    leaf(458, 422, 28, 6, -80, { fill: '#2e8b6a' }),
    leaf(458, 422, 24, 5.5, -48, { fill: '#3ea27a' }),
  );

  // 4. Floor, rug and the mouse difference.
  const floor = [];
  floor.push(rect(0, 632, W, 118, { fill: `url(#${p}floor)` }));
  for (const y of [662, 700, 742]) {
    floor.push(line(0, y, W, y, { stroke: '#0c0916', 'stroke-width': 2, opacity: 0.55 }));
  }
  for (let i = 0; i < 8; i += 1) {
    floor.push(line(40 + i * 140, 662, 20 + i * 140, 700, { stroke: '#0c0916', 'stroke-width': 1.6, opacity: 0.35 }));
  }
  floor.push(ellipse(500, 714, 238, 36, { fill: '#46366f', stroke: '#e0b15a', 'stroke-width': 2.8 }));
  floor.push(ellipse(500, 714, 204, 27, { fill: 'none', stroke: '#e0b15a', 'stroke-width': 1.4, opacity: 0.5, 'stroke-dasharray': '3 7' }));
  const rugDots = [];
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    rugDots.push(circle(500 + Math.cos(a) * 160, 714 + Math.sin(a) * 20, 2, { fill: '#f0c06a', opacity: 0.55 }));
  }
  floor.push(g({}, rugDots));
  floor.push(muted('floor-mouse') ? '' : floorMouse());
  const floorGroup = g({ class: 'layer-floor' }, floor);

  // 5. Wall clock, armillary sphere, bookcase.
  const clock = wallClock(muted('clock-hands'));
  const sphere = armillary();
  const shelves = bookcase(muted('book-spine'));

  // 6. Gear train under the window (small gear is the difference).
  const bigGear = g(
    { class: 'gear-spin' },
    gear(536, 522, 44, 12, { fill: '#c98f3f', stroke: '#6b4318', hole: '#241a2c', 'stroke-width': 2.6 }),
    circle(536, 522, 12, { fill: '#8a5a24', stroke: '#5a3a1c', 'stroke-width': 2 }),
  );
  const smallGear = muted('small-gear')
    ? ''
    : g(
        { class: 'gear-spin reverse' },
        gear(588, 482, 22, 9, { fill: '#e9c169', stroke: '#8a5a24', hole: '#241a2c', 'stroke-width': 2.2 }),
        circle(588, 482, 5.5, { fill: '#8a5a24', stroke: '#5a3a1c', 'stroke-width': 1.8 }),
      );
  const gears = g({ class: 'layer-gears' }, bigGear, smallGear);

  // 7. Desk, telescope, orrery.
  const deskGroup = desk(p, muted);
  const telescope = g(
    { class: 'layer-telescope' },
    telescopeStand(),
    g({ class: 'tube-wrap' }, telescopeTube(p, muted('telescope-lens') ? '#ffc45c' : '#7fe3ff')),
  );
  const orreryGroup = orrery(p, muted);

  return (
    defs +
    wall +
    windowSky +
    windowFrame +
    floorGroup +
    clock +
    sphere +
    shelves +
    gears +
    deskGroup +
    telescope +
    orreryGroup +
    wallChart() +
    plateFinish(p, W, H)
  );
}
