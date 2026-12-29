// How each world looks: colours, and the three far-away strips behind the level.
const TAU = Math.PI * 2;
const JUNGLE = {
  sky: ['#58c7cf', '#c9f0c4', '#fff0b0'], sun: '255,253,220', rays: .13, base: '#1f6e5a', dirt: ['#a5622f', '#7d4327', '#43202a'], grass: ['#5cb52a', '#a4e341'], flowers: 1, vine: '#3f7d1e',
  trunk: ['#8a5230', '#5f3420'], trees: [['#2f8f3a', '#4db53f', '#86d94a'], ['#1f8060', '#30a877', '#6fdc95'], ['#5a8f1c', '#7fb727', '#bfe046'], ['#23767c', '#2f9f98', '#74dcc0'], ['#3f7f1f', '#5da82b', '#a5dc45']], monster: ['#8d3fc4', '#4a1b66'], tune: [0, .158, 0],
};
const SNOW = {
  sky: ['#6f8fe0', '#c3d6fa', '#ffe3ee'], sun: '255,250,240', rays: .06, base: '#4f74b4', dirt: ['#7fa3d6', '#5877b8', '#33457f'], grass: ['#f4fbff', '#ffffff'], weather: 'snow', vine: '#5b7fae',
  trunk: ['#6d5468', '#4b3850'], trees: [['#5d8fc4', '#a9d2f0', '#ffffff'], ['#4a7fae', '#93c4e8', '#ffffff'], ['#6b84c9', '#b6c8f5', '#ffffff']], monster: ['#e9f4ff', '#7fa6cf'], tune: [5, .165, 0],
};
const VOLCANO = {
  sky: ['#38123c', '#a3283c', '#ff9a3c'], sun: '255,170,90', rays: .05, base: '#2b0f26', dirt: ['#5a3a48', '#3d2436', '#1c0d1c'], grass: ['#e2521d', '#ffb52e'], weather: 'ember', vine: '#6d3a2a',
  trunk: ['#453038', '#2a1a22'], trees: [['#8c1f2c', '#d5442b', '#ff9a3c'], ['#7a2348', '#b8386a', '#ff7fa0'], ['#8a4a12', '#d5832b', '#ffd34a']], monster: ['#d8433a', '#6d1526'], tune: [-4, .145, 1],
};
const CARNIVAL = {
  sky: ['#1b1350', '#5c2a86', '#e8649c'], sun: '255,240,200', rays: .07, base: '#241448', dirt: ['#7a3a78', '#532659', '#2a1238'], grass: ['#f6c22f', '#fff0a0'], weather: 'confetti', vine: '#d86aa8',
  trunk: ['#f3ead8', '#e2474f'], trees: [['#d9508f', '#ff86bd', '#ffc4e0'], ['#6a5bd0', '#9c8cf5', '#d3caff'], ['#2f9fb4', '#5fd0de', '#bff5f5']], monster: ['#39a86b', '#1c5c44'], tune: [2, .135, 1],
};
export const THEMES = [JUNGLE, SNOW, VOLCANO, CARNIVAL];
export const theme = { ...JUNGLE };

const rnd = s => { let v = s; return () => (v = (v * 16807 + 11) % 2147483647) / 2147483647; };
const W = 1600, H = 800;
const ell = (c, x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
const wrap = (x, r, f) => { f(x); if (x < r) f(x + W); if (x > W - r) f(x - W); };
const tri = (c, x, y, w, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x, y - h); c.lineTo(x + w, y); c.fill(); };
const hills = (c, q, rows) => { for (const [y, col, n, r0 = 70] of rows) { c.fillStyle = col; c.fillRect(0, y + 40, W, H); for (let i = 0; i < n; i++) { const r = r0 + q() * r0, yy = y + q() * 50; wrap(i * W / n, 160, x => ell(c, x, yy, r, r * .75)); } } };
const leaves = (c, q, a, b, count = 20, tall = 90) => { for (let i = 0; i < count; i++) { const n = 6, h = tall + q() * tall * 1.2; wrap(i * W / count, 200, x => { for (let k = 0; k < n; k++) { const g = -Math.PI * (.12 + .76 * k / (n - 1)); c.fillStyle = k % 2 ? a : b; c.beginPath(); c.moveTo(x, 770); c.quadraticCurveTo(x + Math.cos(g - .3) * h * .7, 770 + Math.sin(g - .3) * h * .9, x + Math.cos(g) * h, 770 + Math.sin(g) * h); c.quadraticCurveTo(x + Math.cos(g + .25) * h * .6, 770 + Math.sin(g + .25) * h * .5, x, 770); c.fill(); } }); } c.fillStyle = a; c.fillRect(0, 755, W, 60); };

const PAINT = [
  { // jungle
    far(c, q) { hills(c, q, [[430, '#a9dcae', 13], [520, '#7cc79b', 15]]); },
    mid(c, q) {
      for (let i = 0; i < 9; i++) { const x0 = i * W / 9 + q() * 60, w = 26 + q() * 30, b = q() * 30; wrap(x0, 260, x => { c.fillStyle = '#3f9c84'; c.beginPath(); c.moveTo(x - w - 36, H); c.quadraticCurveTo(x - w * .6, 620, x - w * .5 + b, 0); c.lineTo(x + w * .5 + b, 0); c.quadraticCurveTo(x + w * .6, 620, x + w + 36, H); c.fill(); }); const r = 90 + q() * 60, y = q() * 90; wrap(x0, 260, x => { c.fillStyle = '#46a889'; ell(c, x, y, r * 1.6, r); }); }
      c.strokeStyle = '#37907a'; c.lineWidth = 7; for (let i = 0; i < 8; i++) { const x = i * 200, d = 130 + q() * 150; c.beginPath(); c.moveTo(x, 60); c.quadraticCurveTo(x + 100, 60 + d * 1.6, x + 200, 60); c.stroke(); }
      c.fillStyle = '#358d74'; for (let i = 0; i < 22; i++) { const r = 50 + q() * 40; wrap(i * W / 22, 160, x => ell(c, x, 730, r, r * .9)); } c.fillRect(0, 730, W, 80);
    },
    near(c, q) { leaves(c, q, '#1f6e5a', '#267d62'); },
  },
  { // snow: peaks, then pines
    far(c, q) { for (const [y, h, col, cap] of [[620, 360, '#a9bdf0', '#e6eeff'], [660, 250, '#8ba6e2', '#f6f9ff']]) for (let i = 0; i < 7; i++) { const g = h * (.7 + q() * .5), w = g * .8; wrap(i * W / 7 + q() * 70, 330, x => { tri(c, x, y, w, g, col); c.fillStyle = cap; c.beginPath(); c.moveTo(x, y - g); c.lineTo(x + w * .3, y - g * .7); c.lineTo(x + w * .12, y - g * .76); c.lineTo(x, y - g * .66); c.lineTo(x - w * .13, y - g * .75); c.lineTo(x - w * .3, y - g * .7); c.fill(); }); } c.fillStyle = '#8ba6e2'; c.fillRect(0, 618, W, H); },
    mid(c, q) { for (let i = 0; i < 17; i++) { const h = 210 + q() * 210; wrap(i * W / 17 + q() * 40, 160, x => { for (let k = 0; k < 4; k++) { const y = 740 - k * h * .21, w = h * .3 * (1 - k * .19); tri(c, x, y, w, h * .36, '#5f86c9'); c.fillStyle = '#c9dcfb'; c.beginPath(); c.moveTo(x, y - h * .36); c.lineTo(x + w * .5, y - h * .18); c.lineTo(x, y - h * .22); c.lineTo(x - w * .5, y - h * .18); c.fill(); } }); } c.fillStyle = '#5f86c9'; c.fillRect(0, 735, W, 80); },
    near(c, q) { c.fillStyle = '#4f74b4'; for (let i = 0; i < 12; i++) { const r = 90 + q() * 60; wrap(i * W / 12, 170, x => { c.fillStyle = '#dfeafd'; ell(c, x, 775, r, r * .62); }); } for (let i = 0; i < 12; i++) { const r = 90 + q() * 50; wrap(i * W / 12 + 60, 170, x => { c.fillStyle = '#4f74b4'; ell(c, x, 815, r * 1.2, r * .75); }); } c.fillRect(0, 780, W, 40); },
  },
  { // volcano: cones that glow at the top, lava falls, black rocks
    far(c, q) { for (let i = 0; i < 5; i++) { const h = 300 + q() * 170; wrap(i * W / 5 + q() * 90, 360, x => { const y = 700, w = h * .85, t = 34; const smoke = 'rgba(70,25,60,.55)'; c.fillStyle = smoke; for (let k = 0; k < 5; k++) ell(c, x + k * 14, y - h - 24 - k * 34, 30 + k * 11, 22 + k * 8); c.fillStyle = '#6b1f3c'; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * .3, y - h * .5, x - t, y - h); c.lineTo(x + t, y - h); c.quadraticCurveTo(x + w * .3, y - h * .5, x + w, y); c.fill(); c.fillStyle = '#ffb52e'; ell(c, x, y - h, t, 8); c.strokeStyle = '#ff7a1f'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 10, y - h + 4); c.quadraticCurveTo(x + 8, y - h * .75, x - 22, y - h * .5); c.stroke(); }); } c.fillStyle = '#6b1f3c'; c.fillRect(0, 690, W, H); },
    mid(c, q) { for (let i = 0; i < 11; i++) { const w = 46 + q() * 60, h = 240 + q() * 330; wrap(i * W / 11 + q() * 60, 160, x => { c.fillStyle = '#4a1834'; c.beginPath(); c.moveTo(x - w, H); c.lineTo(x - w * .7, 740 - h * .6); c.lineTo(x - w * .1, 740 - h); c.lineTo(x + w * .5, 740 - h * .7); c.lineTo(x + w, H); c.fill(); if (i % 3 === 0) { c.fillStyle = '#ff7a1f'; c.fillRect(x - 9, 740 - h * .62, 18, h); c.fillStyle = '#ffc94a'; c.fillRect(x - 3, 740 - h * .62, 6, h); } }); } c.fillStyle = '#4a1834'; c.fillRect(0, 700, W, 120); },
    near(c, q) { for (let i = 0; i < 24; i++) { const h = 50 + q() * 110, w = 30 + q() * 40; wrap(i * W / 24, 120, x => tri(c, x + q() * 10, 790, w, h, i % 2 ? '#2b0f26' : '#371530')); } c.fillStyle = '#2b0f26'; c.fillRect(0, 760, W, 60); },
  },
  { // carnival at night: big wheel, tents, bunting, crowd of empty booths
    far(c, q) { for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${.25 + q() * .6})`; ell(c, q() * W, q() * 420, 1.6 + q() * 1.4, 1.6 + q() * 1.4); } for (const [x, r] of [[380, 210], [1180, 160]]) { const y = 690 - r; c.strokeStyle = '#8b4aa6'; c.lineWidth = 9; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.lineWidth = 5; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); c.fillStyle = ['#ffc21f', '#ff86bd', '#5fd0de'][k % 3]; ell(c, x + Math.cos(a) * r, y + Math.sin(a) * r + 8, 17, 15); } c.lineWidth = 12; c.beginPath(); c.moveTo(x - 80, 740); c.lineTo(x, y); c.lineTo(x + 80, 740); c.stroke(); } c.fillStyle = '#6b358c'; c.fillRect(0, 690, W, H); },
    mid(c, q) { for (let i = 0; i < 7; i++) { const w = 100 + q() * 50, h = 190 + q() * 120; wrap(i * W / 7 + 40, 190, x => { const y = 750, top = y - h; for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#b0467f' : '#e6b7cf'; c.beginPath(); c.moveTo(x, top); c.lineTo(x - w + k * w / 3, y - h * .5); c.lineTo(x - w + (k + 1) * w / 3, y - h * .5); c.fill(); c.fillStyle = k % 2 ? '#7d2f68' : '#b887ad'; c.fillRect(x - w * .85 + k * w * .283, y - h * .5, w * .285, h); } c.fillStyle = '#3a1650'; c.beginPath(); c.moveTo(x, y - h * .42); c.lineTo(x + 28, y + 40); c.lineTo(x - 28, y + 40); c.fill(); tri(c, x + 15, top - 6, 16, 18, '#ffc21f'); }); } c.fillStyle = '#4a2068'; c.fillRect(0, 735, W, 80); for (let i = 0; i < 8; i++) { const x = i * 200; for (let k = 0; k < 10; k++) { const f = k / 10, y = 120 + Math.sin(f * Math.PI) * 90; c.fillStyle = ['#ff5f86', '#ffc21f', '#5fd0de', '#8ce36b'][k % 4]; c.beginPath(); c.moveTo(x + f * 200, y); c.lineTo(x + f * 200 + 18, y + 3); c.lineTo(x + f * 200 + 8, y + 24); c.fill(); } } },
    near(c, q) { for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? '#38205f' : '#241448'; const x = i * 40, h = 74 + (i % 2) * 8; c.beginPath(); c.moveTo(x, 800); c.lineTo(x, 790 - h); c.lineTo(x + 20, 772 - h); c.lineTo(x + 40, 790 - h); c.lineTo(x + 40, 800); c.fill(); } c.fillStyle = '#241448'; c.fillRect(0, 745, W, 14); c.fillRect(0, 780, W, 30); },
  },
];
const made = [];
export function setTheme(n) {
  for (const k in theme) delete theme[k]; Object.assign(theme, THEMES[n]);
  if (!made[n]) { made[n] = { W, H }; ['far', 'mid', 'near'].forEach((k, i) => { const v = document.createElement('canvas'); v.width = W; v.height = H; PAINT[n][k](v.getContext('2d'), rnd([5, 9, 21][i])); made[n][k] = v; }); }
  return made[n];
}
// snow, sparks or confetti in front of everything, in screen pixels
export function weather(c, w, h, t, camX) {
  const k = theme.weather; if (!k) return; const n = Math.min(70, w * h / 9000);
  for (let i = 0; i < n; i++) {
    const a = i * 137.5 % 97 / 97, b = i * 57.3 % 89 / 89, v = 30 + a * 60, up = k === 'ember';
    const x = ((b * w * 1.3 + Math.sin(t * (.6 + a) + i) * 26 - camX * (.3 + a * .5)) % (w + 40) + w + 40) % (w + 40) - 20, y0 = (a * 1000 + t * v) % (h + 30), y = up ? h - y0 : y0 - 15;
    if (k === 'confetti') { c.save(); c.translate(x, y); c.rotate(t * 3 + i); c.scale(1, Math.sin(t * 5 + i)); c.fillStyle = ['#ff5f86', '#ffc21f', '#5fd0de', '#8ce36b'][i % 4]; c.fillRect(-4, -3, 8, 6); c.restore(); }
    else { c.globalAlpha = up ? .5 + Math.sin(t * 8 + i) * .4 : .85; c.fillStyle = up ? (i % 2 ? '#ffb52e' : '#ff6a1f') : '#fff'; ell(c, x, y, 1.6 + a * 2.4, 1.6 + a * 2.4); c.globalAlpha = 1; }
  }
}
