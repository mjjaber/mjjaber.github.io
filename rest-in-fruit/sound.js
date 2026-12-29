// All sound is made on the spot with Web Audio.
let ac, out, music, noiseBuf, next = 0, beat = 0, mute = false, playing = false;
export function wake() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); out = ac.createGain(); out.gain.value = mute ? 0 : .8; const k = ac.createDynamicsCompressor(); out.connect(k); k.connect(ac.destination);
    music = ac.createGain(); music.gain.value = .3; music.connect(out);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
export const setMute = m => { mute = m; if (out) out.gain.value = m ? 0 : .8; };
export const sleep = () => ac && ac.suspend().catch(() => {});
function tone(f0, f1, dur, type = 'sine', vol = .3, at = 0, dest = out) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .05);
}
function noise(f0, f1, dur, vol = .4, at = 0, type = 'bandpass', q = 1) {
  const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * .5, dur + .05);
}
const S = {
  jump: () => tone(260, 620, .16, 'triangle', .25),
  land: () => noise(300, 120, .07, .18),
  fruit: () => { tone(740, 760, .09, 'triangle', .3); tone(1110, 1120, .16, 'triangle', .3, .07); },
  gold: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, .22, 'triangle', .3, i * .07)),
  stomp: () => { noise(900, 200, .14, .5); tone(300, 90, .15, 'square', .14); },
  slice: () => { noise(6000, 2500, .13, .5, 0, 'highpass'); tone(2400, 1700, .28, 'triangle', .13); S.splat(.1); },
  splat: (at = 0) => { noise(1100, 180, .22, .8, at, 'bandpass', .8); noise(500, 90, .35, .6, at + .04, 'lowpass'); tone(170, 50, .2, 'sine', .4, at); },
  drip: () => tone(500 + Math.random() * 300, 900, .05, 'sine', .07),
  chomp: () => { noise(1800, 300, .08, .8); noise(1500, 200, .12, .8, .13); S.splat(.12); },
  crunch: () => { for (let i = 0; i < 3; i++) noise(2200, 500, .05, .5, i * .11); },
  squash: () => { tone(110, 35, .3, 'sine', .8); S.splat(.02); },
  thud: () => { tone(120, 40, .2, 'sine', .5); noise(300, 80, .12, .3); },
  boom: () => { noise(900, 50, .7, 1, 0, 'lowpass'); tone(130, 28, .6, 'sine', .8); },
  saw: () => { tone(420, 180, .45, 'sawtooth', .16); noise(3800, 1200, .45, .45); S.splat(.12); },
  pop: () => { tone(900, 150, .08, 'square', .2); S.splat(); },
  swell: () => tone(180, 880, .72, 'sawtooth', .1),
  fuse: () => noise(5000, 7000, .36, .25, 0, 'highpass'),
  creak: () => { tone(300, 380, .12, 'sawtooth', .06); tone(280, 420, .16, 'sawtooth', .06, .16); },
  rumble: () => noise(160, 70, 1.5, .9, 0, 'lowpass'),
  shoot: () => noise(2600, 900, .12, .12),
  zap: () => { for (let i = 0; i < 9; i++) { tone(90 + i % 2 * 60, 1400, .06, 'sawtooth', .1, i * .09); noise(5000, 3000, .05, .25, i * .09, 'highpass'); } },
  bolt: () => { noise(4000, 90, .6, .9, 0, 'lowpass'); noise(7000, 4000, .08, .5, 0, 'highpass'); },
  fire: () => noise(500, 1600, .5, .5),
  crumble: () => { for (let i = 0; i < 7; i++) noise(2500 - i * 250, 900, .05, .2, i * .05); },
  pfft: () => { for (let i = 0; i < 16; i++) tone(260 + Math.sin(i * 1.7) * 90 - i * 6, 170, .11, 'sawtooth', .1, i * .11); },
  burp: () => { for (let i = 0; i < 9; i++) tone(96 - i * 3, 60, .07, 'sawtooth', .26, i * .055); },
  shing: () => { tone(2600, 3900, .5, 'sine', .16); noise(7000, 9000, .3, .2, 0, 'highpass'); },
  tada: () => [523, 659, 784].forEach(f => tone(f, f, .5, 'square', .07)),
  cluck: () => { for (const i of [0, .13, .26, .44]) tone(620, i > .4 ? 1300 : 480, i > .4 ? .22 : .08, 'square', .1, i); },
  meow: () => { tone(500, 950, .22, 'sawtooth', .09); tone(950, 420, .4, 'sawtooth', .09, .2); },
  slide: () => tone(1300, 240, .7, 'sine', .16),
  snore: () => { noise(160, 420, .6, .35, 0, 'bandpass', 3); tone(900, 500, .4, 'sine', .07, .65); },
  freeze: () => { tone(1800, 3600, .3, 'sine', .14); noise(6000, 9000, .4, .3, 0, 'highpass'); },
  shatter: () => { for (let i = 0; i < 8; i++) tone(2200 + Math.random() * 2600, 1500, .12, 'triangle', .1, i * .03); noise(5000, 2500, .25, .5, 0, 'highpass'); },
  squeak: () => { for (let i = 0; i < 5; i++) tone(700 + i % 2 * 500, 1300 - i % 2 * 500, .09, 'sawtooth', .08, i * .11); },
  boing: () => { tone(180, 720, .22, 'triangle', .3); tone(720, 420, .16, 'triangle', .16, .2); },
  roar: () => { tone(150, 50, 1, 'sawtooth', .35); noise(400, 120, 1, .8, 0, 'lowpass'); },
  laugh: () => { for (let i = 0; i < 6; i++) tone(620 - i * 35, 430 - i * 30, .1, 'square', .09, i * .12); },
  ouch: () => { noise(900, 200, .16, .6); tone(500, 120, .3, 'square', .18); },
  pepper: () => [0, 4, 7, 12, 16].forEach((n, i) => tone(330 * 2 ** (n / 12), 330 * 2 ** (n / 12), .12, 'square', .1, i * .06)),
  fanfare: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, i === 5 ? .8 : .16, 'square', .1, i * .14)),
  bounce: () => tone(200, 330, .1, 'sine', .22),
  check: () => { tone(392, 392, .16, 'square', .1); tone(587, 587, .28, 'square', .1, .13); },
  gulp: () => { noise(700, 140, .4, .7, 0, 'lowpass'); for (let i = 0; i < 5; i++) tone(200 + i * 40, 500, .08, 'sine', .15, .35 + i * .13); },
  angel: () => [784, 988, 1175].forEach((f, i) => tone(f, f, .5, 'sine', .07, i * .09)),
  win: () => [523, 523, 523, 698, 880, 1047].forEach((f, i) => tone(f, f, i === 5 ? .7 : .15, 'square', .1, [0, .13, .26, .39, .53, .67][i])),
  whistle: () => tone(1900, 420, .85, 'sine', .16),
};
export const sfx = (n, ...a) => { if (ac && ac.state === 'running' && !mute) S[n]?.(...a); };

// A much too cheerful tune
const mid = n => 440 * 2 ** ((n + style[0] - (style[2] && [4, 9, 11].includes(n % 12) ? 1 : 0) - 69) / 12), CH = [[48, 64, 67, 72], [45, 64, 69, 72], [41, 65, 69, 72], [43, 62, 67, 71]];
const MEL = [76, 0, 79, 0, 81, 79, 76, 0, 72, 0, 76, 0, 74, 72, 69, 0, 72, 0, 77, 0, 81, 0, 79, 77, 74, 0, 71, 74, 79, 0, 0, 0, 76, 0, 79, 0, 84, 81, 79, 0, 76, 79, 76, 72, 69, 0, 72, 0, 77, 76, 77, 81, 79, 77, 76, 74, 71, 74, 79, 83, 84, 0, 0, 0];
// style: [semitones up or down, seconds per half-beat, 1 for minor]; quick: a boss or a hot pepper
let style = [0, .158, 0], quick = 1;
export const mood = (s, q = 1) => { style = s; quick = q; };
export const tune = on => { playing = on; if (ac) next = Math.max(next, ac.currentTime + .1); };
export function tick() {
  if (!ac || !playing || ac.state !== 'running') return;
  if (next < ac.currentTime) next = ac.currentTime + .05;
  while (next < ac.currentTime + .15) {
    const at = next - ac.currentTime, e = beat % 64, c = CH[(e >> 3) % 4];
    if (e % 4 === 0) tone(mid(c[0] + (e % 8 ? 7 : 0)), mid(c[0] + (e % 8 ? 7 : 0)), .3, 'triangle', .55, at, music);
    if (e % 4 === 2 || e % 8 === 7) c.slice(1).forEach((n, i) => tone(mid(n), mid(n), .16, 'triangle', .2, at + i * .012, music));
    if (MEL[e]) tone(mid(MEL[e]), mid(MEL[e]), .24, 'sine', .34, at, music);
    beat++; next += style[1] / quick;
  }
}
