// Draws simple henna line-art pictures as SVG, so the sample designs look like real henna
// and work with the AI try-on (it needs dark lines on a light background).
// Portrait layout like the back of a hand: fingers at the top, wrist at the bottom.

const W = 600;
const H = 900;
const INK = '#4a2511';

// Where things sit on the picture
const PALM = { x: 300, y: 560 };
const FINGERS = [
  { x: 165, top: 210, base: 430 }, // index
  { x: 250, top: 110, base: 400 }, // middle
  { x: 340, top: 140, base: 405 }, // ring
  { x: 425, top: 250, base: 440 }, // little
];
const WRIST_Y = 800;

const f = (n) => Math.round(n * 10) / 10;
const polar = (cx, cy, r, angle) => [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];

const circle = (cx, cy, r, fill = false, width = 4) =>
  `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" ${
    fill ? `fill="${INK}"` : `fill="none" stroke="${INK}" stroke-width="${width}"`
  }/>`;

const path = (d, width = 4) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${width}" stroke-linecap="round"/>`;

// A ring of pointed petals around a centre
function petalRing(cx, cy, inner, outer, count, width = 4, turn = 0) {
  let d = '';
  for (let i = 0; i < count; i++) {
    const a = turn + (i / count) * Math.PI * 2;
    const half = Math.PI / count;
    const [x1, y1] = polar(cx, cy, inner, a - half);
    const [x2, y2] = polar(cx, cy, inner, a + half);
    const [tx, ty] = polar(cx, cy, outer, a);
    const [c1x, c1y] = polar(cx, cy, outer * 0.85, a - half * 0.9);
    const [c2x, c2y] = polar(cx, cy, outer * 0.85, a + half * 0.9);
    d += `M${f(x1)} ${f(y1)} Q${f(c1x)} ${f(c1y)} ${f(tx)} ${f(ty)} Q${f(c2x)} ${f(c2y)} ${f(x2)} ${f(y2)} `;
  }
  return path(d, width);
}

function dotRing(cx, cy, r, count, size) {
  let out = '';
  for (let i = 0; i < count; i++) {
    const [x, y] = polar(cx, cy, r, (i / count) * Math.PI * 2);
    out += circle(x, y, size, true);
  }
  return out;
}

// A layered mandala
function mandala(cx, cy, size, layers = 3) {
  let out = circle(cx, cy, size * 0.12, true) + circle(cx, cy, size * 0.2);
  let r = size * 0.2;
  for (let i = 0; i < layers; i++) {
    const next = r + size * (0.8 / layers);
    const count = 8 + i * 4;
    out += petalRing(cx, cy, r, next, count, 4, i % 2 ? Math.PI / count : 0);
    out += circle(cx, cy, next * 0.96, false, 3);
    r = next;
  }
  return out + dotRing(cx, cy, r + 14, 16 + layers * 4, 4);
}

// A five-petal flower
const flower = (cx, cy, size) =>
  petalRing(cx, cy, size * 0.25, size, 5, 4) + circle(cx, cy, size * 0.2, true);

// A leaf pointing in a direction (angle in radians)
function leaf(x, y, length, angle) {
  const [tx, ty] = polar(x, y, length, angle);
  const [ax, ay] = polar(x, y, length * 0.6, angle - 0.5);
  const [bx, by] = polar(x, y, length * 0.6, angle + 0.5);
  return path(
    `M${f(x)} ${f(y)} Q${f(ax)} ${f(ay)} ${f(tx)} ${f(ty)} Q${f(bx)} ${f(by)} ${f(x)} ${f(y)} ` +
      `M${f(x)} ${f(y)} L${f((x + tx) / 2)} ${f((y + ty) / 2)}`,
    3
  );
}

// A wavy vine up a finger, with leaves on alternating sides and a dot at the tip
function fingerVine(finger, leaves = 4) {
  const { x, top, base } = finger;
  const step = (base - top) / leaves;
  let d = `M${x} ${base}`;
  let out = '';
  for (let i = 0; i < leaves; i++) {
    const y = base - step * (i + 1);
    const side = i % 2 ? -1 : 1;
    d += ` Q${x + side * 14} ${f(y + step / 2)} ${x} ${f(y)}`;
    out += leaf(x, y + step / 2, 22, -Math.PI / 2 + side * 1.1);
  }
  return path(d) + out + circle(x, top - 14, 9, true);
}

// A band across the wrist with scallops and dots
function cuff(y, scallops = 9) {
  const x0 = 130;
  const x1 = 470;
  const step = (x1 - x0) / scallops;
  let d = `M${x0} ${y}`;
  for (let i = 0; i < scallops; i++) d += ` q${f(step / 2)} 28 ${f(step)} 0`;
  let out =
    path(`M${x0} ${y} L${x1} ${y}`) + path(`M${x0} ${y - 16} L${x1} ${y - 16}`, 3) + path(d);
  for (let i = 0; i < scallops; i++) out += circle(x0 + step * (i + 0.5), y + 22, 4, true);
  return out;
}

// A paisley (mango) shape
function paisley(cx, cy, s, angle) {
  const outline = path(
    `M0 ${s} C${-s} ${s * 0.6} ${-s * 0.9} ${-s * 0.6} 0 ${-s * 0.7} ` +
      `C${s * 0.7} ${-s * 0.75} ${s * 0.9} 0 ${s * 0.3} ${s * 0.2} ` +
      `C0 ${s * 0.3} ${s * 0.25} ${-s * 0.2} ${s * 0.5} ${-s * 0.1}`
  );
  return (
    `<g transform="translate(${cx} ${cy}) rotate(${angle})">` +
    outline +
    circle(-s * 0.1, s * 0.1, s * 0.3) +
    circle(-s * 0.1, s * 0.1, s * 0.1, true) +
    '</g>'
  );
}

const crescent = (cx, cy, r) =>
  path(
    `M${cx} ${cy - r} A${r} ${r} 0 1 0 ${cx} ${cy + r} A${r * 0.75} ${r * 0.75} 0 1 1 ${cx} ${cy - r}`,
    5
  );

// A flowing trail from the wrist to the index finger, with flowers along it
function diagonalTrail(flowers = 3) {
  const p0 = { x: 430, y: 780 };
  const p1 = { x: 520, y: 560 };
  const p2 = { x: 120, y: 520 };
  const p3 = { x: FINGERS[0].x, y: FINGERS[0].base };
  const bezier = (t, a, b, c, d) =>
    (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d;

  let out = path(`M${p0.x} ${p0.y} C${p1.x} ${p1.y} ${p2.x} ${p2.y} ${p3.x} ${p3.y}`, 5);
  for (let i = 1; i <= flowers; i++) {
    const t = i / (flowers + 1);
    out += flower(bezier(t, p0.x, p1.x, p2.x, p3.x), bezier(t, p0.y, p1.y, p2.y, p3.y), 38 - i * 4);
  }
  return out + fingerVine(FINGERS[0], 4);
}

const fingertipCaps = () =>
  FINGERS.map(
    (g) =>
      circle(g.x, g.top + 8, 24, true) +
      path(`M${g.x - 26} ${g.top + 46} L${g.x + 26} ${g.top + 46}`)
  ).join('');

const allFingers = (leaves) => FINGERS.map((g) => fingerVine(g, leaves)).join('');

// One composition per sample design. Any other title gets a mandala.
const COMPOSITIONS = {
  'Royal Bridal Mandala': () =>
    mandala(PALM.x, PALM.y, 170, 4) + allFingers(5) + cuff(WRIST_Y) + cuff(WRIST_Y + 60, 11),
  'Bridal Peacock': () =>
    mandala(PALM.x, PALM.y + 20, 120, 3) +
    paisley(190, 470, 60, -30) +
    paisley(410, 470, 60, 30) +
    allFingers(4) +
    cuff(WRIST_Y),
  'Khaleeji Floral Cuff': () =>
    flower(PALM.x, PALM.y + 60, 110) +
    flower(190, 640, 45) +
    flower(410, 640, 45) +
    cuff(WRIST_Y) +
    cuff(WRIST_Y - 70, 7),
  'Gulf Fingertip Dots': () =>
    fingertipCaps() + dotRing(PALM.x, PALM.y, 60, 12, 6) + circle(PALM.x, PALM.y, 14, true),
  'Rose Vine Trail': () => diagonalTrail(4),
  'Jasmine Wrist Band': () =>
    [160, 230, 300, 370, 440].map((x) => flower(x, WRIST_Y - 30, 30)).join('') +
    path(`M130 ${WRIST_Y + 15} L470 ${WRIST_Y + 15}`),
  'Tiny Crescent': () => crescent(PALM.x, PALM.y, 60) + dotRing(PALM.x + 10, PALM.y, 95, 9, 4),
  'Single Leaf Line': () =>
    fingerVine(FINGERS[1], 6) +
    path(`M${FINGERS[1].x} ${FINGERS[1].base} L${FINGERS[1].x} ${PALM.y + 40}`) +
    leaf(FINGERS[1].x, PALM.y + 40, 40, Math.PI / 2),
  'Flowing Arabic Side Hand': () => diagonalTrail(3) + paisley(400, 640, 45, 20),
  'Arabic Back Hand Classic': () => flower(PALM.x, PALM.y, 90) + diagonalTrail(2) + cuff(WRIST_Y),
};

export function hennaSvg(title) {
  const draw = COMPOSITIONS[title] ?? (() => mandala(PALM.x, PALM.y, 150, 3));
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<rect width="${W}" height="${H}" fill="#fffaf3"/>${draw()}</svg>`
  );
}
