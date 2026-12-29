// The loop, the camera, the mess and the buttons.
import { T, STEP, newGame, spawn, step } from './sim.js';
import { buildLevel, LEVELS } from './levels.js';
import { theme, setTheme, weather } from './themes.js';
import * as A from './art.js';
import { DEATHS, FOR, OWN_FOR, LINES, LASTS, TOTAL } from './deaths.js';
import { wake, sfx, tune, tick, setMute, sleep, mood } from './sound.js';

const $ = id => document.getElementById(id), cv = $('c'), ctx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const R = (a, b) => a + Math.random() * (b - a);
const store = { get: k => { try { return localStorage.getItem('fruit.' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('fruit.' + k, v); } catch { /* private mode */ } } };

let G, mode = 'title', demoWait = 0, acc = 0, last = 0, clock = 0;
let L, back, chosen = 0, open = Math.min(LEVELS.length - 1, +store.get('open') || 0); // open: the furthest level reached
let bits = [], pieces = [], stains = [], pops = [], graves = [], ghosts = [], hot7 = false, after = -1, deadFor = 0, zzz = 0, slow = 0, shake = 0, redWater = 0, queue = [], winT = 0, winFlat = false;
function load(n) {
  L = buildLevel(n); back = setTheme(n); A.forget(); graves = L.cps.map(() => 0); mood(theme.tune);
  for (const s of L.solids) for (const o of L.solids) if (o.kind === 'earth' && o !== s && o.y <= s.y) { if (Math.abs(o.x + o.w - s.x) < 1) s.joinL = 1; if (Math.abs(s.x + s.w - o.x) < 1) s.joinR = 1; }
}
const cam = { x: 0, y: 0, z: 1 };
let W = 0, H = 0, sc = 1, vw = 0, vh = 0, low = .74;
function size() {
  const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d;
  sc = Math.min(H / 600, W / 540); vw = W / sc; vh = H / sc; low = H > W ? .64 : .76; ctx.dpr = d;
}
addEventListener('resize', size); size();

/* ---------- Blood (or stuffing) ---------- */
const RED = ['#d3182b', '#b30f24', '#ee3340'], FLUFF = ['#fff6e2', '#ffe3b0', '#ffffff'];
const col = () => { const p = A.mood.gore ? RED : FLUFF; return p[Math.random() * 3 | 0]; };
function spray(x, y, n, vx = 0, vy = -260, spread = 260, r = 5) { n *= .55; for (let i = 0; i < n && bits.length < 500; i++) bits.push({ x, y, vx: vx + R(-spread, spread), vy: vy + R(-spread, spread), r: R(r * .4, r * 1.3), c: col(), wet: 1, life: 3 }); }
function puff(x, y, n, c, sp = 160, r = 8) { for (let i = 0; i < n; i++) bits.push({ x, y, vx: R(-sp, sp), vy: R(-sp, sp * .4), r: R(r * .5, r), c, life: R(.25, .6), max: .6 }); }
function floorAt(x, y) {
  let f = 1e4;
  for (const s of L.solids) if (x >= s.x && x <= s.x + s.w && s.y >= y - 26) f = Math.min(f, s.y);
  for (const s of L.plats) if (x >= s.x && x <= s.x + s.w && s.y >= y - 8) f = Math.min(f, s.y);
  for (const r of L.pits) if (x > r.x && x < r.x + r.w) f = Math.min(f, r.y + 6);
  return f;
}
const stain = (x, y, r) => { stains.push({ x, y, r, c: col(), d: R(4, 22) }); if (stains.length > 420) stains.shift(); };
const add = (kind, x, y, o = {}) => { const p = { kind, x, y, vx: 0, vy: 0, rot: 0, vr: 0, age: 0, bleed: 0, stand: 0, rad: 12, ...o }; pieces.push(p); return p; };
const later = (t, f) => queue.push({ t, f });
const near = (type, x) => G.ents.filter(e => e.type === type).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];

/* ---------- How to die (the deaths themselves are in deaths.js) ---------- */
const found = new Set((store.get('ways') || '').split(',').filter(Boolean));
const say = (x, y, s, c = '#fff', d = 1) => pops.push({ x, y, s, c, t: 0, d });
const kit = { add, spray, puff, later, near, floorAt, stain, sfx, R, say, ghost: (x, y, tag = '', size = .7) => ghosts.push({ x, y, t: 0, tag, size }), shake: v => { if (!calm) shake = v; }, redden: () => { redWater = 4; }, water: x => L.rivers.find(r => x > r.x - 40 && x < r.x + r.w + 40)?.y };
let ownTurn = true, force = '';
function choose(kind) { // every other death is the animal's own; the rest try what you have not seen yet
  if (force) return force;
  if (OWN_FOR.includes(kind)) { const own = ownTurn; ownTurn = !ownTurn; if (own || mode === 'title') return A.CAST[A.hero.id].sig; }
  const o = FOR[kind], fresh = o.filter(id => !found.has(id)); return (fresh.length ? fresh : o)[Math.random() * (fresh.length || o.length) | 0];
}
function gore(e) {
  const id = choose(e.kind), bloody = { slice: 'axe', half: 'saw', squash: e.big ? 'boulder' : G.ents.some(q => q.type === 'crusher' && Math.abs(q.x - e.sx) < 5) ? 'crusher' : 'coconut' }[e.kind];
  slow = calm ? 0 : .3; shake = calm ? 0 : 1; after = LASTS[id] || 2.3; deadFor = 0; tune(false);
  if (bloody) { const b = near(bloody, e.sx); if (b && Math.abs(b.x - e.x) < 320) b.bloody = 1; }
  DEATHS[id](kit, e);
  if (id !== 'nine') later(Math.max(.75, after - 1.5), () => { kit.ghost(e.x, Math.min(e.y, -20) - 20); sfx('angel'); });
  if (mode !== 'play') return;
  const l = LINES[id], isNew = !found.has(id); $('line').textContent = l[Math.random() * l.length | 0];
  if (isNew) { found.add(id); store.set('ways', [...found].join()); const n = document.createElement('small'); n.textContent = `New way to die: ${found.size} of ${TOTAL}`; $('line').append(n); }
  $('line').className = 'show';
}
const banner = (text, small) => { $('line').textContent = text; if (small) { const n = document.createElement('small'); n.textContent = small; $('line').append(n); } $('line').className = 'show'; };
function hearts() { const b = G.ents.find(e => e.type === 'boss'); $('boss').hidden = !G.fight || !b || mode !== 'play'; if (G.fight && b) { $('bn').textContent = LEVELS[L.n].title; document.querySelectorAll('#boss i').forEach((i, k) => { i.className = k < b.hp ? '' : 'out'; }); } }
const BITS = { king: ['crown', '#8d3fc4'], frost: ['hat', '#f4fbff'], magma: ['skull', '#ff7a12'], jack: ['nose', '#ff86bd'] };
const pop = (x, y, s, c = '#fff') => pops.push({ x, y, s, c, t: 0 });
const GOO = { get grumble() { return theme.monster[0]; }, spiky: '#8a5b41', toad: '#7cc22e', wasp: '#ffc21f' };
function events() {
  for (const e of G.ev.splice(0)) {
    if (e.e === 'die') { gore(e); hud(); }
    else if (e.e === 'fruit') { sfx(e.kind === 'gold' ? 'gold' : 'fruit'); pop(e.x, e.y, '+' + e.v, e.kind === 'gold' ? '#ffe34d' : '#fff'); puff(e.x, e.y, 7, '#8fdc3c', 130, 6); hud(); }
    else if (e.e === 'stomp') { sfx('stomp'); puff(e.x, e.y - 12, 26, GOO[e.type], 280, 9); add('eye', e.x, e.y - 20, { vx: R(-160, 160), vy: -480, vr: 9, rad: 7 }); pop(e.x, e.y - 30, '+20'); hud(); }
    else if (e.e === 'jump') { sfx('jump'); puff(e.x, e.y, 4, '#fff8e0', 60, 6); }
    else if (e.e === 'land') { sfx('land'); puff(e.x, e.y, 4, '#fff8e0', 80, 6); }
    else if (e.e === 'check') { sfx('check'); pop(e.x, e.y - 90, 'Grave reserved'); }
    else if (e.e === 'thud') { sfx('thud'); puff(e.x, e.y, 10, '#d9b98a', 170, 10); if (e.big && !calm) shake = .8; }
    else if (e.e === 'boom') { sfx('boom'); puff(e.x, e.y, 26, '#ff7a12', 380, 20); puff(e.x, e.y, 18, '#ffe34d', 260, 16); puff(e.x, e.y, 14, '#5b4a50', 200, 22); if (!calm) shake = 1.4; }
    else if (e.e === 'sting') { sfx('swell'); pop(e.x, e.y - 80, 'Uh-oh'); }
    else if (e.e === 'twice') { sfx('jump'); puff(e.x, e.y, 8, '#fff', 110, 8); }
    else if (e.e === 'shell') { sfx('pop'); add('shell', e.x, e.y - 24, { vx: -G.p.face * 200, vy: -520, vr: 10, rad: 17 }); say(e.x, e.y - 90, 'My shell!'); puff(e.x, e.y - 20, 10, '#fff', 150, 8); }
    else if (e.e === 'pepper') { sfx('pepper'); say(e.x, e.y - 20, 'HOT HOT HOT', '#ff9a3c', 1.4); puff(e.x, e.y, 16, '#ff5a1f', 220, 10); mood(theme.tune, 1.35); hot7 = true; }
    else if (e.e === 'boing') { sfx('boing'); puff(e.x, e.y - 20, 5, '#fff', 90, 7); }
    else if (e.e === 'fizz') { puff(e.x, e.y, 9, e.type === 'fire' ? '#ff7a12' : '#e8f4ff', 140, 8); sfx('land'); }
    else if (e.e === 'laugh') sfx('laugh');
    else if (e.e === 'fire') { sfx('fire'); puff(e.x, e.y - 20, 12, '#ff7a12', 170, 11); }
    else if (e.e === 'bossin') { sfx('roar'); if (!calm) shake = 1; const b = LEVELS[L.n]; banner(b.title, b.tag); later(1.7, () => { if (!G.p.dead) $('line').className = ''; }); mood(theme.tune, 1.22); hearts(); }
    else if (e.e === 'bosshit') { sfx('ouch'); sfx('stomp'); if (!calm) shake = .9; const [, c] = BITS[e.kind]; puff(e.x, e.y - 70, 30, c, 330, 12); spray(e.x, e.y - 70, 26, 0, -260, 240); say(e.x, e.y - 130, ['', 'Last one!', 'Ow!'][e.hp], '#ffe34d', 1.3); hearts(); hud(); }
    else if (e.e === 'bossdie') {
      const [k, c] = BITS[e.kind]; sfx('boom'); sfx('splat', .1); later(.5, () => sfx('fanfare')); if (!calm) { shake = 2; slow = .5; }
      puff(e.x, e.y - 60, 70, c, 520, 22); puff(e.x, e.y - 60, 30, '#fff', 300, 14); spray(e.x, e.y - 60, 170, 0, -330, 480, 8); add(k, e.x, e.y - 80, { vy: -760, vx: 40, vr: 4, rad: 15 });
      for (const d of [-1, 1]) { add('eye', e.x, e.y - 70, { vx: d * 210, vy: -600, vr: d * 9, rad: 9, s: 1.5 }); add('bone', e.x, e.y - 40, { vx: d * 280, vy: -420, vr: d * 10, rad: 8, s: 1.3 }); }
      for (let i = 0; i < 6; i++) later(.4 + i * .16, () => pop(e.x + R(-120, 120), e.y - R(40, 190), '+100', '#ffe34d')); banner(`${LEVELS[L.n].title} is no more`, 'The picnic is just ahead'); later(2.3, () => { if (!G.p.dead) $('line').className = ''; }); mood(theme.tune); hearts(); hud();
    }
    else if (e.e === 'win') { sfx('win'); tune(false); winT = .001; winFlat = false; }
    else if (['creak', 'fuse', 'rumble', 'shoot', 'bolt'].includes(e.e) && Math.abs(e.x - G.p.x) < 700) sfx(e.e);
  }
}

/* ---------- Loose bits each frame ---------- */
function mess(dt) {
  for (const q of queue) q.t -= dt; const due = queue.filter(q => q.t <= 0); queue = queue.filter(q => q.t > 0); due.forEach(q => q.f());
  for (const b of bits) {
    b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.wet) { b.vy += 1300 * dt; const f = floorAt(b.x, b.y - b.vy * dt); if (L.solids.some(s => s.kind === 'earth' && b.x > s.x && b.x < s.x + s.w && b.y > s.y + 40)) b.life = 0; else if (b.y >= f) { stain(b.x, f, b.r * R(1, 2.4)); b.life = 0; } } else { b.vx *= .95; b.vy *= .95; }
  }
  bits = bits.filter(b => b.life > 0);
  for (const p of pieces) {
    p.age += dt; if (p.life && p.age > p.life) { p.gone = 1; continue; }
    if (p.tick) p.tick(p, dt);
    else if (p.still) { if (p.sink > 0) { p.y += 9 * dt; p.sink -= 9 * dt; } }
    else if (p.stand > 0) {
      p.stand -= dt; p.vy += 1800 * dt; p.y += p.vy * dt; p.x += (p.stagger ? Math.sin(p.age * 5) * 70 : p.vx) * dt; p.vx *= .96; const f = floorAt(p.x, p.y - 12); if (p.y > f) { p.y = f; p.vy = 0; }
      if (p.stand <= 0) { p.topple = 1; sfx('thud'); }
    } else if (p.topple) { const g = p.fall * 1.5; p.rot += (g - p.rot) * Math.min(1, dt * 9); }
    else {
      p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.float !== undefined) { if (p.y > p.float) { p.vy += (p.float - p.y) * 60 * dt - 1500 * dt; p.vy *= .93; p.vr *= .95; p.vx *= .97; } }
      else { const half = p.kind === 'left' || p.kind === 'right', f = floorAt(p.x, p.y + p.rad - p.vy * dt) - (half ? 16 : p.rad); if (p.y > f && p.vy > 0) { p.y = f; if (p.vy > 200) { if (p.kind === 'head') sfx('bounce'); if (p.bleed > 0) spray(p.x, p.y, 6, 0, -120, 100, 4); } p.vy *= -.45; p.vx *= .72; p.vr = half || p.kind === 'whole' ? 0 : p.vx / p.rad; if (half) p.rot = Math.sign(p.rot) * 1.45; if (Math.abs(p.vy) < 60) p.vy = 0; } }
    }
    if (p.neck > 0 && Math.random() < .5) { const k = p.neck; p.neck -= dt; const pulse = .55 + Math.abs(Math.sin(p.age * 11)) * .6, rx = Math.sin(p.rot), ry = Math.cos(p.rot); spray(p.x + rx * 34, p.y - ry * 34, 2, rx * 300, -ry * 430 * pulse * Math.min(1, k) - 60, 45, 5); if (Math.random() < .1) sfx('drip'); }
    if (p.bleed > 0) { p.bleed -= dt; if (Math.random() < .5) spray(p.x, p.y, 1, 0, -40, 60, 4.5); }
  }
  pieces = pieces.filter(p => !p.gone);
  if (pieces.length > 40) pieces.splice(0, pieces.length - 40);
  for (const p of pops) p.t += dt / (p.d || 1); pops = pops.filter(p => p.t < 1);
  graves = graves.map((g, i) => i && i <= G.cp && mode !== 'title' ? Math.min(1, g + dt * 4) : i ? 0 : 0);
  for (const g of ghosts) { g.t += dt; g.y -= 90 * dt; } ghosts = ghosts.filter(g => g.t < 2.4);
  redWater = Math.max(0, redWater - dt); shake = Math.max(0, shake - dt * 3);
}

/* ---------- Drawing ---------- */
function draw(dt) {
  const c = ctx, p = G.p, t = G.t;
  let look = p.x + p.face * 60, gy = p.ground ? p.y : cam.gy ?? 0; cam.gy = gy; const k = 1 - Math.exp(-dt * 6);
  if (G.fight && L.boss) { const m = (L.boss.a + L.boss.b) / 2, room = Math.max(0, (L.boss.b - L.boss.a) / 2 + 50 - vw / 2); look = Math.max(m - room, Math.min(m + room, look)); }
  if (!p.dead) { cam.x += (look - cam.x) * k; const top = p.y + vh * (low - .34); cam.y += (Math.min(gy, top, 0 + 30) - cam.y) * k; }
  cam.z += ((p.dead && !calm ? 1.14 : 1) - cam.z) * Math.min(1, dt * 5);
  const z = sc * cam.z, d = c.dpr, ox = mode === 'title' && W > 760 ? W * .7 : W * .5;
  const x0 = Math.max(cam.x, mode === 'title' ? -1e9 : ox / z - 30), jx = shake > 0 ? R(-7, 7) * shake : 0, jy = shake > 0 ? R(-7, 7) * shake : 0, gl = H * low;
  c.setTransform(d, 0, 0, d, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, theme.sky[0]); g.addColorStop(.45, theme.sky[1]); g.addColorStop(.8, theme.sky[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = `rgba(${theme.sun},.8)`; A.ell(c, W * .72, H * .2, H * .09, H * .09); c.fill(); c.fillStyle = `rgba(${theme.sun},.28)`; A.ell(c, W * .72, H * .2, H * .15, H * .15); c.fill();
  const bh = gl * 1.12, bw = back.W * bh / back.H;
  [['far', .1], ['mid', .28], ['near', .55]].forEach(([n, v]) => { const y = gl - bh * .97 - cam.y * v * sc * .5; let x = -((x0 * v * sc) % bw + bw) % bw; for (; x < W; x += bw) c.drawImage(back[n], x, y, bw + 1, bh); if (n === 'mid') { c.save(); c.globalAlpha = theme.rays; c.fillStyle = '#fffbd0'; for (let i = 0; i < 4; i++) { const q = W * (.1 + i * .28) + Math.sin(clock * .3 + i) * 20; c.beginPath(); c.moveTo(q, 0); c.lineTo(q + 90 * sc, 0); c.lineTo(q - 120 * sc, H); c.lineTo(q - 330 * sc, H); c.fill(); } c.restore(); } });

  c.fillStyle = theme.base; c.fillRect(0, gl - cam.y * .55 * sc * .5 + bh * .02, W, H);

  c.setTransform(d * z, 0, 0, d * z, (ox - x0 * z + jx) * d, (gl - cam.y * z + jy) * d);
  const a = x0 - ox / z - 60, b = a + W / z + 120, vis = (x, m = 80) => x > a - m && x < b + m;
  for (const r of L.pits) if (r.x < b && r.x + r.w > a) A.pitBack(c, r);
  if (L.wheel && vis(L.wheel.x, 400)) A.wheel(c, L.wheel, t);
  if (L.boss && LEVELS[L.n].boss === 'magma') for (const h of [.14, .38, .62, .86]) { const x = L.boss.a + (L.boss.b - L.boss.a) * h; if (vis(x)) { c.save(); A.drawEnt.vent(c, { x, y: L.boss.y, per: 1e9, ph: 0 }, 0); c.restore(); } }
  c.strokeStyle = theme.vine; c.lineWidth = 3; for (const f of L.fruits) if (!G.got[f.id] && vis(f.x)) { c.beginPath(); c.moveTo(f.x + 3, f.y - 16); c.lineTo(f.x + 3, f.top); c.stroke(); }
  for (const tr of L.trees) if (vis(tr.x, 240)) A.tree(c, tr);
  if (vis(L.finish.x, 200)) A.finish(c, L.finish.x, L.finish.y, clock);
  L.cps.forEach((q, i) => { if (i && vis(q.x)) A.grave(c, q.x, q.y, graves[i], clock, i); });
  for (const f of L.fruits) if (!G.got[f.id] && vis(f.x)) A.fruit(c, f.kind, f.x, f.y, clock);
  const ent = types => { for (const e of G.ents) if (!e.gone && types.includes(e.type) && vis(e.x, 300)) { c.save(); if (e.full) { const f = 1.3 + Math.sin(clock * 16) * .06; c.translate(e.x, e.y); c.scale(f, f); c.translate(-e.x, -e.y); } A.drawEnt[e.type](c, e, t); c.restore(); } };
  ent(['snapper', 'axe', 'croc', 'saw', 'spikes', 'vent', 'crusher', 'spring']);
  for (const s of L.plats) if (s.log && vis(s.x, 200)) A.log(c, s.x, s.y, s.w);
  for (const s of L.solids) if (s.kind !== 'earth' && vis(s.x, 100)) A.earth(c, s, a, b);
  for (const s of L.solids) if (s.kind === 'earth' && s.x < b && s.x + s.w > a) A.earth(c, s, a, b);
  ent(['mover', 'crumble']);
  if (L.boss) { A.gate(c, L.boss.a, L.boss.y, clock, G.fight); A.gate(c, L.boss.b, L.boss.y, clock, !G.bossDead); }
  ent(['boss']);
  for (const s of stains) if (vis(s.x)) { c.fillStyle = s.c; A.ell(c, s.x, s.y + 2, s.r, Math.min(5, s.r * .4)); c.fill(); if (s.r > 6 && A.mood.gore) { c.beginPath(); c.roundRect(s.x - 2, s.y, 4, s.d, 2); c.fill(); } }
  for (const q of pieces) if (vis(q.x)) A.piece(c, q, clock);
  if (!p.dead && !(G.won && winFlat)) {
    if (!(p.safe > 0 && mode === 'play' && Math.sin(clock * 40) > .5)) { c.save(); c.translate(p.x, p.y); if (p.star > 0) for (const [q, o] of [[46, .22], [34, .4]]) { c.globalAlpha = o * (p.star < 1.5 ? .5 + Math.sin(clock * 24) * .5 : 1); c.fillStyle = `hsl(${clock * 500 % 360} 95% 62%)`; A.ell(c, 0, -32, q + Math.sin(clock * 14) * 3, q + 6); c.fill(); c.globalAlpha = 1; }
      c.scale(p.face, 1); A.bix(c, { bare: A.hero.id === 'sheldon' && !p.shell, t: clock, run: p.run, ground: p.ground, vy: p.vy, moving: Math.abs(p.vx) > 30, swell: p.swell > 0 ? (.75 - p.swell) * 1.5 : 0, look: p.swell > 0 || (!G.won && p.vy > 700) ? 'wide' : G.won ? (winT > 2 ? 'wide' : 'happy') : p.idle > 11 ? 'sleepy' : 'normal', arms: G.won ? 'up' : '' }); c.restore(); }
  }
  ent(['grumble', 'spiky', 'toad', 'wasp', 'coconut', 'bomb', 'boulder', 'cloud']);
  for (const q of G.blades) A.blade(c, q, t); for (const q of G.shots) A.shot(c, q, t);
  if (G.won && winT > 1.7) piano(c);
  for (const q of L.rivers) if (q.x < b && q.x + q.w > a) A.water(c, q, clock, redWater);
  for (const q of bits) { c.globalAlpha = q.wet ? 1 : Math.min(1, q.life / .3); c.fillStyle = q.c; A.ell(c, q.x, q.y, q.r, q.r); c.fill(); } c.globalAlpha = 1;
  for (const g of ghosts) A.angel(c, g.x, g.y, g.t, Math.min(1, g.t * 3, (2.4 - g.t) * 2), g.size, g.tag);
  c.save(); c.setTransform(d, 0, 0, d, 0, 0); weather(c, W, H, clock, cam.x * sc); c.restore();
  c.textAlign = 'center'; c.font = '26px "Lilita One",sans-serif'; c.lineJoin = 'round';
  for (const q of pops) { c.globalAlpha = Math.min(1, (1 - q.t) * 5); c.lineWidth = 7; c.strokeStyle = '#3a1420'; c.strokeText(q.s, q.x, q.y - q.t * 50); c.fillStyle = q.c; c.fillText(q.s, q.x, q.y - q.t * 50); } c.globalAlpha = 1;
}
let pianoY = 0;
function piano(c) { c.save(); c.translate(G.p.x, pianoY); A.drop(c, L.n); c.restore(); } // home at last
function winning(dt) {
  winT += dt; const y = G.p.y;
  if (winT > 1.7 && winT - dt <= 1.7) sfx('whistle');
  if (winT > 1.7 && !winFlat) { pianoY = y - 900 + 900 * ((winT - 1.7) / .95) ** 2; if (pianoY >= y) { pianoY = y; winFlat = true; sfx('boom'); sfx('squash'); shake = calm ? 0 : 1.6; spray(G.p.x - 50, y - 6, 60, -300, -220, 200, 7); spray(G.p.x + 50, y - 6, 60, 300, -220, 200, 7); for (const s of [-1, 1]) add('arm', G.p.x + s * 60, y - 10, { vx: s * 220, vy: -480, vr: s * 9, rad: 6 }); add('eye', G.p.x, y - 100, { vx: 90, vy: -500, vr: 8, rad: 7 }); later(.9, () => { kit.ghost(G.p.x, y - 90); sfx('angel'); }); } }
  if (winT > 5.2 && mode === 'play') results();
}

/* ---------- Input ---------- */
const keys = {}, touch = { x: 0, jump: false };
const MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'j', KeyW: 'j', Space: 'j', KeyZ: 'j' };
addEventListener('keydown', e => {
  if (mode === 'play') { if (e.code === 'Escape' || e.code === 'KeyP') return pause(); const k = MAP[e.code]; if (k) { e.preventDefault(); if (k === 'j' && !e.repeat) skip(); keys[k] = true; } }
  else if (mode === 'pause' && e.code === 'Escape') resume();
});
addEventListener('keyup', e => { const k = MAP[e.code]; if (k) keys[k] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; touch.x = 0; touch.jump = false; });
const pad = $('pad'), jb = $('jump');
const aim = e => { const r = pad.getBoundingClientRect(); touch.x = e.clientX < r.left + r.width / 2 ? -1 : 1; pad.dataset.on = touch.x; };
pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); aim(e); }); pad.addEventListener('pointermove', e => { if (touch.x) aim(e); });
for (const n of ['pointerup', 'pointercancel']) { pad.addEventListener(n, () => { touch.x = 0; pad.dataset.on = 0; }); jb.addEventListener(n, () => { touch.jump = false; jb.classList.remove('on'); }); }
jb.addEventListener('pointerdown', e => { jb.setPointerCapture(e.pointerId); touch.jump = true; jb.classList.add('on'); skip(); });
addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') document.body.classList.add('touch'); }, true);
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
addEventListener('contextmenu', e => e.preventDefault());
const input = () => ({ x: touch.x || (keys.r ? 1 : 0) - (keys.l ? 1 : 0), jump: touch.jump || !!keys.j });
const skip = () => { if (G.p.dead && deadFor > .8) after = Math.min(after, .01); };

/* ---------- Screens ---------- */
function hud() { $('fr').textContent = G.fruit; $('de').textContent = G.deaths; $('pt').textContent = G.score; }
const show = id => { for (const s of ['title', 'paused', 'over']) $(s).hidden = s !== id; document.body.classList.toggle('play', !id); };
function clean() { bits = []; pieces = []; stains = []; pops = []; queue = []; ghosts = []; after = -1; winT = 0; winFlat = false; shake = slow = 0; $('line').className = ''; }
function demo() { if (!L || L.n !== 0) load(0); mood(theme.tune); G = newGame(L); G.fight = false; hearts(); G.ev = []; const q = L.ents.find(e => e.type === 'axe'); G.p.x = q.x - 170; G.p.y = -T; G.p.safe = 0; G.t = R(0, 5); cam.x = q.x - 60; cam.y = -T; after = -1; }
function start() { document.activeElement?.blur(); wake(); clean(); load(chosen); hot7 = false; ownTurn = true; G = newGame(L, A.hero.id); cam.x = G.p.x + 200; cam.y = 0; mode = 'play'; show(null); hud(); hearts(); tune(true); banner(`${chosen + 1}. ${LEVELS[chosen].name}`, A.CAST[A.hero.id].can); later(1.8, () => { if (!G.p.dead) $('line').className = ''; }); }
function pause() { if (mode !== 'play') return; $('pw').textContent = `Ways to die found: ${found.size} of ${TOTAL}`; mode = 'pause'; tune(false); sleep(); show('paused'); $('go').focus(); }
function resume() { document.activeElement?.blur(); wake(); mode = 'play'; show(null); tune(!G.p.dead && !G.won); }
const MORALS = ['Look both ways, then look up.', 'An apple a day keeps nothing away.', 'Quit while you still have a head.', 'Nature is beautiful. Stay indoors.', 'Never play under a piano.', 'Sharing is caring. Duck.', 'If it smiles, run.', 'Always pack a spare head.'];
function results() {
  const n = L.n, last = n === LEVELS.length - 1, key = 'best' + n; mode = 'over'; hearts(); if (!last && open < n + 1) { open = n + 1; store.set('open', open); }
  const best = Math.max(G.score, +store.get(key) || (n ? 0 : +store.get('best')) || 0); store.set(key, best); $('oh').textContent = last ? 'Home for good' : 'Home, sort of'; $('next').hidden = last; $('again').className = last ? 'big' : 'txt';
  $('rf').textContent = `${G.fruit} of ${L.fruits.length}`; $('rd').textContent = G.deaths; $('rs').textContent = G.score; $('rw').textContent = `${found.size} of ${TOTAL}`; $('rb').textContent = best; $('rt').textContent = `${Math.floor(G.time / 60)}:${String(Math.floor(G.time % 60)).padStart(2, '0')}`;
  $('moral').textContent = MORALS[Math.random() * MORALS.length | 0]; show('over'); $(last ? 'again' : 'next').focus();
}
$('start').onclick = start; $('again').onclick = start; $('next').onclick = () => { chosen = L.n + 1; start(); }; $('go').onclick = resume; $('restart').onclick = start; $('pause').onclick = pause;
function pick(id) { A.hero.id = A.CAST[id] ? id : 'bix'; store.set('hero', A.hero.id); const h = A.CAST[A.hero.id]; $('who').textContent = `${h.name} the ${h.kind}`; $('can').textContent = h.can; $('how').textContent = h.how; $('start').textContent = `Play as ${h.name}`; document.querySelectorAll('#cast button').forEach(b => b.setAttribute('aria-pressed', b.value === A.hero.id)); }
for (const id in A.CAST) {
  const b = document.createElement('button'), k = document.createElement('canvas'); b.value = id; b.setAttribute('aria-label', `${A.CAST[id].name} the ${A.CAST[id].kind}`); k.width = k.height = 144; A.hero.id = id; const c = k.getContext('2d'); c.translate(68, 84); c.scale(2, 2); if (id === 'hopkins') { c.scale(.84, .84); c.translate(0, 9); } A.head(c, 'normal', 1); b.append(k); $('cast').append(b);
  b.onclick = () => { pick(id); wake(); clean(); demo(); };
}
LEVELS.forEach((l, n) => { const b = document.createElement('button'); b.value = n; b.innerHTML = `<b>${n + 1}</b> ${l.name}`; b.onclick = () => { chosen = n; levelsUI(); }; $('levels').append(b); });
function levelsUI() { document.querySelectorAll('#levels button').forEach((b, n) => { b.disabled = n > open; b.setAttribute('aria-pressed', n === chosen); b.setAttribute('aria-label', `Level ${n + 1}, ${LEVELS[n].name}${n > open ? ', locked' : ''}`); }); }
pick(store.get('hero'));
for (const b of document.querySelectorAll('.swap')) b.onclick = () => { wake(); clean(); mode = 'title'; levelsUI(); demo(); show('title'); $('start').focus(); };
let muted = store.get('mute') === '1'; const snd = () => { setMute(muted); $('mute').setAttribute('aria-pressed', muted); $('mute').setAttribute('aria-label', muted ? 'Sound off' : 'Sound on'); };
$('mute').onclick = () => { muted = !muted; store.set('mute', muted ? 1 : 0); wake(); snd(); $('mute').blur(); }; snd();
A.mood.gore = store.get('gore') !== '0';
const goreUI = () => document.querySelectorAll('.gore button').forEach(b => b.setAttribute('aria-pressed', (b.value === '1') === A.mood.gore));
document.querySelectorAll('.gore button').forEach(b => b.onclick = () => { A.mood.gore = b.value === '1'; store.set('gore', b.value); stains = []; goreUI(); }); goreUI();
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

/* ---------- Loop ---------- */
function frame(now) {
  requestAnimationFrame(frame); const real = Math.min((now - last) / 1000, .05); last = now;
  if (mode === 'pause') return;
  let dt = real; if (slow > 0) { slow -= real; dt *= .22; }
  clock += dt; acc += dt;
  const inp = mode === 'title' ? { x: 1, jump: false } : mode === 'over' ? { x: 0, jump: false } : input();
  while (acc >= STEP) { step(G, L, inp); acc -= STEP; }
  if (mode === 'title') G.ev = G.ev.filter(e => e.e === 'die');
  events(); mess(dt); if (G.won) winning(dt);
  if (mode === 'play' && G.p.idle > 11 && !G.p.dead && (zzz += dt) > 1.5) { zzz = 0; say(G.p.x + 26, G.p.y - 66, 'Z', '#fff', 1.6); }
  if (G.p.dead) { after -= dt; deadFor += dt; if (after <= 0) { $('line').className = ''; if (mode === 'title') demo(); else { spawn(G, L); G.fight = false; hot7 = false; mood(theme.tune); hearts(); cam.x = G.p.x + 60; cam.y = Math.min(0, G.p.y); tune(true); } } }
  else if (mode === 'title' && (demoWait += real) > 5) { demoWait = 0; demo(); }
  if (hot7 && !(G.p.star > 0)) { hot7 = false; mood(theme.tune, G.fight ? 1.22 : 1); } if (G.p.star > 0 && Math.random() < .5) puff(G.p.x - G.p.face * 14, G.p.y - 20, 1, '#ff7a12', 70, 9);
  draw(dt); tick();
}
chosen = open; levelsUI(); demo(); show('title');
const hot = window.claude?.hot; // keep the run when a new version of the page is published
hot?.snapshot?.(() => ({ v: 1, run: mode === 'play' || mode === 'pause' ? { level: L.n, cp: G.cp, got: G.got, fruit: G.fruit, score: G.score, deaths: G.deaths, time: G.time, kills: G.kills } : null }));
hot?.ready?.(d => { if (d?.v === 1 && d.run) { const { level = 0, ...run } = d.run; chosen = Math.min(level, LEVELS.length - 1); start(); Object.assign(G, run); G.cp = Math.min(G.cp, L.cps.length - 1); G.ev = []; spawn(G, L); cam.x = G.p.x; hud(); pause(); } });
if (new URLSearchParams(location.search).has('test')) window.T = { get G() { return G; }, get L() { return L; }, A, pick, force(id) { force = id; }, level(n) { chosen = n; }, go(cp) { start(); G.cp = cp; spawn(G, L); cam.x = G.p.x; cam.y = G.p.y; }, tele(x) { G.p.x = x * 48; G.p.y = -300; G.p.safe = 0; cam.x = G.p.x; }, results };
requestAnimationFrame(t => { last = t; frame(t); });
