// Plate I — Harbor of Lanterns (dusk). A waterfront town, a lantern string, a sailboat and a
// lighthouse on the headland. Six differences; each one has an explicit hit circle in viewBox space.

import { VIEW } from '../config.js';
import { circle, ellipse, g, line, linearGradient, path, polygon, radialGradient, rect, sceneDefs, plateFinish } from '../svg.js';
import { cloudBank, crate, leaf, blossoms, sparkle, starField, wisp } from '../paint.js';
import { mulberry32, range, pick } from '../random.js';

const W = VIEW.width;
const H = VIEW.height;

export const seed = 101;

/** Single source of truth for this plate's differences (canonical 1000x750 coordinates). */
export const diffs = [
  { id: 'moon-star', cx: 796, cy: 60, r: 40, name: 'a star beside the moon', hint: 'the upper-right sky' },
  { id: 'lantern-glow', cx: 263, cy: 246, r: 42, name: 'a lantern on the string', hint: 'the lantern string' },
  { id: 'lighthouse-flag', cx: 940, cy: 220, r: 42, name: 'a pennant on the lighthouse', hint: 'the lighthouse roof' },
  { id: 'sail-stripe', cx: 700, cy: 466, r: 44, name: 'a stripe on the sail', hint: 'the sailboat sail' },
  { id: 'quay-cat', cx: 512, cy: 598, r: 42, name: 'the cat on the quay', hint: 'the edge of the quay' },
  { id: 'window-flowerbox', cx: 260, cy: 510, r: 42, name: 'a window flower box', hint: 'the coral townhouse windows' },
];

const COLORS = {
  ink: '#191634',
  coral: '#ff6b57',
  gold: '#ffd166',
  teal: '#4fc9bc',
  orange: '#ff9e5e',
  cream: '#fbe9c8',
};

/** A paper lantern hanging from (x, y) with a small drop cord and glow. */
function paperLantern(x, y, color, glowId) {
  const cy = y + 24;
  return g(
    {},
    line(x, y, x, cy - 12, { stroke: COLORS.ink, 'stroke-width': 2 }),
    circle(x, cy, 34, { fill: `url(#${glowId})` }),
    rect(x - 6, cy - 15.5, 12, 4.5, { rx: 1.5, fill: '#2b2148' }),
    ellipse(x, cy, 11.5, 13.5, { fill: color }),
    path(`M ${x - 10.4} ${cy - 3} Q ${x} ${cy + 1} ${x + 10.4} ${cy - 3}`, { fill: 'none', stroke: 'rgba(22,16,44,.35)', 'stroke-width': 1.3 }),
    path(`M ${x - 9.6} ${cy + 5} Q ${x} ${cy + 9} ${x + 9.6} ${cy + 5}`, { fill: 'none', stroke: 'rgba(22,16,44,.35)', 'stroke-width': 1.3 }),
    ellipse(x - 3.6, cy - 4, 2.6, 4.4, { fill: '#ffffff', opacity: 0.35 }),
    rect(x - 4.5, cy + 12.5, 9, 3.5, { rx: 1.5, fill: '#2b2148' }),
    line(x, cy + 16, x, cy + 25, { stroke: COLORS.gold, 'stroke-width': 2, 'stroke-linecap': 'round' }),
  );
}

/** Framed window; lit windows glow warm, dark ones keep a faint sheen. */
function houseWindow(x, y, w, h, lit, warmId) {
  const glow = lit ? circle(x + w / 2, y + h / 2, w * 1.15, { fill: `url(#${warmId})`, opacity: 0.5 }) : '';
  const frame = rect(x, y, w, h, { rx: 3, fill: lit ? '#ffd27a' : '#243158', stroke: '#1c1838', 'stroke-width': 3 });
  const bars = g(
    {},
    line(x + w / 2, y + 2, x + w / 2, y + h - 2, { stroke: '#1c1838', 'stroke-width': 2.4 }),
    line(x + 2, y + h * 0.46, x + w - 2, y + h * 0.46, { stroke: '#1c1838', 'stroke-width': 2.4 }),
  );
  const sill = rect(x - 4, y + h, w + 8, 4, { rx: 1.5, fill: '#1c1838', opacity: 0.85 });
  const sheen = lit ? path(`M ${x + 4} ${y + h - 5} L ${x + w * 0.5} ${y + 4}`, { stroke: '#fff7dd', 'stroke-width': 2, opacity: 0.35, 'stroke-linecap': 'round' }) : '';
  return g({}, glow, frame, bars, sill, sheen);
}

/** Arched tower window for the purple house. */
function archedWindow(x, y, w, h, lit, warmId) {
  const d = `M ${x} ${y + h} L ${x} ${y + w / 2} Q ${x} ${y} ${x + w / 2} ${y} Q ${x + w} ${y} ${x + w} ${y + w / 2} L ${x + w} ${y + h} Z`;
  const glow = lit ? ellipse(x + w / 2, y + h / 2, w * 1.3, h * 0.8, { fill: `url(#${warmId})`, opacity: 0.45 }) : '';
  const inner = path(d, { fill: lit ? '#ffd27a' : '#243158', stroke: '#1c1838', 'stroke-width': 3 });
  const bar = line(x + w / 2, y + 4, x + w / 2, y + h - 2, { stroke: '#1c1838', 'stroke-width': 2.4 });
  return g({}, glow, inner, bar);
}

/** The sitting cat on the quay edge (present in Plate A, absent in Plate B). */
function quayCat(x, baseY) {
  const tailOutline = path(`M ${x - 13} ${baseY - 5} Q ${x - 32} ${baseY - 8} ${x - 24} ${baseY - 24}`, {
    fill: 'none', stroke: '#2a1f44', 'stroke-width': 7, 'stroke-linecap': 'round',
  });
  const tailFur = path(`M ${x - 13} ${baseY - 5} Q ${x - 32} ${baseY - 8} ${x - 24} ${baseY - 24}`, {
    fill: 'none', stroke: '#ffd9a0', 'stroke-width': 4.5, 'stroke-linecap': 'round',
  });
  const body = path(
    `M ${x - 16} ${baseY} Q ${x - 18} ${baseY - 26} ${x - 2} ${baseY - 34} Q ${x + 14} ${baseY - 26} ${x + 14} ${baseY} Z`,
    { fill: '#ffd9a0', stroke: '#2a1f44', 'stroke-width': 2.4, 'stroke-linejoin': 'round' },
  );
  const chest = path(`M ${x - 2} ${baseY - 26} Q ${x + 4} ${baseY - 18} ${x + 10} ${baseY - 26}`, {
    fill: 'none', stroke: '#fff3d6', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.75,
  });
  const head = circle(x + 4, baseY - 40, 11.5, { fill: '#ffd9a0', stroke: '#2a1f44', 'stroke-width': 2.4 });
  const ears =
    polygon(`${x - 7},${baseY - 45} ${x - 5},${baseY - 58} ${x + 2},${baseY - 50}`, { fill: '#ffd9a0', stroke: '#2a1f44', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }) +
    polygon(`${x + 7},${baseY - 49} ${x + 13},${baseY - 58} ${x + 15},${baseY - 45}`, { fill: '#ffd9a0', stroke: '#2a1f44', 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
  const face = g(
    {},
    circle(x + 1, baseY - 41, 1.7, { fill: '#2a1f44' }),
    circle(x + 9, baseY - 41, 1.7, { fill: '#2a1f44' }),
    path(`M ${x + 3} ${baseY - 36} L ${x + 5} ${baseY - 35} L ${x + 7} ${baseY - 36}`, { fill: 'none', stroke: '#c9613f', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
    line(x - 4, baseY - 37, x - 12, baseY - 39, { stroke: '#2a1f44', 'stroke-width': 1.1, opacity: 0.7 }),
    line(x + 13, baseY - 37, x + 21, baseY - 39, { stroke: '#2a1f44', 'stroke-width': 1.1, opacity: 0.7 }),
  );
  return g({ class: 'cat' }, tailOutline, tailFur, body, chest, ears, head, face);
}

/** The lighthouse on the right headland; its pennant is a difference (A only). */
function lighthouse(p, muted) {
  const tower = polygon('898,466 908,306 942,306 952,466', { fill: `url(#${p}tower)` });
  const stripe = (y) => rect(890, y, 70, 25, { fill: '#e05b4d' });
  return g(
    {},
    path('M 925 285 L 500 178 L 500 336 Z', { fill: `url(#${p}beam)` }),
    polygon('925,285 1000,214 1000,362', { fill: '#fff3c4', opacity: 0.12 }),
    circle(925, 284, 82, { fill: `url(#${p}beacon)` }),
    tower,
    g({ 'clip-path': `url(#${p}towerClip)` }, stripe(350), stripe(408)),
    polygon('933,306 942,306 952,466 938,466', { fill: '#241d48', opacity: 0.2 }),
    rect(897, 299, 56, 9, { rx: 3, fill: '#2a2348' }),
    line(902, 299, 902, 288, { stroke: '#2a2348', 'stroke-width': 2.5 }),
    line(925, 299, 925, 286, { stroke: '#2a2348', 'stroke-width': 2.5 }),
    line(948, 299, 948, 288, { stroke: '#2a2348', 'stroke-width': 2.5 }),
    rect(908, 270, 34, 30, { rx: 4, fill: '#2a2348' }),
    rect(913, 274, 24, 22, { rx: 2, fill: '#ffe08a' }),
    line(925, 274, 925, 296, { stroke: '#2a2348', 'stroke-width': 2.2 }),
    path('M 904 270 Q 925 240 946 270 Z', { fill: '#2a2348' }),
    line(925, 252, 925, 236, { stroke: '#2a2348', 'stroke-width': 3, 'stroke-linecap': 'round' }),
    circle(925, 236, 3.6, { fill: COLORS.gold, stroke: '#2a2348', 'stroke-width': 1.5 }),
    muted
      ? ''
      : g(
          {},
          line(925, 234, 925, 206, { stroke: '#2a2348', 'stroke-width': 3, 'stroke-linecap': 'round' }),
          path('M 925 207 L 959 216 L 925 226 Z', { fill: COLORS.coral, stroke: '#2a2348', 'stroke-width': 2, 'stroke-linejoin': 'round' }),
          circle(925, 206, 2.6, { fill: COLORS.gold }),
        ),
  );
}

/** Sailboat silhouette with a striped main sail (the stripe is a difference). */
function sailboat(p, stripeColor) {
  const hull = 'M 596 540 Q 604 566 632 568 L 706 568 Q 728 562 742 540 Z';
  const reflect = g(
    {},
    path('M 616 580 Q 634 576 652 580', { stroke: '#ffd9a0', 'stroke-width': 3, opacity: 0.35, fill: 'none' }),
    path('M 662 588 Q 688 584 714 588', { stroke: '#f6b98a', 'stroke-width': 3, opacity: 0.28, fill: 'none' }),
    path('M 636 598 Q 664 594 692 598', { stroke: '#ffd9a0', 'stroke-width': 2.4, opacity: 0.22, fill: 'none' }),
    path('M 678 608 Q 694 605 708 608', { stroke: '#f6b98a', 'stroke-width': 2.2, opacity: 0.2, fill: 'none' }),
  );
  const mainSail = path('M 666 360 Q 712 438 766 514 L 666 530 Z', { fill: `url(#${p}sail)` });
  const jib = path('M 656 386 Q 618 460 584 520 L 656 530 Z', { fill: `url(#${p}sailShade)` });
  const stripe = polygon('666,452 666,480 733,470 720,452', { fill: stripeColor });
  const rigging = g(
    {},
    line(662, 536, 662, 356, { stroke: '#141232', 'stroke-width': 5, 'stroke-linecap': 'round' }),
    line(662, 360, 590, 524, { stroke: '#141232', 'stroke-width': 1.6, opacity: 0.7 }),
    line(662, 360, 742, 540, { stroke: '#141232', 'stroke-width': 1.6, opacity: 0.7 }),
    line(662, 356, 676, 344, { stroke: '#141232', 'stroke-width': 3, 'stroke-linecap': 'round' }),
    polygon('676,344 692,349 678,354', { fill: COLORS.gold }),
  );
  return g(
    {},
    reflect,
    path('M 668 370 Q 700 380 700 400 Q 690 386 668 384 Z', { fill: '#fff7e4', opacity: 0.4 }),
    jib,
    mainSail,
    stripe,
    rigging,
    path(hull, { fill: '#1a1e44' }),
    path(hull, { fill: 'none', stroke: '#ff9e70', 'stroke-width': 2.6, opacity: 0.75 }),
    rect(628, 548, 76, 5, { rx: 2.5, fill: '#2a2f5e' }),
    ellipse(618, 540, 4.5, 3.5, { fill: '#ffe08a' }),
  );
}

/** Small rowboat near the headland. */
function rowboat(p) {
  const hull = 'M 770 598 Q 778 618 800 620 L 838 620 Q 856 616 862 598 Z';
  return g(
    {},
    path('M 782 640 Q 812 636 846 640', { stroke: '#ffd9a0', 'stroke-width': 2.4, opacity: 0.25, fill: 'none' }),
    path('M 798 652 Q 818 649 838 652', { stroke: '#f6b98a', 'stroke-width': 2, opacity: 0.2, fill: 'none' }),
    path(hull, { fill: '#2a2f5e' }),
    path(hull, { fill: 'none', stroke: '#ffb27a', 'stroke-width': 2.2, opacity: 0.75 }),
    line(796, 590, 844, 612, { stroke: '#d18a5e', 'stroke-width': 3.4, 'stroke-linecap': 'round' }),
    ellipse(796, 590, 6, 3.4, { fill: '#d18a5e' }),
    circle(778, 594, 4.2, { fill: '#ffd166' }),
    circle(778, 594, 13, { fill: `url(#${p}glowGold)`, opacity: 0.8 }),
  );
}

/** The hanging lantern string across the sky: eight lanterns, the fourth one is the difference. */
function lanternString(p, muted) {
  const P0 = [24, 186];
  const P1 = [296, 252];
  const P2 = [568, 176];
  const at = (t) => {
    const u = 1 - t;
    return [u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]];
  };
  const times = [0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.92];
  const palette = [
    [COLORS.gold, 'glowGold'],
    [COLORS.coral, 'glowCoral'],
    [COLORS.teal, 'glowTeal'],
    [muted ? COLORS.teal : COLORS.coral, muted ? 'glowTeal' : 'glowCoral'],
    [COLORS.gold, 'glowGold'],
    [COLORS.orange, 'glowOrange'],
    [COLORS.coral, 'glowCoral'],
    [COLORS.teal, 'glowTeal'],
  ];
  const lanterns = times.map((t, i) => {
    const [x, y] = at(t);
    const [color, glow] = palette[i];
    return g({ class: 'lantern', style: `--sway-delay: ${(i * 0.37).toFixed(2)}s; --sway-dur: ${(3.2 + (i % 3) * 0.5).toFixed(2)}s; transform-origin: ${x.toFixed(1)}px ${y.toFixed(1)}px` }, paperLantern(x, y, color, `${p}${glow}`));
  });
  return g(
    {},
    // Support poles at either end of the string.
    rect(18, 168, 8, 236, { rx: 3, fill: '#1c1838' }),
    circle(22, 164, 6, { fill: COLORS.gold, stroke: '#1c1838', 'stroke-width': 2 }),
    rect(560, 152, 8, 170, { rx: 3, fill: '#1c1838' }),
    path(`M ${P0[0]} ${P0[1]} Q ${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`, { fill: 'none', stroke: '#1b1738', 'stroke-width': 2.6 }),
    lanterns,
  );
}

/** Bunting flags between the shop roof and the purple tower. */
function bunting() {
  const flags = [];
  const colors = ['#ff6b57', '#ffd166', '#4fc9bc', '#f7ead0', '#ff9e5e'];
  for (let i = 0; i < 7; i += 1) {
    const t = (i + 0.5) / 7;
    const x = 352 + t * 122;
    const y = 404 + Math.sin(t * Math.PI) * 12;
    flags.push(polygon(`${x - 8},${y} ${x + 8},${y} ${x},${y + 15}`, { fill: colors[i % colors.length], stroke: '#1c1838', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }));
  }
  return g(
    {},
    path('M 352 404 Q 413 420 474 404', { fill: 'none', stroke: '#1b1738', 'stroke-width': 2 }),
    flags,
  );
}

/** The foreground quay with its props. */
function quay(muted, p) {
  const rand = mulberry32(seed + 7);
  const planks = [];
  for (let x = 56; x < 590; x += 86) {
    planks.push(line(x, 668, x, 750, { stroke: '#131033', 'stroke-width': 2, opacity: 0.55 }));
  }
  const crateTop = crate(52, 634, 50, 30, '#a16242', '#6e3c28', '#d18a5e');
  const crateBig = crate(38, 664, 78, 62, '#9a5a3c', '#6e3c28', '#d18a5e');
  const barrel = g(
    {},
    path('M 128 668 Q 118 696 128 726 L 164 726 Q 174 696 164 668 Z', { fill: '#8a4a3a', stroke: '#4d2a20', 'stroke-width': 3 }),
    path('M 134 668 Q 142 696 134 726', { stroke: '#4d2a20', 'stroke-width': 2, opacity: 0.6, fill: 'none' }),
    path('M 154 668 Q 148 696 154 726', { stroke: '#4d2a20', 'stroke-width': 2, opacity: 0.6, fill: 'none' }),
    rect(124, 680, 44, 5, { rx: 2, fill: '#3a2a2a' }),
    rect(121, 706, 50, 5, { rx: 2, fill: '#3a2a2a' }),
    ellipse(146, 668, 18, 5, { fill: '#b96a4a', stroke: '#4d2a20', 'stroke-width': 2.5 }),
  );
  const pottedPlant = g(
    {},
    polygon('250,696 292,696 286,734 256,734', { fill: '#c9613f', stroke: '#7a3324', 'stroke-width': 3 }),
    rect(246, 690, 50, 9, { rx: 3, fill: '#e07a52', stroke: '#7a3324', 'stroke-width': 2.5 }),
    leaf(268, 692, 30, 10, -105, { fill: '#2f8b6a' }),
    leaf(272, 692, 34, 11, -72, { fill: '#3ea27a' }),
    leaf(276, 692, 28, 9, -38, { fill: '#2f8b6a' }),
    leaf(264, 692, 26, 9, -140, { fill: '#256f55' }),
    blossoms(rand, 270, 650, 24, 7, [COLORS.coral, '#ffb3a7', COLORS.gold], [3.2, 4.8]),
  );
  // A classic street lantern post in the foreground (x = 196).
  const post = g(
    {},
    circle(196, 548, 88, { fill: `url(#${p}glowGold)`, opacity: 0.75 }),
    rect(184, 724, 24, 10, { rx: 3, fill: '#1c1838' }),
    rect(191, 566, 10, 160, { fill: '#1c1838' }),
    rect(186, 594, 20, 5, { rx: 2, fill: '#2a2350' }),
    polygon('178,542 214,542 196,520', { fill: '#1c1838' }),
    rect(182, 542, 28, 26, { rx: 3, fill: '#ffe08a', stroke: '#1c1838', 'stroke-width': 3 }),
    line(196, 542, 196, 568, { stroke: '#1c1838', 'stroke-width': 2.4 }),
    line(182, 555, 210, 555, { stroke: '#1c1838', 'stroke-width': 2.4 }),
    rect(184, 568, 24, 5, { rx: 2, fill: '#1c1838' }),
    circle(196, 518, 4, { fill: COLORS.gold, stroke: '#1c1838', 'stroke-width': 2 }),
  );
  const rope = g(
    {},
    ellipse(438, 704, 26, 10, { fill: 'none', stroke: '#c9965f', 'stroke-width': 4 }),
    ellipse(438, 700, 22, 8, { fill: 'none', stroke: '#e0b27c', 'stroke-width': 3.4 }),
    ellipse(438, 696, 17, 6, { fill: 'none', stroke: '#c9965f', 'stroke-width': 3 }),
  );
  const bollard = g(
    {},
    rect(556, 650, 22, 48, { rx: 5, fill: '#2a2350', stroke: '#151233', 'stroke-width': 3 }),
    ellipse(567, 650, 15, 6, { fill: '#3d3468', stroke: '#151233', 'stroke-width': 2.5 }),
    line(560, 664, 574, 664, { stroke: '#ffb27a', 'stroke-width': 2, opacity: 0.4 }),
  );
  return g(
    { class: 'layer-quay' },
    // Quay slab and wall.
    rect(0, 618, 590, 24, { fill: '#3b2f63' }),
    line(0, 618, 590, 618, { stroke: '#ffad7a', 'stroke-width': 3, opacity: 0.55 }),
    rect(0, 642, 590, 108, { fill: '#1e1a44' }),
    line(0, 642, 590, 642, { stroke: '#141033', 'stroke-width': 3, opacity: 0.8 }),
    line(0, 678, 590, 678, { stroke: '#131033', 'stroke-width': 2, opacity: 0.55 }),
    line(0, 714, 590, 714, { stroke: '#131033', 'stroke-width': 2, opacity: 0.45 }),
    planks,
    line(590, 618, 590, 750, { stroke: '#0d0b26', 'stroke-width': 4 }),
    line(587, 620, 587, 750, { stroke: '#ffad7a', 'stroke-width': 2, opacity: 0.25 }),
    crateBig,
    crateTop,
    barrel,
    pottedPlant,
    post,
    rope,
    bollard,
    muted('quay-cat') ? '' : quayCat(512, 620),
  );
}

/** Render the plate. `changed` is a Set of diff ids that differ from Plate A. */
export function renderScene(panelKey, changed) {
  const p = panelKey;
  const muted = (id) => changed.has(id);
  const rand = mulberry32(seed);

  const defs = [
    sceneDefs(p),
    linearGradient(`${p}sky`, [
      [0, '#111640'], [0.3, '#35276a'], [0.56, '#8b3d74'], [0.79, '#dc6660'], [1, '#f6a660'],
    ], { x1: 0, y1: 0, x2: 0, y2: 1 }),
    linearGradient(`${p}sea`, [
      [0, '#40417f'], [0.35, '#223a6d'], [1, '#0c1b3d'],
    ], { x1: 0, y1: 0, x2: 0, y2: 1 }),
    linearGradient(`${p}houseShade`, [[0, '#241d48', 0], [1, '#241d48', 0.55]], { x1: 1, y1: 0, x2: 0, y2: 0 }),
    radialGradient(`${p}sunglow`, [[0, '#ffe3a3', 0.9], [0.4, '#ffb87a', 0.42], [1, '#ff9e70', 0]]),
    radialGradient(`${p}moonglow`, [[0, '#fff0c4', 0.55], [1, '#fff0c4', 0]]),
    radialGradient(`${p}beacon`, [[0, '#ffe9a8', 0.8], [1, '#ffe9a8', 0]]),
    radialGradient(`${p}warm`, [[0, '#ffcf7a', 0.55], [1, '#ffcf7a', 0]]),
    radialGradient(`${p}glowGold`, [[0, '#ffd166', 0.5], [1, '#ffd166', 0]]),
    radialGradient(`${p}glowCoral`, [[0, '#ff6b57', 0.55], [1, '#ff6b57', 0]]),
    radialGradient(`${p}glowTeal`, [[0, '#4fc9bc', 0.55], [1, '#4fc9bc', 0]]),
    radialGradient(`${p}glowOrange`, [[0, '#ff9e5e', 0.55], [1, '#ff9e5e', 0]]),
    linearGradient(`${p}sail`, [[0, '#fff0d2'], [1, '#f6c89e']], { x1: 0, y1: 0, x2: 0.4, y2: 1 }),
    linearGradient(`${p}sailShade`, [[0, '#f3bd93'], [1, '#d98f6d']], { x1: 0, y1: 0, x2: 0.3, y2: 1 }),
    linearGradient(`${p}tower`, [[0, '#fbe9c8'], [1, '#d9b48e']], { x1: 0, y1: 0, x2: 1, y2: 0 }),
    linearGradient(`${p}beam`, [[0, '#fff3c4', 0.36], [1, '#fff3c4', 0]], {
      x1: 925, y1: 285, x2: 500, y2: 250, gradientUnits: 'userSpaceOnUse',
    }),
    `<mask id="${p}moonMask"><circle cx="742" cy="86" r="25" fill="#fff"/><circle cx="754" cy="79" r="22" fill="#000"/></mask>`,
    `<clipPath id="${p}towerClip"><polygon points="898,466 908,306 942,306 952,466"/></clipPath>`,
  ].join('');

  // 1. Dusk sky, setting sun, stars, moon and the extra-star difference.
  const sky = g(
    { class: 'layer-sky' },
    rect(0, 0, W, 440, { fill: `url(#${p}sky)` }),
    ellipse(590, 424, 260, 150, { fill: `url(#${p}sunglow)` }),
    circle(590, 427, 33, { fill: '#ffe7b0' }),
    circle(590, 427, 52, { fill: '#fff0c4', opacity: 0.25 }),
    starField(rand, {
      x: 0, y: 0, width: W, height: 305, count: 46, fill: '#ffeccb', minR: 0.7, maxR: 2.1,
      minOpacity: 0.3, maxOpacity: 0.9, avoid: diffs, sparkles: 0.18,
    }),
    circle(742, 86, 66, { fill: `url(#${p}moonglow)` }),
    circle(742, 86, 25, { fill: '#ffe9b8', mask: `url(#${p}moonMask)` }),
    muted('moon-star')
      ? ''
      : g(
          {},
          circle(796, 60, 17, { fill: `url(#${p}moonglow)` }),
          sparkle(796, 60, 11, { fill: '#fff3c9' }),
          sparkle(796, 60, 5, { fill: '#ffffff' }),
        ),
  );

  // 2. Soft cloud bands drifting over the horizon.
  const clouds = g(
    { class: 'clouds' },
    cloudBank(40, 296, 330, 78, '#ffb58a', 0.3),
    cloudBank(500, 258, 380, 84, '#f7a07a', 0.22),
    cloudBank(-30, 356, 290, 66, '#6b4a8f', 0.32),
    cloudBank(690, 330, 330, 70, '#8a4a8f', 0.3),
  );

  // 3. Distant headlands on the horizon.
  const hills = g(
    { class: 'layer-hills' },
    path('M 0 438 L 0 408 Q 70 376 150 396 Q 220 370 300 404 Q 360 418 430 438 Z', { fill: '#2c2356' }),
    path('M 560 438 Q 640 408 706 420 Q 770 396 838 430 L 838 438 Z', { fill: '#241e4a' }),
    path('M 0 438 Q 100 420 210 432 Q 300 424 380 438 Z', { fill: '#3a2a64', opacity: 0.8 }),
  );

  // 4. Sea, sun reflection and ambient wave strokes.
  const waveStrokes = [];
  for (let i = 0; i < 26; i += 1) {
    const y = 454 + i * 10.5 + range(rand, -2.5, 2.5);
    const x = range(rand, -40, 900);
    const len = range(rand, 30, 105);
    waveStrokes.push(
      path(`M ${x.toFixed(1)} ${y.toFixed(1)} q ${(len / 2).toFixed(1)} -3 ${len.toFixed(1)} 0`, {
        fill: 'none',
        stroke: pick(rand, ['#ffd9a0', '#9fd0ff', '#ffb67a', '#ffffff']),
        'stroke-width': range(rand, 1.4, 2.6).toFixed(1),
        opacity: range(rand, 0.08, 0.2).toFixed(2),
        'stroke-linecap': 'round',
      }),
    );
  }
  const sunPath = [];
  for (let i = 0; i < 8; i += 1) {
    const y = 446 + i * 13;
    const halfW = 42 - i * 4;
    const cx = 590 + range(rand, -14, 14);
    sunPath.push(rect(cx - halfW / 2, y, halfW, 4.5, { rx: 2.2, fill: i < 3 ? '#ffe0a0' : '#ffc07a', opacity: (0.62 - i * 0.06).toFixed(2) }));
  }
  const sea = g(
    { class: 'layer-sea' },
    rect(0, 438, W, H - 438, { fill: `url(#${p}sea)` }),
    rect(0, 436, W, 4, { fill: '#ffbe86', opacity: 0.4 }),
    ellipse(590, 470, 120, 34, { fill: '#ffcf8a', opacity: 0.18 }),
    sunPath,
    waveStrokes,
  );

  // 5. Lighthouse and headland on the right.
  const headland = g(
    { class: 'layer-headland' },
    lighthouse(p, muted('lighthouse-flag')),
    path('M 846 750 L 854 606 L 864 534 L 880 486 L 902 468 L 942 466 L 986 448 L 1000 444 L 1000 750 Z', { fill: '#1b1b40' }),
    path('M 854 606 L 864 534 L 880 486 L 902 468 L 942 466', { fill: 'none', stroke: '#ff9e70', 'stroke-width': 3, opacity: 0.3 }),
    path('M 868 596 L 856 750', { stroke: '#111030', 'stroke-width': 3, opacity: 0.55 }),
    path('M 906 520 L 892 750', { stroke: '#111030', 'stroke-width': 3, opacity: 0.45 }),
    path('M 956 482 L 946 750', { stroke: '#111030', 'stroke-width': 3, opacity: 0.4 }),
    path('M 902 468 L 942 466 L 986 448', { fill: 'none', stroke: '#3a2a64', 'stroke-width': 6, opacity: 0.5 }),
    path('M 878 492 q 4 -14 10 -2 q 5 -13 10 -1', { fill: 'none', stroke: '#2f6b63', 'stroke-width': 3, 'stroke-linecap': 'round' }),
    path('M 964 464 q 4 -13 10 -2 q 5 -12 10 -1', { fill: 'none', stroke: '#2f6b63', 'stroke-width': 3, 'stroke-linecap': 'round' }),
  );

  // 6. Boats, buoys and gulls.
  const stripeColor = muted('sail-stripe') ? '#3fb7b0' : COLORS.coral;
  const buoys = g(
    {},
    circle(566, 606, 13, { fill: `url(#${p}glowCoral)`, opacity: 0.5 }),
    circle(566, 606, 6, { fill: COLORS.coral, stroke: '#1c1838', 'stroke-width': 2 }),
    rect(563, 594, 6, 7, { rx: 2, fill: COLORS.cream, stroke: '#1c1838', 'stroke-width': 1.6 }),
    circle(556, 636, 4.5, { fill: COLORS.gold, stroke: '#1c1838', 'stroke-width': 1.8 }),
  );
  const gulls = g(
    { stroke: '#1c1838', 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round' },
    path('M 424 178 q 7 -8 14 0 q 7 -8 14 0'),
    path('M 470 150 q 6 -7 12 0 q 6 -7 12 0'),
    path('M 864 350 q 6 -7 12 0 q 6 -7 12 0'),
    path('M 890 378 q 5 -6 10 0 q 5 -6 10 0'),
  );
  const boats = g({ class: 'layer-boats' }, sailboat(p, stripeColor), rowboat(p), buoys, gulls);

  // 7. The waterfront town on the left.
  const town = [];

  // House 1 — tall teal house with gable, chimney smoke and six windows.
  town.push(
    g(
      {},
      rect(28, 380, 140, 238, { fill: '#1f5f6e' }),
      rect(28, 380, 140, 238, { fill: `url(#${p}houseShade)`, opacity: 0.6 }),
      polygon('16,384 98,318 180,384', { fill: '#2a2350', stroke: '#191634', 'stroke-width': 3, 'stroke-linejoin': 'round' }),
      polygon('16,384 98,318 98,394', { fill: '#3a2f63', opacity: 0.55 }),
      rect(124, 336, 18, 34, { fill: '#2a2350' }),
      rect(121, 332, 24, 6, { rx: 2, fill: '#191634' }),
      g({ class: 'smoke' }, wisp(133, 326, 46, '#ffeccb', 0.22), wisp(142, 318, 38, '#ffeccb', 0.14)),
      houseWindow(49, 414, 30, 44, true, `${p}warm`),
      houseWindow(117, 414, 30, 44, false, `${p}warm`),
      houseWindow(49, 474, 30, 44, true, `${p}warm`),
      houseWindow(117, 474, 30, 44, true, `${p}warm`),
      houseWindow(49, 534, 30, 44, false, `${p}warm`),
      houseWindow(117, 534, 30, 44, true, `${p}warm`),
      path('M 84 618 L 84 574 Q 98 554 112 574 L 112 618 Z', { fill: '#3b2a5a', stroke: '#191634', 'stroke-width': 3 }),
      circle(105, 592, 2.4, { fill: COLORS.gold }),
      rect(80, 612, 36, 6, { rx: 2, fill: '#2a2350' }),
    ),
  );

  // House 2 — coral gabled townhouse; the flower box under its middle window is a difference.
  const flowerBox = muted('window-flowerbox')
    ? ''
    : g(
        {},
        rect(238, 507, 44, 14, { rx: 2.5, fill: '#2f6b4f', stroke: '#1c1838', 'stroke-width': 2.2 }),
        rect(242, 510, 36, 3.4, { rx: 1.5, fill: '#4a8f68', opacity: 0.7 }),
        blossoms(rand, 260, 503, 20, 9, [COLORS.coral, '#ffb3a7', COLORS.gold], [3.2, 4.8]),
        leaf(247, 508, 13, 4.5, -55, { fill: '#3e8f66' }),
        leaf(273, 508, 13, 4.5, -125, { fill: '#3e8f66' }),
      );
  town.push(
    g(
      {},
      rect(168, 360, 184, 258, { fill: '#c2584f' }),
      rect(168, 360, 184, 258, { fill: `url(#${p}houseShade)`, opacity: 0.35 }),
      polygon('156,364 260,292 364,364', { fill: '#2a2350', stroke: '#191634', 'stroke-width': 3, 'stroke-linejoin': 'round' }),
      polygon('156,364 260,292 260,376', { fill: '#3a2f63', opacity: 0.5 }),
      rect(208, 318, 16, 32, { fill: '#2a2350' }),
      rect(205, 314, 22, 6, { rx: 2, fill: '#191634' }),
      rect(190, 360, 140, 5, { fill: '#8a3c44', opacity: 0.75 }),
      houseWindow(198, 402, 36, 44, true, `${p}warm`),
      houseWindow(242, 402, 36, 44, true, `${p}warm`),
      houseWindow(286, 402, 36, 44, false, `${p}warm`),
      houseWindow(198, 462, 36, 44, false, `${p}warm`),
      houseWindow(242, 462, 36, 44, true, `${p}warm`),
      houseWindow(286, 462, 36, 44, true, `${p}warm`),
      flowerBox,
      houseWindow(198, 534, 36, 44, true, `${p}warm`),
      houseWindow(242, 534, 36, 44, true, `${p}warm`),
      houseWindow(286, 534, 36, 44, false, `${p}warm`),
      rect(232, 590, 56, 28, { fill: '#3b2a5a', stroke: '#191634', 'stroke-width': 3 }),
      rect(228, 584, 64, 7, { rx: 2, fill: '#2a2350' }),
    ),
  );

  // House 3 — cream shop with a striped awning, fish sign and wide lit window.
  const awnings = [];
  for (let i = 0; i < 6; i += 1) {
    const x = 356 + i * 19;
    awnings.push(polygon(`${x},448 ${x + 19},448 ${x + 23},474 ${x + 4},474`, { fill: i % 2 === 0 ? '#e8675a' : '#f7ead0' }));
  }
  town.push(
    g(
      {},
      rect(352, 408, 122, 210, { fill: '#ecd7a2' }),
      rect(352, 408, 122, 210, { fill: `url(#${p}houseShade)`, opacity: 0.28 }),
      rect(346, 398, 134, 16, { rx: 3, fill: '#6b3b58', stroke: '#191634', 'stroke-width': 2.5 }),
      rect(374, 416, 78, 24, { rx: 4, fill: '#28454d', stroke: '#132b31', 'stroke-width': 2.5 }),
      ellipse(409, 428, 12, 5.5, { fill: COLORS.gold }),
      polygon('420,428 428,423 428,433', { fill: COLORS.gold }),
      circle(404, 427, 1.5, { fill: '#132b31' }),
      awnings,
      rect(356, 474, 114, 4, { rx: 2, fill: '#b98a5e' }),
      circle(392, 498, 42, { fill: `url(#${p}warm)`, opacity: 0.7 }),
      rect(368, 482, 90, 86, { rx: 3, fill: '#ffd992', stroke: '#1c1838', 'stroke-width': 3 }),
      line(413, 482, 413, 568, { stroke: '#1c1838', 'stroke-width': 2.6 }),
      line(368, 526, 458, 526, { stroke: '#1c1838', 'stroke-width': 2.6 }),
      rect(376, 514, 28, 8, { rx: 2, fill: '#b96a4a', opacity: 0.8 }),
      rect(422, 506, 28, 16, { rx: 2, fill: '#8a5a3c', opacity: 0.75 }),
      rect(376, 550, 28, 16, { rx: 2, fill: '#8a5a3c', opacity: 0.7 }),
      rect(422, 546, 28, 20, { rx: 2, fill: '#b96a4a', opacity: 0.75 }),
      rect(364, 568, 98, 6, { rx: 2, fill: '#3a2a44' }),
      rect(352, 596, 122, 22, { fill: '#d9c089' }),
      bunting(),
    ),
  );

  // House 4 — narrow purple tower with arched windows and a pyramid roof.
  const towerWindows = [362, 422, 482, 542].map((y, i) =>
    archedWindow(498, y, 34, 44, i !== 1, `${p}warm`),
  );
  town.push(
    g(
      {},
      rect(474, 332, 82, 286, { fill: '#5b3c7c' }),
      rect(474, 332, 82, 286, { fill: `url(#${p}houseShade)`, opacity: 0.45 }),
      polygon('464,334 515,278 566,334', { fill: '#2a2350', stroke: '#191634', 'stroke-width': 3, 'stroke-linejoin': 'round' }),
      polygon('464,334 515,278 515,344', { fill: '#3a2f63', opacity: 0.55 }),
      rect(468, 332, 94, 6, { rx: 2, fill: '#8a5fa8', opacity: 0.6 }),
      towerWindows,
      rect(474, 598, 82, 20, { fill: '#472f63' }),
    ),
  );

  const townGroup = g({ class: 'layer-town' }, town);

  // 8. Lantern string over the town.
  const lanterns = lanternString(p, muted('lantern-glow'));

  // 9. Quay and its foreground props (including the cat difference).
  const quayLayer = quay(muted, p);

  return (
    defs +
    sky +
    clouds +
    hills +
    sea +
    headland +
    boats +
    townGroup +
    lanterns +
    quayLayer +
    plateFinish(p, W, H)
  );
}
