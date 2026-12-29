// Everything that is drawn. All shapes are made in code; there are no image files.
import { T, axeAt, slideAt, crocAt, snapAt, ventAt, cloudAt, BOLT, crushAt, CRUSH } from './sim.js';
import { bossBox } from './boss.js';
import { theme } from './themes.js';
const TAU = Math.PI * 2, INK = '#3a1420';
export const mood = { gore: true };
const flesh = () => mood.gore ? '#d3182b' : '#fff6e2', fleshIn = () => mood.gore ? '#ff6f6f' : '#ffe3b0', bone = '#fff3d6';

export const ell = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(rx, .1), Math.max(ry, .1), r, 0, TAU); };
const fs = (c, f, s = INK, w = 3) => { if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); } };
const poly = (c, p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
const line = (c, x1, y1, x2, y2, w, col) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const limb = (c, x1, y1, x2, y2, w, col) => { line(c, x1, y1, x2, y2, w + 5, INK); line(c, x1, y1, x2, y2, w, col); };
const rnd = s => { let v = s; return () => (v = (v * 16807 + 11) % 2147483647) / 2147483647; };

/* ---------- The cast ---------- */
// fur, limb (arms and legs), light (belly and patches), scarf; the rest is in ears(), face() and tail()
export const CAST = {
  bix: { name: 'Bix', kind: 'red panda', fur: '#f2702b', limb: '#7c2b1f', belly: '#7c2b1f', light: '#fff1d8', scarf: '#22b8c9', sig: 'reattach', can: 'Jumps twice.', how: 'Puts the head back on. Backwards.' },
  hamlet: { name: 'Hamlet', kind: 'pig', fur: '#ff9fb2', limb: '#e87490', belly: '#ffc4cf', light: '#ffc4cf', scarf: '#4d7bff', sig: 'bbq', can: 'Belly flop: squashes even spiky ones.', how: 'Always ends up as lunch.' },
  nugget: { name: 'Nugget', kind: 'chicken', fur: '#fffaf0', limb: '#ff9b1f', belly: '#ffe9c2', light: '#fff', scarf: '#8a4fff', sig: 'dash', can: 'Hold jump to glide.', how: 'Runs around headless. Then dinner.' },
  sheldon: { name: 'Sheldon', kind: 'turtle', fur: '#8ccf4d', limb: '#6cb033', belly: '#f3e6a2', light: '#c4e888', scarf: '#ff5a3c', sig: 'undies', can: 'The shell takes the first hit.', how: 'Then it is boxer shorts.' },
  gravy: { name: 'Gravy', kind: 'cat', fur: '#8a8fa8', limb: '#5d6280', belly: '#e9ebf5', light: '#e9ebf5', scarf: '#ffc21f', sig: 'nine', can: 'Runs faster.', how: 'Has nine lives. Uses them all at once.' },
  hopkins: { name: 'Hopkins', kind: 'bunny', fur: '#c9a27c', limb: '#a87f5b', belly: '#fff3e2', light: '#fff3e2', scarf: '#ff4f9a', sig: 'legs', can: 'Jumps higher.', how: 'The legs leave without the rest.' },
};
export const hero = { id: 'bix', char: false };
const CHAR = { fur: '#2b2226', limb: '#1d171a', belly: '#2b2226', light: '#3a3034', scarf: '#3a3034' };
const S = () => hero.char ? CHAR : CAST[hero.id];
export function eyes(c, look, t, x1 = -3, x2 = 13, y = -2) {
  for (const [x, r] of [[x1, 8], [x2, 7.4]]) {
    const ink = hero.char ? '#fff' : INK;
    if (look === 'x') { line(c, x - 5, y - 5, x + 5, y + 5, 3.4, ink); line(c, x + 5, y - 5, x - 5, y + 5, 3.4, ink); continue; }
    if (look === 'happy') { c.beginPath(); c.arc(x, y + 3, 6, Math.PI * 1.1, Math.PI * 1.9); fs(c, null, ink, 3.4); continue; }
    if (look === 'sleepy') { ell(c, x, y, r, 10); fs(c, '#fff', INK, 2.4); ell(c, x + 1, y + 5, 3.4, 3); fs(c, '#1d0d18', null); c.save(); ell(c, x, y, r + .4, 10.4); c.clip(); c.fillStyle = S().fur; c.fillRect(x - 12, y - 12, 24, 14); c.restore(); line(c, x - r, y + 2, x + r, y + 2, 2.4, INK); continue; }
    if (look !== 'wide' && t % 3.1 < .12) { line(c, x - 6, y, x + 6, y, 3, ink); continue; }
    const g = look === 'wide' ? 1.25 : 1;
    ell(c, x, y, r * g, 10 * g); fs(c, '#fff', INK, 2.4);
    ell(c, x + (look === 'wide' ? 0 : 2), y + 1, look === 'wide' ? 2.2 : 4.4, look === 'wide' ? 2.6 : 6); fs(c, '#1d0d18', null);
    if (look !== 'wide') { ell(c, x + 3.4, y - 2, 1.7, 2.1); fs(c, '#fff', null); }
  }
}
function ears(c, t) {
  const s = S();
  switch (hero.id) {
    case 'bix': for (const k of [-1, 1]) { ell(c, k * 17 + 1, -17, 9, 10, k * .5); fs(c, s.fur); ell(c, k * 17 + 1, -16, 5, 6, k * .5); fs(c, s.light, null); } break;
    case 'hamlet': for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 7, -17); c.quadraticCurveTo(k * 15, -34, k * 25, -27); c.quadraticCurveTo(k * 31, -15, k * 21, -8); c.closePath(); fs(c, s.limb); } break;
    case 'nugget': for (const [x, y, r] of [[-7, -23, 6], [2, -27, 7.5], [11, -23, 6]]) { ell(c, x, y, r, r * 1.25); fs(c, hero.char ? s.fur : '#e8253c'); } break;
    case 'gravy': for (const k of [-1, 1]) { poly(c, [[k * 5, -17], [k * 21, -36], [k * 25, -7]]); fs(c, s.fur); poly(c, [[k * 11, -18], [k * 19.5, -29], [k * 21, -13]]); fs(c, hero.char ? s.fur : '#ff9fb2', null); } break;
    case 'hopkins': for (const k of [-1, 1]) { c.save(); c.translate(k * 9, -15); c.rotate(k * .2 + Math.sin(t * 4 + k) * .05); ell(c, 0, -21, 7.5, 23); fs(c, s.fur); ell(c, 0, -20, 3.6, 16); fs(c, hero.char ? s.fur : '#ff9fb2', null); c.restore(); } break;
  }
}
function face(c, look) {
  const id = hero.id, dark = hero.char, open = look === 'wide', dead = look === 'x';
  if (id === 'hamlet') { ell(c, 9, 7, 10.5, 7.5); fs(c, dark ? CHAR.limb : '#ff7f98', INK, 2.4); for (const x of [5.5, 12.5]) { ell(c, x, 7, 1.9, 2.8); fs(c, INK, null); } c.beginPath(); if (open) { ell(c, 8, 18, 4, 3); fs(c, '#7d1226', INK, 2); } else { c.moveTo(1, 16); c.quadraticCurveTo(8, dead ? 13 : 21, 15, 16); fs(c, null, INK, 2.4); } return; }
  if (id === 'nugget') { const o = open ? 6 : dead ? 1 : 2; poly(c, [[1, 6 + o], [12, 18 + o], [17, 6 + o]]); fs(c, dark ? CHAR.limb : '#ff8a12', INK, 2.4); poly(c, [[-1, 7], [10, 1], [25, 8], [10, 10]]); fs(c, dark ? CHAR.limb : '#ffae2b', INK, 2.4); ell(c, 5, 18, 4, 5.5); fs(c, dark ? CHAR.limb : '#e8253c', INK, 2); return; }
  if (id === 'gravy') for (const k of [-1, 1]) for (const y of [7, 11]) line(c, 8 + k * 11, y, 8 + k * 24, y + (y - 9) * 1.6, 1.8, INK);
  if (id !== 'sheldon') { ell(c, 8, 7, 4, 2.9); fs(c, id === 'bix' || dark ? INK : '#ff5f86', id === 'bix' ? null : INK, 1.6); } else for (const x of [6, 11]) { ell(c, x, 7, 1.2, 1.5); fs(c, INK, null); }
  if (open) { ell(c, 8, 15, 5, 5); fs(c, '#7d1226', INK, 2); }
  else if (dead) { c.beginPath(); c.moveTo(1, 15); c.quadraticCurveTo(8, 10, 15, 15); fs(c, null, INK, 2.4); ell(c, 12, 17, 3.5, 5, -.2); fs(c, '#ff7d93', INK, 1.8); }
  else { c.beginPath(); c.moveTo(0, 11); c.quadraticCurveTo(8, 20, 16, 11); c.closePath(); fs(c, '#7d1226', INK, 2.2); if (id !== 'sheldon') { const h = id === 'hopkins' ? 7 : 3.5; c.beginPath(); c.rect(4.5, 12, 7, h); fs(c, '#fff', h > 4 ? INK : null, 1.4); if (h > 4) line(c, 8, 12, 8, 18.5, 1.2, INK); } }
}
export function head(c, look = 'normal', t = 1, cut = false) {
  const s = S(), id = hero.id;
  if (cut) { ell(c, -1, 18, 9, 6); fs(c, flesh(), INK, 2.5); ell(c, -1, 21, 3.5, 3); fs(c, bone, INK, 1.5); }
  ears(c, t); ell(c, 0, 0, id === 'sheldon' ? 23 : 25, 21); fs(c, s.fur);
  c.save(); ell(c, 0, 0, 24, 20); c.clip();
  if (id === 'bix' || id === 'gravy' || id === 'hopkins') { ell(c, 7, 13, 17, 11); fs(c, s.light, null); }
  if (id === 'bix') { ell(c, -19, 7, 8, 7); fs(c, s.light, null); ell(c, -5, -15, 6, 4, -.3); fs(c, s.light, null); ell(c, 13, -15, 5, 4, .3); fs(c, s.light, null); ell(c, -9, 10, 3.5, 9, .5); fs(c, s.limb, null); }
  if (id === 'gravy') { for (const x of [-3, 4, 11]) line(c, x, -22, x, -14, 3.4, s.limb); for (const y of [-2, 5]) line(c, -26, y, -17, y + 1, 3.4, s.limb); }
  if (id === 'sheldon') for (const [x, y] of [[-14, -11], [-8, -16], [-18, -4]]) { ell(c, x, y, 2.8, 2.4); fs(c, s.limb, null); }
  if (!hero.char && id !== 'bix' && id !== 'gravy') { ell(c, -13, 9, 5, 3.4); fs(c, 'rgba(255,80,110,.35)', null); }
  c.restore();
  eyes(c, look, t); face(c, look);
}
export function tail(c, t, run = 0) {
  const s = S(), w = Math.sin(t * 5 + run * .05) * 5, id = hero.id;
  c.lineCap = c.lineJoin = 'round';
  if (id === 'hamlet') { for (const [lw, col] of [[8, INK], [4, s.limb]]) { c.beginPath(); c.moveTo(-12, -14); c.bezierCurveTo(-26, -10, -24, -28 + w, -17, -21); c.bezierCurveTo(-13, -14, -30, -14, -30, -24 + w); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); } return; }
  if (id === 'nugget') { for (const a of [-.5, 0, .5]) { c.save(); c.translate(-11, -16); c.rotate(-.6 + a + w * .02); ell(c, -11, 0, 13, 5.5); fs(c, s.fur, INK, 2.6); c.restore(); } return; }
  if (id === 'hopkins') { ell(c, -15, -12, 8, 8); fs(c, s.light); return; }
  if (id === 'sheldon') { poly(c, [[-10, -9], [-22, -5 + w * .3], [-10, -3]]); fs(c, s.fur); return; }
  if (id === 'gravy') { for (const [lw, col] of [[12, INK], [7, s.fur]]) { c.beginPath(); c.moveTo(-10, -10); c.bezierCurveTo(-30, -6, -24, -30, -32 + w, -44); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); } return; }
  const pts = [[-9, -12], [-22, -12 + w * .3], [-32, -20 + w * .7], [-38, -32 + w]];
  for (const [lw, col] of [[20, INK], [15, s.fur]]) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); }
  for (const [x, y] of [[-20, -12 + w * .3], [-30, -18 + w * .6]]) line(c, x, y - 5, x - 1, y + 5, 5, s.limb);
  ell(c, -38, -33 + w, 6.5, 6.5); fs(c, s.limb, null);
}
export function shell(c, x = -7, y = -18) { const d = hero.char; ell(c, x, y, 16, 19, -.12); fs(c, d ? CHAR.fur : '#a8642e'); ell(c, x - 1, y, 10.5, 13.5, -.12); fs(c, d ? CHAR.light : '#d79245', INK, 2); line(c, x - 11, y, x + 9, y, 2, INK); line(c, x - 1, y - 13, x - 1, y + 13, 2, INK); }
// o: t, run, ground, vy, look, moving, swell, headless, backwards, bare (no shell), arms ('flail'|'up')
export function bix(c, o) {
  const s = S(), { t = 0, run = 0, ground = true, vy = 0, look = 'normal', headless = false, moving = false, swell = 0 } = o;
  const a = moving && ground ? Math.sin(run * .075) : 0, b = -a, bob = moving && ground ? Math.abs(Math.cos(run * .075)) * 3 : Math.sin(t * 3) * .8;
  tail(c, t, run); if (hero.id === 'sheldon' && !o.bare) shell(c, -7, -18 - bob);
  const air = !ground, limbs = s.limb, arms = hero.id === 'nugget' ? s.fur : s.limb;
  const arm = (x, k) => {
    let ax = x + k * 11, ay = -10 + Math.abs(k) * -2;
    if (air) { ax = x + (x < 0 ? -11 : 11); ay = vy < 0 ? -31 : -26; }
    if (o.arms === 'flail') { ax = x + Math.sin(t * 28 + x) * 12; ay = -30 + Math.cos(t * 23 + x) * 10; }
    if (o.arms === 'up') { ax = x * 2; ay = -38 + Math.sin(t * 14 + x) * 4; }
    limb(c, x, -20 - bob, ax, ay - bob, hero.id === 'nugget' ? 9 : 7, arms);
  };
  const leg = (x, k) => air ? limb(c, x, -8, x + (x < 0 ? -5 : 6), vy < 0 ? -1 : -5, 8, limbs) : limb(c, x, -9, x + k * 10, -4 - Math.max(0, -k) * 5, 8, limbs);
  arm(8, a); leg(5, b);
  ell(c, 0, -16 - bob, 14, 14.5); fs(c, s.fur); ell(c, 3.5, -13 - bob, 8, 9); fs(c, s.belly, null);
  if (o.bare) { c.save(); ell(c, 0, -16 - bob, 13, 13.5); c.clip(); c.fillStyle = '#fff'; c.fillRect(-16, -14 - bob, 32, 20); for (const [x, y] of [[-8, -9], [0, -6], [8, -9]]) { ell(c, x, y - bob, 2.4, 2.4); fs(c, '#ff3f6c', null); } line(c, -15, -14 - bob, 15, -14 - bob, 3, INK); c.restore(); }
  leg(-5, a);
  if (headless) {
    ell(c, 0, -30 - bob, 8.5, 4.5); fs(c, flesh(), INK, 2.6); ell(c, 0, -30.5 - bob, 5.5, 2.6); fs(c, fleshIn(), null);
    c.fillStyle = bone; c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.roundRect(-2.6, -37 - bob, 5.2, 7, 2); c.fill(); c.stroke();
  }
  for (const [w, col] of [[9, INK], [5, s.scarf]]) line(c, -9, -27 - bob, -21 - Math.abs(a) * 5, -25 - bob + Math.sin(t * 9) * 4, w, col);
  c.beginPath(); c.moveTo(-10, -28 - bob); c.quadraticCurveTo(0, -21 - bob, 11, -28 - bob); c.strokeStyle = INK; c.lineWidth = 11; c.stroke(); c.strokeStyle = s.scarf; c.lineWidth = 6.5; c.stroke();
  if (!headless) { c.save(); c.translate(1, -45 - bob); const z = 1 + swell; c.translate(0, -swell * 14); c.scale(o.backwards ? -z : z, z); c.rotate(air ? Math.max(-.15, Math.min(.2, vy / 4000)) : a * .04); head(c, look, t); c.restore(); }
  arm(-9, b);
}
// what is left when the lightning lights you up
function skeleton(c, look) {
  c.save(); c.translate(1, -45); ell(c, 0, -2, 20, 17); fs(c, bone); c.beginPath(); c.roundRect(-9, 11, 20, 9, 3); fs(c, bone); for (const x of [-3, 12]) { ell(c, x, -2, 6, 7); fs(c, INK, null); if (look) { ell(c, x, -1, 2.4, 2.4); fs(c, '#fff', null); } } for (const x of [-3, 1, 5]) line(c, x, 13, x, 18, 1.6, INK); c.restore();
  const B = (...q) => limb(c, ...q, 3.5, bone); B(0, -28, 0, -10); for (const y of [-24, -19, -14]) B(-8, y + 1, 8, y); B(-8, -24, -17, -12); B(8, -24, 18, -13); B(0, -10, -7, -1); B(0, -10, 7, -1);
}

/* ---------- Bits that fly off ---------- */
export function piece(c, p, t) {
  c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale((p.face || 1) * (p.s || 1), p.s || 1);
  switch (p.kind) {
    case 'head': head(c, p.age < 1.1 ? 'wide' : 'x', t, true); break;
    case 'body': bix(c, { t: p.stand > 0 ? t : 0, headless: true, arms: p.stand > 0 ? 'flail' : '', moving: p.stagger && p.stand > 0, run: t * 170 }); break;
    case 'whole': bix(c, { t: 0, look: 'x' }); break;
    case 'left': case 'right': {
      const s = p.kind === 'left' ? -1 : 1;
      c.save(); c.beginPath(); c.rect(s < 0 ? -60 : 2, -80, 58, 100); c.clip(); bix(c, { t: 0, look: 'wide' }); c.restore();
      c.beginPath(); c.moveTo(2, -66); c.quadraticCurveTo(2 - s * 7, -45, 2, -25); c.quadraticCurveTo(2 - s * 5, -14, 2, -2); c.closePath(); fs(c, flesh(), INK, 2.5); line(c, 2 - s, -55, 2 - s, -38, 3.5, fleshIn()); line(c, 2 - s, -22, 2 - s, -10, 3, bone); break;
    }
    // cut clean through, but it takes a moment to notice
    case 'slip': {
      const k = Math.max(0, p.age - .85), dx = Math.min(46, k * k * 190), dy = Math.max(0, dx - 20) * 1.1;
      const half = up => { c.beginPath(); up ? c.rect(-70, -130, 140, 103) : c.rect(-70, -27, 140, 60); c.clip(); bix(c, { t: k ? 0 : t, look: p.age < .5 ? 'happy' : k > .5 ? 'x' : 'wide' }); };
      c.save(); half(false); c.restore(); if (k) { ell(c, 0, -27, 12, 4); fs(c, flesh(), INK, 2); }
      c.save(); c.translate(dx, dy); c.rotate(dx * .012); half(true); if (k) { ell(c, 0, -27, 12, 3.5); fs(c, flesh(), INK, 2); } c.restore();
      if (!k && p.age > .4) line(c, -15, -27, 15, -27, 2.5, flesh()); break;
    }
    case 'legs': case 'torso': {
      c.save(); c.beginPath(); p.kind === 'legs' ? c.rect(-70, -17, 140, 40) : c.rect(-70, -130, 140, 113); c.clip();
      bix(c, { t, run: t * 200, moving: p.kind === 'legs', look: p.age > 2.1 ? 'x' : 'wide', arms: p.kind === 'torso' && p.age < 2.1 ? 'up' : '' }); c.restore();
      ell(c, 0, -17, 13, 4); fs(c, flesh(), INK, 2.4); ell(c, 0, -17.5, 5, 2); fs(c, bone, null); break;
    }
    // head back on the neck, wrong way round
    case 'reattach': { const tip = p.age > 2.1; bix(c, { t: tip ? 0 : t, headless: p.age < .95, backwards: true, look: tip ? 'x' : p.age < 1.3 ? 'normal' : 'happy', arms: p.age < .95 ? 'flail' : tip ? '' : 'up' }); break; }
    case 'dash': bix(c, { t, headless: true, arms: 'flail', moving: true, run: t * 420 }); break;
    case 'bare': bix(c, { t, bare: true, look: 'wide', arms: 'up' }); break;
    case 'shell': shell(c, 0, 0); break;
    case 'paper': { const w = Math.cos(p.age * 3.2); c.scale(Math.abs(w) < .12 ? .12 : w, 1); c.rotate(Math.sin(p.age * 2.4) * .35); c.translate(0, 30); c.beginPath(); c.roundRect(-46, -86, 92, 96, 16); fs(c, '#fff', INK, 2); bix(c, { t: 0, look: 'x' }); break; }
    case 'balloon': { const k = Math.max(.15, 1 - p.age / 1.9); c.scale(k * 1.5, k * 1.5); c.translate(0, 30); bix(c, { t, look: 'wide', arms: 'flail', swell: k * .5 }); break; }
    case 'char': { if (p.age > 1.25) { const k = Math.min(1, (p.age - 1.25) * 3); c.beginPath(); c.moveTo(-26 * k - 8, 1); c.quadraticCurveTo(-10, -22 - 30 * (1 - k), 0, -20 - 34 * (1 - k)); c.quadraticCurveTo(10, -22 - 30 * (1 - k), 26 * k + 8, 1); fs(c, '#3a3034'); for (const x of [-6, 8]) { ell(c, x, -12 - 32 * (1 - k), 6, 7); fs(c, '#fff', INK, 2); ell(c, x, -11 - 32 * (1 - k), 2, 2.4); fs(c, '#1d0d18', null); } } else { hero.char = true; bix(c, { t: 0, look: p.age % .5 < .08 ? 'happy' : 'normal' }); hero.char = false; } break; }
    case 'zap': { const on = Math.floor(p.age * 14) % 2; c.translate(Math.sin(p.age * 90) * 3, 0); hero.char = true; if (on) { c.save(); c.globalAlpha = .9; bix(c, { t: 0, look: 'wide', arms: 'up' }); c.restore(); hero.char = false; skeleton(c, 1); } else { hero.char = false; bix(c, { t: 0, look: 'wide', arms: 'up' }); } for (let i = 0; i < 5; i++) { const q = i * 1.256 + on, x = Math.cos(q) * 38, y = -34 + Math.sin(q) * 44; c.beginPath(); c.moveTo(x, y); c.lineTo(x * 1.2 + 6, y * 1.05); c.lineTo(x * 1.25 - 5, y * 1.1 - 6); c.lineTo(x * 1.5, y * 1.15 - 8); c.strokeStyle = '#fff36b'; c.lineWidth = 4; c.stroke(); } break; }
    case 'bones': if (p.age < 1) bix(c, { t: 0, look: 'sleepy' }); else { skeleton(c, 0); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.6; for (const k of [0, 9, 18]) { c.beginPath(); c.moveTo(-40 + k, -2); c.quadraticCurveTo(-18, -30 + k * .4, -18 + k * .2, -62 + k); c.stroke(); } line(c, -40, -2, -18, -62, 1.6, '#fff'); line(c, -40, -2, -12, -28, 1.6, '#fff'); } break;
    case 'ice': { const cr = p.age > 1.5; c.save(); if (p.age < 1.9) { bix(c, { t: 0, look: 'wide', arms: 'up' }); c.globalAlpha = .62; c.beginPath(); c.roundRect(-37, -94, 74, 98, 9); fs(c, '#a9dcf8', null); c.globalAlpha = 1; c.beginPath(); c.roundRect(-37, -94, 74, 98, 9); fs(c, null, '#e8f8ff', 5); c.beginPath(); c.roundRect(-39, -96, 78, 102, 10); fs(c, null, INK, 3); line(c, -26, -80, -26, -50, 6, '#fff'); if (cr) { c.beginPath(); c.moveTo(-30, -70); c.lineTo(-6, -52); c.lineTo(-14, -30); c.lineTo(20, -14); c.moveTo(-6, -52); c.lineTo(26, -66); fs(c, null, '#fff', 4); } } c.restore(); break; }
    case 'shard': c.save(); c.globalAlpha = .85; poly(c, [[-12, 8], [-5, -13], [11, -6], [9, 9]]); fs(c, '#c8ecff', INK, 2.4); c.restore(); break;
    case 'unicorn': { const over = p.age > 2.2; bix(c, { t, look: over ? 'x' : p.age < .5 ? 'wide' : 'happy', arms: over ? '' : 'up', moving: !over && p.age > .5, run: t * 220 }); c.save(); c.translate(9, -76); c.rotate(Math.PI + .3); icicle(c, .95); c.restore(); break; }
    case 'melt': { bix(c, { t: 0, look: p.age < .5 ? 'wide' : 'happy', arms: 'up' }); break; }
    case 'thumb': limb(c, 0, 40, 0, -4, 9, S().limb); ell(c, 0, -10, 10, 9); fs(c, S().limb); limb(c, 3, -16, 3, -26, 6, S().limb); break;
    case 'twist': { const B = (x, y, a, b, q = 0) => { ell(c, x, y, a, b, q); fs(c, S().fur, INK, 3); ell(c, x - a * .3, y - b * .35, a * .28, b * .2, q); fs(c, 'rgba(255,255,255,.75)', null); }; B(-26, -22, 7, 17, .15); B(20, -22, 7, 17, -.15); B(-3, -40, 28, 11); B(-42, -56, 6, 19, -.4); B(30, -58, 8, 17, .3); c.save(); c.translate(40, -80); c.scale(.62, .62); head(c, 'wide', t); c.restore(); break; }
    case 'hat': c.beginPath(); c.roundRect(-21, -30, 42, 34, 4); fs(c, '#2b2a4a', INK, 3.4); ell(c, 0, 5, 32, 7); fs(c, '#2b2a4a', INK, 3); break;
    case 'crown': poly(c, [[-26, 14], [-30, -16], [-14, -2], [0, -22], [14, -2], [30, -16], [26, 14]]); fs(c, '#ffc21f', INK, 4); break;
    case 'nose': ell(c, 0, 0, 11, 11); fs(c, '#ff3b30', INK, 3); ell(c, -3, -4, 3, 2.4); fs(c, '#fff', null); break;
    case 'ham': c.beginPath(); c.moveTo(-20, 8); c.quadraticCurveTo(-24, -20, 4, -22); c.quadraticCurveTo(26, -20, 22, 0); c.quadraticCurveTo(12, 16, -20, 8); fs(c, '#d8663f'); ell(c, 9, -6, 11, 13, .3); fs(c, '#ff9d8f', INK, 2.4); ell(c, 9, -6, 3.5, 4); fs(c, bone, INK, 2); break;
    case 'bacon': for (const [w, col] of [[15, INK], [10, '#c93a35'], [3.5, '#ffd9b8']]) { c.beginPath(); c.moveTo(-20, 0); for (let i = 1; i <= 8; i++) c.lineTo(-20 + i * 5, Math.sin(i * 1.5) * 4); c.lineWidth = w; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke(); } break;
    case 'sausage': for (const x of [-22, 0, 22]) { limb(c, x - 5, 0, x + 5, x ? -2 : 3, 10, '#b9502f'); ell(c, x - 4, -3, 4, 1.8); fs(c, 'rgba(255,255,255,.5)', null); } break;
    case 'roast': ell(c, 0, 1, 40, 7); fs(c, '#fff'); for (const k of [-1, 1]) { c.save(); c.scale(k, 1); limb(c, 18, -14, 31, -27, 8, '#c9742c'); ell(c, 33, -30, 5, 5); fs(c, '#fff', INK, 2.4); c.restore(); } ell(c, 0, -15, 25, 16); fs(c, '#d98534'); ell(c, -7, -21, 8, 4, -.4); fs(c, '#f5b768', null); for (const x of [-30, -24, 25, 31]) { ell(c, x, -4, 6, 4.5); fs(c, '#63c03a', INK, 2); } for (const k of [-10, 0, 10]) { c.beginPath(); c.moveTo(k, -38); c.quadraticCurveTo(k + Math.sin(t * 4 + k) * 7, -48, k, -58); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3.5; c.stroke(); } break;
    case 'arm': limb(c, -8, 0, 7, 0, 8, S().limb); ell(c, -10, 0, 3.5, 5); fs(c, flesh(), INK, 2); break;
    case 'tail': c.translate(22, 20); tail(c, 0); ell(c, -8, -12, 5, 7); fs(c, flesh(), INK, 2); break;
    case 'eye': ell(c, 0, 0, 8, 8); fs(c, '#fff', INK, 2.2); ell(c, 2, 0, 4, 4); fs(c, '#1d0d18', null); if (mood.gore) line(c, -8, 1, -15, 4, 3, '#d3182b'); break;
    case 'bone': line(c, -9, 0, 9, 0, 9, INK); for (const x of [-10, 10]) for (const y of [-3, 3]) { ell(c, x, y, 5, 5); fs(c, INK, null); } line(c, -9, 0, 9, 0, 5, bone); for (const x of [-10, 10]) for (const y of [-3, 3]) { ell(c, x, y, 3.2, 3.2); fs(c, bone, null); } break;
    case 'skull': ell(c, 0, -2, 15, 13); fs(c, bone); c.beginPath(); c.roundRect(-8, 7, 16, 8, 3); fs(c, bone); for (const x of [-6, 6]) { ell(c, x, -1, 4.5, 5.5); fs(c, INK, null); } line(c, -3, 9, -3, 14, 1.6, INK); line(c, 3, 9, 3, 14, 1.6, INK); break;
    case 'flat': ell(c, 0, -5, 40, 7); fs(c, S().fur); ell(c, 2, -5, 22, 4); fs(c, S().light, null); limb(c, -34, -4, -48, -3, 6, S().limb); limb(c, 34, -4, 48, -3, 6, S().limb);
      for (const [x, y] of [[-11, -15], [14, -18]]) { line(c, x, -6, x, y, 3, flesh()); ell(c, x, y - 5, 8, 8); fs(c, '#fff', INK, 2.2); ell(c, x, y - 5, 2.4, 2.4); fs(c, '#1d0d18', null); } break;
  }
  c.restore();
}
export function angel(c, x, y, t, a, size = .7, tag = '') {
  c.save(); c.globalAlpha = a * .85; c.translate(x + Math.sin(t * 3) * 10, y); c.scale(size, size);
  for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.rotate(Math.sin(t * 14) * .25); ell(c, 26, -30, 19, 9, -.5); fs(c, '#fff', '#8fd3e6', 2.5); c.restore(); }
  c.beginPath(); c.moveTo(-14, -28); c.quadraticCurveTo(-18, 10, -4, 16); c.quadraticCurveTo(12, 6, 14, -28); fs(c, '#eafaff', '#8fd3e6', 2.5);
  c.translate(0, -46); head(c, 'happy', t); ell(c, 0, -34, 15, 4.5); fs(c, null, '#ffd84a', 4); if (tag) { c.font = '34px "Lilita One",sans-serif'; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = INK; c.strokeText(tag, 0, 52); c.fillStyle = '#fff'; c.fillText(tag, 0, 52); } c.restore();
}

/* ---------- Monsters and traps ---------- */
const teeth = (c, x, y, w, n, h) => { for (let i = 0; i < n; i++) { poly(c, [[x + w * i / n, y], [x + w * (i + 1) / n, y], [x + w * (i + .5) / n, y + h]]); fs(c, '#fffbe8', INK, 1.4); } };
const angry = (c, x1, x2, y, r = 6) => { for (const [x, s] of [[x1, 1], [x2, -1]]) { ell(c, x, y, r, r + 1); fs(c, '#fff', INK, 2); ell(c, x + s * 1.5, y + 1, 2.4, 3); fs(c, '#1d0d18', null); line(c, x - 7, y - (s > 0 ? 10 : 5), x + 7, y - (s > 0 ? 5 : 10), 3.6, INK); } };
const icicle = (c, s = 1) => { poly(c, [[-12 * s, -34 * s], [12 * s, -34 * s], [1, 20 * s]]); fs(c, '#c8ecff', INK, 2.6); line(c, -4 * s, -28 * s, -1, 2 * s, 3.4 * s, '#fff'); };
export const drawEnt = {
  grumble(c, e, t) {
    c.translate(e.x, e.y); c.scale(Math.sign(e.vx) || 1, 1); const w = Math.sin(t * 9) * 3;
    ell(c, -9, -3 - Math.max(0, w), 7, 4.5); fs(c, theme.monster[1]); ell(c, 10, -3 - Math.max(0, -w), 7, 4.5); fs(c, theme.monster[1]);
    c.translate(0, -23 + Math.abs(w) * .4);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 9, -15); c.quadraticCurveTo(s * 22, -20, s * 18, -31); c.quadraticCurveTo(s * 8, -26, s * 3, -18); fs(c, '#ffd98a'); }
    c.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU, r = i % 2 ? 23 : 19.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r * .95); } fs(c, theme.monster[0]);
    angry(c, -2, 13, -6); c.beginPath(); c.moveTo(-9, 5); c.quadraticCurveTo(5, 2, 18, 5); c.quadraticCurveTo(6, 19, -9, 5); fs(c, '#3b0d2c', INK, 2); teeth(c, -7, 4.6, 23, 5, 6);
  },
  toad(c, e, t) {
    c.translate(e.x, e.y); c.scale(e.dir || -1, 1); const up = e.y < e.y0 - 2; const s = up ? 1.12 : 1 - Math.max(0, .25 - (e.wait ?? 1)) * .8; c.scale(2 - s, s);
    ell(c, -14, -7, 11, 7, up ? .8 : 0); fs(c, '#3f7d1e'); ell(c, 0, -15, 24, 15); fs(c, '#7cc22e'); ell(c, 4, -9, 17, 8); fs(c, '#eaf2a0', null);
    for (const [x, y] of [[-14, -20], [-6, -26], [-18, -13]]) { ell(c, x, y, 3, 2.4); fs(c, '#3f7d1e', null); }
    angry(c, 1, 16, -28); c.beginPath(); c.moveTo(-6, -14); c.quadraticCurveTo(10, -9, 23, -15); fs(c, null, INK, 2.6); teeth(c, 3, -12.2, 14, 3, 5); limb(c, 12, -5, 15, -2, 5, '#3f7d1e');
  },
  spiky(c, e, t) {
    c.translate(e.x, e.y); c.scale(Math.sign(e.vx) || 1, 1); const w = Math.sin(t * 10) * 2;
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i * .1); poly(c, [[Math.cos(a - .24) * 17 - 3, Math.sin(a - .24) * 16 - 10], [Math.cos(a) * (38 + i % 2 * 5) - 3, Math.sin(a) * (34 + i % 2 * 5) - 10], [Math.cos(a + .24) * 17 - 3, Math.sin(a + .24) * 16 - 10]]); fs(c, i % 2 ? '#fff0d0' : '#e2474f', INK, 2); }
    ell(c, -8, -3 - Math.max(0, w), 6, 4); fs(c, '#5b3a2c'); ell(c, 9, -3 - Math.max(0, -w), 6, 4); fs(c, '#5b3a2c');
    ell(c, 0, -13, 20, 12); fs(c, '#8a5b41'); ell(c, 14, -11, 10, 8); fs(c, '#d9a878'); ell(c, 23, -11, 3, 3); fs(c, INK, null); ell(c, 13, -15, 4, 5); fs(c, '#fff', INK, 1.8); ell(c, 14.5, -14, 1.8, 2.4); fs(c, INK, null); line(c, 8, -22, 18, -19, 3, INK);
  },
  wasp(c, e, t) {
    c.translate(e.x, e.y); c.scale(Math.sign(e.vx) || 1, 1); c.save(); c.globalAlpha = .75; const f = Math.sin(t * 70) * .5;
    ell(c, -7, -20, 7, 16, -.5 + f); fs(c, '#d8f7ff', '#5b8f9e', 2); ell(c, 5, -20, 6, 14, .2 - f); fs(c, '#d8f7ff', '#5b8f9e', 2); c.restore();
    poly(c, [[-20, -4], [-36, 7], [-17, 7]]); fs(c, INK); ell(c, -6, 0, 19, 13); fs(c, '#ffc21f');
    c.save(); ell(c, -6, 0, 17.5, 11.5); c.clip(); line(c, -12, -14, -14, 14, 6, INK); line(c, -1, -14, -3, 14, 6, INK); c.restore();
    ell(c, 14, -2, 12, 11); fs(c, '#ffc21f'); angry(c, 11, 21, -4, 4.6); c.beginPath(); c.moveTo(10, 5); c.lineTo(20, 4); fs(c, null, INK, 2.4);
  },
  spikes(c, e) {
    const n = Math.round(e.w / 17); for (let i = 0; i < n; i++) { const x = e.x + e.w * (i + .5) / n; const g = c.createLinearGradient(x - 8, 0, x + 8, 0); g.addColorStop(0, '#f4e6c8'); g.addColorStop(1, '#a3825c'); poly(c, [[x - 9, e.y + 3], [x + (i % 2 ? 2 : -2), e.y - 27 - i % 2 * 5], [x + 9, e.y + 3]]); fs(c, g, INK, 2.4); }
  },
  axe(c, e, t) {
    const a = axeAt(e, t).a; c.translate(e.x, e.y); line(c, 0, 0, 0, -900, 9, INK); line(c, 0, 0, 0, -900, 4, '#c9a56b');
    c.rotate(-a); limb(c, 0, 0, 0, e.len, 7, '#9b6a3c'); for (let y = 20; y < e.len - 40; y += 34) line(c, -4, y, 4, y + 5, 2.5, '#5e3a20');
    c.translate(0, e.len); const g = c.createLinearGradient(-34, 0, 34, 0); g.addColorStop(0, '#fff'); g.addColorStop(.3, '#a9bccb'); g.addColorStop(.5, '#6d8294'); g.addColorStop(.7, '#a9bccb'); g.addColorStop(1, '#fff');
    c.beginPath(); c.moveTo(-7, -16); c.quadraticCurveTo(-22, -16, -30, -30); c.quadraticCurveTo(-44, 4, -26, 30); c.quadraticCurveTo(-18, 12, -7, 12); c.lineTo(7, 12); c.quadraticCurveTo(18, 12, 26, 30); c.quadraticCurveTo(44, 4, 30, -30); c.quadraticCurveTo(22, -16, 7, -16); c.closePath(); fs(c, g);
    if (e.bloody) { c.save(); c.clip(); for (const s of [-1, 1]) { ell(c, s * 34, 4, 10, 26); fs(c, flesh(), null); } c.restore(); }
  },
  saw(c, e, t) {
    if (e.dx) { line(c, e.x0 - 10, e.y0, e.x0 + e.dx + 10, e.y0, 12, INK); line(c, e.x0 - 10, e.y0, e.x0 + e.dx + 10, e.y0, 6, '#8d99a3'); }
    if (e.dy) { line(c, e.x0, e.y0 + 14, e.x0, e.y0 - e.dy - 14, 11, INK); line(c, e.x0, e.y0 + 14, e.x0, e.y0 - e.dy - 14, 5, '#8d99a3'); }
    const p = slideAt(e, t); c.translate(p.x, p.y); c.rotate(t * 11);
    c.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; c.lineTo(Math.cos(a) * (e.r - 7), Math.sin(a) * (e.r - 7)); c.lineTo(Math.cos(a + .3) * (e.r + 5), Math.sin(a + .3) * (e.r + 5)); } c.closePath(); fs(c, '#d5e1e8');
    ell(c, 0, 0, e.r * .62, e.r * .62); fs(c, e.bloody ? flesh() : '#aebfca', null); ell(c, 0, 0, 7, 7); fs(c, '#e2474f'); line(c, 0, -e.r * .5, 0, -e.r * .32, 3, '#fff');
  },
  croc(c, e, t) {
    const p = crocAt(e, t);
    if (e.skin === 'fire') { if (p.up < .03) { ell(c, e.x, e.y - 32, 16 + Math.sin(t * 9) * 4, 8); fs(c, '#fff0a0', null); return; } c.translate(p.x, p.y - 14); c.scale(1, p.falling ? -1 : 1); for (const [r, h, col] of [[24, 62, '#ff4a1f'], [16, 42, '#ffb01f']]) { c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(-r, h * .5, Math.sin(t * 22) * 6, h); c.quadraticCurveTo(r, h * .5, r, 0); c.arc(0, 0, r, 0, Math.PI, true); fs(c, col, r > 20 ? INK : null); } c.scale(1, p.falling ? -1 : 1); angry(c, -7, 9, -2, 5.5); return; } if (p.up < .03) { const k = Math.sin(t * 3) * 2; for (const s of [-9, 9]) { ell(c, e.x + s, e.y - 32 + k, 8, 8); fs(c, '#4f9e3a'); ell(c, e.x + s, e.y - 34 + k, 3.4, 5); fs(c, '#ffe34d', INK, 1.5); } return; }
    c.translate(p.x, p.y); const open = p.falling ? .08 : .42; c.beginPath(); c.moveTo(-17, 10); c.lineTo(-20, 100); c.lineTo(20, 100); c.lineTo(17, 10); fs(c, '#4f9e3a'); c.beginPath(); c.moveTo(0, 15); c.lineTo(0, 100); fs(c, null, '#d9e890', 14);
    for (const s of [-1, 1]) { c.save(); c.translate(s * 4, 10); c.rotate(s * open); c.scale(s, 1); c.beginPath(); c.moveTo(-3, 4); c.lineTo(0, -44); c.quadraticCurveTo(10, -52, 15, -40); c.lineTo(17, 6); c.closePath(); fs(c, '#5fb244'); for (let i = 0; i < 5; i++) { poly(c, [[1, -8 - i * 8], [1, -14 - i * 8], [-7, -11 - i * 8]]); fs(c, '#fffbe8', INK, 1.3); } ell(c, 15, -6, 7, 8); fs(c, '#5fb244'); ell(c, 16, -7, 3.6, 5); fs(c, '#ffe34d', INK, 1.5); ell(c, 15, -8, 1.3, 3.5); fs(c, INK, null); c.restore(); }
  },
  snapper(c, e, t) {
    const s = snapAt(e, t); if (s <= 0) return; c.translate(e.x, e.y); c.save(); c.beginPath(); c.rect(-60, -140, 120, 141); c.clip();
    const y = -s * 46 + 18; limb(c, 0, 26, Math.sin(t * 5) * 3, y + 6, 9, '#4aa02c'); for (const k of [-1, 1]) { ell(c, k * 13, y + 26, 13, 6, k * -.5); fs(c, '#63c03a'); }
    c.translate(Math.sin(t * 5) * 3, y - 10); const o = e.full ? .1 + Math.abs(Math.sin(t * 13)) * .12 : .2 + Math.abs(Math.sin(t * 6)) * .5;
    for (const k of [-1, 1]) { c.save(); c.scale(k, 1); c.rotate(o * .8); c.beginPath(); c.moveTo(0, 14); c.quadraticCurveTo(e.full ? 38 : 30, 6, 20, -24); c.quadraticCurveTo(2, -16, 0, 14); fs(c, '#e8344f'); for (const [x, yy] of [[17, -6], [12, 4]]) { ell(c, x, yy, 3, 3.4); fs(c, '#ffd3da', null); } for (let i = 0; i < 4; i++) { const q = i / 4; poly(c, [[17 - 15 * q, -22 + 26 * q], [12 - 12 * q, -15 + 26 * q], [6 - 12 * q, -24 + 26 * q]]); fs(c, '#fffbe8', INK, 1.3); } c.restore(); }
    c.restore();
  },
  coconut(c, e, t) { const w = e.wob > 0 ? Math.sin(t * 50) * 3 : 0; if (e.skin === 'icicle') { c.translate(e.x + w, e.y); if (!e.down) { icicle(c, 1); } else for (const x of [-14, 0, 13]) { poly(c, [[x - 7, 14], [x, -2], [x + 8, 14]]); fs(c, '#c8ecff', INK, 2); } return; } c.translate(e.x + w, e.y); if (e.fall === undefined || e.wob > 0) line(c, 0, -12, -w, -34, 4, '#4d7a24'); ell(c, 0, 0, 16, 16); fs(c, '#7b4a26'); ell(c, -5, -6, 5, 3.4, -.6); fs(c, '#a76d3f', null); for (const [x, y] of [[3, 1], [8, 0], [6, 6]]) { ell(c, x, y, 1.8, 1.8); fs(c, INK, null); } if (e.bloody) { c.beginPath(); c.arc(0, 0, 14.5, .4, 2.7); c.closePath(); fs(c, flesh(), null); } },
  boulder(c, e) { if (!e.on) return; c.translate(e.x, e.y); c.rotate(e.rot); if (e.skin === 'snow') { ell(c, 0, 0, e.r, e.r); fs(c, e.bloody ? '#ffd5dc' : '#f4fbff', INK, 4); for (const [x, y, q] of [[-16, -12, 9], [14, 10, 12], [6, -24, 6]]) { ell(c, x, y, q, q * .7); fs(c, '#c9e0f7', null); } line(c, 20, -18, 44, -34, 4, '#6d4a34'); limb(c, -26, 20, -44, 34, 6, '#e2474f'); return; } c.beginPath(); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, r = e.r + (i * 7 % 5) - 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); const g = c.createRadialGradient(-12, -14, 5, 0, 0, e.r); g.addColorStop(0, '#b8a89a'); g.addColorStop(1, '#6f5f5a'); fs(c, g, INK, 4); for (const [x, y, r] of [[15, 12, 10], [-20, 8, 7], [4, -26, 8]]) { ell(c, x, y, r, r * .8); fs(c, '#6a9a35', null); } line(c, -8, -8, 4, 2, 3, '#4e403e'); line(c, 4, 2, 0, 14, 3, '#4e403e'); if (e.bloody) { ell(c, -26, -18, 13, 17, .8); fs(c, flesh(), null); } },
  bomb(c, e, t) { c.translate(e.x, e.y); const f = e.fuse !== undefined, s = f ? 1 + (.38 - e.fuse) * 1.2 : 1 + Math.sin(t * 4) * .03; c.scale(s, s); c.beginPath(); c.roundRect(-8, -16, 16, 17, 5); fs(c, '#ffe9c4'); c.beginPath(); c.moveTo(-23, -13); c.quadraticCurveTo(-20, -39, 0, -39); c.quadraticCurveTo(20, -39, 23, -13); c.quadraticCurveTo(0, -5, -23, -13); fs(c, f && Math.sin(t * 60) > 0 ? '#fff' : '#ff7a12'); for (const [x, y, r] of [[-10, -22, 4], [6, -29, 5], [14, -17, 3]]) { ell(c, x, y, r, r * .9); fs(c, '#2c1a22', null); } line(c, 0, -39, 5, -47, 3, INK); ell(c, 6, -48, 3 + Math.sin(t * 20), 3 + Math.sin(t * 20)); fs(c, '#ffe34d', null); },
  mover(c, e, t) { const p = slideAt(e, t); log(c, p.x, p.y, e.w, '#c98a4a'); for (const x of [16, e.w - 16]) line(c, p.x + x, p.y - 3, p.x + x, p.y + 20, 4, '#e7d29a'); },
  vent(c, e, t) {
    const k = ventAt(e, t); c.translate(e.x, e.y);
    const ice = e.skin === 'ice'; if (k === 1) for (const [w, h, col] of ice ? [[21, 150, '#5fb8f5'], [14, 122, '#b5e6ff'], [7, 84, '#ffffff']] : [[21, 150, '#ff5a1f'], [14, 122, '#ffb01f'], [7, 84, '#fff6a8']]) { c.beginPath(); c.moveTo(-w * .6, 0); for (let i = 1; i <= 5; i++) c.lineTo(-w + Math.sin(t * 30 + i * 2) * 5, -h * i / 6); c.lineTo(Math.sin(t * 24) * 7, -h - Math.sin(t * 37) * 10); for (let i = 5; i >= 1; i--) c.lineTo(w + Math.sin(t * 28 + i * 2) * 5, -h * i / 6); c.lineTo(w * .6, 0); c.closePath(); fs(c, col, w > 20 ? INK : null, 3); }
    if (k === .5) for (let i = 0; i < 6; i++) { const q = (t * 3 + i / 6) % 1; ell(c, Math.sin(i * 9) * 14, -q * 46, 4 * (1 - q) + 1, 4 * (1 - q) + 1); fs(c, ice ? '#e8f8ff' : i % 2 ? '#ffb01f' : '#ff5a1f', null); }
    c.beginPath(); c.moveTo(-28, 3); c.quadraticCurveTo(-17, -15, -13, -15); c.lineTo(13, -15); c.quadraticCurveTo(17, -15, 28, 3); fs(c, '#5b4a50'); ell(c, 0, -15, 13, 4.5); fs(c, k ? (ice ? '#b5e6ff' : '#ffb01f') : '#2c1a22', INK, 2.6);
  },
  cloud(c, e, t) {
    const k = cloudAt(e, t), mad = k > 1.5, g = mad ? '#4c4b66' : '#c9d3e2', y = e.y + Math.sin(t * 2) * 5;
    if (k > BOLT[0] && k < BOLT[1]) { const to = e.boltY ?? e.y0 + 5.3 * T; for (const [w, col] of [[20, INK], [13, '#fff36b'], [5, '#fff']]) { c.beginPath(); c.moveTo(e.x, y + 16); for (let i = 1; i < 6; i++) c.lineTo(e.x + (i % 2 ? 20 : -18), y + (to - y) * i / 6); c.lineTo(e.x, to); c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'miter'; c.stroke(); } }
    c.translate(e.x + (mad ? Math.sin(t * 60) * 2 : 0), y); const b = [[-30, 4, 20], [30, 4, 20], [-12, -12, 24], [16, -10, 22], [0, 8, 24]];
    for (const [x, yy, r] of b) { ell(c, x, yy, r + 3, r * .85 + 3); fs(c, INK, null); } for (const [x, yy, r] of b) { ell(c, x, yy, r, r * .85); fs(c, g, null); }
    angry(c, -9, 11, -2); c.beginPath(); if (mad) { c.roundRect(-9, 11, 20, 9, 4); fs(c, '#2c1a22', INK, 2); teeth(c, -8, 11, 18, 4, 5); } else { c.moveTo(-6, 15); c.quadraticCurveTo(1, 10, 8, 15); fs(c, null, INK, 2.6); }
  },
  spring(c, e, t) { const k = e.hit !== undefined && t - e.hit < .35 ? Math.sin((t - e.hit) / .35 * Math.PI) * 22 : 0; c.translate(e.x, e.y); for (let i = 0; i < 3; i++) line(c, i % 2 ? 14 : -14, -3 - i * (5 + k / 3), i % 2 ? -14 : 14, -8 - i * (5 + k / 3), 6, INK); for (let i = 0; i < 3; i++) line(c, i % 2 ? 14 : -14, -3 - i * (5 + k / 3), i % 2 ? -14 : 14, -8 - i * (5 + k / 3), 3, '#c9d3e2'); c.beginPath(); c.roundRect(-28, -25 - k, 56, 10, 5); fs(c, '#ff4f9a'); },
  crumble(c, e, t) { const f = e.t ?? 0, d = f > .6 ? (f - .6) ** 2 * 900 : 0; if (f > 1.4 && f < 3) return; const y = f >= 3 ? e.y : e.y + d; c.globalAlpha = f >= 3 ? (f - 3) * 2.4 : 1; c.translate(e.x + (f > 0 && f < .6 ? Math.sin(t * 60) * 2 : 0), y); const n = 3, w = e.w / n; for (let i = 0; i < n; i++) { c.save(); c.translate(i * w + w / 2, 9 + (d ? i * d * .12 : 0)); c.rotate(d * .002 * (i - 1)); c.beginPath(); c.roundRect(-w / 2 + 1, -9, w - 2, 19, 5); fs(c, theme.dirt[0]); line(c, -w / 2 + 7, -5, w / 2 - 7, -5, 5, theme.grass[1]); line(c, -4, 2, 5, 7, 2, INK); c.restore(); } },
  crusher(c, e, t) { const k = crushAt(e, t), y = -k.up; c.translate(e.x, e.y); line(c, 0, -900, 0, y - 66, 13, INK); line(c, 0, -900, 0, y - 66, 7, '#8d99a3'); c.translate(k.shake ? Math.sin(t * 70) * 3 : 0, y); c.beginPath(); c.roundRect(-46, -68, 92, 62, 9); fs(c, '#8b7f96', INK, 4); angry(c, -14, 16, -42, 9); c.beginPath(); c.roundRect(-20, -27, 42, 13, 5); fs(c, '#2c1a22'); teeth(c, -18, -27, 38, 5, 7); for (let i = 0; i < 5; i++) { poly(c, [[-44 + i * 18, -7], [-28 + i * 18, -7], [-36 + i * 18, 6]]); fs(c, '#e9e4f0', INK, 2.2); } if (e.bloody) { c.beginPath(); c.roundRect(-44, -13, 88, 7, 3); fs(c, flesh(), null); } },
  boss(c, e, t) { BOSS[e.kind](c, e, t, bossBox(e)); },
  totem() {},
};
export function blade(c, b, t) { c.save(); c.translate(b.x, b.y); c.rotate(-t * 24); for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(14, 8, 21, -5); c.quadraticCurveTo(8, -9, 0, -4); fs(c, '#a5e02f', INK, 2); } ell(c, 0, 0, 4, 4); fs(c, '#fff', INK, 1.6); c.restore(); }

/* ---------- Bosses ---------- */
const stars = (c, y, t, r = 44) => { for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.57; c.save(); c.translate(Math.cos(a) * r, y + Math.sin(a) * 10); c.beginPath(); for (let k = 0; k < 10; k++) { const q = k * .628 - 1.57, g = k % 2 ? 4 : 9; c.lineTo(Math.cos(q) * g, Math.sin(q) * g); } c.closePath(); fs(c, '#ffe34d', INK, 2); c.restore(); } };
const mugs = (c, e, x1, x2, y, r) => { if (e.st === 'hurt') for (const x of [x1, x2]) { line(c, x - r * .7, y - r * .7, x + r * .7, y + r * .7, 5, INK); line(c, x + r * .7, y - r * .7, x - r * .7, y + r * .7, 5, INK); } else if (e.soft) for (const x of [x1, x2]) { ell(c, x, y, r, r); fs(c, '#fff', INK, 3); c.beginPath(); for (let a = 0; a < 11; a += .4) c.lineTo(x + Math.cos(a) * a * r * .07, y + Math.sin(a) * a * r * .07); fs(c, null, INK, 2.4); } else angry(c, x1, x2, y, r); };
const BOSS = {
  king(c, e, t) {
    c.translate(e.x, e.y); c.scale(e.dir, 1); const run = e.st === 'charge', w = run ? Math.sin(t * 24) * 8 : 0, sq = e.st === 'crouch' ? .8 : e.st === 'leap' ? 1.12 : e.soft ? .82 : 1 + Math.sin(t * 5) * .02; c.scale(2 - sq, sq);
    for (const k of [-1, 1]) { ell(c, k * 26, -8 - Math.max(0, k * w), 18, 11); fs(c, '#4a1b66', INK, 4); } if (run) c.rotate(.14);
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 26, -72); c.quadraticCurveTo(k * 62, -76, k * 54, -108); c.quadraticCurveTo(k * 28, -98, k * 8, -82); fs(c, '#ffd98a', INK, 4); }
    c.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU, g = i % 2 ? 58 : 50; c.lineTo(Math.cos(a) * g, -50 + Math.sin(a) * g * .85); } fs(c, '#8d3fc4', INK, 4); ell(c, 8, -30, 30, 21); fs(c, '#b77be0', null);
    mugs(c, e, -6, 28, -62, 13); c.beginPath(); c.moveTo(-26, -34); c.quadraticCurveTo(8, -42, 44, -34); c.quadraticCurveTo(12, 2, -26, -34); fs(c, '#3b0d2c', INK, 3.4); teeth(c, -20, -36, 58, 6, 13); if (e.soft) { ell(c, 26, -14, 8, 13, -.2); fs(c, '#ff7d93', INK, 2.6); }
    c.save(); c.translate(0, -92); c.rotate(-.08); poly(c, [[-26, 4], [-30, -26], [-14, -12], [0, -32], [14, -12], [30, -26], [26, 4]]); fs(c, '#ffc21f', INK, 4); for (const x of [-15, 0, 15]) { ell(c, x, -3, 3.6, 3.6); fs(c, '#ff3b5c', INK, 1.6); } c.restore(); if (e.soft) stars(c, -122, t);
  },
  frost(c, e, t) {
    c.translate(e.x, e.y); c.scale(e.dir, 1); const n = e.hp, up = [0, 34, 64, 94]; if (e.soft) c.scale(1.18, .72); if (e.st === 'slide') c.rotate(-.2);
    for (let i = 0; i < n; i++) { const g = 44 - i * 5; ell(c, 0, -26 - up[i], g, g * .74); fs(c, '#f4fbff', INK, 4); ell(c, -10, -20 - up[i], g * .5, g * .3); fs(c, '#cfe4f8', null); if (i) { ell(c, 18, -26 - up[i], 4, 4); fs(c, INK, null); } }
    const y = -26 - up[n] - (n < 3 ? 4 : 2), th = e.st === 'throw' ? Math.sin(e.k * 6) * 24 : 0; for (const k of [-1, 1]) { line(c, k * 30, y + 38, k * 62, y + 14 - k * th, 8, INK); line(c, k * 30, y + 38, k * 62, y + 14 - k * th, 4, '#8a5230'); ell(c, k * 63, y + 13 - k * th, 9, 9); fs(c, '#e2474f', INK, 2.6); }
    ell(c, 0, y, 31, 28); fs(c, '#f4fbff', INK, 4); mugs(c, e, -4, 18, y - 6, 9); poly(c, [[6, y + 1], [46, y + 7], [6, y + 11]]); fs(c, '#ff8a1f', INK, 3); c.beginPath(); c.moveTo(-12, y + 13); c.quadraticCurveTo(4, y + (e.soft ? 10 : 24), 18, y + 15); fs(c, '#2c1a22', INK, 3); teeth(c, -8, y + 13, 24, 4, 5);
    ell(c, 0, y - 24, 32, 7); fs(c, '#2b2a4a', INK, 3); c.beginPath(); c.roundRect(-21, y - 62, 42, 38, 4); fs(c, '#2b2a4a', INK, 3.4); c.fillStyle = '#e2474f'; c.fillRect(-19, y - 36, 38, 9); if (e.soft) stars(c, y - 76, t, 40);
  },
  magma(c, e, t) {
    c.translate(e.x, e.y); const u = e.up || 0, warn = e.st === 'under'; if (warn) for (let i = 0; i < 7; i++) { const q = (t * 2.4 + i / 7) % 1; ell(c, Math.sin(i * 7) * 26, -q * 46, 7 * (1 - q) + 1, 7 * (1 - q) + 1); fs(c, i % 2 ? '#ffb01f' : '#ff5a1f', null); }
    c.save(); c.beginPath(); c.rect(-120, -260, 240, 261); c.clip(); c.translate(Math.sin(t * (e.st === 'spit' ? 30 : 4)) * 2, (1 - u) * 130 + (e.soft ? 28 : 0));
    for (const [g, h, col] of [[40, 64, '#ff4a1f'], [28, 44, '#ffb01f']]) { c.beginPath(); c.moveTo(-g, -84); for (let i = 0; i <= 6; i++) c.lineTo(-g + i * g / 3, -94 - (i % 2 ? h : h * .45) * (1 + Math.sin(t * 13 + i * 2) * .14)); c.lineTo(g, -84); fs(c, col, g > 30 ? INK : null, 4); }
    c.beginPath(); c.moveTo(-44, 20); c.quadraticCurveTo(-52, -100, 0, -106); c.quadraticCurveTo(52, -100, 44, 20); fs(c, '#6b2a3a', INK, 4); for (const [a, b, d, f] of [[-32, -20, -14, -34], [-14, -34, -20, -8], [30, -16, 16, -30], [16, -30, 24, -46]]) line(c, a, b, d, f, 5, '#ff8a1f');
    mugs(c, e, -16, 16, -74, 12); const m = e.st === 'spit' ? 17 : 9; ell(c, 0, -42, 22, m); fs(c, e.st === 'spit' ? '#ffe34d' : '#2c0a18', INK, 3.4); teeth(c, -16, -42 - m + 3, 32, 4, 8); if (e.soft) { ell(c, 5, -30, 9, 15); fs(c, '#ff7d93', INK, 2.6); stars(c, -128, t); } c.restore();
  },
  jack(c, e, t) {
    c.translate(e.x, e.y); const open = e.st === 'pop' ? Math.min(1, e.k * 4) : ['toss', 'droop', 'hurt'].includes(e.st) ? 1 : e.st === 'roar' ? 1 : 0, sag = e.soft ? 1 : 0, sq = e.st === 'ready' ? .84 : e.st === 'hop' ? 1.08 : 1; c.scale(2 - sq, sq);
    if (open) { const hx = sag ? 44 * (e.dir || 1) : Math.sin(t * 9) * 8, hy = sag ? -56 + Math.sin(t * 5) * 3 : -58 - 74 * open; for (const [w, col] of [[11, INK], [5, '#c9d3e2']]) { c.beginPath(); c.moveTo(0, -58); for (let i = 1; i <= 8; i++) c.lineTo(hx * i / 8 + (i % 2 ? 10 : -10), -58 + (hy + 58) * i / 8 - (sag ? Math.sin(i / 8 * Math.PI) * 48 : 0)); c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'round'; c.stroke(); }
      c.save(); c.translate(hx, hy - 10); c.rotate(sag ? .5 * (e.dir || 1) : Math.sin(t * 9) * .1); for (const k of [-1, 1]) for (const [x, y, g] of [[26, -8, 13], [32, 6, 11], [24, -20, 9]]) { ell(c, k * x, y, g, g); fs(c, '#39c46b', INK, 3); } ell(c, 0, 0, 28, 27); fs(c, '#fff', INK, 4); poly(c, [[-13, -23], [5, -56], [17, -21]]); fs(c, '#ffc21f', INK, 3); ell(c, 5, -57, 6, 6); fs(c, '#ff4f9a', INK, 2.4); mugs(c, e, -11, 11, -6, 8); ell(c, 0, 5, 7, 7); fs(c, '#ff3b30', INK, 2.6); c.beginPath(); c.moveTo(-18, 10); c.quadraticCurveTo(0, sag ? 12 : 34, 18, 10); c.quadraticCurveTo(0, 18, -18, 10); fs(c, '#7d1226', INK, 2.8); if (!sag) teeth(c, -12, 13, 24, 5, 5); if (sag) stars(c, -44, t, 34); c.restore(); }
    c.beginPath(); c.roundRect(-37, -62, 74, 63, 6); fs(c, '#e2474f', INK, 4); c.save(); c.clip(); for (let i = 0; i < 3; i++) { poly(c, [[-37 + i * 30, 2], [-17 + i * 30, -62], [-2 + i * 30, -62], [-22 + i * 30, 2]]); fs(c, '#ffc21f', null); } c.restore(); c.beginPath(); c.roundRect(-37, -62, 74, 63, 6); fs(c, null, INK, 4); if (!open) { c.beginPath(); c.roundRect(-42, -68, 84, 11, 4); fs(c, '#5fd0de', INK, 3.4); angry(c, -13, 13, -36, 9); c.beginPath(); c.moveTo(-14, -16); c.quadraticCurveTo(0, -8, 14, -16); fs(c, null, INK, 4); } line(c, 38, -28, 52, -28 + Math.sin(t * 10) * 9, 5, INK); ell(c, 53, -28 + Math.sin(t * 10) * 9, 6, 6); fs(c, '#ff4f9a', INK, 2.4);
  },
};
export function shot(c, s, t) {
  c.save(); c.translate(s.x, s.y); const r = s.r;
  if (s.type === 'snow') { c.rotate(s.x * .05); ell(c, 0, 0, r, r); fs(c, '#f4fbff', INK, 3); ell(c, -5, -5, r * .35, r * .25); fs(c, '#c9e0f7', null); }
  if (s.type === 'fire') { c.rotate(Math.atan2(s.vy, s.vx)); c.beginPath(); c.moveTo(-r * 2.3, Math.sin(t * 40) * 4); c.quadraticCurveTo(-r, -r * 1.2, 0, -r); c.arc(0, 0, r, -1.57, 1.57); c.quadraticCurveTo(-r, r * 1.2, -r * 2.3, 0); fs(c, '#ff5a1f', INK, 3); ell(c, 1, 0, r * .55, r * .55); fs(c, '#ffe34d', null); }
  if (s.type === 'ball') { c.rotate(s.x * .04); ell(c, 0, 0, r, r); fs(c, '#fff', INK, 3); c.save(); ell(c, 0, 0, r - 1.5, r - 1.5); c.clip(); for (let i = 0; i < 6; i += 2) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, i * 1.047, (i + 1) * 1.047); fs(c, ['#ff4f9a', '', '#5fd0de', '', '#ffc21f'][i], null); } c.restore(); }
  if (s.type === 'wave') { const d = Math.sign(s.vx); c.scale(d, 1); c.beginPath(); c.moveTo(-34, 14); c.quadraticCurveTo(-4, 8, 2, -20); c.quadraticCurveTo(22, -14, 20, 14); fs(c, '#e8c9a0', INK, 3); line(c, -14, 9, 6, 3, 3, '#fff'); }
  c.restore();
}
export function gate(c, x, y, t, shut) { if (!shut) return; for (let i = 0; i < 9; i++) { c.save(); c.translate(x, y - 14 - i * 34); c.rotate(Math.sin(i * 3) * .1); c.beginPath(); c.roundRect(-13, -20, 26, 36, 7); fs(c, i % 2 ? '#c9a56b' : '#dcbb82', INK, 3.2); c.restore(); } ell(c, x, y - 326, 19, 17); fs(c, bone, INK, 3); for (const k of [-6, 6]) { ell(c, x + k, y - 327, 4.4, 5.4); fs(c, INK, null); } }
export function wheel(c, w, t) { c.save(); c.translate(w.x, w.y + 10); line(c, -90, 420, 0, 0, 14, INK); line(c, 90, 420, 0, 0, 14, INK); line(c, -90, 420, 0, 0, 8, '#8b4aa6'); line(c, 90, 420, 0, 0, 8, '#8b4aa6'); ell(c, 0, 0, w.r, w.r); fs(c, null, INK, 13); ell(c, 0, 0, w.r, w.r); fs(c, null, '#ff86bd', 7); for (let i = 0; i < 8; i++) { const a = t / 11 * TAU + i * TAU / 8; line(c, 0, 0, Math.cos(a) * w.r, Math.sin(a) * w.r, 4, '#c95f9a'); } ell(c, 0, 0, 16, 16); fs(c, '#ffc21f'); c.restore(); }
// what greets you at the picnic: a piano, a fridge, a barbecue, a whale
export function drop(c, n) {
  if (n === 1) { c.beginPath(); c.roundRect(-46, -130, 92, 130, 9); fs(c, '#dff3f2', INK, 4); line(c, -46, -84, 46, -84, 4, INK); line(c, 32, -112, 32, -98, 6, '#8d99a3'); line(c, 32, -70, 32, -40, 6, '#8d99a3'); for (const [x, y, k] of [[-26, -112, '#ff5f86'], [-8, -104, '#ffc21f'], [-20, -52, '#5fd0de']]) { ell(c, x, y, 6, 6); fs(c, k, INK, 2); } }
  else if (n === 2) { for (const x of [-34, 34]) line(c, x * .6, -40, x, 0, 9, INK); c.beginPath(); c.arc(0, -62, 60, 0, Math.PI); c.closePath(); fs(c, '#d8433a', INK, 4); c.beginPath(); c.arc(0, -68, 60, Math.PI, 0); c.closePath(); fs(c, '#e8605a', INK, 4); line(c, -14, -132, 14, -132, 8, INK); for (const x of [-30, 0, 30]) { ell(c, x, -65, 12, 4); fs(c, '#b9502f', INK, 2); } }
  else if (n === 3) { c.beginPath(); c.moveTo(-120, -40); c.quadraticCurveTo(-116, -120, -10, -118); c.quadraticCurveTo(70, -114, 104, -62); c.quadraticCurveTo(116, -92, 150, -98); c.quadraticCurveTo(140, -62, 152, -34); c.quadraticCurveTo(120, -36, 100, -44); c.quadraticCurveTo(60, 2, -30, 0); c.quadraticCurveTo(-112, 0, -120, -40); fs(c, '#4d7fc4', INK, 4); c.beginPath(); c.moveTo(-118, -36); c.quadraticCurveTo(-60, -22, 40, -20); c.quadraticCurveTo(0, 0, -40, -1); c.quadraticCurveTo(-108, 0, -118, -36); fs(c, '#dbe9fa', INK, 3); ell(c, -66, -62, 9, 10); fs(c, '#fff', INK, 3); ell(c, -68, -59, 4, 5); fs(c, INK, null); }
  else { c.beginPath(); c.roundRect(-62, -88, 124, 80, 8); fs(c, '#4b2a5e', INK, 4); c.beginPath(); c.roundRect(-70, -98, 140, 16, 6); fs(c, '#64397c', INK, 4); c.beginPath(); c.roundRect(-70, -46, 140, 16, 3); fs(c, '#fff', INK, 4); c.fillStyle = '#1d0d18'; for (let i = 0; i < 13; i++) if (i % 7 !== 2 && i % 7 !== 6) c.fillRect(-64 + i * 10, -45, 5, 9); }
}

/* ---------- Fruit ---------- */
export function fruit(c, k, x, y, t, s = 1) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2 + x) * .12); c.scale(s, s);
  if (k === 'gold') { c.globalAlpha = .35 + Math.sin(t * 5) * .12; ell(c, 0, 0, 30, 30); fs(c, '#fff3a0', null); c.globalAlpha = 1; }
  if (k === 'mango' || k === 'gold') { const g = c.createLinearGradient(-10, -12, 10, 14); k === 'gold' ? (g.addColorStop(0, '#fffbc4'), g.addColorStop(1, '#ffb700')) : (g.addColorStop(0, '#ff4b3e'), g.addColorStop(.55, '#ffb01f'), g.addColorStop(1, '#ffd83d')); ell(c, 0, 2, 12.5, 15.5, .35); fs(c, g, INK, 2.6); ell(c, -4, -4, 3, 5, .4); fs(c, 'rgba(255,255,255,.7)', null); line(c, 3, -13, 3, -19, 3, '#5e3a20'); ell(c, 9, -18, 7, 3.4, -.3); fs(c, '#58b52c', INK, 1.8); }
  if (k === 'banana') for (const r of [.5, 0, -.5]) { c.save(); c.translate(0, -12); c.rotate(r); c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(-11, 15, 1, 28); c.quadraticCurveTo(7, 27, 5, 23); c.quadraticCurveTo(0, 13, 4, 0); c.closePath(); fs(c, '#ffdd2e', INK, 2.3); c.restore(); }
  if (k === 'pepper') { c.globalAlpha = .4 + Math.sin(t * 9) * .15; ell(c, 0, 4, 30, 30); fs(c, '#ff9a3c', null); c.globalAlpha = 1; c.beginPath(); c.moveTo(-7, -10); c.quadraticCurveTo(-13, 12, 10, 26); c.quadraticCurveTo(14, 4, 8, -10); c.closePath(); fs(c, '#ff2d1f', INK, 2.8); line(c, -3, -4, -2, 8, 3.4, '#ffb0a0'); line(c, 1, -11, 5, -20, 4.5, '#3f8a1e'); }
  if (k === 'cherry') { c.beginPath(); c.moveTo(-8, 6); c.quadraticCurveTo(-4, -8, 3, -17); c.quadraticCurveTo(7, -6, 9, 8); fs(c, null, '#3f7d1e', 3); for (const [a, b] of [[-8, 8], [9, 10]]) { ell(c, a, b, 9, 9); fs(c, '#f01f5a', INK, 2.4); ell(c, a - 3, b - 3, 2.4, 3); fs(c, '#fff', null); } ell(c, 9, -16, 8, 3.6, .2); fs(c, '#58b52c', INK, 1.8); }
  c.restore();
}

/* ---------- Land ---------- */
export function log(c, x, y, w, col = '#a8703c') {
  c.beginPath(); c.roundRect(x, y, w, 22, 10); fs(c, col, INK, 3.4); line(c, x + 22, y + 9, x + w * .5, y + 9, 2.4, 'rgba(60,20,20,.35)'); line(c, x + w * .45, y + 15, x + w - 16, y + 15, 2.4, 'rgba(60,20,20,.35)');
  ell(c, x + 8, y + 11, 7, 10); fs(c, '#efc88c', INK, 2.4); ell(c, x + 8, y + 11, 3, 5); fs(c, null, '#a8703c', 2); line(c, x + 20, y, x + w - 10, y, 6, theme.grass[0]);
}
export function earth(c, s, a, b) {
  if (s.kind === 'stump') { const { x, y, w, h } = s; c.beginPath(); c.moveTo(x - 7, y + h + 2); c.quadraticCurveTo(x + 4, y + h - 10, x, y); c.lineTo(x + w, y); c.quadraticCurveTo(x + w - 4, y + h - 10, x + w + 7, y + h + 2); fs(c, '#9b6236'); line(c, x + 14, y + 16, x + 12, y + h - 8, 3, '#6d3f22'); line(c, x + w - 18, y + 14, x + w - 15, y + h - 14, 3, '#6d3f22'); ell(c, x + w / 2, y, w / 2, 8); fs(c, '#efc88c'); ell(c, x + w / 2, y, w / 2 - 11, 4.6); fs(c, '#3b1a14', null); return; }
  if (s.kind === 'totem') { const { x, y, w, h } = s; c.beginPath(); c.roundRect(x, y, w, h + 4, 8); fs(c, '#8b96a0'); c.beginPath(); c.roundRect(x - 6, y - 4, w + 12, 16, 6); fs(c, '#a9b5bd'); for (const k of [.27, .73]) { ell(c, x + w * k, y + 30, 8, 7); fs(c, '#ff3b30', INK, 2.6); ell(c, x + w * k, y + 30, 2.5, 4); fs(c, '#ffe34d', null); } line(c, x + 8, y + 19, x + 24, y + 24, 4, INK); line(c, x + w - 8, y + 19, x + w - 24, y + 24, 4, INK); ell(c, x + w / 2 - 6, y + 54, 17, 10); fs(c, '#2c1a22'); teeth(c, x + 7, y + 46, 32, 4, 7); ell(c, x + 8, y + h - 4, 12, 6); fs(c, '#6fae35', null); return; }
  const x0 = Math.max(s.x, a), x1 = Math.min(s.x + s.w, b); if (x1 < x0) return;
  const g = c.createLinearGradient(0, s.y, 0, s.y + 340); g.addColorStop(0, theme.dirt[0]); g.addColorStop(.35, theme.dirt[1]); g.addColorStop(1, theme.dirt[2]);
  c.fillStyle = g; c.fillRect(x0, s.y, x1 - x0 + (s.joinR ? 1 : 0), 900);
  for (let i = Math.floor((x0 - s.x) / 62); i <= (x1 - s.x) / 62; i++) { const q = rnd(i * 97 + s.x + 5), x = s.x + i * 62 + q() * 40 + 8, y = s.y + 46 + q() * 120, r = 6 + q() * 9; if (x > s.x + s.w - 16) continue; ell(c, x, y, r * 1.3, r); fs(c, 'rgba(50,16,24,.28)', null); ell(c, x + 20, y + 80, r, r * .8); fs(c, 'rgba(255,190,120,.14)', null); }
  if (s.x >= a && !s.joinL) line(c, s.x, s.y + 6, s.x, s.y + 900, 4, INK); if (s.x + s.w <= b && !s.joinR) line(c, s.x + s.w, s.y + 6, s.x + s.w, s.y + 900, 4, INK);
  // grass lip with drips
  c.beginPath(); c.moveTo(x0 - 4, s.y); const n0 = Math.floor((x0 - s.x) / 24), n1 = Math.ceil((x1 - s.x) / 24); c.lineTo(s.x + n0 * 24, s.y + 12);
  for (let i = n0; i < n1; i++) { const x = s.x + i * 24, e = Math.min(x + 24, s.x + s.w); c.quadraticCurveTo((x + e) / 2, s.y + 26 + (i * 13 % 5) * 4, e, s.y + 12); } c.lineTo(Math.min(s.x + n1 * 24, s.x + s.w) + 0, s.y); c.closePath(); fs(c, theme.grass[0], INK, 3);
  c.fillStyle = theme.grass[1]; c.fillRect(x0, s.y - 1, x1 - x0, 5);
  for (let i = n0; i < n1; i++) { const x = s.x + i * 24 + 9; if (i * 7 % 3 && x < s.x + s.w - 6) { poly(c, [[x - 4, s.y + 1], [x - 5, s.y - 9], [x, s.y - 2], [x + 3, s.y - 12], [x + 6, s.y + 1]]); fs(c, theme.grass[0], null); } if (theme.flowers && i % 11 === 5 && x < s.x + s.w - 10) { line(c, x, s.y, x, s.y - 14, 2.5, '#3f8a1e'); for (let k = 0; k < 5; k++) { ell(c, x + Math.cos(k * 1.257) * 5, s.y - 17 + Math.sin(k * 1.257) * 5, 3.6, 3.6); fs(c, i % 2 ? '#ff8ac0' : '#fff', null); } ell(c, x, s.y - 17, 2.8, 2.8); fs(c, '#ffc21f', null); } }
}
export function pitBack(c, p) { const g = c.createLinearGradient(0, -20, 0, 160); g.addColorStop(0, 'rgba(43,16,36,0)'); g.addColorStop(1, 'rgba(43,16,36,.95)'); c.fillStyle = g; c.fillRect(p.x, -20, p.w, 1000); c.save(); drawEnt.spikes(c, { x: p.x, y: p.y + 14, w: p.w }); c.restore(); c.fillStyle = '#2b1024'; c.fillRect(p.x, p.y + 14, p.w, 800); }
export function water(c, r, t, red) {
  const path = o => { c.beginPath(); c.moveTo(r.x, r.y + 900); for (let x = 0; x <= r.w; x += 16) c.lineTo(r.x + x, r.y + o + Math.sin(x * .035 + t * 2.4 + o) * 4); c.lineTo(r.x + r.w, r.y + 900); c.closePath(); };
  const g = c.createLinearGradient(0, r.y, 0, r.y + 240); g.addColorStop(0, r.kind === 'lava' ? '#ff8a1f' : red > 0 && mood.gore ? 'rgba(150,40,70,.86)' : r.kind === 'ice' ? 'rgba(90,170,235,.86)' : 'rgba(30,160,170,.84)'); g.addColorStop(1, r.kind === 'lava' ? '#8c1024' : 'rgba(10,50,90,.98)'); path(0); c.fillStyle = g; c.fill();
  c.beginPath(); for (let x = 0; x <= r.w; x += 16) c.lineTo(r.x + x, r.y + Math.sin(x * .035 + t * 2.4) * 4); c.strokeStyle = r.kind === 'lava' ? '#fff0a0' : '#d9fff6'; c.lineWidth = 5; c.stroke();
  if (r.kind === 'lava') for (let i = 0; i < r.w / 90; i++) { const q = (t * .5 + i * .37) % 1; ell(c, r.x + 30 + i * 90, r.y + 6 - q * 14, 8 * q, 7 * q); fs(c, '#ffd34a', null); }
  if (r.kind === 'ice') for (let i = 0; i < r.w / 150; i++) { c.beginPath(); c.roundRect(r.x + 24 + i * 150 + Math.sin(t + i) * 8, r.y + 3, 54, 11, 5); fs(c, '#eef8ff', INK, 2); }
}
const EPITAPH = ['SOON', 'NEXT', 'OOPS', 'AGAIN?', 'TAXI!', 'MEOW', 'BRB'];
export function grave(c, x, y, k, t, i = 0) { // checkpoint: a headstone that pops up
  c.save(); c.translate(x, y); c.beginPath(); c.ellipse(0, 2, 34, 9, 0, Math.PI, 0); fs(c, '#7d4327'); if (k > 0) { c.save(); c.beginPath(); c.rect(-50, -100, 100, 98); c.clip(); c.translate(0, (1 - k) * 66); c.beginPath(); c.moveTo(-22, 0); c.lineTo(-22, -36); c.arc(0, -36, 22, Math.PI, 0); c.lineTo(22, 0); fs(c, '#b9c6cc'); c.save(); c.translate(0, -34); c.scale(.55, .55); head(c, 'x', t); c.restore(); c.fillStyle = INK; c.font = '13px "Lilita One",sans-serif'; c.textAlign = 'center'; c.fillText(EPITAPH[i % EPITAPH.length], 0, -6); c.restore(); } c.restore();
}
export function finish(c, x, y, t) { // the picnic
  c.save(); c.translate(x, y); poly(c, [[-20, 2], [-4, -9], [150, -9], [166, 2]]); fs(c, '#fff'); c.save(); c.clip(); for (let i = 0; i < 9; i++) { c.fillStyle = '#e8344f'; c.fillRect(-16 + i * 22, -10, 11, 13); } c.restore();
  c.beginPath(); c.arc(105, -30, 26, Math.PI, 0); fs(c, null, INK, 9); c.beginPath(); c.arc(105, -30, 26, Math.PI, 0); fs(c, null, '#c98a4a', 4.5); c.beginPath(); c.moveTo(72, -34); c.lineTo(138, -34); c.lineTo(130, -4); c.lineTo(80, -4); c.closePath(); fs(c, '#d99a52'); for (let i = 0; i < 4; i++) line(c, 80, -28 + i * 7, 131, -28 + i * 7, 2, '#a8703c');
  fruit(c, 'mango', 88, -42, 0, .9); fruit(c, 'cherry', 108, -44, 0, .9); fruit(c, 'banana', 126, -46, 0, .8);
  line(c, -34, 0, -34, -120, 11, INK); line(c, -34, 0, -34, -120, 6, '#c98a4a'); c.beginPath(); c.moveTo(-31, -118); for (let i = 0; i <= 8; i++) c.lineTo(-31 + i * 10, -118 + Math.sin(t * 5 - i * .6) * i * .6); for (let i = 8; i >= 0; i--) c.lineTo(-31 + i * 10, -78 + Math.sin(t * 5 - i * .6) * i * .6); c.closePath(); fs(c, '#ffc21f'); c.fillStyle = INK; c.font = '20px "Lilita One",sans-serif'; c.textAlign = 'center'; c.fillText('HOME', 9, -91); c.restore();
}

/* ---------- Trees (drawn once, then reused) ---------- */
const cache = new Map();
export const forget = () => cache.clear();
export function treeSprite(tr) {
  if (cache.has(tr)) return cache.get(tr);
  const S = 1.6, W = 480, H = tr.tall + 210, k = document.createElement('canvas'); k.width = W * S; k.height = H * S; const c = k.getContext('2d'); c.scale(S, S); c.translate(W / 2, H - 10);
  const [d, m, l] = theme.trees[tr.look % theme.trees.length], q = rnd(tr.x + 3), up = tr.tall, wide = tr.tall > 380 ? 23 : 17;
  c.beginPath(); c.moveTo(-wide - 22, 6); c.quadraticCurveTo(-wide, -14, -wide, -60); c.quadraticCurveTo(-wide * .3, -up * .6, -wide * .8, -up); c.lineTo(wide * .8, -up); c.quadraticCurveTo(wide * .5, -up * .5, wide, -60); c.quadraticCurveTo(wide, -14, wide + 24, 6); c.closePath(); fs(c, theme.trunk[0], INK, 4);
  for (let i = 0; i < up / 45; i++) line(c, -wide * .5 + q() * wide, -30 - i * 42, -wide * .5 + q() * wide, -48 - i * 42, 3, theme.trunk[1]);
  // a grumpy face in the bark, because this forest means it
  if (tr.x % 5 < 3) { const y = -up * .38; for (const s of [-6, 6]) { ell(c, s, y, 3.6, 5); fs(c, '#2c1218', null); } c.beginPath(); c.moveTo(-7, y + 16); c.quadraticCurveTo(0, y + 10, 7, y + 16); fs(c, null, '#2c1218', 3); }
  const blobs = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; blobs.push([Math.cos(a) * 98, -up - 62 + Math.sin(a) * 38, 46 + q() * 16]); } blobs.push([0, -up - 72, 86]);
  for (const [x, y, r] of blobs) { ell(c, x, y, r + 4, r * .86 + 4); fs(c, INK, null); } for (const [x, y, r] of blobs) { ell(c, x, y, r, r * .86); fs(c, d, null); }
  for (const [x, y, r] of blobs) { ell(c, x - 4, y - 12, r * .86, r * .68); fs(c, m, null); } for (const [x, y, r] of blobs) if (y < -up - 50) { ell(c, x - 10, y - 24, r * .5, r * .32); fs(c, l, null); }
  for (let i = 0; i < 26; i++) { const x = -110 + q() * 220, y = -up - 100 + q() * 78; c.beginPath(); c.arc(x, y, 7, .2, 2.4); fs(c, null, q() > .5 ? d : l, 3); }
  const o = { k, w: W, h: H }; cache.set(tr, o); return o;
}
export function tree(c, tr) { const s = treeSprite(tr); c.drawImage(s.k, tr.x - s.w / 2, tr.y - s.h + 10, s.w, s.h); for (const b of tr.br) { limb(c, tr.x, tr.y - b.up + 34, tr.x + b.x + b.w / 2, tr.y - b.up + 14, 9, theme.trunk[0]); log(c, tr.x + b.x, tr.y - b.up, b.w); } }

