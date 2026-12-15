// Shared vector motifs used across the plates: sparkles, star fields, gears, leaves, steam and
// paper-grain helpers. Keeping them here lets each plate file focus on its own composition.

import { circle, ellipse, g, line, path, polygon, rect } from './svg.js';
import { int, pick, range } from './random.js';

/** A four-point sparkle centred at (x, y). */
export function sparkle(x, y, size, attrs = {}) {
  const s = size;
  const d = `M ${x} ${y - s} Q ${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q ${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q ${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q ${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s} Z`;
  return path(d, attrs);
}

/** A six-point asterisk burst. */
export function astroid(x, y, size, attrs = {}) {
  const spokes = [];
  for (let i = 0; i < 3; i += 1) {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    spokes.push(
      line(
        x - Math.cos(a) * size,
        y - Math.sin(a) * size,
        x + Math.cos(a) * size,
        y + Math.sin(a) * size,
        { 'stroke-linecap': 'round' },
      ),
    );
  }
  return g({ stroke: attrs.stroke ?? '#fff', 'stroke-width': attrs['stroke-width'] ?? 2, opacity: attrs.opacity ?? 0.8 }, spokes);
}

/**
 * Scatter `count` stars inside the rectangle, skipping any keep-out circle (diff hit zones).
 * Each star is a plain circle or an occasional sparkle for texture.
 */
export function starField(rand, { x, y, width, height, count, fill = '#fff3c9', minR = 0.9, maxR = 2.4, minOpacity = 0.35, maxOpacity = 0.95, avoid = [], sparkles = 0.15 }) {
  const out = [];
  let guard = 0;
  while (out.length < count && guard < count * 12) {
    guard += 1;
    const sx = range(rand, x, x + width);
    const sy = range(rand, y, y + height);
    if (avoid.some((spot) => Math.hypot(sx - spot.cx, sy - spot.cy) < spot.r + 12)) continue;
    const r = range(rand, minR, maxR);
    const opacity = range(rand, minOpacity, maxOpacity).toFixed(2);
    if (rand() < sparkles) {
      out.push(sparkle(sx, sy, r * 3.1, { fill, opacity }));
    } else {
      out.push(circle(sx.toFixed(1), sy.toFixed(1), r.toFixed(2), { fill, opacity }));
    }
  }
  return out.join('');
}

/** Soft translucent cloud bank made of overlapping ellipses. */
export function cloudBank(x, y, width, height, fill, opacity = 0.35) {
  const puffs = [
    ellipse(x + width * 0.22, y + height * 0.62, width * 0.22, height * 0.38),
    ellipse(x + width * 0.46, y + height * 0.45, width * 0.26, height * 0.5),
    ellipse(x + width * 0.7, y + height * 0.6, width * 0.24, height * 0.42),
    ellipse(x + width * 0.5, y + height * 0.78, width * 0.44, height * 0.3),
  ];
  return g({ fill, opacity }, puffs);
}

/** A sturdy cog: alternating tooth/root radii, plus hub and spokes. */
export function gear(cx, cy, radius, teeth, attrs = {}) {
  const depth = attrs.depth ?? radius * 0.18;
  const root = radius - depth;
  const points = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i += 1) {
    const a = i * step;
    const outer = [
      [a + step * 0.08, radius],
      [a + step * 0.42, radius],
    ];
    const inner = [
      [a + step * 0.5, root],
      [a + step * 0.92, root],
    ];
    for (const [angle, r] of [...outer, ...inner]) {
      points.push(`${(cx + Math.cos(angle) * r).toFixed(2)},${(cy + Math.sin(angle) * r).toFixed(2)}`);
    }
  }
  const body = polygon(points.join(' '), { fill: attrs.fill ?? '#c98f3f', stroke: attrs.stroke ?? '#8a5a24', 'stroke-width': attrs['stroke-width'] ?? 2.5, 'stroke-linejoin': 'round' });
  const hole = circle(cx, cy, radius * 0.22, { fill: attrs.hole ?? '#2a1f30', stroke: attrs.stroke ?? '#8a5a24', 'stroke-width': 1.5 });
  const spokes = [];
  for (let i = 0; i < 4; i += 1) {
    const a = (Math.PI / 2) * i + Math.PI / 4;
    spokes.push(
      line(
        cx + Math.cos(a) * radius * 0.2,
        cy + Math.sin(a) * radius * 0.2,
        cx + Math.cos(a) * root * 0.86,
        cy + Math.sin(a) * root * 0.86,
        { stroke: attrs.stroke ?? '#8a5a24', 'stroke-width': Math.max(2, radius * 0.07), 'stroke-linecap': 'round', opacity: 0.7 },
      ),
    );
  }
  const ring = circle(cx, cy, root * 0.68, { fill: 'none', stroke: attrs.stroke ?? '#8a5a24', 'stroke-width': 1.5, opacity: 0.45 });
  return g(attrs.class ? { class: attrs.class } : {}, body, ring, spokes, hole);
}

/** A pointed leaf growing along +x from (x, y), rotated by angle degrees. */
export function leaf(x, y, length, width, angle, attrs = {}) {
  const d = `M 0 0 Q ${length * 0.45} ${-width} ${length} 0 Q ${length * 0.45} ${width} 0 0 Z`;
  return g({ transform: `translate(${x} ${y}) rotate(${angle})` }, path(d, { fill: attrs.fill ?? '#2f8b6a', ...attrs }));
}

/** A split monstera-style leaf with soft lobes. */
export function splitLeaf(x, y, length, width, angle, attrs = {}) {
  const fill = attrs.fill ?? '#2f8b6a';
  const d = `M 0 0 C ${length * 0.18} ${-width} ${length * 0.62} ${-width * 1.05} ${length} 0 C ${length * 0.62} ${width * 1.05} ${length * 0.18} ${width} 0 0 Z`;
  const cuts = [0.32, 0.54, 0.74].map((t) =>
    path(`M ${length * t} ${-width * 0.16} L ${length * (t - 0.08)} ${-width * 0.62}`, { stroke: attrs.vein ?? '#1b5b45', 'stroke-width': Math.max(2, width * 0.08), fill: 'none', 'stroke-linecap': 'round' }),
  );
  const cutsLow = [0.32, 0.54, 0.74].map((t) =>
    path(`M ${length * t} ${width * 0.16} L ${length * (t - 0.08)} ${width * 0.62}`, { stroke: attrs.vein ?? '#1b5b45', 'stroke-width': Math.max(2, width * 0.08), fill: 'none', 'stroke-linecap': 'round' }),
  );
  const mid = line(2, 0, length * 0.92, 0, { stroke: attrs.vein ?? '#1b5b45', 'stroke-width': Math.max(1.5, width * 0.05), fill: 'none', opacity: 0.7 });
  return g(
    { transform: `translate(${x} ${y}) rotate(${angle})` },
    path(d, { fill }),
    ...cuts,
    ...cutsLow,
    mid,
  );
}

/** Hanging chain of small links. */
export function chain(x, y1, y2, color = '#7a6a52', link = 7) {
  const links = [];
  for (let y = y1; y < y2 - link; y += link) {
    links.push(ellipse(x, y + link * 0.5, 2.2, link * 0.52, { fill: 'none', stroke: color, 'stroke-width': 1.8 }));
  }
  return g({}, links);
}

/** Small curling steam or smoke wisp starting at (x, y). */
export function wisp(x, y, height, color = '#ffffff', opacity = 0.28) {
  const d = `M ${x} ${y} c -9 ${-height * 0.25} 9 ${-height * 0.45} 0 ${-height * 0.7} c -8 ${-height * 0.2} 6 ${-height * 0.35} 2 ${-height * 0.55}`;
  return path(d, { fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-linecap': 'round', opacity });
}

/** Rounded-rectangle crate with plank lines. */
export function crate(x, y, w, h, base = '#9a5a3c', dark = '#6e3c28', light = '#d18a5e') {
  const planks = [0.28, 0.56, 0.84].map((t) =>
    line(x + 4, y + h * t, x + w - 4, y + h * t, { stroke: dark, 'stroke-width': 2, opacity: 0.65 }),
  );
  return g(
    {},
    rect(x, y, w, h, { rx: 4, fill: base, stroke: dark, 'stroke-width': 2.5 }),
    rect(x + 4, y + 4, w - 8, 5, { rx: 2, fill: light, opacity: 0.55 }),
    ...planks,
    line(x + w * 0.22, y + 4, x + w * 0.22, y + h - 4, { stroke: dark, 'stroke-width': 5, opacity: 0.5 }),
    line(x + w * 0.78, y + 4, x + w * 0.78, y + h - 4, { stroke: dark, 'stroke-width': 5, opacity: 0.5 }),
  );
}

/** Random leafy bush blob made of overlapping circles (deterministic). */
export function bush(rand, x, y, spread, count, colors) {
  const blobs = [];
  for (let i = 0; i < count; i += 1) {
    const bx = x + range(rand, -spread, spread);
    const by = y + range(rand, -spread * 0.45, spread * 0.3);
    const r = range(rand, spread * 0.28, spread * 0.56);
    blobs.push(circle(bx.toFixed(1), by.toFixed(1), r.toFixed(1), { fill: pick(rand, colors), opacity: 0.95 }));
  }
  return g({}, blobs);
}

/** Generate a count of small blossom dots around (cx, cy) inside radius spread. */
export function blossoms(rand, cx, cy, spread, count, colors, radius = [2.6, 4.2]) {
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const a = rand() * Math.PI * 2;
    const d = range(rand, spread * 0.15, spread);
    out.push(circle((cx + Math.cos(a) * d).toFixed(1), (cy + Math.sin(a) * d * 0.8).toFixed(1), int(rand, radius[0], radius[1]), { fill: pick(rand, colors) }));
  }
  return g({}, out);
}
