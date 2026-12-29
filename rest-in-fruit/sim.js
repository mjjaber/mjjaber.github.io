// The rules of the game: physics, monsters, traps. The levels are in levels.js, the bosses in boss.js. No drawing and no sound here,
// so the bot in tests/ can play it without a browser. Things that happen are pushed to G.ev.
// Units: 1 tile = 48 px, x grows right, y grows down, ground height h is in tiles above y = 0.
import { bossStep } from './boss.js';
export const T = 48;
const GRAV = 2100, JUMP = 800, SPEED = 300;
export const STEP = 1 / 120;

/* ---------- State ---------- */
const clone = o => JSON.parse(JSON.stringify(o));
// hero: which animal, for its ability ('' has none)
export function newGame(L, hero = '') {
  const G = { t: 0, got: {}, fruit: 0, score: 0, deaths: 0, cp: 0, kills: 0, time: 0, won: false, ev: [], blades: [], shots: [], hero, bossDead: false };
  spawn(G, L);
  return G;
}
export function spawn(G, L) {
  const c = L.cps[G.cp];
  G.p = { x: c.x, y: c.y, vx: 0, vy: 0, face: 1, ground: true, coyote: 0, buf: 0, held: false, on: -1, dead: '', run: 0, safe: .6, swell: 0, star: 0, twice: false, shell: G.hero === 'sheldon' };
  for (const f of L.fruits) if (f.kind === 'pepper') delete G.got[f.id];
  G.ents = clone(L.ents); G.blades = []; G.shots = []; G.bossDead = false;
  G.ev.push({ e: 'spawn', x: c.x, y: c.y });
}
export const HALF = 15, TALL = 54;       // the hero's hit box

function die(G, kind, x, y, o = {}) {
  const p = G.p;
  if (p.dead || G.won || p.safe > 0 || (p.star > 0 && !o.sure)) return;
  if (p.shell && !o.sure) { p.shell = false; p.safe = 1.3; p.vy = -430; p.spring = true; p.swell = 0; G.ev.push({ e: 'shell', x: p.x, y: p.y }); return; }
  p.dead = kind; G.deaths++;
  G.ev.push({ e: 'die', kind, x: p.x, y: p.y, face: p.face, dir: Math.sign(p.x - x) || 1, vx: p.vx, sx: x, sy: y, ...o });
}
const wave = (t, per) => .5 - .5 * Math.cos(t / per * Math.PI * 2);

/* where moving things are at time t */
export const axeAt = (e, t) => { const a = e.amp * Math.sin((t / e.per) * 6.2832 + e.ph); return { a, x: e.x + Math.sin(a) * e.len, y: e.y + Math.cos(a) * e.len }; };
export const slideAt = (e, t) => { const w = wave(t + (e.ph || 0), e.per); if (e.circ) { const q = (t / e.per + (e.ph || 0)) * 6.2832; return { x: e.x0 + Math.cos(q) * e.circ, y: e.y0 + Math.sin(q) * e.circ }; } return { x: e.x0 + e.dx * w, y: e.y0 - e.dy * w }; };
export const crocAt = (e, t) => { const k = ((t + e.ph) % e.per) / e.per; const up = k < .45 ? Math.sin(k / .45 * Math.PI) : 0; return { x: e.x, y: e.y - up * 4.1 * T, up, falling: k > .225 }; };
// 0 = hidden in the stump, 1 = fully out
export const snapAt = (e, t) => { const k = (t + e.phase) % 3.2; return k < 1.5 ? 0 : k < 1.75 ? (k - 1.5) / .25 : k < 2.95 ? 1 : (3.2 - k) / .25; };

// fire: 0 = off, up to .5 = sparks as a warning, 1 = burning
export const ventAt = (e, t) => { const k = (t + e.ph) % e.per; return k < 1.1 ? 0 : k < 1.6 ? .5 : k < 2.45 ? 1 : 0; };
// the cloud: seconds into its cycle; it stops at 1.5, strikes at 2.1
export const cloudAt = (e, t) => (t + e.ph) % e.per;
export const BOLT = [2.1, 2.3];

// the crusher: how high its underside hangs (0 = on the ground), and whether it can hurt
export const CRUSH = 4.3 * T;
export const crushAt = (e, t) => { const k = (t + e.ph) % e.per, q = k < 1.4 ? 1 : k < 1.54 ? 1 - ((k - 1.4) / .14) ** 2 : k < 2 ? 0 : Math.min(1, (k - 2) / .7); return { up: q * CRUSH, shake: k > 1.05 && k < 1.4, hot: k > 1.4 && k < 2.05 }; };

export const groundAt = (L, x) => { let y = 1e5; for (const s of L.solids) if (s.kind === 'earth' && x >= s.x && x <= s.x + s.w) y = Math.min(y, s.y); return y; };

/* ---------- One step ---------- */
export function step(G, L, inp) {
  const dt = STEP, p = G.p, t0 = G.t; G.t += dt;
  if (!p.dead && !G.won) { G.time += dt; hero(G, L, inp, dt, t0); }
  things(G, L, dt);
}

function hero(G, L, inp, dt, t0) {
  const p = G.p;
  p.safe = Math.max(0, p.safe - dt);
  // stand still for long enough and boredom gets you (once, until you move again)
  if (inp.x || inp.jump) { p.idle = 0; G.dozed = false; } else if (!G.dozed && (p.idle = (p.idle || 0) + dt) > 20 && p.ground) { G.dozed = true; return die(G, 'bored', p.x, p.y, { sure: 1 }); }
  if (p.swell > 0) { p.swell -= dt; inp = { x: 0, jump: false }; if (p.swell <= 0) { p.swell = 0; return die(G, 'burst', p.x, p.y, { swell: 1 }); } }
  p.star = Math.max(0, p.star - dt);
  const want = inp.x * SPEED * (p.star > 0 ? 1.25 : G.hero === 'gravy' ? 1.13 : 1), acc = p.ground ? (L.ice ? 900 : 2600) : 1900;
  p.vx += Math.max(-acc * dt, Math.min(acc * dt, want - p.vx));
  if (inp.x) p.face = Math.sign(inp.x);
  if (inp.jump && !p.held) p.buf = .12;
  p.held = inp.jump;
  p.buf -= dt; p.coyote -= dt;
  if (p.buf > 0 && p.coyote > 0) { p.vy = -JUMP * (G.hero === 'hopkins' ? 1.17 : 1); p.buf = p.coyote = 0; p.ground = false; p.on = -1; G.ev.push({ e: 'jump', x: p.x, y: p.y }); }
  else if (G.hero === 'bix' && p.buf > .11 && !p.ground && !p.twice) { p.twice = true; p.vy = -690; p.buf = 0; p.spring = false; G.ev.push({ e: 'twice', x: p.x, y: p.y }); }
  if (p.vy < -260 && !inp.jump && !p.spring) p.vy = -260;      // short tap, short hop
  if (p.vy >= 0) p.spring = false;
  p.vy = Math.min(p.vy + GRAV * dt, G.hero === 'nugget' && inp.jump ? 130 : 900);

  // ride moving platforms
  if (p.on >= 0) { const e = G.ents[p.on], a = slideAt(e, t0), b = slideAt(e, G.t); p.x += b.x - a.x; p.y += b.y - a.y; }

  p.x += p.vx * dt;
  if (p.x < 20) { p.x = 20; p.vx = 0; }
  if (p.x > L.end) p.x = L.end;
  if (L.boss && !G.bossDead) { const B = L.boss; if (p.x > B.b - 22) { p.x = B.b - 22; p.vx = 0; } if (G.fight && p.x < B.a + 22) { p.x = B.a + 22; p.vx = 0; } }
  for (const s of L.solids) if (p.x + HALF > s.x && p.x - HALF < s.x + s.w && p.y > s.y + 1 && p.y - TALL < s.y + s.h) {
    p.x = p.x < s.x + s.w / 2 ? s.x - HALF : s.x + s.w + HALF; p.vx = 0;
  }
  const py = p.y, was = p.ground, vy = p.vy; p.y += p.vy * dt; p.ground = false;
  let on = -1;
  const land = y => { p.y = y; p.vy = 0; p.ground = true; };
  for (const s of L.solids) if (p.x + HALF > s.x && p.x - HALF < s.x + s.w && p.y >= s.y && p.y - TALL < s.y + s.h) {
    if (py <= s.y + 1) land(s.y); else if (p.vy < 0) { p.y = s.y + s.h + TALL; p.vy = 0; }
  }
  if (p.vy >= 0 && !p.ground) {
    for (const s of L.plats) if (p.x + 10 > s.x && p.x - 10 < s.x + s.w && py <= s.y + 1 && p.y >= s.y) land(s.y);
    for (const e of G.ents) if (e.type === 'crumble' && !(e.t > .6) && p.x + 10 > e.x && p.x - 10 < e.x + e.w && py <= e.y + 1 && p.y >= e.y) { land(e.y); if (e.t === undefined) { e.t = 0; G.ev.push({ e: 'creak', x: e.x, y: e.y }); } }
    G.ents.forEach((e, i) => { if (e.type !== 'mover') return; const m = slideAt(e, G.t); if (p.x + 10 > m.x && p.x - 10 < m.x + e.w && py <= m.y + 6 && p.y >= m.y - 1) { land(m.y); on = i; } });
  }
  p.on = on;
  if (p.ground) { p.coyote = .09; p.twice = false; if (!was && vy > 250) G.ev.push({ e: 'land', x: p.x, y: p.y, v: vy }); }
  p.run += Math.abs(p.vx) * dt;

  for (const f of L.fruits) if (!G.got[f.id] && Math.abs(f.x - p.x) < 34 && f.y > p.y - TALL - 26 && f.y < p.y + 14) {
    G.got[f.id] = 1;
    if (f.kind === 'pepper') { p.star = 7; p.swell = 0; G.ev.push({ e: 'pepper', x: f.x, y: f.y }); continue; }
    G.fruit++; const v = f.kind === 'gold' ? 100 : 10; G.score += v; G.ev.push({ e: 'fruit', x: f.x, y: f.y, kind: f.kind, v });
  }
  L.cps.forEach((c, i) => { if (i > G.cp && p.x > c.x - 10 && Math.abs(p.y - c.y) < 160) { G.cp = i; G.ev.push({ e: 'check', x: c.x, y: c.y, i }); } });
  for (const r of L.rivers) if (p.x > r.x && p.x < r.x + r.w && p.y > r.y + 26) { p.safe = 0; die(G, r.kind === 'lava' ? 'melt' : r.kind === 'ice' ? 'freeze' : 'croc', p.x, p.y, { water: r.y, sure: 1 }); }
  for (const r of L.pits) if (p.x > r.x - 5 && p.x < r.x + r.w + 5 && p.y > r.y - 14) { p.safe = 0; p.y = r.y; die(G, 'spike', p.x, p.y, { sure: 1 }); }
  if (p.x > L.finish.x && (!L.boss || G.bossDead) && p.ground && !p.dead) { G.won = true; G.ev.push({ e: 'win', x: p.x, y: p.y }); }
}

// circle against the hero
const hit = (p, x, y, r) => { const dx = Math.max(Math.abs(x - p.x) - HALF, 0), cy = Math.max(p.y - TALL, Math.min(p.y, y)); return dx * dx + (y - cy) * (y - cy) < r * r; };

function things(G, L, dt) {
  const p = G.p, t = G.t, live = !p.dead && !G.won;
  for (const e of G.ents) {
    if (e.gone) continue;
    if (Math.abs(e.x - p.x) > 1500) continue;
    switch (e.type) {
      case 'grumble': case 'spiky': case 'toad': case 'wasp': {
        if (e.type === 'toad') {
          e.vy += 1500 * dt; e.y += e.vy * dt; e.x += e.vx * dt;
          if (e.y >= e.y0) { e.y = e.y0; e.vy = 0; e.vx = 0; e.wait = (e.wait ?? 1) - dt; if (e.wait <= 0) { e.wait = 1.1; e.vy = -620; e.dir = e.x > e.b ? -1 : e.x < e.a ? 1 : (e.dir || -1); e.vx = 110 * e.dir; } }
          else e.x = Math.max(e.a - 10, Math.min(e.b + 10, e.x));
        } else {
          e.x += e.vx * dt; if (e.x < e.a) e.vx = e.v; if (e.x > e.b) e.vx = -e.v;
          if (e.type === 'wasp') e.y = e.y0 + Math.sin(t * 2.4) * 34;
        }
        if (!live) break;
        const cy = e.type === 'wasp' ? e.y : e.y - 20;
        if (hit(p, e.x, cy, 19)) {
          const flop = G.hero === 'hamlet';
          if (p.star > 0) { e.gone = true; G.kills++; G.score += 20; G.ev.push({ e: 'stomp', x: e.x, y: e.y, type: e.type }); }
          else if ((e.type !== 'spiky' || flop) && p.vy > 40 && p.y < cy + 12) {
            if (flop) for (const o of G.ents) if (o !== e && !o.gone && ['grumble', 'spiky', 'toad', 'wasp'].includes(o.type) && Math.abs(o.x - e.x) < 170) { o.gone = true; G.kills++; G.score += 20; G.ev.push({ e: 'stomp', x: o.x, y: o.y, type: o.type }); }
            e.gone = true; p.vy = p.held ? -760 : -520; p.spring = true; p.ground = false; G.kills++; G.score += 20;
            G.ev.push({ e: 'stomp', x: e.x, y: e.y, type: e.type });
          } else if (e.type === 'wasp') { if (!p.swell && !p.safe && !p.star) { p.swell = .75; G.ev.push({ e: 'sting', x: p.x, y: p.y }); } }
          else die(G, e.type === 'spiky' ? 'needles' : 'chomp', e.x, cy, { by: e.type });
        }
        break;
      }
      case 'spikes': if (live && p.x + 6 > e.x && p.x - 6 < e.x + e.w && p.y > e.y - 14) die(G, 'spike', p.x, p.y); break;
      case 'axe': { const a = axeAt(e, t); if (live && hit(p, a.x, a.y, 25)) die(G, 'slice', a.x, a.y); break; }
      case 'saw': { const a = slideAt(e, t); if (live && hit(p, a.x, a.y, e.r - 5)) die(G, 'half', a.x, a.y); break; }
      case 'croc': { const a = crocAt(e, t); if (live && a.up > .1 && hit(p, a.x, a.y - 14, 24)) die(G, e.skin === 'fire' ? 'ash' : 'croc', a.x, a.y, { bite: 1 }); break; }
      case 'snapper': { const s = snapAt(e, t); if (live && s > .5 && hit(p, e.x, e.y - s * 46, 20)) die(G, 'chomp', e.x, e.y, { by: 'snapper' }); break; }
      case 'coconut':
        if (e.fall === undefined) { if (live && Math.abs(p.x - e.x) < 80) { e.fall = 0; e.wob = .42; G.ev.push({ e: 'creak', x: e.x, y: e.y }); } }
        else if (e.wob > 0) e.wob -= dt;
        else if (!e.down) {
          e.fall += 1700 * dt; e.y += e.fall * dt;
          if (live && hit(p, e.x, e.y, 17) && e.y < p.y - 20) die(G, e.skin === 'icicle' ? 'icicle' : 'squash', e.x, e.y);
          const g = groundAt(L, e.x); if (e.y > g - 14) { e.y = g - 14; e.down = 1; G.ev.push({ e: 'thud', x: e.x, y: g }); }
        }
        break;
      case 'boulder':
        if (!e.on) { if (live && p.x > e.trig) { e.on = 1; e.x = p.x - 300; e.y = p.y - 620; G.ev.push({ e: 'rumble', x: e.x, y: e.y }); } break; }
        e.vy += GRAV * dt; e.y += e.vy * dt;
        { const g = groundAt(L, e.x); if (e.y > g - e.r && e.y < g + 60) { if (e.vy > 300) G.ev.push({ e: 'thud', x: e.x, y: g, big: 1 }); e.y = g - e.r; e.vy = 0; } }
        e.x += 262 * dt; e.rot += 262 / e.r * dt;
        if (e.y > 600) e.gone = true;
        if (live && hit(p, e.x, e.y, e.r - 6)) die(G, 'squash', e.x, e.y, { big: 1 });
        break;
      case 'bomb':
        if (e.fuse === undefined) { if (live && hit(p, e.x, e.y - 14, 18)) { e.fuse = .38; G.ev.push({ e: 'fuse', x: e.x, y: e.y }); } }
        else if ((e.fuse -= dt) <= 0) { e.gone = true; G.ev.push({ e: 'boom', x: e.x, y: e.y - 16 }); if (live && hit(p, e.x, e.y - 16, 72)) die(G, 'burst', e.x, e.y); }
        break;
      case 'vent': if (live && ventAt(e, t) === 1 && hit(p, e.x, Math.max(e.y - 135, Math.min(e.y, p.y - 20)), 17)) die(G, e.skin === 'ice' ? 'freeze' : 'ash', e.x, e.y); break;
      case 'cloud': {
        const k = cloudAt(e, t); if (k < 1.5 && live && p.x > e.a - 200 && p.x < e.b + 200) { const to = Math.max(e.a, Math.min(e.b, p.x)); e.x += Math.max(-190 * dt, Math.min(190 * dt, to - e.x)); }
        if (k >= BOLT[0] && k - dt < BOLT[0]) G.ev.push({ e: 'bolt', x: e.x, y: groundAt(L, e.x) });
        if (live && k > BOLT[0] && k < BOLT[1] && Math.abs(p.x - e.x) < 34) die(G, 'zap', e.x, p.y); break;
      }
      case 'spring': if (live && p.vy > 0 && Math.abs(p.x - e.x) < 30 && p.y > e.y - 20 && p.y < e.y + 16) { p.vy = -1180; p.spring = true; p.twice = false; p.ground = false; p.y = e.y - 21; e.hit = t; G.ev.push({ e: 'boing', x: e.x, y: e.y }); } break;
      case 'crumble': if (e.t !== undefined) { e.t += dt; if (e.t > 3.4) e.t = undefined; } break;
      case 'crusher': { const c = crushAt(e, t); if (live && c.hot && Math.abs(p.x - e.x) < 44 + HALF - 7 && p.y - TALL + 6 < e.y - c.up && p.y > e.y - c.up - 70) die(G, 'squash', e.x, p.y); const k = (t + e.ph) % e.per; if (k > 1.54 && k - dt <= 1.54) G.ev.push({ e: 'thud', x: e.x, y: e.y }); break; }
      case 'boss': bossStep(G, L, e, dt, live, die); break;
      case 'totem': {
        const a = Math.floor((t - dt + e.ph) / e.per), b = Math.floor((t + e.ph) / e.per);
        if (b > a) { G.blades.push({ x: e.x, y: e.y, x0: e.x, reach: e.reach }); G.ev.push({ e: 'shoot', x: e.x, y: e.y }); }
      }
    }
  }
  for (const s of G.shots) {
    s.vy += (s.g || 0) * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.t = (s.t || 0) + dt;
    if (s.y > s.floor - s.r) { s.y = s.floor - s.r; if (s.hop) s.vy = -s.hop; else if (s.g) { if (s.roll) { s.vy = 0; } else { s.t = 99; G.ev.push({ e: 'fizz', x: s.x, y: s.floor, type: s.type }); } } }
    if (live && hit(p, s.x, s.y, s.r - 3)) die(G, s.kill, s.x, s.y, { by: 'shot' });
  }
  if (G.shots.length) G.shots = G.shots.filter(s => s.t < 4.5 && s.x > L.boss.a - 60 && s.x < L.boss.b + 60);
  for (const b of G.blades) { b.x -= 330 * dt; if (live && hit(p, b.x, b.y, 12)) die(G, 'slice', b.x + 40, b.y); }
  if (G.blades.length) G.blades = G.blades.filter(b => b.x > b.x0 - b.reach);
}
