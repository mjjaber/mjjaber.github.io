// The four bosses. Each one attacks, tires (e.soft is true) and can then be jumped on. Three jumps finish it.
const G0 = 2100, HALF = 15, TALL = 54;
// how big it is right now: half width and height
export function bossBox(e) {
  switch (e.kind) {
    case 'king': return { hw: 46, h: e.st === 'dizzy' ? 66 : 86 };
    case 'frost': return { hw: 38, h: e.soft ? 64 : 74 + e.hp * 30 };
    case 'magma': return { hw: 36, h: (e.up || 0) * (e.soft ? 74 : 104) };
    default: return { hw: 36, h: e.st === 'pop' || e.st === 'toss' ? 150 : e.soft ? 78 : 66 };
  }
}
const KILL = { king: 'chomp', frost: 'freeze', magma: 'ash', jack: 'twist' };
export const HOLES = [.14, .38, .62, .86];

export function bossStep(G, L, e, dt, live, die) {
  const p = G.p, B = L.boss, s = 1 + (3 - e.hp) * .17, go = st => { e.st = st; e.k = 0; }, say = (n, o) => G.ev.push({ e: n, x: e.x, y: e.y, ...o });
  const shot = (type, kill, x, y, vx, vy, o) => G.shots.push({ type, kill, x, y, vx, vy, floor: e.floor, r: 18, ...o });
  if (e.st === 'wait') { G.fight = false; if (live && p.x > B.a + 170) { G.fight = true; go('roar'); say('bossin'); } return; }
  if (!live) { if (e.kind === 'king' || e.kind === 'jack') { e.vy += G0 * dt; e.y = Math.min(e.floor, e.y + e.vy * dt); } return; }
  e.k += dt; const k = e.k, lo = B.a + 62, hi = B.b - 62, keep = () => { e.x = Math.max(lo, Math.min(hi, e.x)); };
  e.soft = false;
  const face = () => { e.dir = Math.sign(p.x - e.x) || 1; };
  const air = () => { e.vy += G0 * dt; e.y += e.vy * dt; e.x += e.vx * dt; keep(); if (e.y >= e.floor && e.vy > 0) { e.y = e.floor; e.vy = 0; say('thud', { big: 1 }); return true; } };

  if (e.kind === 'king') switch (e.st) {
    case 'roar': face(); if (k > 1.3) go('aim'); break;
    case 'aim': face(); if (k > .75 / s) go('charge'); break;
    case 'charge': e.x += e.dir * 350 * s * dt; if (e.x < lo || e.x > hi) { keep(); say('thud', { big: 1 }); go('dizzy'); } break;
    case 'dizzy': e.soft = true; if (k > 2.1) go('crouch'); break;
    case 'hurt': if (k > .7) go('crouch'); break;
    case 'crouch': face(); if (k > .5) { go('leap'); e.vy = -950; e.vx = Math.max(-420, Math.min(420, (p.x - e.x) / .9)); say('boing'); } break;
    case 'leap': if (air()) { for (const d of [-1, 1]) shot('wave', 'squash', e.x + d * 50, e.floor - 14, d * 290, 0, { r: 15 }); go('rest'); } break;
    case 'rest': if (k > .5) go('aim'); break;
  }
  if (e.kind === 'frost') switch (e.st) {
    case 'roar': face(); if (k > 1.3) { go('throw'); e.n = 0; } break;
    case 'throw': face(); if (k > .95 / s) { e.k = 0; e.n++; say('shoot'); if (e.n % 2) shot('snow', 'freeze', e.x + e.dir * 40, e.floor - 60, e.dir * 270 * s, 0, { g: 1500, roll: 1, r: 20 }); else shot('snow', 'freeze', e.x + e.dir * 30, e.floor - 150, (p.x - e.x) / 1.15, -620, { g: 1600, r: 17 }); if (e.n >= 5 + (3 - e.hp)) go('tired'); } break;
    case 'tired': e.soft = true; if (k > 2.3) { go('throw'); e.n = 0; } break;
    case 'hurt': if (k > .7) { go('slide'); e.to = e.x > (lo + hi) / 2 ? lo + 20 : hi - 20; } break;
    case 'slide': e.x += Math.sign(e.to - e.x) * 520 * dt; if (Math.abs(e.to - e.x) < 8) { go('throw'); e.n = 0; } break;
  }
  if (e.kind === 'magma') switch (e.st) {
    case 'roar': e.up = 1; if (k > 1.3) go('down'); break;
    case 'down': e.up = Math.max(0, 1 - k / .3); if (k > .3) { go('under'); e.n++; e.x = B.a + (B.b - B.a) * HOLES[(e.n * 3 + e.hp) % 4]; } break;
    case 'under': e.up = 0; if (k > .95) { go('up'); say('fire'); } break;
    case 'up': face(); e.up = Math.min(1, k / .25); if (k > .5) { go('spit'); e.m = 0; } break;
    case 'spit': face(); if (k > .34 / s) { e.k = 0; e.m++; const n = 3 + (3 - e.hp); shot('fire', 'ash', e.x, e.floor - 90, (p.x - e.x) / 1.05 + (e.m - (n + 1) / 2) * 90, -760, { g: 1650, r: 15 }); say('shoot'); if (e.m >= n) go('tired'); } break;
    case 'tired': e.soft = true; if (k > 1.9) go('down'); break;
    case 'hurt': if (k > .6) go('down'); break;
  }
  if (e.kind === 'jack') switch (e.st) {
    case 'roar': face(); if (k > 1.3) { go('ready'); e.n = 0; } break;
    case 'ready': face(); if (k > .42 / s) { go('hop'); e.n++; e.vy = -760; e.vx = Math.max(-270, Math.min(270, (p.x - e.x) / .72)); say('boing'); } break;
    case 'hop': if (air()) go(e.n >= 3 ? 'pop' : 'ready'); break;
    case 'pop': if (k > .55) { go('toss'); say('laugh'); for (let i = 0; i < 4 + (3 - e.hp); i++) { const d = i % 2 ? 1 : -1; shot('ball', 'twist', e.x + d * 20, e.floor - 130, d * (120 + 75 * (i >> 1)), -420 - i * 20, { g: 1500, hop: 560 + (i >> 1) * 60, r: 15 }); } } break;
    case 'toss': if (k > .9) go('droop'); break;
    case 'droop': e.soft = true; if (k > 2.6) { go('ready'); e.n = 0; } break;
    case 'hurt': if (k > .7) { go('ready'); e.n = 0; } break;
  }

  const b = bossBox(e), top = e.y - b.h;
  if (b.h < 20 || Math.abs(p.x - e.x) > b.hw + HALF - 4 || p.y < top || p.y - TALL > e.y) return;
  if (p.vy > 40 && p.y < top + 34) {
    p.vy = p.held ? -760 : -560; p.spring = true; p.ground = false; p.twice = false; p.safe = Math.max(p.safe, .25);
    if (!e.soft) { say('boing'); return; }
    e.hp--; e.soft = false; p.safe = 1; G.score += 100;
    if (e.hp <= 0) { e.gone = true; G.bossDead = true; G.fight = false; G.shots = []; G.score += 500; say('bossdie', { kind: e.kind }); } else { go('hurt'); say('bosshit', { kind: e.kind, hp: e.hp }); }
  } else if (!e.soft && e.st !== 'hurt' && e.st !== 'slide' && e.st !== 'roar') die(G, KILL[e.kind], e.x, e.y - 30, { by: 'boss' });
}
