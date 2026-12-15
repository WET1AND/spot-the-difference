// Tiny SVG string builders. Every plate is generated as markup from plain data, so the two
// panels differ only where a diff id says they should, and the output is deterministic.

const VOID = new Set(['path', 'circle', 'ellipse', 'rect', 'line', 'polygon', 'polyline', 'use', 'stop']);

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

/** Escape text used inside attribute values or text nodes. */
export function esc(value) {
  return String(value).replace(/[&<>"]/g, (ch) => ESCAPES[ch]);
}

/** Build one SVG element with attributes and optional inner markup. */
export function el(tag, attrs = {}, inner = '') {
  let out = `<${tag}`;
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    out += value === true ? ` ${key}` : ` ${key}="${esc(value)}"`;
  }
  if (inner === '' && VOID.has(tag)) return `${out}/>`;
  return `${out}>${inner}</${tag}>`;
}

/** Group helper: attrs plus any number of children (arrays are flattened). */
export function g(attrs = {}, ...children) {
  return el('g', attrs, children.flat(Infinity).join(''));
}

export function path(d, attrs = {}) {
  return el('path', { d, ...attrs });
}

export function circle(cx, cy, r, attrs = {}) {
  return el('circle', { cx, cy, r, ...attrs });
}

export function ellipse(cx, cy, rx, ry, attrs = {}) {
  return el('ellipse', { cx, cy, rx, ry, ...attrs });
}

export function rect(x, y, width, height, attrs = {}) {
  return el('rect', { x, y, width, height, ...attrs });
}

export function line(x1, y1, x2, y2, attrs = {}) {
  return el('line', { x1, y1, x2, y2, ...attrs });
}

export function polygon(points, attrs = {}) {
  return el('polygon', { points, ...attrs });
}

export function text(x, y, content, attrs = {}) {
  return el('text', { x, y, ...attrs }, esc(content));
}

/** Linear gradient definition. Stops are [offset, color, opacity?] triples. */
export function linearGradient(id, stops, attrs = {}) {
  const body = stops
    .map(([offset, color, opacity]) =>
      el('stop', { offset, 'stop-color': color, 'stop-opacity': opacity === undefined ? 1 : opacity }),
    )
    .join('');
  return el('linearGradient', { id, ...attrs }, body);
}

/** Radial gradient definition. Stops are [offset, color, opacity?] triples. */
export function radialGradient(id, stops, attrs = {}) {
  const body = stops
    .map(([offset, color, opacity]) =>
      el('stop', { offset, 'stop-color': color, 'stop-opacity': opacity === undefined ? 1 : opacity }),
    )
    .join('');
  return el('radialGradient', { id, ...attrs }, body);
}

/** Shared assets every plate draws on top of its art: paper grain, vignette, frame shade. */
export function sceneDefs(prefix, options = {}) {
  const grain = options.grain ?? '#0c0a1c';
  const spots = [
    circle(3, 4, 0.9, { fill: grain, opacity: 0.55 }),
    circle(9, 11, 0.7, { fill: grain, opacity: 0.4 }),
    circle(14, 3, 0.6, { fill: grain, opacity: 0.35 }),
    circle(6, 15, 0.8, { fill: grain, opacity: 0.3 }),
  ].join('');
  return (
    el('pattern', { id: `${prefix}paper`, width: 18, height: 18, patternUnits: 'userSpaceOnUse' }, spots) +
    radialGradient(
      `${prefix}vignette`,
      [
        [0.55, '#05040f', 0],
        [0.86, '#05040f', 0.16],
        [1, '#05040f', 0.44],
      ],
      { cx: '50%', cy: '48%', r: '72%' },
    )
  );
}

/** Full-bleed overlays that unify the plate style: paper grain and a soft vignette. */
export function plateFinish(prefix, width, height) {
  return g(
    { class: 'finish', 'pointer-events': 'none' },
    rect(0, 0, width, height, { fill: `url(#${prefix}paper)`, opacity: 0.5 }),
    rect(0, 0, width, height, { fill: `url(#${prefix}vignette)` }),
  );
}
