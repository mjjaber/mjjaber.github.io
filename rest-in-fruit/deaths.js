// Every way to go. Each entry sets the scene with the tools main.js hands over in k:
// k.add(kind, x, y, props) a loose piece, k.spray blood, k.puff a dry cloud, k.later(seconds, fn), k.say(x, y, text), k.sfx(name)
// A piece with tick(p, dt) moves itself; life: seconds until it is gone.
export const FOR = { // what each danger can lead to
  slice: ['head', 'slip'], half: ['half', 'hop'], chomp: ['stagger', 'swallow'], squash: ['flat', 'paper'], spike: ['spike'],
  needles: ['needles', 'balloon'], burst: ['burst'], croc: ['croc'], ash: ['ash'], zap: ['zap'], bored: ['bored'],
  freeze: ['ice'], icicle: ['unicorn'], melt: ['melt'], twist: ['twist'],
};
export const OWN = ['reattach', 'bbq', 'dash', 'undies', 'nine', 'legs']; // one per animal, see CAST in art.js
export const OWN_FOR = ['slice', 'half', 'chomp', 'squash', 'needles', 'ash', 'zap'];
export const TOTAL = Object.values(FOR).flat().length + OWN.length;
export const LINES = {
  head: ['Heads up!', 'Quit while you had a head', 'A little off the top'], slip: ['Wait for it...', 'Nothing happened. Oh.'], half: ['Split decision', 'Two for one'], hop: ['We should see other people', 'It is not you, it is half of you'],
  stagger: ['Snack time', 'Brain food', 'Table for one'], swallow: ['Compliments to the chef', 'Down in one'], flat: ['Flat broke', 'Under pressure'], paper: ['Paper cut', 'Light as a feather'],
  spike: ['Got the point', 'Stuck around', 'Kebab!'], needles: ['Never hug a spiky', 'Acupuncture'], balloon: ['Slow puncture', 'Pffffft'], burst: ['All over the place', 'Went to pieces'],
  croc: ['See you later', 'Do not feed the crocs', 'Bath time is over'], ash: ['Well done', 'Extra crispy', 'Forgot the sunscreen'], zap: ['Shocking', 'Watts up?', 'Phone at 100%'], bored: ['Bored to death'],
  ice: ['Chill out', 'Best served cold', 'Freezer burn'], unicorn: ['Get to the point', 'Brain freeze'], melt: ['I will be back', 'Hot tub, one star'], twist: ['Twisted', 'It is a poodle', 'Party favour'],
  reattach: ['Good as new', 'Looking back on life'], bbq: ['Bacon and kin', 'Hog heaven'], dash: ['Did not need it anyway', 'Winner, winner'], undies: ['Shell shock', 'Caught with the shell down'], nine: ['Nine down, none to go', 'Bulk discount'], legs: ['Legged it', 'Out for a run'],
};
export const LASTS = { slip: 3, hop: 2.7, swallow: 2.6, paper: 3.1, balloon: 2.7, ash: 2.9, zap: 3.1, bored: 3.4, reattach: 3.5, bbq: 2.6, dash: 3.7, undies: 3.3, nine: 3.6, legs: 3.4, croc: 1.9, ice: 3, unicorn: 3.3, melt: 2.9, twist: 3.1 };

const topple = (p, dt, dir) => { p.rot += (dir * 1.5 - p.rot) * Math.min(1, dt * 9); };
const chewed = (k, e, wait) => { const m = k.near(e.by, e.sx); if (m) { m.full = 1; if (e.by !== 'boss') { m.vx = 0; m.v = 0; } k.later(wait, () => { m.full = 0; }); } return m; };

export const DEATHS = {
  head(k, e) {
    const { x, y, face, dir } = e; k.sfx('slice');
    k.add('head', x, y - 46, { face, vx: dir * 150, vy: -560, vr: dir * 9, bleed: 1.4, rad: 20 });
    k.add('body', x, y, { face, stand: 1.05, neck: 1.5, vx: e.vx * .25, fall: -dir }); k.spray(x, y - 34, 40, dir * 60, -420, 170);
  },
  slip(k, e) {
    const { x, y, face } = e; k.sfx('shing'); k.add('slip', x, y, { face, still: 1 });
    k.later(.45, () => k.say(x, y - 90, 'Ha! Missed.')); k.later(.95, () => { k.sfx('slide'); k.sfx('splat'); k.spray(x, y - 28, 40, 0, -300, 160); }); k.later(1.4, () => k.sfx('thud'));
  },
  half(k, e) {
    const { x, y, face, dir } = e; k.sfx('saw');
    k.add('left', x - 3, y, { face, vx: -90, vy: -260, vr: -1.7, bleed: 1 }); k.add('right', x + 3, y, { face, vx: 90, vy: -260, vr: 1.7, bleed: 1 });
    k.add('eye', x, y - 44, { vx: dir * 90, vy: -600, vr: 8, rad: 7 }); k.spray(x, y - 28, 80, 0, -300, 300, 6);
  },
  hop(k, e) {
    const { x, y, face } = e; k.sfx('saw'); k.spray(x, y - 28, 60, 0, -300, 260, 6);
    for (const s of [-1, 1]) k.add(s * face < 0 ? 'left' : 'right', x + s * 3, y, { face, bleed: 1.2, tick(p, dt) {
      if (p.age < 1.7) { const f = k.floorAt(p.x, p.y - 30); p.x += s * 95 * dt; p.g = Math.min(f, 400); p.y = p.g - Math.abs(Math.sin(p.age * 9)) * 24; p.rot = s * .12; } else { p.y = p.g - 14; topple(p, dt, s); }
    } });
    k.later(.5, () => k.say(x - 70, y - 90, 'Bye!')); k.later(.8, () => k.say(x + 70, y - 90, 'Bye!')); for (let i = 1; i < 5; i++) k.later(i * .35, () => k.sfx('bounce'));
  },
  stagger(k, e) {
    const { x, y, face, dir } = e; k.sfx('chomp'); k.add('body', x, y, { face, stand: 1.3, neck: 1.6, stagger: 1, fall: dir }); k.spray(x, y - 40, 36, 0, -330, 180);
    const m = chewed(k, e, 1.05); if (m) { k.later(.35, () => k.sfx('crunch')); k.later(1.05, () => { k.sfx('pop'); k.add('skull', m.x, m.y - (e.by === 'snapper' ? 60 : 30), { vx: -dir * 110, vy: -430, vr: 7, rad: 13 }); }); }
  },
  swallow(k, e) {
    const { x, y, dir } = e; k.sfx('chomp'); k.sfx('gulp'); k.spray(x, y - 30, 24, 0, -260, 160);
    const m = chewed(k, e, 1.4) || { x, y }, top = () => m.y - (e.by === 'snapper' ? 66 : 34); k.later(.5, () => k.sfx('crunch'));
    k.later(1.4, () => { k.sfx('burp'); k.say(m.x, top() - 30, 'BUUURP', '#b8f04a', 1.2); k.puff(m.x, top(), 14, '#b8f04a', 170, 13); k.add('skull', m.x, top(), { vx: dir * 120, vy: -520, vr: 7, rad: 13 }); for (const s of [-1, 1, -.4]) k.add('bone', m.x, top(), { vx: s * 190, vy: -400, vr: s * 9, rad: 7 }); });
  },
  flat(k, e) {
    const { x, y, face, dir } = e, f = k.floorAt(x, y); k.sfx('squash'); k.add('flat', x, f, { face, still: 1 });
    k.spray(x - 26, y - 6, 34, -260, -160, 150); k.spray(x + 26, y - 6, 34, 260, -160, 150); k.add('eye', x, y - 20, { vx: dir * 120, vy: -640, vr: 9, rad: 7 }); for (let i = 0; i < 9; i++) k.stain(x + k.R(-70, 70), f, k.R(8, 20));
  },
  paper(k, e) {
    const { x, y, face } = e, f = k.floorAt(x, y); k.sfx('squash'); k.spray(x, y - 6, 30, 0, -200, 240); k.add('flat', x, f, { face, still: 1, life: .7 });
    k.later(.7, () => { k.sfx('slide'); k.add('paper', x, f - 60, { face, life: 2.1, tick(p) { const q = p.age / 2.1; p.x = x + Math.sin(p.age * 2.6) * 70; p.y = f - 60 - Math.sin(q * Math.PI) * 130 + q * 50; } }); });
    k.later(1.2, () => k.say(x, f - 230, 'Wheee')); k.later(2.8, () => { k.add('flat', x + Math.sin(2.1 * 2.6) * 70, f, { face, still: 1 }); k.sfx('land'); });
  },
  spike(k, e) { const { x, y, face } = e; k.sfx('slice'); k.sfx('splat'); k.add('whole', x, y - 14, { face, rot: face * -1.35, still: 1, sink: 9, bleed: 1.6 }); k.spray(x, y - 16, 55, 0, -340, 200); },
  needles(k, e) { const { x, y, face, dir } = e; k.sfx('pop'); k.add('whole', x, y - 4, { face, vx: dir * 190, vy: -430, vr: dir * 3, bleed: 2 }); k.spray(x, y - 26, 40, dir * 100, -200, 220, 4); },
  balloon(k, e) {
    const { x, y, face } = e; k.sfx('pop'); k.sfx('pfft'); let th = -1.6;
    k.add('balloon', x, y - 40, { face, life: 1.9, bleed: 1.8, tick(p, dt) { th += (5 + Math.sin(p.age * 5) * 4) * dt; p.x += Math.cos(th) * 460 * dt; p.y = Math.min(p.y + (Math.sin(th) * 380 - 40) * dt, k.floorAt(p.x, y - 40) - 30); p.rot = th + 1.57; if (Math.random() < .5) k.puff(p.x, p.y, 1, '#fff', 60, 7); if (p.age > 1.85 && !p.done) { p.done = 1; k.sfx('stomp'); k.puff(p.x, p.y, 10, '#fff', 130, 8); k.add('eye', p.x, p.y, { vy: -200, vx: 40, vr: 5, rad: 7 }); } } });
  },
  burst(k, e) {
    const { x, y, face } = e; k.sfx('pop'); if (!e.swell) k.sfx('splat', .05);
    k.add('head', x, y - 44, { face, vx: k.R(-60, 60), vy: -760, vr: 8, bleed: 1.2, rad: 20 }); k.add('tail', x, y - 20, { vx: -240, vy: -380, vr: -7, bleed: .8 });
    for (const s of [-1, 1, -.5, .6]) k.add('arm', x, y - 22, { vx: s * 330, vy: k.R(-560, -260), vr: s * 12, bleed: .7, rad: 6 }); for (const s of [-1, 1]) k.add('bone', x, y - 20, { vx: s * 170, vy: k.R(-640, -400), vr: s * 9, rad: 7 }); k.spray(x, y - 28, 130, 0, -240, 430, 7);
  },
  croc(k, e) {
    const { x } = e, w = k.water(x) ?? e.y; k.sfx('chomp'); k.sfx('gulp'); k.redden(); k.spray(x, w - 10, 60, 0, -420, 220, 6); k.puff(x, w, 14, '#d9fff6', 220, 9);
    for (let i = 0; i < 6; i++) k.later(.4 + i * .18, () => k.spray(x + k.R(-22, 22), w, 7, 0, -170, 60, 5));
    k.later(.8, () => { k.sfx('pop'); k.add('skull', x, w - 4, { vy: -300, vr: 4, float: w }); k.add('bone', x - 26, w - 4, { vx: -40, vy: -260, vr: 5, float: w }); k.add('bone', x + 26, w - 4, { vx: 40, vy: -230, vr: -4, float: w }); });
  },
  ash(k, e) { const { x, face } = e, f = k.floorAt(x, e.y); k.sfx('fire'); k.add('char', x, f, { face, still: 1 }); k.puff(x, f - 40, 16, '#ff7a12', 200, 14); k.later(.6, () => k.say(x, f - 95, '*cough*')); k.later(1.25, () => { k.sfx('crumble'); k.puff(x, f - 20, 14, '#5b4a50', 90, 12); }); },
  zap(k, e) { const { x, face } = e, f = k.floorAt(x, e.y); k.sfx('zap'); k.add('zap', x, f, { face, still: 1, life: 1 }); k.later(1, () => { k.puff(x, f - 40, 10, '#5b4a50', 90, 14); k.add('char', x, f, { face, still: 1 }); }); k.later(2.25, () => k.sfx('crumble')); },
  bored(k, e) { const { x, y, face } = e; k.sfx('snore'); k.add('bones', x, y, { face, still: 1 }); k.later(1, () => { k.sfx('pop'); k.puff(x, y - 30, 12, '#fff', 110, 10); }); k.later(1.5, () => k.say(x, y - 90, 'Press something!', '#fff', 1.8)); },

  ice(k, e) {
    const { x, face, dir } = e, f = Math.min(k.water(x) ?? 1e4, k.floorAt(x, e.y - 40)), v = k.floorAt(x + dir * 70, e.y - 40) === f ? dir * 60 : 0; k.sfx('freeze');
    const p = k.add('ice', x, f, { face, life: 1.9, tick(q, dt) { q.x += v * dt * (q.age < 1.3 ? 1 : 0); q.y = f; } }); k.puff(x, f - 40, 12, '#e8f8ff', 140, 9);
    k.later(.6, () => k.say(x, f - 116, 'B-b-brrr')); k.later(1.5, () => k.sfx('shing'));
    k.later(1.88, () => { k.sfx('shatter'); k.shake(.7); k.spray(p.x, f - 40, 22, 0, -240, 260); for (let i = 0; i < 10; i++) k.add('shard', p.x, f - 45, { vx: k.R(-300, 300), vy: k.R(-560, -200), vr: k.R(-9, 9), rad: 9 }); k.add('head', p.x, f - 46, { face, vy: -520, vx: dir * 60, vr: 6, rad: 20 }); for (const s of [-1, 1]) k.add('arm', p.x, f - 24, { vx: s * 220, vy: -380, vr: s * 9, rad: 6 }); });
  },
  unicorn(k, e) {
    const { x, face } = e, f = k.floorAt(x, e.y); k.sfx('slice'); k.spray(x, f - 60, 20, 0, -220, 140);
    k.add('unicorn', x, f, { face, tick(p, dt) { if (p.age > 2.2) topple(p, dt, -face); else if (p.age > .5) { p.y = f - Math.abs(Math.sin(p.age * 9)) * 14; if (Math.random() < .5) k.puff(p.x - face * 20, p.y - 20, 1, ['#ff5f86', '#ffc21f', '#8ce36b', '#5fd0de', '#b58cff'][Math.random() * 5 | 0], 90, 9); } } });
    k.later(.6, () => { k.sfx('tada'); k.say(x, f - 118, "I'm a unicorn!", '#ff9de0', 1.6); }); k.later(2.4, () => k.sfx('thud'));
  },
  melt(k, e) {
    const { x, face } = e, w = k.water(x) ?? e.y; k.sfx('fire'); k.puff(x, w, 16, '#ffb01f', 200, 12);
    k.add('melt', x, w + 6, { face, life: 1.5, tick(p) { p.y = w + 6 + p.age * 52; } }); k.later(1.15, () => { k.add('thumb', x, w - 8, { tick(p) { p.y = w - 8 + Math.max(0, p.age - .7) * 70; } }); k.sfx('pop'); }); k.later(1.2, () => k.say(x, w - 70, 'Worth it.', '#ffe34d', 1.3)); for (let i = 0; i < 5; i++) k.later(.3 + i * .3, () => k.sfx('drip'));
  },
  twist(k, e) {
    const { x, face } = e, f = k.floorAt(x, e.y); k.sfx('squeak'); k.puff(x, f - 30, 12, '#fff', 150, 9);
    k.add('twist', x, f, { face, life: 2.3, tick(p) { if (p.age > .9) p.y = f - (p.age - .9) * 110; p.x = x + Math.sin(p.age * 3) * 16; p.rot = Math.sin(p.age * 4) * .1; } });
    k.later(.5, () => k.say(x, f - 125, 'Ta-daaa!', '#ffe34d', 1.1)); k.later(2.28, () => { k.sfx('pop'); k.puff(x, f - 190, 16, '#ff9de0', 230, 9); k.spray(x, f - 190, 40, 0, -60, 240); k.add('eye', x, f - 190, { vx: 60, vy: -160, vr: 6, rad: 7 }); });
  },

  /* ----- One for each animal ----- */
  reattach(k, e) { // red panda
    const { x, y, face, dir } = e; k.sfx('slice'); k.spray(x, y - 34, 40, dir * 40, -400, 160); k.add('head', x, y - 46, { face, vx: dir * 90, vy: -520, vr: dir * 7, bleed: .8, rad: 20, life: .95 });
    k.add('reattach', x, y, { face, neck: .85, tick(p, dt) { if (p.age > 2.15) topple(p, dt, -face); } });
    k.later(.95, () => { k.sfx('pop'); k.puff(x, y - 45, 6, '#fff', 90, 7); }); k.later(1.3, () => { k.sfx('tada'); k.say(x, y - 95, 'All better!', '#ffe34d', 1.2); }); k.later(2.4, () => k.sfx('thud'));
  },
  bbq(k, e) { // pig
    const { x, y } = e, f = k.floorAt(x, y); k.sfx('pop'); k.sfx('fire'); k.puff(x, y - 30, 22, '#fff', 210, 16); k.spray(x, y - 28, 24, 0, -260, 220);
    k.add('ham', x, y - 30, { vy: -640, vr: 5, rad: 16 }); k.add('sausage', x, y - 30, { vx: -170, vy: -520, vr: -6, rad: 10 }); for (const s of [.7, 1.2]) k.add('bacon', x, y - 30, { vx: s * 150, vy: -480, vr: s * 7, rad: 8 }); k.add('tail', x, y - 20, { vx: -70, vy: -700, vr: 9, rad: 9 });
    k.later(1.2, () => { k.sfx('tada'); k.say(x, f - 100, 'Smells amazing', '#ffe34d', 1.3); });
  },
  dash(k, e) { // chicken
    const { x, y, face, dir } = e; k.sfx('slice'); k.sfx('cluck'); k.spray(x, y - 34, 26, 0, -380, 150); k.puff(x, y - 40, 20, '#fff', 190, 8); k.add('head', x, y - 46, { face, vx: -dir * 120, vy: -560, vr: 8, bleed: 1, rad: 20 }); let way = dir, turn = .55;
    k.add('dash', x, y, { face: way, neck: 2.1, life: 2.2, tick(p, dt) {
      turn -= dt; if (turn < 0 || k.floorAt(p.x + way * 30, p.y - 20) > p.y + 20 || k.floorAt(p.x + way * 30, p.y - 90) < p.y - 20) { way *= -1; turn = .5; k.sfx('cluck'); } p.face = way; p.x += way * 340 * dt; if (Math.random() < .3) k.puff(p.x, p.y - 20, 1, '#fff', 90, 7);
      if (p.age > 2.15 && !p.done) { p.done = 1; k.sfx('pop'); k.puff(p.x, p.y - 20, 18, '#fff', 170, 14); k.add('roast', p.x, p.y - 5, { still: 1 }); k.say(p.x, p.y - 80, 'Dinner is served', '#ffe34d', 1.4); k.sfx('tada'); }
    } });
  },
  undies(k, e) { // turtle
    const { x, y, face } = e, f = k.floorAt(x, y), T = 1.75; k.sfx('pop'); k.puff(x, y - 20, 10, '#fff', 150, 9); k.add('bare', x, f, { face, still: 1, life: T });
    k.add('shell', x, y - 20, { tick(p) { const q = Math.min(1, p.age / T); p.y = f - 22 - Math.sin(q * Math.PI) * 330; p.rot = q < 1 ? p.age * 9 : 1.5; } });
    k.later(.6, () => k.say(x, f - 90, 'Do you mind?!', '#fff', 1.1)); k.later(T - .75, () => k.sfx('slide')); k.later(T, () => { k.sfx('squash'); k.add('flat', x, f, { face, still: 1, under: 1 }); k.spray(x, f - 6, 60, 0, -180, 260); k.shake(1); });
  },
  nine(k, e) { // cat
    const { x, y, face, dir } = e; k.sfx('meow'); k.add('whole', x, y - 4, { face, vx: dir * 60, vy: -380, rot: dir * 1.4, bleed: 1.2 }); k.spray(x, y - 24, 34, dir * 50, -260, 200);
    for (let i = 0; i < 9; i++) k.later(.6 + i * .24, () => { k.ghost(x + ((i % 3) - 1) * 46, Math.min(y, 0) - 30, String(9 - i), .48); k.sfx('drip'); }); k.later(.9, () => k.sfx('angel')); k.later(2.2, () => k.sfx('angel'));
  },
  legs(k, e) { // bunny
    const { x, y, face } = e, f = k.floorAt(x, y); k.sfx('slice'); k.spray(x, y - 18, 40, 0, -260, 200);
    k.add('torso', x, f, { face, bleed: 1.6, tick(p) { p.y = Math.min(f + 14, f + p.age * 90); if (p.age < .1) p.y = f - 6; } });
    k.add('legs', x, f, { face, bleed: .8, life: 3.2, tick(p, dt) { if (p.age < .5) return; const g = k.floorAt(p.x, p.y - 40); p.x += face * 230 * dt; if (g > f + 30 || p.v) { p.v = (p.v || -200) + 1500 * dt; p.y += p.v * dt; } else p.y = Math.min(f, g) - Math.abs(Math.sin(p.age * 10)) * 30; } });
    k.later(.75, () => k.say(x, f - 100, 'Hey! Come back!', '#fff', 1.2)); k.later(2.1, () => k.say(x, f - 95, 'Rude.', '#fff', 1)); for (let i = 0; i < 6; i++) k.later(.5 + i * .31, () => k.sfx('bounce'));
  },
};
