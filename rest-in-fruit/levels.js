// The four worlds. n: 0 jungle, 1 snow, 2 volcano, 3 carnival.
// 1 tile = 48 px; everything is placed in tiles, counted from the start of the latest ground, pit or river.
import { T } from './sim.js';
export const LEVELS = [
  { name: 'Jungle', boss: 'king', title: 'King Grumble', tag: 'Skipped breakfast' },
  { name: 'Snow', boss: 'frost', title: 'Mister Freezy', tag: 'Ice to meet you', ice: true },
  { name: 'Volcano', boss: 'magma', title: 'Hot Head', tag: 'Anger issues' },
  { name: 'Carnival', boss: 'jack', title: 'Giggles', tag: 'Fun for no one' },
];
export function buildLevel(n = 0) {
  const L = { n, ice: LEVELS[n].ice, solids: [], pits: [], rivers: [], trees: [], fruits: [], ents: [], cps: [], decor: [], plats: [] };
  let c = 0, h = 0, base = 0;
  const X = l => (base + l) * T, Y = up => -(h + up) * T;
  const ground = (len, nh = h) => { h = nh; base = c; L.solids.push({ x: c * T, y: -h * T, w: len * T, h: 900, kind: 'earth' }); c += len; };
  const pit = len => { base = c; L.pits.push({ x: c * T, w: len * T, y: 2.6 * T }); c += len; };
  const river = (len, kind = 'water') => { base = c; L.rivers.push({ kind, x: c * T, w: len * T, y: -h * T + 34 }); c += len; };
  // top: where its stem is tied, in a tree or (without one) somewhere far up in the vines
  const fruit = (l, up, kind, top = up + 16) => L.fruits.push({ x: X(l), y: Y(up), top: Y(top), kind, id: L.fruits.length });
  // A tree: fruit hangs from it at [dx, height, kind], branches [dx, height, length] can be stood on.
  const tree = (l, tall, look, fr = [], br = []) => {
    L.trees.push({ x: X(l), y: Y(0), tall: tall * T, look, br: br.map(([d, u, n]) => ({ x: d * T, up: u * T, w: n * T })) });
    for (const [d, u, k] of fr) fruit(l + d, u, k, tall + .6);
    for (const [d, u, n] of br) L.plats.push({ x: X(l + d), y: Y(u), w: n * T });
  };
  const ent = (type, l, up, o = {}) => L.ents.push({ type, x: X(l), y: Y(up), x0: X(l), y0: Y(up), ...o });
  const walker = (type, l, a, b, v = 60) => ent(type, l, 0, { a: X(a), b: X(b), vx: -v, vy: 0, v });
  const spikes = (l, n) => ent('spikes', l, 0, { w: n * T });
  const stump = (l, phase) => { L.solids.push({ x: X(l), y: Y(1), w: 1.4 * T, h: T, kind: 'stump' }); ent('snapper', l + .7, 1, { phase }); };
  const check = l => L.cps.push({ x: X(l), y: Y(0) });

  // the boss room, then the way home
  const arena = () => {
    ground(20); L.boss = { a: X(0), b: X(20), y: Y(0) };
    ent('boss', 15, 0, { kind: LEVELS[n].boss, hp: 3, st: 'wait', k: 0, n: 0, dir: -1, vy: 0, floor: Y(0) });
    ground(34); tree(4, 5.6, 0, [[-1.1, 3.2, 'mango'], [0, 2.7, 'mango'], [1.1, 3.2, 'mango']]);
    L.finish = { x: X(9.5), y: Y(0) }; L.end = X(16);
  };

  [jungle, snow, volcano, carnival][n]();
  arena();
  return L;

  function jungle() {
    // 1. A lovely morning
    ground(17, 0);
    check(1.5);
    tree(5.5, 5.2, 0, [[-1.3, 3.3, 'mango'], [0, 2.7, 'mango'], [1.3, 3.3, 'mango']]);
    tree(11, 5.6, 1, [[-1.2, 3.2, 'cherry'], [-.2, 3.8, 'cherry'], [1, 3.2, 'cherry']]);
    walker('grumble', 14, 11, 16.4);
    pit(2.6);
    // 2. First spikes, coconuts
    ground(10, 0);
    spikes(3.6, 1.8);
    tree(4.4, 5.6, 2, [[-1, 3, 'banana'], [0, 3.7, 'banana'], [1, 3, 'banana']]);
    walker('grumble', 8, 6, 9.6);
    ground(10, 1);
    tree(4, 6, 3, [[-1.9, 3.2, 'cherry'], [1.9, 3.2, 'cherry']]);
    ent('coconut', 3, 4.6); ent('coconut', 5, 4.6);
    tree(8.6, 5.4, 0, [[-.8, 3, 'mango'], [.6, 3, 'mango']]);
    ground(8, 2);
    walker('spiky', 5, 2, 7.4, 45);
    tree(4.5, 5.2, 1, [[-1, 3.1, 'cherry'], [0, 3.7, 'cherry'], [1, 3.1, 'cherry']]);
    pit(3);
    // 3. Axe alley
    ground(15, 1);
    ent('axe', 4, 6, { len: 5.2 * T, amp: .95, per: 2.6, ph: 0 });
    tree(6.9, 5.4, 2, [[-.7, 3, 'banana'], [.7, 3, 'banana']]);
    ent('axe', 10, 6, { len: 5.2 * T, amp: 1, per: 2.2, ph: 1 });
    tree(13, 5.4, 3, [[-.9, 3, 'cherry'], [.6, 3, 'cherry']]);
    // 4. Crocodile river
    ground(6, 1);
    check(1.5);
    tree(3.8, 5.6, 0, [[-1.1, 3.2, 'mango'], [1.1, 3.2, 'mango']]);
    river(16);
    L.plats.push({ x: X(1.9), y: Y(0), w: 2 * T, log: 1 }, { x: X(6.4), y: Y(0), w: 2 * T, log: 1 });
    ent('croc', 5.15, -1.4, { per: 2.8, ph: 0 });
    fruit(2.9, 2.8, 'banana'); fruit(7.4, 2.8, 'banana');
    ent('mover', 9.6, 0, { w: 2 * T, dx: 2.6 * T, dy: 0, per: 5 });
    fruit(11.5, 3, 'mango');
    // 5. Snapping stumps
    ground(16, 0);
    tree(1.8, 5.6, 1, [[-.8, 3, 'cherry'], [.6, 3, 'cherry']]);
    stump(4, 0); stump(8, 1.4);
    fruit(6.7, 3, 'banana');
    ent('wasp', 11.5, 2.4, { a: X(9.8), b: X(14.5), v: 80, vx: -80 });
    // tall climbing tree with a golden fruit
    tree(13, 9.6, 4, [[-1.2, 4.1, 'mango'], [1.5, 6.4, 'mango'], [-1, 8.4, 'gold']], [[-2.2, 2.2, 1.8], [.5, 4.4, 1.8], [-2.1, 6.4, 1.8]]);
    // 6. The old sawmill
    ground(14, 0);
    check(1.2);
    ent('saw', 6, 0, { dx: 3 * T, dy: 0, per: 2.8, ph: 0, r: 34 });
    tree(6.2, 5.4, 2, [[-1, 3.2, 'banana'], [.2, 3.7, 'banana'], [1.2, 3.2, 'banana']]);
    walker('toad', 11.5, 10, 13.5, 0);
    pit(8);
    L.plats.push({ x: X(2.4), y: Y(0), w: 2.6 * T, log: 1 });
    ent('saw', 1.2, 1.6, { dx: 0, dy: 3.4 * T, per: 2.4, ph: 0, r: 28 });
    ent('saw', 6.4, 1.6, { dx: 0, dy: 3.4 * T, per: 2.4, ph: 1.2, r: 28 });
    fruit(3.7, 3, 'mango');
    // 7. RUN
    ground(28, 0);
    check(1.4);
    ent('boulder', 1, 9, { trig: X(5), on: 0, vy: 0, r: 50, rot: 0 });
    tree(7, 5.4, 3, [[0, 3, 'cherry']]);
    ent('bomb', 10, 0); spikes(14, 1.4); walker('grumble', 20, 17, 23);
    tree(14.7, 5.4, 0, [[-.6, 3.2, 'mango'], [.7, 3.2, 'mango']]);
    tree(21, 5.4, 1, [[-.7, 3, 'cherry'], [.5, 3, 'cherry']]);
    ent('bomb', 25, 0);
    pit(3.2);
    // 8. Leaf-blade totem
    ground(18, 1);
    check(1.4);
    fruit(2.4, 1.2, 'pepper');
    tree(4, 5.6, 2, [[-1, 3, 'banana'], [1, 3, 'banana']]);
    walker('toad', 8, 6, 10, 0);
    tree(9.5, 5.6, 3, [[-1, 3.2, 'cherry'], [1, 3.2, 'cherry']]);
    L.solids.push({ x: X(14), y: Y(1.8), w: 1.2 * T, h: 1.8 * T, kind: 'totem' });
    ent('totem', 14, .75, { per: 1.9, ph: 0, reach: 13 * T });
    walker('spiky', 16.6, 15.6, 17.6, 40);
    // 9. Barbecue corner: fire jets, then a cloud with a grudge
    ground(20, 1);
    check(1.4);
    tree(4.2, 5.6, 0, [[-1, 3.1, 'mango'], [1, 3.1, 'mango']]);
    ent('vent', 6.5, 0, { per: 2.6, ph: 0 }); ent('vent', 9.2, 0, { per: 2.6, ph: 1.3 });
    tree(12.4, 5.6, 1, [[-1, 3.1, 'cherry'], [0, 3.7, 'cherry'], [1, 3.1, 'cherry']]);
    ent('cloud', 14.5, 5.3, { a: X(11.5), b: X(18.5), per: 2.7, ph: 0 });
    // 10. The last jump
    pit(11);
    ent('mover', .8, 0, { w: 2 * T, dx: 2.4 * T, dy: 0, per: 4.4 });
    ent('axe', 5.5, 6.2, { len: 4.9 * T, amp: 1.05, per: 2.4, ph: .4 });
    ent('mover', 8, 0, { w: 2 * T, dx: 0, dy: 1.6 * T, per: 3.6 });
    fruit(3, 3, 'mango'); fruit(9, 4, 'gold');
    ground(8, 1);
    check(1.4);
    tree(5, 5.6, 0, [[-1.1, 3.2, 'mango'], [0, 2.7, 'mango'], [1.1, 3.2, 'mango']]);
  }

  function snow() {
    ground(17, 0); check(1.5);
    tree(5, 5.4, 0, [[-1.2, 3.2, 'cherry'], [0, 2.7, 'cherry'], [1.2, 3.2, 'cherry']]);
    walker('grumble', 12, 9, 15);
    tree(12.5, 5.4, 1, [[-.8, 3.1, 'mango'], [.8, 3.1, 'mango']]);
    river(6, 'ice');
    ent('crumble', 1.2, 0, { w: 1.6 * T }); ent('crumble', 3.7, 0, { w: 1.6 * T });
    ground(12, 0);
    tree(4, 6, 2, [[-1.9, 3, 'banana'], [1.9, 3, 'banana']]);
    ent('coconut', 3, 4.4, { skin: 'icicle' }); ent('coconut', 5, 4.4, { skin: 'icicle' });
    walker('spiky', 9, 7, 11, 45);
    ground(14, 1); check(1.4);
    ent('vent', 5, 0, { per: 2.6, ph: 0, skin: 'ice' }); ent('vent', 8, 0, { per: 2.6, ph: 1.3, skin: 'ice' });
    tree(6.5, 5.4, 0, [[-.7, 3.1, 'cherry'], [.7, 3.1, 'cherry']]);
    ent('spring', 13.3, 0);
    ground(12, 5);
    tree(3, 5.4, 1, [[-1, 3.1, 'mango'], [0, 3.6, 'mango'], [1, 3.1, 'mango']]);
    ent('wasp', 8, 2, { a: X(5), b: X(11), v: 90, vx: -90 });
    fruit(10.5, 3.2, 'pepper');
    ground(20, 0); check(5);
    walker('grumble', 9, 7, 12, 80); walker('toad', 13, 11, 15, 0); walker('spiky', 17, 15, 19, 40);
    river(12, 'ice');
    L.plats.push({ x: X(1.8), y: Y(0), w: 1.8 * T, log: 1 });
    ent('mover', 4.6, 0, { w: 2 * T, dx: 2.4 * T, dy: 0, per: 4.6 });
    ent('crumble', 9.8, 0, { w: 1.6 * T });
    fruit(2.7, 3, 'gold'); fruit(6.5, 3, 'cherry');
    ground(26, 0); check(1.4);
    ent('boulder', 1, 9, { trig: X(4), on: 0, vy: 0, r: 50, rot: 0, skin: 'snow' });
    spikes(10, 1.4); tree(10.7, 5.4, 2, [[-.6, 3.2, 'banana'], [.7, 3.2, 'banana']]);
    walker('grumble', 17, 15, 20); spikes(22, 1.4);
    pit(3);
    ground(12, 1); check(1.4);
    ent('axe', 5.5, 6, { len: 5.2 * T, amp: 1, per: 2.3, ph: 0 });
    tree(9, 5.4, 0, [[-.9, 3.1, 'cherry'], [.9, 3.1, 'cherry']]);
  }

  function volcano() {
    ground(14, 0); check(1.5);
    tree(5, 5.4, 0, [[-1.2, 3.2, 'mango'], [0, 2.7, 'mango'], [1.2, 3.2, 'mango']]);
    walker('toad', 11, 9, 13, 0);
    river(9, 'lava');
    L.plats.push({ x: X(1.5), y: Y(0), w: 1.8 * T, log: 1 }, { x: X(5.8), y: Y(0), w: 1.8 * T, log: 1 });
    ent('croc', 4.55, -1.4, { per: 2.8, ph: 0, skin: 'fire' });
    ground(15, 0);
    ent('crusher', 5, 0, { per: 3, ph: 0 }); ent('crusher', 9.5, 0, { per: 3, ph: 1.5 });
    tree(7.2, 5.4, 1, [[-.4, 3.1, 'cherry'], [.6, 3.1, 'cherry']]);
    ent('bomb', 13, 0);
    ground(12, 1); check(1.4);
    ent('vent', 5, 0, { per: 2.6, ph: 0 }); ent('vent', 6.6, 0, { per: 2.6, ph: 0 }); ent('vent', 9.6, 0, { per: 2.6, ph: 1.3 });
    tree(8.1, 5.4, 2, [[-.5, 3.1, 'banana'], [.6, 3.1, 'banana']]);
    river(17, 'lava');
    ent('crumble', 1.4, 0, { w: 1.6 * T }); ent('crumble', 3.9, .8, { w: 1.6 * T }); ent('crumble', 6.4, 1.6, { w: 1.6 * T });
    ent('mover', 9, 1, { w: 2 * T, dx: 3.4 * T, dy: 0, per: 5 });
    fruit(4.7, 3.6, 'cherry'); fruit(7.2, 4.4, 'gold'); fruit(11.6, 3.8, 'cherry');
    ground(16, 1); check(1.4);
    fruit(3, 2.4, 'pepper');
    walker('grumble', 6, 5, 8, 70); walker('spiky', 8.6, 7, 10, 40); walker('grumble', 11, 9, 13, 70); walker('toad', 14, 12, 15, 0);
    pit(8);
    L.plats.push({ x: X(2.4), y: Y(0), w: 2.6 * T, log: 1 });
    ent('saw', 1.2, 1.6, { dx: 0, dy: 3.4 * T, per: 2.4, ph: 0, r: 28 }); ent('saw', 6.4, 1.6, { dx: 0, dy: 3.4 * T, per: 2.4, ph: 1.2, r: 28 });
    fruit(3.7, 3, 'mango');
    ground(14, 1); check(1.4);
    ent('crusher', 5, 0, { per: 2.9, ph: 0 }); ent('vent', 8, 0, { per: 2.6, ph: .6 }); ent('crusher', 11, 0, { per: 2.9, ph: 1.2 });
    tree(3, 5.4, 0, [[-.7, 3.1, 'mango'], [.5, 3.1, 'mango']]);
    river(6, 'lava'); ent('mover', 1.6, 0, { w: 2 * T, dx: 1.2 * T, dy: 0, per: 3.4 });
    ground(8, 1); check(1.4);
    tree(5, 5.4, 1, [[-1, 3.1, 'cherry'], [1, 3.1, 'cherry']]);
  }

  function carnival() {
    ground(15, 0); check(1.5);
    tree(5, 5.4, 0, [[-1.2, 3.2, 'cherry'], [0, 2.7, 'cherry'], [1.2, 3.2, 'cherry']]);
    ent('spring', 9.5, 0); fruit(9.5, 6.5, 'mango'); fruit(9.5, 8, 'mango'); fruit(9.5, 9.5, 'gold');
    walker('grumble', 13, 11, 14.4);
    pit(14);
    // a small Ferris wheel
    for (let i = 0; i < 4; i++) ent('mover', 6, .4, { w: 1.9 * T, circ: 3.4 * T, dx: 0, dy: 0, per: 11, ph: i / 4 });
    L.wheel = { x: X(6) + .95 * T, y: Y(.4), r: 3.4 * T };
    fruit(7, 5.6, 'banana'); fruit(5.6, 5.6, 'banana'); fruit(8.4, 5.6, 'banana');
    L.plats.push({ x: X(1.2), y: Y(0), w: 1.2 * T, log: 1 }, { x: X(11.4), y: Y(0), w: 1.4 * T, log: 1 });
    ground(16, 0); check(1.4);
    ent('crusher', 5, 0, { per: 2.8, ph: 0 }); ent('crusher', 8, 0, { per: 2.8, ph: .9 }); ent('crusher', 11, 0, { per: 2.8, ph: 1.8 });
    tree(14, 5.4, 1, [[-.8, 3.1, 'mango'], [.8, 3.1, 'mango']]);
    ground(18, 1); check(1.4);
    fruit(2.6, 1.2, 'pepper');
    walker('toad', 7, 5, 9, 0); walker('spiky', 10, 8, 12, 45);
    L.solids.push({ x: X(14), y: Y(1.8), w: 1.2 * T, h: 1.8 * T, kind: 'totem' });
    ent('totem', 14, .75, { per: 1.7, ph: 0, reach: 12 * T });
    pit(9);
    ent('crumble', 1.4, 0, { w: 1.5 * T }); ent('crumble', 4, 0, { w: 1.5 * T }); ent('crumble', 6.6, 0, { w: 1.5 * T });
    ent('axe', 3.4, 6.2, { len: 4.7 * T, amp: 1, per: 2.4, ph: 0 });
    ground(16, 1); check(1.4);
    stump(5, 0); stump(9, 1.4);
    ent('wasp', 12.5, 2.4, { a: X(11), b: X(15), v: 90, vx: -90 });
    tree(7.6, 5.6, 2, [[-.4, 3.4, 'banana'], [.6, 3.4, 'banana']]);
    ground(14, 1); check(1.4);
    ent('saw', 5, 0, { dx: 3 * T, dy: 0, per: 2.6, ph: 0, r: 34 }); ent('bomb', 9.6, 0); ent('spring', 12.4, 0);
    ground(8, 5); check(1.4);
    tree(5, 5.4, 0, [[-1.1, 3.2, 'cherry'], [0, 2.7, 'cherry'], [1.1, 3.2, 'cherry']]);
  }
}
