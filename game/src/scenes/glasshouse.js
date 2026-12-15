// Plate II — The Glasshouse. A sunlit Victorian conservatory: iron mullions, a stained-glass rose
// window, tiered plant shelves, a koi pond and a resident parrot. Eight differences.

import { VIEW } from '../config.js';
import { circle, ellipse, g, line, linearGradient, path, polygon, radialGradient, rect, sceneDefs, plateFinish } from '../svg.js';
import { blossoms, chain, leaf, splitLeaf } from '../paint.js';
import { mulberry32 } from '../random.js';

const W = VIEW.width;
const H = VIEW.height;

export const seed = 202;

/** Plate II differences, all with canonical hit circles inside the viewBox. */
export const diffs = [
  { id: 'rose-pane', cx: 557, cy: 94, r: 48, name: 'a stained-glass pane', hint: 'the rose window' },
  { id: 'butterfly-wings', cx: 255, cy: 215, r: 46, name: 'a butterfly in the glass', hint: 'the air on the left' },
  { id: 'fern-blossoms', cx: 806, cy: 200, r: 42, name: 'blossoms on the hanging fern', hint: 'the hanging pot on the right' },
  { id: 'cactus-flower', cx: 120, cy: 404, r: 40, name: 'a flower on the cactus', hint: 'the cactus on the shelf' },
  { id: 'koi-color', cx: 450, cy: 675, r: 50, name: 'a koi fish in the pond', hint: 'the koi pond' },
  { id: 'watering-can', cx: 836, cy: 630, r: 62, name: 'the watering can', hint: 'the floor on the right' },
  { id: 'parrot', cx: 706, cy: 380, r: 46, name: 'a parrot on the branch', hint: 'the indoor tree' },
  { id: 'floor-tile', cx: 725, cy: 685, r: 38, name: 'a floor tile', hint: 'the tiled floor' },
];

/** Annular sector path used for the stained-glass rose window. */
function annularSector(cx, cy, r0, r1, a0deg, a1deg) {
  const a0 = (a0deg * Math.PI) / 180;
  const a1 = (a1deg * Math.PI) / 180;
  const point = (r, a) => `${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${point(r1, a0)} A ${r1} ${r1} 0 ${large} 1 ${point(r1, a1)} L ${point(r0, a1)} A ${r0} ${r0} 0 ${large} 0 ${point(r0, a0)} Z`;
}

/** The stained-glass rose window; one sector (upper-right) is the difference. */
function roseWindow(muted) {
  const cx = 500;
  const cy = 118;
  const palette = ['#f0b94a', muted ? '#5aa9d6' : '#ee6c5f', '#7fc99a', '#f4e3bd', '#f0b94a', '#ee6c5f', '#7fc99a', '#5aa9d6'];
  const sectors = palette.map((fill, i) => {
    const start = -90 + i * 45 + 2.2;
    const end = -90 + (i + 1) * 45 - 2.2;
    return path(annularSector(cx, cy, 23, 95, start, end), { fill, stroke: '#2f4b45', 'stroke-width': 1.6 });
  });
  const bolts = [];
  for (let i = 0; i < 8; i += 1) {
    const a = ((i * 45 - 90 + 22.5) * Math.PI) / 180;
    bolts.push(circle(cx + Math.cos(a) * 101, cy + Math.sin(a) * 101, 2.2, { fill: '#2f4b45' }));
  }
  return g(
    { class: 'rose-window' },
    circle(cx, cy, 111, { fill: '#fbf3df', stroke: '#2f4b45', 'stroke-width': 8 }),
    circle(cx, cy, 99, { fill: '#f7efd8', stroke: '#6f9a8a', 'stroke-width': 2 }),
    sectors,
    circle(cx, cy, 23, { fill: '#f0b94a', stroke: '#2f4b45', 'stroke-width': 4 }),
    circle(cx, cy, 9, { fill: '#2f4b45' }),
    bolts,
  );
}

/** Warm terracotta pot: top wider than base, sitting with its base at baseY. */
function clayPot(cx, baseY, topW, bottomW, height, fill = '#cf6a4a', rimW = 8) {
  const topY = baseY - height;
  return g(
    {},
    polygon(`${cx - bottomW / 2},${baseY} ${cx + bottomW / 2},${baseY} ${cx + topW / 2},${topY} ${cx - topW / 2},${topY}`, {
      fill, stroke: '#8c3f2c', 'stroke-width': 2.8, 'stroke-linejoin': 'round',
    }),
    rect(cx - topW / 2 - 4, topY - rimW / 2, topW + 8, rimW, { rx: 3, fill: '#e07a52', stroke: '#8c3f2c', 'stroke-width': 2.4 }),
    path(`M ${cx - topW / 2 + 5} ${topY + 10} L ${cx - topW / 2 + 8} ${baseY - 6}`, { stroke: '#f0a078', 'stroke-width': 3, opacity: 0.5, 'stroke-linecap': 'round' }),
  );
}

/** Butterfly with four wings; wing hue is the difference. */
function butterfly(wing, spot) {
  const wingPath = (dir) => `M 0 0 C ${dir * 6} -22 ${dir * 30} -28 ${dir * 32} -12 C ${dir * 33} -2 ${dir * 16} 4 0 2 Z`;
  const lowerPath = (dir) => `M 0 3 C ${dir * 12} 4 ${dir * 26} 10 ${dir * 22} 22 C ${dir * 16} 30 ${dir * 4} 20 0 8 Z`;
  return g(
    { class: 'butterfly' },
    path(wingPath(-1), { fill: wing, stroke: '#2f3a45', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }),
    path(wingPath(1), { fill: wing, stroke: '#2f3a45', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }),
    path(lowerPath(-1), { fill: wing, stroke: '#2f3a45', 'stroke-width': 2.2, 'stroke-linejoin': 'round', opacity: 0.92 }),
    path(lowerPath(1), { fill: wing, stroke: '#2f3a45', 'stroke-width': 2.2, 'stroke-linejoin': 'round', opacity: 0.92 }),
    circle(-19, -12, 4.2, { fill: spot }),
    circle(19, -12, 4.2, { fill: spot }),
    circle(-13, 13, 3, { fill: spot }),
    circle(13, 13, 3, { fill: spot }),
    ellipse(0, 4, 3.2, 12, { fill: '#2f3a45' }),
    path('M -2 -8 Q -8 -20 -12 -22', { fill: 'none', stroke: '#2f3a45', 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
    path('M 2 -8 Q 8 -20 12 -22', { fill: 'none', stroke: '#2f3a45', 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
    circle(-12, -22, 1.8, { fill: '#2f3a45' }),
    circle(12, -22, 1.8, { fill: '#2f3a45' }),
  );
}

/** A small koi seen from above, facing +x before rotation. */
function koi(cx, cy, angle, scale, color, patch) {
  return g(
    { transform: `translate(${cx} ${cy}) rotate(${angle}) scale(${scale})` },
    path('M -32 0 Q -42 -8 -48 -3 Q -44 3 -49 11 Q -38 9 -31 4 Z', { fill: color, opacity: 0.85 }),
    path('M -30 0 C -14 -13 14 -14 30 -2 C 18 10 -10 12 -30 0 Z', { fill: color, stroke: '#1f4f58', 'stroke-width': 1.6 }),
    path('M 4 -10 Q 2 0 6 10', { fill: 'none', stroke: patch, 'stroke-width': 5, opacity: 0.92 }),
    path('M -6 -8 Q -14 -17 -22 -13', { fill: 'none', stroke: color, 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
    path('M -6 8 Q -14 16 -22 12', { fill: 'none', stroke: color, 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
    circle(22, -3, 1.9, { fill: '#16262c' }),
    path('M 30 -1 Q 35 2 39 -1', { fill: 'none', stroke: '#1f4f58', 'stroke-width': 1.4 }),
  );
}

/** The emerald parrot with a coral head; its presence is the difference. */
function parrot() {
  return g(
    { class: 'parrot' },
    path('M 0 10 L -9 46 L -1 39 L 4 48 L 7 12 Z', { fill: '#1f6b52', stroke: '#173f35', 'stroke-width': 2, 'stroke-linejoin': 'round' }),
    path('M 0 -10 C 14 -8 18 8 12 20 C 6 26 -8 24 -13 14 C -18 4 -14 -10 0 -10 Z', { fill: '#2e8b6a', stroke: '#173f35', 'stroke-width': 2.2 }),
    path('M 2 -2 C 12 2 12 14 4 20 C 0 12 -2 4 2 -2 Z', { fill: '#3ea27a', stroke: '#173f35', 'stroke-width': 1.6 }),
    circle(2, -20, 12, { fill: '#ee6c5f', stroke: '#173f35', 'stroke-width': 2.2 }),
    circle(8, -19, 5, { fill: '#fff3d6' }),
    circle(9.5, -20, 1.8, { fill: '#1c1838' }),
    path('M 13 -23 Q 26 -21 22 -12 Q 15 -14 12 -16 Z', { fill: '#f0b94a', stroke: '#173f35', 'stroke-width': 2, 'stroke-linejoin': 'round' }),
    path('M -6 -29 Q -2 -38 4 -32 Q 0 -30 2 -27', { fill: '#f0b94a', stroke: '#173f35', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }),
    line(0, 24, 0, 31, { stroke: '#173f35', 'stroke-width': 2.2 }),
    line(-6, 24, -6, 30, { stroke: '#173f35', 'stroke-width': 2.2 }),
  );
}

/** The watering can; body hue is the difference. */
function wateringCan(body, dark, light) {
  return g(
    { class: 'watering-can' },
    ellipse(840, 670, 44, 8, { fill: '#2b1f14', opacity: 0.22 }),
    // Spout and rose.
    path('M 816 642 L 791 617 L 798 607 L 830 630 Z', { fill: dark }),
    path('M 818 638 L 798 618', { stroke: light, 'stroke-width': 3, opacity: 0.5, 'stroke-linecap': 'round' }),
    ellipse(791, 612, 7.5, 13, { fill: light, stroke: dark, 'stroke-width': 2.4, transform: 'rotate(38 791 612)' }),
    circle(788, 610, 1.4, { fill: dark }),
    circle(794, 607, 1.4, { fill: dark }),
    circle(792, 615, 1.4, { fill: dark }),
    // Body.
    rect(812, 610, 56, 54, { rx: 8, fill: body, stroke: dark, 'stroke-width': 3 }),
    rect(818, 616, 44, 7, { rx: 3.5, fill: light, opacity: 0.55 }),
    line(820, 646, 862, 646, { stroke: dark, 'stroke-width': 2.4, opacity: 0.5 }),
    line(820, 654, 862, 654, { stroke: dark, 'stroke-width': 2.4, opacity: 0.35 }),
    // Top handle and back handle.
    path('M 822 610 Q 826 588 850 591 Q 864 595 866 610', { fill: 'none', stroke: dark, 'stroke-width': 6, 'stroke-linecap': 'round' }),
    path('M 822 610 Q 826 588 850 591 Q 864 595 866 610', { fill: 'none', stroke: light, 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: 0.6 }),
    path('M 868 620 Q 890 632 868 654', { fill: 'none', stroke: dark, 'stroke-width': 6, 'stroke-linecap': 'round' }),
    path('M 868 620 Q 890 632 868 654', { fill: 'none', stroke: light, 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: 0.55 }),
  );
}

/** Render the plate. `changed` is a Set of diff ids that differ from Plate A. */
export function renderScene(panelKey, changed) {
  const p = panelKey;
  const muted = (id) => changed.has(id);
  const rand = mulberry32(seed);

  const defs = [
    sceneDefs(p, { grain: '#26381f' }),
    linearGradient(`${p}sky`, [
      [0, '#fdf7e4'], [0.42, '#eef1d8'], [0.78, '#cfe4c6'], [1, '#b9d7b0'],
    ], { x1: 0, y1: 0, x2: 0, y2: 1 }),
    linearGradient(`${p}shine`, [[0, '#fffdf2', 0.55], [1, '#fffdf2', 0]], { x1: 0, y1: 0, x2: 0.3, y2: 1 }),
    linearGradient(`${p}beam`, [[0, '#fff8dc', 0.42], [1, '#fff8dc', 0]], { x1: 0.8, y1: 0, x2: 0.2, y2: 1 }),
    radialGradient(`${p}pond`, [[0, '#93ddd0'], [0.55, '#46aaa1'], [1, '#1f6b73']], { cx: '44%', cy: '38%', r: '70%' }),
    radialGradient(`${p}sun`, [[0, '#fff3c4', 0.85], [0.5, '#ffeab0', 0.35], [1, '#ffeab0', 0]]),
    radialGradient(`${p}potShade`, [[0, '#2b1f14', 0.22], [1, '#2b1f14', 0]]),
  ].join('');

  // 1. Warm glasshouse light and the garden outside the glass.
  const backdrop = g(
    { class: 'layer-backdrop' },
    rect(0, 0, W, H, { fill: `url(#${p}sky)` }),
    ellipse(650, 120, 320, 250, { fill: `url(#${p}sun)` }),
    // Distant garden silhouettes seen through the glass.
    path('M 0 470 Q 110 350 230 430 Q 320 360 420 452 Q 520 380 640 448 Q 760 360 880 440 Q 950 400 1000 436 L 1000 640 L 0 640 Z', { fill: '#a9cfa6', opacity: 0.75 }),
    path('M 0 520 Q 140 420 280 500 Q 420 430 560 510 Q 720 430 860 508 Q 940 470 1000 500 L 1000 640 L 0 640 Z', { fill: '#88bd92', opacity: 0.7 }),
    path('M 120 640 L 138 470 Q 120 420 160 400 Q 200 420 182 470 L 200 640 Z', { fill: '#6aa77e', opacity: 0.5 }),
    path('M 840 640 L 824 460 Q 850 410 880 440 Q 900 480 884 640 Z', { fill: '#6aa77e', opacity: 0.5 }),
    // Soft glass panes with alternating tints.
    g(
      { opacity: 0.5 },
      rect(0, 0, 125, 155, { fill: '#ffffff', opacity: 0.35 }),
      rect(250, 155, 125, 155, { fill: '#bfe6d0', opacity: 0.4 }),
      rect(500, 310, 125, 155, { fill: '#fbe7b8', opacity: 0.35 }),
      rect(750, 0, 125, 155, { fill: '#bfe6d0', opacity: 0.35 }),
      rect(875, 310, 125, 155, { fill: '#ffffff', opacity: 0.3 }),
    ),
  );

  // 2. Iron mullions and transoms of the glass wall.
  const mullions = [];
  for (let x = 125; x < 1000; x += 125) {
    mullions.push(line(x, 0, x, 640, { stroke: '#2f4b45', 'stroke-width': 7 }));
    mullions.push(line(x + 4, 0, x + 4, 640, { stroke: '#7fb09c', 'stroke-width': 1.6, opacity: 0.5 }));
  }
  for (const y of [155, 310, 465]) {
    mullions.push(line(0, y, 1000, y, { stroke: '#2f4b45', 'stroke-width': 7 }));
    mullions.push(line(0, y + 4, 1000, y + 4, { stroke: '#7fb09c', 'stroke-width': 1.6, opacity: 0.5 }));
  }
  const grid = g({ class: 'layer-mullions' }, mullions);

  // 3. Rose window at the top centre.
  const rose = roseWindow(muted('rose-pane'));

  // 4. Hanging pots, chains and trailing greenery.
  const hanging = [];
  // Left fern pot at (92, 132).
  hanging.push(
    g(
      {},
      chain(92, 0, 104, '#7a6a52'),
      chain(112, 0, 104, '#7a6a52'),
      path('M 84 104 L 120 104 L 114 146 L 90 146 Z', { fill: '#cf6a4a', stroke: '#8c3f2c', 'stroke-width': 2.6, 'stroke-linejoin': 'round' }),
      rect(80, 100, 44, 9, { rx: 3, fill: '#e07a52', stroke: '#8c3f2c', 'stroke-width': 2.2 }),
      leaf(94, 112, 52, 9, -128, { fill: '#2e8b6a' }),
      leaf(98, 114, 58, 10, -92, { fill: '#3ea27a' }),
      leaf(102, 112, 54, 9, -58, { fill: '#2e8b6a' }),
      leaf(96, 122, 50, 8, -150, { fill: '#256f55' }),
      leaf(104, 124, 48, 8, -32, { fill: '#256f55' }),
      path('M 108 144 Q 120 174 106 204', { fill: 'none', stroke: '#3e8f6a', 'stroke-width': 3, 'stroke-linecap': 'round' }),
      leaf(113, 164, 20, 6, 35, { fill: '#3ea27a' }),
      leaf(114, 186, 20, 6, 145, { fill: '#2e8b6a' }),
    ),
  );
  // Right hanging pot at (800, 142) with trailing vines; its orange blossoms are the difference.
  const fernBlossoms = muted('fern-blossoms')
    ? ''
    : g(
        {},
        blossoms(rand, 806, 200, 22, 10, ['#ff9f5a', '#ffd166', '#ff7a6b'], [3.6, 5.2]),
        leaf(792, 212, 16, 5, 140, { fill: '#3e8f66' }),
        leaf(820, 214, 16, 5, 40, { fill: '#3e8f66' }),
      );
  hanging.push(
    g(
      {},
      chain(786, 0, 112, '#7a6a52'),
      chain(814, 0, 112, '#7a6a52'),
      path('M 772 112 L 828 112 L 820 164 L 780 164 Z', { fill: '#cf6a4a', stroke: '#8c3f2c', 'stroke-width': 2.8, 'stroke-linejoin': 'round' }),
      rect(766, 108, 68, 10, { rx: 3.5, fill: '#e07a52', stroke: '#8c3f2c', 'stroke-width': 2.4 }),
      leaf(790, 122, 46, 9, 118, { fill: '#2e8b6a' }),
      leaf(810, 122, 50, 9, 62, { fill: '#3ea27a' }),
      leaf(800, 126, 44, 8, 90, { fill: '#256f55' }),
      path('M 786 162 Q 770 196 784 244', { fill: 'none', stroke: '#2e8b6a', 'stroke-width': 3.2, 'stroke-linecap': 'round' }),
      path('M 804 164 Q 812 204 798 250', { fill: 'none', stroke: '#3e8f6a', 'stroke-width': 3, 'stroke-linecap': 'round' }),
      path('M 818 162 Q 834 190 824 226', { fill: 'none', stroke: '#2e8b6a', 'stroke-width': 2.8, 'stroke-linecap': 'round' }),
      leaf(778, 196, 22, 6.5, 150, { fill: '#3ea27a' }),
      leaf(790, 226, 22, 6.5, 30, { fill: '#2e8b6a' }),
      leaf(806, 210, 22, 6.5, 60, { fill: '#3ea27a' }),
      leaf(802, 238, 20, 6, 140, { fill: '#256f55' }),
      leaf(828, 190, 20, 6, 20, { fill: '#2e8b6a' }),
      fernBlossoms,
    ),
  );
  // Small ivy pot near the right edge.
  hanging.push(
    g(
      {},
      chain(948, 0, 96, '#7a6a52'),
      path('M 934 96 L 962 96 L 958 128 L 938 128 Z', { fill: '#c9613f', stroke: '#8c3f2c', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }),
      rect(930, 92, 36, 8, { rx: 3, fill: '#e07a52', stroke: '#8c3f2c', 'stroke-width': 2 }),
      path('M 944 126 Q 932 160 946 192 Q 954 210 944 232', { fill: 'none', stroke: '#3e8f6a', 'stroke-width': 3, 'stroke-linecap': 'round' }),
      leaf(940, 146, 20, 6, 140, { fill: '#3ea27a' }),
      leaf(948, 168, 20, 6, 30, { fill: '#2e8b6a' }),
      leaf(942, 196, 20, 6, 150, { fill: '#2e8b6a' }),
      leaf(946, 218, 18, 5.5, 40, { fill: '#3ea27a' }),
    ),
  );
  // Trailing vine from the top-left corner.
  hanging.push(
    g(
      {},
      path('M 26 0 Q 16 70 44 122 Q 58 160 42 206', { fill: 'none', stroke: '#2e8b6a', 'stroke-width': 3.4, 'stroke-linecap': 'round' }),
      leaf(22, 46, 22, 6.5, 150, { fill: '#3ea27a' }),
      leaf(34, 86, 22, 6.5, 30, { fill: '#2e8b6a' }),
      leaf(46, 128, 22, 6.5, 140, { fill: '#256f55' }),
      leaf(46, 172, 20, 6, 50, { fill: '#2e8b6a' }),
    ),
  );
  const hangingGroup = g({ class: 'layer-hanging' }, hanging);

  // 5. Floor band and the checker-tiled right area.
  const floor = [];
  floor.push(rect(0, 630, W, 120, { fill: '#e3d2b0' }));
  floor.push(line(0, 660, 1000, 660, { stroke: '#c9b692', 'stroke-width': 2, opacity: 0.7 }));
  floor.push(line(0, 700, 610, 700, { stroke: '#c9b692', 'stroke-width': 2, opacity: 0.5 }));
  // Left flagstone hints under the plant stand.
  floor.push(rect(18, 668, 120, 54, { rx: 8, fill: '#d7c29c', opacity: 0.7 }));
  floor.push(rect(150, 684, 110, 46, { rx: 8, fill: '#d7c29c', opacity: 0.6 }));
  // Right checker tiles: 8 x 2 grid of 50px squares from (600, 660).
  floor.push(rect(600, 660, 400, 90, { fill: '#f0e2c4', stroke: '#b99774', 'stroke-width': 3 }));
  const tileDiffFill = muted('floor-tile') ? '#f0b94a' : '#4a9d94';
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const x = 600 + col * 50;
      const y = 660 + row * 50;
      const h = row === 1 ? 40 : 50;
      let fill = '#f0e2c4';
      if ((row + col) % 2 === 0) fill = '#cf7350';
      if (row === 0 && col === 2) fill = tileDiffFill;
      floor.push(rect(x, y, 50, h, { fill, stroke: '#b99774', 'stroke-width': 2 }));
    }
  }
  floor.push(ellipse(500, 648, 210, 20, { fill: '#2b1f14', opacity: 0.12 }));
  const floorGroup = g({ class: 'layer-floor' }, floor);

  // 6. Left plant stand with its flowers and the cactus-flower difference.
  const stand = [];
  stand.push(rect(42, 450, 10, 200, { fill: '#7a4e34', stroke: '#5d3a26', 'stroke-width': 2 }));
  stand.push(rect(272, 450, 10, 200, { fill: '#7a4e34', stroke: '#5d3a26', 'stroke-width': 2 }));
  for (const [y, wide] of [[448, 260], [518, 260], [588, 260]]) {
    stand.push(rect(32, y, wide, 11, { rx: 3, fill: '#a86b47', stroke: '#6d432b', 'stroke-width': 2.6 }));
    stand.push(line(38, y + 3, 286, y + 3, { stroke: '#d29a6b', 'stroke-width': 2.4, opacity: 0.75 }));
  }
  // Top shelf: big monstera in a pot.
  stand.push(
    g(
      {},
      splitLeaf(96, 392, 128, 40, -140, { fill: '#236f57' }),
      splitLeaf(96, 392, 138, 42, -108, { fill: '#2e8b6a' }),
      splitLeaf(96, 392, 132, 40, -74, { fill: '#1f6b52' }),
      splitLeaf(96, 392, 112, 34, -42, { fill: '#3ea27a' }),
      splitLeaf(96, 392, 104, 32, -164, { fill: '#3ea27a' }),
      path('M 96 394 L 96 372', { stroke: '#1f5b45', 'stroke-width': 5, 'stroke-linecap': 'round' }),
      clayPot(96, 448, 58, 40, 52),
    ),
  );
  // Top shelf right: snake plant pot.
  stand.push(
    g(
      {},
      leaf(214, 416, 54, 6.5, -104, { fill: '#2f8b6a' }),
      leaf(218, 416, 60, 7, -88, { fill: '#3ea27a' }),
      leaf(222, 416, 48, 6.5, -70, { fill: '#256f55' }),
      leaf(210, 416, 42, 6, -122, { fill: '#3ea27a' }),
      leaf(226, 416, 40, 6, -52, { fill: '#2f8b6a' }),
      clayPot(218, 448, 40, 30, 34),
    ),
  );
  // Middle shelf: the cactus with the optional blossom.
  const cactusBlossom = muted('cactus-flower')
    ? ''
    : g(
        {},
        circle(120, 404, 5, { fill: '#ff8fa3', stroke: '#c95c74', 'stroke-width': 1.2 }),
        circle(113, 407, 4.4, { fill: '#ff9fb1', stroke: '#c95c74', 'stroke-width': 1.2 }),
        circle(127, 407, 4.4, { fill: '#ff9fb1', stroke: '#c95c74', 'stroke-width': 1.2 }),
        circle(115, 398, 4.4, { fill: '#ffb3c2', stroke: '#c95c74', 'stroke-width': 1.2 }),
        circle(125, 398, 4.4, { fill: '#ffb3c2', stroke: '#c95c74', 'stroke-width': 1.2 }),
        circle(120, 403, 3.4, { fill: '#ffd166' }),
      );
  stand.push(
    g(
      {},
      // Cactus arms first, body over them.
      path('M 108 448 Q 90 448 90 430 L 90 420', { fill: 'none', stroke: '#2f6b4b', 'stroke-width': 13, 'stroke-linecap': 'round' }),
      path('M 108 448 Q 90 448 90 430 L 90 420', { fill: 'none', stroke: '#4c9a6e', 'stroke-width': 9.5, 'stroke-linecap': 'round' }),
      path('M 132 436 Q 150 436 150 420 L 150 410', { fill: 'none', stroke: '#2f6b4b', 'stroke-width': 13, 'stroke-linecap': 'round' }),
      path('M 132 436 Q 150 436 150 420 L 150 410', { fill: 'none', stroke: '#4c9a6e', 'stroke-width': 9.5, 'stroke-linecap': 'round' }),
      rect(107, 412, 26, 62, { rx: 13, fill: '#4c9a6e', stroke: '#2f6b4b', 'stroke-width': 2.6 }),
      line(115, 420, 115, 466, { stroke: '#2f6b4b', 'stroke-width': 1.6, opacity: 0.55 }),
      line(125, 420, 125, 466, { stroke: '#2f6b4b', 'stroke-width': 1.6, opacity: 0.55 }),
      circle(96, 424, 1.2, { fill: '#fff3d6' }),
      circle(144, 416, 1.2, { fill: '#fff3d6' }),
      cactusBlossom,
      clayPot(120, 518, 50, 36, 42),
    ),
  );
  // Middle shelf right: daisies.
  stand.push(
    g(
      {},
      path('M 224 484 Q 220 464 216 456', { fill: 'none', stroke: '#3e8f6a', 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
      path('M 226 484 Q 230 462 236 452', { fill: 'none', stroke: '#3e8f6a', 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
      path('M 225 484 Q 226 472 226 464', { fill: 'none', stroke: '#2e8b6a', 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
      g({ transform: 'translate(216 454)' },
        circle(0, 0, 7.5, { fill: '#fff8e8', stroke: '#d9c9a8', 'stroke-width': 1.2 }),
        circle(0, 0, 3.4, { fill: '#f0b94a' })),
      g({ transform: 'translate(237 450)' },
        circle(0, 0, 7.5, { fill: '#fff8e8', stroke: '#d9c9a8', 'stroke-width': 1.2 }),
        circle(0, 0, 3.4, { fill: '#f0b94a' })),
      g({ transform: 'translate(226 462)' },
        circle(0, 0, 6.5, { fill: '#ffd6dd', stroke: '#d9a3ad', 'stroke-width': 1.2 }),
        circle(0, 0, 3, { fill: '#f0b94a' })),
      clayPot(224, 518, 36, 28, 32),
    ),
  );
  // Bottom shelf: fern bowl and a small bloom pot.
  stand.push(
    g(
      {},
      leaf(96, 540, 70, 12, -150, { fill: '#2e8b6a' }),
      leaf(96, 540, 76, 12, -120, { fill: '#3ea27a' }),
      leaf(96, 540, 72, 12, -90, { fill: '#256f55' }),
      leaf(96, 540, 74, 12, -60, { fill: '#3ea27a' }),
      leaf(96, 540, 64, 11, -30, { fill: '#2e8b6a' }),
      path('M 80 548 Q 70 578 82 606', { fill: 'none', stroke: '#2e8b6a', 'stroke-width': 3, 'stroke-linecap': 'round' }),
      leaf(76, 574, 20, 6, 150, { fill: '#3ea27a' }),
      leaf(80, 596, 18, 5.5, 40, { fill: '#256f55' }),
      clayPot(96, 588, 72, 52, 48),
    ),
  );
  stand.push(
    g(
      {},
      path('M 224 544 Q 218 526 214 520', { fill: 'none', stroke: '#3e8f6a', 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
      path('M 226 544 Q 228 524 236 516', { fill: 'none', stroke: '#2e8b6a', 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
      circle(214, 518, 8, { fill: '#ee6c5f', stroke: '#b9453c', 'stroke-width': 1.4 }),
      circle(214, 518, 3.2, { fill: '#ffd166' }),
      circle(236, 514, 8, { fill: '#ff9fb1', stroke: '#c95c74', 'stroke-width': 1.4 }),
      circle(236, 514, 3.2, { fill: '#ffd166' }),
      clayPot(224, 588, 42, 32, 36),
    ),
  );
  stand.push(ellipse(158, 654, 130, 14, { fill: `url(#${p}potShade)` }));
  // Small stack of spare clay pots on the floor beside the stand.
  const sparePots = g(
    {},
    polygon('236,742 282,742 278,716 240,716', { fill: '#cf6a4a', stroke: '#8c3f2c', 'stroke-width': 2.6 }),
    rect(232, 712, 54, 8, { rx: 3, fill: '#e07a52', stroke: '#8c3f2c', 'stroke-width': 2.2 }),
    polygon('244,712 276,712 273,692 247,692', { fill: '#c9613f', stroke: '#8c3f2c', 'stroke-width': 2.4 }),
    rect(240, 688, 40, 7, { rx: 3, fill: '#e07a52', stroke: '#8c3f2c', 'stroke-width': 2 }),
  );
  const standGroup = g({ class: 'layer-stand' }, stand, sparePots);

  // 7. Tall urn plant behind the pond.
  const urnPlant = g(
    { class: 'layer-urn' },
    splitLeaf(360, 566, 140, 36, -150, { fill: '#256f55' }),
    splitLeaf(360, 566, 152, 38, -118, { fill: '#2e8b6a' }),
    splitLeaf(360, 566, 146, 38, -86, { fill: '#1f6b52' }),
    splitLeaf(360, 566, 136, 34, -54, { fill: '#3ea27a' }),
    splitLeaf(360, 566, 120, 32, -26, { fill: '#2e8b6a' }),
    path('M 360 568 L 360 542', { stroke: '#1f5b45', 'stroke-width': 6, 'stroke-linecap': 'round' }),
    path('M 332 570 L 388 570 L 396 610 Q 360 622 324 610 Z', { fill: '#d9c9a8', stroke: '#a8956f', 'stroke-width': 3 }),
    rect(324, 560, 72, 12, { rx: 4, fill: '#e8dcc0', stroke: '#a8956f', 'stroke-width': 2.6 }),
  );

  // 8. The koi pond with rim stones, lily pads and three fish.
  const rimStones = [];
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2;
    rimStones.push(ellipse(500 + Math.cos(a) * 192, 674 + Math.sin(a) * 60, 20, 11, {
      fill: i % 2 === 0 ? '#d3c4a3' : '#c6b591', stroke: '#a8956f', 'stroke-width': 1.8,
    }));
  }
  const lily = (cx, cy, rx, rot) => g(
    { transform: `rotate(${rot} ${cx} ${cy})` },
    path(`M ${cx - rx} ${cy} A ${rx} ${rx * 0.42} 0 1 1 ${cx + rx} ${cy} L ${cx + rx * 0.28} ${cy} Z`, { fill: '#3ea27a', stroke: '#1f6b52', 'stroke-width': 2 }),
    path(`M ${cx - rx * 0.5} ${cy - rx * 0.18} Q ${cx} ${cy - rx * 0.32} ${cx + rx * 0.5} ${cy - rx * 0.1}`, { fill: 'none', stroke: '#7fc99a', 'stroke-width': 1.6, opacity: 0.8 }),
  );
  const lotus = g(
    {},
    ellipse(616, 650, 20, 7, { fill: '#3ea27a', stroke: '#1f6b52', 'stroke-width': 2 }),
    path('M 616 648 Q 600 640 602 630 Q 612 634 616 646 Z', { fill: '#ff9fb1', stroke: '#c95c74', 'stroke-width': 1.2 }),
    path('M 616 648 Q 632 640 630 630 Q 620 634 616 646 Z', { fill: '#ffb3c2', stroke: '#c95c74', 'stroke-width': 1.2 }),
    path('M 616 648 Q 610 632 616 622 Q 622 632 616 648 Z', { fill: '#ffc3cf', stroke: '#c95c74', 'stroke-width': 1.2 }),
    circle(616, 644, 3, { fill: '#ffd166' }),
  );
  const koiColor = muted('koi-color') ? '#ffc93c' : '#ff6b57';
  const pond = g(
    { class: 'layer-pond' },
    rimStones,
    ellipse(500, 674, 196, 62, { fill: '#d9c9a8', stroke: '#a8956f', 'stroke-width': 4 }),
    ellipse(500, 674, 178, 51, { fill: `url(#${p}pond)`, stroke: '#1f6b73', 'stroke-width': 3.5 }),
    ellipse(468, 660, 96, 20, { fill: '#ffffff', opacity: 0.12 }),
    path('M 366 668 Q 420 650 474 662', { fill: 'none', stroke: '#ffffff', 'stroke-width': 2.4, opacity: 0.3, 'stroke-linecap': 'round' }),
    path('M 520 702 Q 580 708 640 692', { fill: 'none', stroke: '#ffffff', 'stroke-width': 2.4, opacity: 0.25, 'stroke-linecap': 'round' }),
    path('M 444 640 Q 480 632 520 640', { fill: 'none', stroke: '#ffffff', 'stroke-width': 2, opacity: 0.22, 'stroke-linecap': 'round' }),
    lily(392, 700, 30, -8),
    lily(560, 650, 24, 6),
    lotus,
    koi(450, 675, -8, 1, koiColor, '#fff3d6'),
    koi(556, 674, 16, 0.8, '#fff3e0', '#ff8a5c'),
    koi(512, 704, 172, 0.68, '#2f3a4a', '#ffd166'),
  );

  // 9. Indoor tree with branch and the parrot.
  const tree = g(
    { class: 'layer-tree' },
    ellipse(936, 646, 56, 10, { fill: '#2b1f14', opacity: 0.2 }),
    clayPot(936, 642, 68, 48, 68),
    path('M 936 574 Q 932 486 866 432 Q 794 400 742 402 L 704 402', { fill: 'none', stroke: '#8a5a3c', 'stroke-width': 11, 'stroke-linecap': 'round' }),
    path('M 930 572 Q 926 490 864 438 Q 796 406 744 406', { fill: 'none', stroke: '#b07a52', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.6 }),
    path('M 872 436 Q 900 392 918 354', { fill: 'none', stroke: '#8a5a3c', 'stroke-width': 7, 'stroke-linecap': 'round' }),
    leaf(870, 430, 58, 16, -140, { fill: '#2e8b6a' }),
    leaf(884, 448, 54, 15, 150, { fill: '#256f55' }),
    leaf(836, 416, 58, 16, -104, { fill: '#3ea27a' }),
    leaf(792, 402, 52, 15, 118, { fill: '#2e8b6a' }),
    leaf(758, 402, 44, 13, 42, { fill: '#3ea27a' }),
    leaf(908, 380, 50, 14, -72, { fill: '#256f55' }),
    leaf(918, 352, 46, 13, -100, { fill: '#2e8b6a' }),
    leaf(846, 448, 44, 12, 160, { fill: '#3ea27a' }),
    muted('parrot') ? '' : g({ transform: 'translate(704 374)' }, parrot()),
  );

  // 10. Watering can on the right floor: hue is the difference.
  const canColors = muted('watering-can')
    ? { body: '#6aa884', dark: '#3c6b4f', light: '#a9d6b8' }
    : { body: '#d97a4a', dark: '#8c3f2c', light: '#f2b183' };
  const can = wateringCan(canColors.body, canColors.dark, canColors.light);

  // 11. Butterfly in the air, upper left: wing hue is the difference.
  const butterflyWing = muted('butterfly-wings') ? '#6f8fe8' : '#ff8a5c';
  const butterflySpot = muted('butterfly-wings') ? '#fff3d6' : '#fff3d6';
  const butterflyGroup = g({ transform: 'translate(255 215)' }, butterfly(butterflyWing, butterflySpot));

  // 12. Light shafts and glass glare brushed over the room.
  const light = g(
    { class: 'layer-light', 'pointer-events': 'none' },
    polygon('690,0 830,0 560,640 380,640', { fill: `url(#${p}beam)`, opacity: 0.5 }),
    polygon('860,0 940,0 730,640 630,640', { fill: `url(#${p}beam)`, opacity: 0.35 }),
    polygon('60,0 150,0 40,330 -30,330', { fill: '#ffffff', opacity: 0.16 }),
  );

  return (
    defs +
    backdrop +
    grid +
    rose +
    hangingGroup +
    floorGroup +
    standGroup +
    urnPlant +
    pond +
    tree +
    can +
    butterflyGroup +
    light +
    plateFinish(p, W, H)
  );
}
