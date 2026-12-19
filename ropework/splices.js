// Splices. In three-strand rope the strands have different colours so you can follow them;
// in braided rope the two colours are the two ends of one rope.
const STRANDS = [MAG, BLUE, GREEN];
const TWIST = 144, STRAND = 11, R = 44 * .27;
const smooth = f => ease(clamp(f, 0, 1));
// the three strands of a rope laid along the points P. "ends": [point, length]: past that point the twist is stretched a
// little, so it always ends the same way up, and a third number is the angle the first strand starts at. swell(x) says how much thicker the rope is at x, from the tucks in it.
function laid(P, ends, swell) {
  const start = ends && ends[2] || 60;
  const pts = sample(P, 24), last = pts.length - 1, len = [0];
  for (let i = 1; i <= last; i++) len.push(len[i-1] + Math.hypot(pts[i][0] - pts[i-1][0], pts[i][1] - pts[i-1][1]));
  const from = ends ? len[ends[0] * 24] : 0, pull = ends ? (ends[1] - from) / (len[last] - from) : 1;
  return [0, 1, 2].map(k => pts.map(([x, y, z], i) => {
    const p = pts[Math.max(0, i-1)], q = pts[Math.min(last, i+1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const a = 2 * Math.PI * ((len[i] <= from ? len[i] : from + (len[i] - from) * pull) / TWIST + k / 3 + start / 360), [wide, lift] = swell(x, y), e = -R * wide * Math.sin(a);
    return [x - (q[1] - p[1]) / l * e, y + (q[0] - p[0]) / l * e, z + R * wide * Math.cos(a) + lift * Math.tanh(3 * Math.cos(a)), STRAND];
  }));
}

// Tucks. The tucked strands wind round the rope the opposite way to its own twist, at the same pitch, so each one lies at
// the mirror angle to the strand it goes under. It meets a strand of the rope every sixth of a twist, and goes under one
// and over the next. The rope starts at x = -40, so they meet at x = 24n - 40. first is where they all go under for the
// first time: two in front and one round the back. All of this is in three dimensions, with z towards you.
const AROUND = [180, 60, -60], ORDER = [1, 2, 0]; // the middle strand is tucked first, and the one at the back last
// spare is how many points are left over at the end, and meet: [from, to] is when two ropes are pushed together end to end.
function tucking({first, rounds, t0, gap, start, spare = 16, meet}) {
  const done = r => r ? 8 * r - 4 : 0, N = done(rounds) + spare; // points used up after r rounds, and all of them
  const begin = r => r < 2 ? t0 + r * gap * 3 : begin(r - 1) + (r < 4 ? 3.4 : 2.6), each = r => !r ? gap : r < 3 ? 1 : .8;
  const finish = begin(rounds - 1) + each(rounds - 1) * 3, stop = r => first - 48 * r + 9;
  // the rope gets thicker where strands are tucked in it, and its strands stand up and down to let them through
  const full = (x, end) => smooth((first + (meet ? 90 : 50) - x) / 40) * smooth((x - end) / 30), wave = x => 8 * Math.cos(2 * Math.PI * (x - first) / 48);
  const front = meet ? [[meet[0], first + 45], [meet[1], first + 8]] : [[t0, first + 45]]; for (let r = 0; r < rounds; r++) front.push([begin(r), front[front.length-1][1]], [begin(r) + each(r) * .7, stop(r + 1)]);
  const swell = t => { const end = kf(front, t); return x => { const f = full(x, end); return [1 + .45 * f, f * wave(x)]; }; };
  const turn = (s, x) => rad(AROUND[s] + 360 * (first - x) / TWIST);
  const spiral = (s, x) => { const a = turn(s, x), f = full(x, stop(rounds)), wide = R * (1 + .45 * f), c = Math.cos(a); return [x, 200 - wide * Math.sin(a), wide * c - f * wave(x) * Math.tanh(3 * c)]; };
  const size0 = start(0, spiral).length, px = i => first + 12 - 6 * i, behind = (s, n) => Math.cos(turn(s, px(n))) < -.2;
  // strand s after r rounds: the way in, then the spiral, then the part still loose, which carries on at the same angle
  const tucks = (s, r) => {
    const n = done(r), out = [...start(s, spiral)]; for (let i = 0; i < n; i++) out.push(spiral(s, px(i)));
    const [x, y, z] = spiral(s, px(n)), back = behind(s, n), rise = !r ? [-4, -2.4, 3.4][s] : back ? 3 : -3;
    for (let i = 0; i < N - n; i++) { const d = 105 * (1 - Math.exp(-Math.abs(rise) * i / 105)); out.push([x - 6.2 * i, y + Math.sign(rise) * d, lerp(r || back ? z : 24, back ? -32 : 32, clamp((i - (r ? 1 : 0)) / 4, 0, 1))]); }
    return out;
  };
  // part way through a tuck: the last j points have gone under, and the rest is a loop that gets smaller as it is pulled through
  const threading = (s, r, j) => {
    const n = done(r), m = N - n - j, to = tucks(s, r + 1), head = size0 + n, [x, y, z] = spiral(s, px(n)), back = behind(s, n), side = y > 200 ? 1 : -1, size = m * 6.2 / (2 * Math.PI);
    const loop = Array.from({length: m}, (_, i) => { const a = 2 * Math.PI * i / m; return [x - size * Math.sin(a), y + side * size * (1 - Math.cos(a)), lerp(z, back ? -34 : 34, clamp(Math.min(i, (m - i) * .8) / 4, 0, 1))]; });
    return [...to.slice(0, head), ...loop, ...to.slice(head, head + j)];
  };
  // the loose end bends round into that loop: f goes from 0, straight, to 1, a whole turn
  const curl = (s, r, f) => {
    const from = tucks(s, r), head = size0 + done(r), to = threading(s, r, 0), m = from.length - head, side = from[head][1] > 200 ? 1 : -1, out = from.slice(0, head + 1);
    for (let i = 1; i < m; i++) {
      const a = 2 * Math.PI * f * i / m, dx = from[head + i][0] - from[head + i - 1][0], dy = from[head + i][1] - from[head + i - 1][1], [x, y] = out[out.length - 1];
      out.push([x + dx * Math.cos(a) + side * dy * Math.sin(a), y - side * dx * Math.sin(a) + dy * Math.cos(a), lerp(from[head + i][2], to[head + i][2], f)]);
    }
    return out;
  };
  const keys = [0, 1, 2].map(s => Array.from({length: rounds}, (_, r) => {
    const a = begin(r) + each(r) * ORDER.indexOf(s), d = each(r) - (r ? .05 : .5), loose = N - done(r), out = [0, .25, .5, .75].map(f => [a + d * .4 * f, f ? curl(s, r, f) : tucks(s, r)]);
    for (let i = 0; i < 4 && loose * (1 - i / 5) >= 14; i++) out.push([a + d * (.4 + i * .13), threading(s, r, Math.round(loose * i / 5))]);
    return [...out, [a + d, tucks(s, r + 1)]];
  }).flat());
  return {swell, finish, N, tucks, keys, trimmed: size0 + done(rounds) + 3, even: [t0, finish]};
}
// a strand of the rope and the loose end it turns into, as one line. count is how many points of the loose end there are.
function joined(rope, keys, t, even, count) {
  const [i, f] = keyed(keys, t, even), P = f ? mix(keys[i][1], keys[i + 1][1], f) : keys[i][1], back = rope[rope.length - 7];
  const line = sample([back, rope[rope.length - 1], ...P], 6).slice(6, Math.max(7, Math.round((count + 1) * 6)));
  return [...rope, ...line.slice(1).map(([x, y, z], n) => [x, y, z, lerp(STRAND, 9.5, clamp(n / 18, 0, 1))])];
}

// The eye is turned so the end comes up across the long part, against its twist. Each coloured end is the same strand as
// in the rope, so the twist has to finish with MAG at the back, BLUE in front at the top and GREEN in front below it.
function eyeSplice(o) {
  const flip = P => P.map(([x, y], i) => [x, 400 - y, i > P.length - 3 ? 14 : 0]), open = flip(o.open), shut = flip(o.shut), oe = open[open.length - 1], se = shut[shut.length - 1];
  const line = sample(shut, 12), long = line.reduce((n, p, i) => i ? n + Math.hypot(p[0] - line[i-1][0], p[1] - line[i-1][1]) : 0, 0);
  // whole twists only, so the first strands tucked go under strands of another colour
  const thirds = Math.round(long / TWIST) * 3, c = [0, 1, 2].map(k => STRANDS[(k + thirds + 2) % 3]);
  const T = tucking({first: 392, rounds: 5, t0: 8.5, gap: 2.2, start: s => [[lerp(se[0], 404, .5), [196, 204, 226][s], [-26, 26, 22][s]]]}), trim = T.finish + .4;
  const fan = s => Array.from({length: T.N + 1}, (_, j) => [oe[0] - 8 - j * 6, oe[1] + (s - 1) * (11 + 34 * (1 - Math.exp(-j / 25))), [-4, 20, 20][s]]);
  const keys = [0, 1, 2].map(s => [[0, fan(s)], [4.5, fan(s)], [7, T.tucks(s, 0)], ...T.keys[s]]), shape = [[0, open], [4.5, open], [7, shut]];
  const strands = t => {
    const [i, f] = keyed(shape, t), rope = laid(f ? mix(shape[i][1], shape[i + 1][1], f) : shape[i][1], [4, thirds * 48], T.swell(t));
    const count = kf([[.5, 0], [3, T.N + 1], [trim, T.N + 1], [trim + 1.5, T.trimmed]], t);
    return rope.map((p, k) => { const s = STRANDS.indexOf(c[k]); return {c: c[k], p: joined(p, keys[s], t, T.even, count)}; });
  };
  return solid({dur: trim + 7, finish: "Finished splice", done: [trim + 3, 99], view: [[0, 330, 214, 1], [4.5, 330, 214, 1], [7, 345, 200, 1], [8.5, 372, 200, 1.06]],
    pulls: [[120, 335, 180, 15.2, 17.5]], words: [[110, 252, "Long part", .5, 8, "#6b5a2c"], [oe[0] - 150, oe[1] - 62, "Three strands", 2, 5]],
    strands, steps: [...o.steps, ...TUCKING, [trim, TRIM], [trim + 3, o.end]]});
}
const TRIM = "Trim the ends, not too close, and roll the splice under your foot to smooth it.";
const TUCKING = [[8.5, "Tuck the middle strand under one strand of the long part, against the way the rope twists."], [10.7, "Tuck the next strand under the next strand along. It comes out where the first went in."], [12.9, "Turn the rope over. Tuck the last strand under the one strand that is left."], [15.1, "Pull all three up snug. That is one full round: each strand comes out in its own gap."], [17, "Go round again: over one strand, under the next. The strands wind round the rope the opposite way to its own twist. Do at least three full rounds. This one has five, which is safer in slippery rope."]];

// ---- Back splice: a crown knot seen from the end of the rope, then the view turns to the side for the same tucks.
// A place near the end of the rope: how far out, the angle round it, and how far beyond the end. Seen from the end,
// the angle goes clockwise.
const END = 430, spot = ([r, a, h]) => [END + h, 200 - r * Math.sin(rad(a)), r * Math.cos(rad(a))];
const EXIT = [35, -85, 155], FOLDS = [0, 2, 1]; // where each strand leaves the rope, and the order they are folded in
// In a crown the three strands make a triangle. Each comes up outside the end of the one before, arches over it, runs
// along its side of the triangle, and goes down through the loop made by the arch of the next one.
// d is how far each side is from the middle, low and high are the heights of an end and of the arch over it, and
// long and wide are the size of the loop the arch makes.
function crown(s, d, low, high, long, wide) {
  const b = EXIT[s] - 20, at = (a, r) => [r * Math.cos(rad(a)), r * Math.sin(rad(a))], V = at(b, 2 * d), U = at(b + 120, 2 * d), [ux, uy] = at(b + 150, 1), [nx, ny] = at(b + 60, 1);
  const go = (p, n, h, m = 0) => { const x = p[0] + ux * n - nx * m, y = p[1] + uy * n - ny * m; return [Math.hypot(x, y), Math.atan2(y, x) / Math.PI * 180, h]; };
  return {line: [go(V, -long * .5, 1, wide), go(V, -long, high * .6, wide * .45), go(V, 0, high), go(V, d * 1.73, (low + high) / 2), go(U, 0, low), go(U, 12, low), go(U, 18, low)], on: n => go(U, 18 + n, low)};
}
const tight = s => { const {line} = crown(s, 9.5, 9, 22, 12, 11), a = EXIT[s]; return [...line.slice(0, 5), [23, a + 108, 2], [21, a + 112, -12]].map(spot); };
const BACK = tucking({first: 392, rounds: 5, t0: 13.8, gap: 2.2, start: tight}), SHOWN = 24, TURN = [11.4, 13.2];
const BACKKEYS = [0, 1, 2].map(s => {
  const {line, on} = crown(s, 20, 20, 42, 20, 30), turn = FOLDS.indexOf(s), t = 2 + turn * 2, rest = P => [...P, ...Array(BACK.N + 7 - P.length).fill(P[P.length - 1])];
  const loose = [...line, ...Array.from({length: SHOWN}, (_, i) => on(6.2 * (i + 1)))].map(spot);
  // the strand swings over from where it was spread out: f goes from 0 to 1
  const swing = f => {
    const lift = 34 * Math.sin(Math.PI * f), a = EXIT[s] - 40 + 170 * f, from = spot([12, EXIT[s], 2]), way = rad(EXIT[s] - 40);
    const out = Array.from({length: 7}, (_, i) => [from[0], from[1] - Math.sin(way) * 8 * (i + 1), from[2] + Math.cos(way) * 8 * (i + 1)]);
    const P = mix(out, loose.slice(0, 7), f).map(([x, y, z]) => [x + lift, y, z]), [x, y, z] = P[6];
    return [...P, ...Array.from({length: SHOWN}, (_, i) => [x, y - Math.sin(rad(a)) * 6.2 * (i + 1), z + Math.cos(rad(a)) * 6.2 * (i + 1)])];
  };
  // the last strand has to go through the first one's loop: j points are through, and the rest is a loop getting smaller
  const through = j => {
    const m = loose.length - 4 - j, p = loose[3], q = loose[4], l = Math.hypot(q[1] - p[1], q[2] - p[2]), u = [(q[1] - p[1]) / l, (q[2] - p[2]) / l], r = m * 6.2 / (2 * Math.PI), v = [p[1] - 200, p[2]], k = Math.hypot(...v);
    const ring = Array.from({length: m}, (_, i) => { const a = 2 * Math.PI * i / m, e = r * (1 - Math.cos(a)), f = r * Math.sin(a); return [p[0] + 26 * clamp(Math.min(i, m - i) / 4, 0, 1), p[1] + u[0] * f + v[0] / k * e, p[2] + u[1] * f + v[1] / k * e]; });
    return [...loose.slice(0, 4), ...ring, ...loose.slice(4, 4 + j)];
  };
  const fold = turn < 2 ? [.25, .5, .75, 1].map(f => [t + 1.7 * f, rest(swing(f))]) :
    [[t + .5, rest(swing(.35))], [t + 1.1, rest(through(0))], ...[5, 10, 15].map((j, i) => [t + 1.6 + i * .5, rest(through(j))]), [t + 3.2, rest(loose)]];
  return [[0, rest(swing(0))], [t, rest(swing(0))], ...fold, [9.4, rest(loose)], [11.2, BACK.tucks(s, 0)], ...BACK.keys[s]];
});
const BACKTRIM = BACK.finish + .4;
const backStrands = t => {
  const a = rad(kf([[TURN[0], 90], [TURN[1], 0]], t)), c = Math.cos(a), n = Math.sin(a), far = END - clamp(480 / Math.max(c, .01), 100, 1400);
  const all = BACK.N + 8, count = kf([[11.2, SHOWN + 7], [13.4, all], [BACKTRIM, all], [BACKTRIM + 1.5, BACK.trimmed]], t);
  return laid([...Array.from({length: 14}, (_, i) => -1048 + i * 108), END].map(x => [x, 200, 0]), null, BACK.swell(t)).map((p, k) => {
    const s = 2 - k; return {c: STRANDS[s], p: joined(p.filter(q => q[0] > far), BACKKEYS[s], t, BACK.even, count).map(([x, y, z, r]) => [END + (x - END) * c - z * n, y, (x - END) * n + z * c, r])};
  });
};

// ---- Deadeye splice: one rope bent round into a loop, with its two ends pushed together and tucked into each other.
// The rope is followed from the join, off to the right, round the loop, and back to the join from the left. Everything on
// the right of the join is the same as on the left, turned half way round.
const MEET = 430, half = P => P.map(([x, y, z]) => [2 * MEET - x, 400 - y, z]);
const loopOf = (straight, turn, top) => { const right = [...straight, ...turn, ...top]; return [...right.map(([x, y]) => [MEET + x, y, 0]), [MEET, -15, 0], ...right.reverse().map(([x, y]) => [MEET - x, y, 0])]; };
const SHUT = loopOf([[0, 200], [70, 200], [145, 200], [215, 200]], [[290, 167], [322, 93], [290, 19]], [[215, -15], [108, -15]]);
const APART = loopOf([[140, 200], [180, 200], [225, 200], [275, 196]], [[345, 160], [374, 93], [345, 26]], [[270, -11], [135, -15]]);
const DEAD = [[8, 2], [21, 1.6]].map(([t0, gap]) => tucking({first: 392, rounds: 3, t0, gap, spare: 9, meet: [5.5, 7], start: (s, spiral) => [422, 413].map(x => spiral(s, x))}));
const DEADTRIM = DEAD[1].finish + .4, same = (a, b) => Math.cos(rad(a - b)) > .99;
// The twist has to bring the strands of one end exactly between the strands of the other. Of the lengths of twist that do,
// take the one nearest to natural where the first tucks go under strands of another colour.
const DEADROPE = (() => {
  const line = sample(SHUT, 24), long = line.reduce((n, p, i) => i ? n + Math.hypot(p[0] - line[i-1][0], p[1] - line[i-1][1]) : 0, 0), n = Math.round((long - 28) / 48), K = [0, 1, 2];
  return [0, 1, -1].map(d => {
    const twist = 28 + 48 * (n + d), end = k => -35 + 120 * k + 360 * twist / TWIST;
    const right = K.map(k => K.find(s => same(AROUND[s] - 95, -35 + 120 * k))), left = K.map(k => K.find(s => same(AROUND[s] - 95, -end(k)))); // which tuck each strand makes, at each end
    const clash = K.filter(k => same(end(k) - 95, AROUND[right[k]])).length + K.filter(k => same(-60 - 120 * k, AROUND[left[k]])).length;
    return {twist, right, left, clash};
  }).sort((a, b) => a.clash - b.clash)[0];
})();
const DEADKEYS = DEAD.map(T => [0, 1, 2].map(s => {
  const fan = Array.from({length: T.N + 2}, (_, j) => [MEET + 132 - [3.9, 6.1, 3.9][s] * j, 200 + [-12, 5, 11][s] + [-4.8, .9, 4.8][s] * j, [4, 14, 4][s]]);
  return [[0, fan], [4.5, fan], [7, T.tucks(s, 0)], ...T.keys[s]];
}));
const deadStrands = t => {
  const f = smooth((t - 4.5) / 2.5), near = y => Math.abs(y - 200) < 30, [a, b] = DEAD.map(T => T.swell(t));
  const rope = laid(mix(APART, SHUT, f), [4, DEADROPE.twist, -35], (x, y) => !near(y) ? [1, 0] : x < MEET ? a(x) : b(2 * MEET - x));
  return rope.map((p, k) => {
    const loose = (line, side, s) => { const T = DEAD[side], n = kf([[.5, 0], [3, T.N + 2], [DEADTRIM, T.N + 2], [DEADTRIM + 1.5, T.trimmed]], t); return joined(line, DEADKEYS[side][s], t, T.even, n).slice(p.length); };
    const turned = half(p).map((q, i) => [...q, p[i][3]]);
    // the end on the right goes into the rope on the left, and the other way about
    return {c: STRANDS[k], p: [...loose([...p].reverse(), 0, DEADROPE.right[k]).reverse(), ...p, ...loose(turned, 1, DEADROPE.left[k]).map(([x, y, z, r]) => [2 * MEET - x, 400 - y, z, r])]};
  });
};

// ---- Whipping: thin twine wound round the end of a rope. A loop is laid along the rope, the turns go over it, and then the
// loop pulls the last end back under the turns. Strands lie TWIST / 3 apart along the rope, and the whipping covers five.
const WHIPPING = (() => {
  const TWINE = "#e3a52b", THIN = 4.5, OUT = 26, from = 210, long = 5 * TWIST / 3, to = from + long, PITCH = 8, TURNS = long / PITCH - 76 / 360, FREE = 250;
  const pos = turns => { const a = rad(-16 - 360 * turns); return [from + PITCH * turns, 200 - OUT * Math.sin(a), OUT * Math.cos(a)]; };
  const walk = P => { const pts = sample(P, 8), len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i-1] + Math.hypot(...pts[i].map((v, k) => v - pts[i-1][k])));
    const at = d => { let i = 1; while (i < len.length - 1 && len[i] < d) i++; const f = (d - len[i-1]) / (len[i] - len[i-1] || 1); return pts[i].map((v, k) => lerp(pts[i-1][k], v, f)); }; return at; };
  const last = pos(TURNS), steps = Array.from({length: 51}, (_, i) => i / 50 * FREE), END_AT = to + 50;
  // the last end goes over one side of the loop and under the other (f = 0), and is then pulled back under the turns (f = 1)
  const path = (f, tip) => { const A = [last, [456,186,42], [tip - 12,197,37], [tip - 10,206,24], [tip - 8,216,19], [476,234,14], [480,272,10], [484,340,8], [486,440,8]],
    B = [last, [447,194,20], [tip + 6,197,20], [tip - 8,200,20], [tip + 4,204,19], [446,208,20], [458,213,20], [474,232,14], [486,330,8]], low = clamp(f * 5, 0, 1); return A.map((a, i) => a.map((v, k) => lerp(v, B[i][k], k === 2 ? low : f))); }; // it is low enough to go under before the loop gets there
  const rope = laid([-40, 100, 220, 340, 430, END_AT].map(x => [x, 200, 0]), null, () => [1, 0]).map((p, k) => ({c: STRANDS[k], p}));
  const twine = t => {
    const pulled = kf([[19.5, 0], [22.5, 1]], t), tip = lerp(to + 32, to - 90, pulled), up = lerp(34, 20, clamp(pulled * 4, 0, 1)), wide = lerp(13, 8, clamp(pulled * 4, 0, 1));
    const start = kf([[19.5, 150], [22.5, 150 - 244], [23.5, 150 - 244], [24.5, from - 8]], t), turns = kf([[4, 0], [6, 1], [9.5, 4], [15, TURNS]], t, false);
    const loop = sample([[start,192,20], [lerp(start, tip, .5),192,20], [tip - 34,192,20], [tip - 16,200 - wide,up], [tip - 4,200 - wide * .7,up], [tip,200,up], [tip - 4,200 + wide * .7,up], [tip - 16,200 + wide,up], [tip - 34,208,20], [from + 40,208,20], [from + 12,208,21]], 8);
    const wound = []; for (let n = 0; n < turns; n += 1 / 30) wound.push(pos(n)); wound.push(pos(turns));
    // the free end: straight out while it is being wound, then a loop that gets smaller as the end goes through
    const a = rad(-16 - 360 * turns), [x, y, z] = pos(turns), out = steps.map(d => [x + d * .1, y + d * Math.cos(a), z + d * Math.sin(a)]);
    const ring = gone => { const on = walk(path(0, to + 32)), left = FREE - gone, r = left / (2 * Math.PI), [p, q] = [on(0), on(6)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
      return steps.map(d => { if (d >= left) return on(d - left); const b = 2 * Math.PI * d / left, e = r * (1 - Math.cos(b)), g = r * Math.sin(b); return [p[0] + u[0] * g + u[1] * e, p[1] + u[1] * g - u[0] * e, lerp(p[2], 50, clamp(Math.min(d, left - d) / 14, 0, 1))]; }); };
    let free;
    if (t < 15.2) free = out; else if (t < 16.4) free = mix(out, ring(0), smooth((t - 15.2) / 1.2)); else if (t < 19) free = ring(FREE * .999 * smooth((t - 16.4) / 2.6));
    else { const on = walk(path(pulled, tip)); let end = FREE; if (t > 23.5) { let cut = 150; while (on(cut)[0] < to + 9 && cut < FREE) cut++; end = lerp(FREE, cut, smooth(t - 23.5)); } free = steps.filter(d => d < end).map(on); free.push(on(end)); }
    const all = [...loop, ...wound, ...free.slice(1)], shown = kf([[.8, 0], [3.8, 1]], t);
    return (shown < 1 ? all.slice(0, Math.round(all.length * shown)) : all).map(p => [...p, THIN]);
  };
  const bar = `<path d="M${from} 148V160M${from} 154H${to}M${to} 148V160" stroke="${INK}" stroke-width="2.5" fill="none"/>`;
  return solid({dur: 32, finish: "Finished whipping", done: [25, 99], view: [[0, 330, 200, 1.3]], strands: t => [...rope, {c: TWINE, p: twine(t)}],
    items: [{z: 9, html: bar, show: [[25, 0], [25.6, 1]]}], words: [[(from + to) / 2, 140, "5 strands long", 25, 99], [170, 250, "Short end", 3.2, 6.5]], pulls: [[150, 250, 180, 19.4, 22.6]],
    steps: [[0, "Use thin, strong twine. Lay it along the rope in a long loop, with the bend of the loop near the end of the rope."], [4, "Hold the loop down, and start to wind the twine round the rope and over the loop. Wind against the way the rope twists."], [9.5, "Keep going towards the end of the rope. Pull every turn tight, and lay each one close against the last."],
      [15.2, "Stop when the turns cover five strands along the rope. Leave the bend of the loop showing, and pass the end of the twine through it."], [19.3, "Pull the short end hard. The loop slides back under the turns and takes the other end with it. Stop about half way."], [23.3, "Cut off both ends close to the turns."], [25, "Finished: both ends of the twine are trapped under the turns, and the rope can’t come untwisted."]]});
})();

// ---- Braided rope
const BRAID = {w: 24, weave: "braid"}, buried = (y, a, b) => `<path d="M${a} ${y}H${b}" stroke="#fff" stroke-width="5" stroke-dasharray="11 8" fill="none" opacity=".9"/>`;
const stitches = (xs, y) => xs.map(x => `<path d="M${x} ${y - 9}L${x + 12} ${y + 9}" stroke="#14304a" stroke-width="3.5" stroke-linecap="round"/>`).join("");
const SNUG_T = [[560,200,2],[538,154,2],[478,142,2],[400,168,2],[348,200,2],[338,210,2],[322,213,2],[302,200,2],[275,195,2],[200,192,2],[130,186,2],[40,170,2]];
const SNUG_S = [[560,200,2],[538,246,2],[478,258,2],[400,232,2],[348,200,2],[325,187,2],[302,200,2],[262,204,2],[130,204,2],[-30,204,2]];
const BURY_T = SNUG_T.map((q, i) => i < 8 ? q : [[286,203,-3],[225,204,-3],[160,204,-3],[92,204,-3]][i - 8]);
const brummelEnd = t => [[t, "Pull both ends until the two crossings sit tight together. They lock each other, so the eye cannot slip."], [t + 3.5, "Thin the tail: pull out and cut a few strands at a time, so it ends in a long taper."], [t + 6, "Bury the tail inside the hollow long part. Make it long: about 72 times as long as the rope is thick."], [t + 9.5, "Smooth the cover down over the tail, away from the eye, then sew through both so it can’t creep out."], [t + 12.5, "Finished: one smooth rope. The long buried tail takes the load, and the lock keeps it in place."]];
const brummelExtras = t => ({finish: "Finished splice", dur: t + 17, done: [t + 12.5, 99], pulls: [[110, 150, 180, t, t + 2.8], [110, 250, 180, t, t + 2.8]],
  items: [{z: 9, html: buried(204, 100, 282), show: [[t + 8.4, 0], [t + 9.2, 1], [t + 13, 1], [t + 14, .55]]}, {z: 9, html: stitches([255, 232, 209], 204), show: [[t + 10.5, 0], [t + 11.5, 1]]}]});

// ---- Using a fid: a hollow needle that carries the end of a rope. It goes straight through a rope, then along inside it.
// This is drawn smaller than the other splices, because a fid is about 20 times as long as the rope is thick.
const FID = (() => {
  const THICK = 16, LEN = 20 * THICK, N = 20;
  const way = [[-40,732,2],[130,630,2],[200,588,2],[270,546,2],[340,504,2],[410,462,2],[480,420,2],[545,381,2],[610,342,2],[680,300,2],[745,261,2],[805,225,2],[858,192,2],[905,156,2],[928,118,2],[908,88,2],[866,90,2],[810,126,2],[750,168,2],[690,210,2],[630,251,2],[572,288,2],
    [525,300,-1],[470,300,-3],[410,300,-3],[350,300,-3],[290,300,-3],[230,300,-3],[170,300,-3],[115,300,-3],[75,301,-1],[35,311,5],[-15,340,5],[-65,370,5],[-115,400,5],[-165,430,5]];
  const along = [...way, ...Array.from({length: 7}, (_, i) => [-215 - 50 * i, 460 + 30 * i, 5])], pts = sample(along, 8), len = [0]; // carries on past the end, for the fid to point along
  for (let i = 1; i < pts.length; i++) len.push(len[i-1] + Math.hypot(pts[i][0] - pts[i-1][0], pts[i][1] - pts[i-1][1]));
  const onWay = d => { let i = 1; while (i < len.length - 1 && len[i] < d) i++; const f = clamp((d - len[i-1]) / (len[i] - len[i-1]), 0, 1); return pts[i].map((v, k) => lerp(pts[i-1][k], v, f)); };
  // how far along the way the end of the rope is, in points
  const end = [[0, 3], [4.5, 3], [8.2, 10.2], [9, 10.2], [12, 16], [12.8, 16], [16.5, 22], [19.5, 25], [22.5, 31], [24, 35], [27.5, 35], [31, 28.5]];
  const times = Array.from({length: 271}, (_, i) => i / 10), back = t => len[Math.round(kf(end, t, false) * 8)] - 6;
  const fid = t => {
    const apart = kf([[0, 1], [1, 1], [3.2, 0], [25, 0], [26.4, 1]], t), off = t < 10 ? [115, 62] : [-70, 42];
    // out in the open it is a stiff straight line, swung round to point back at the rope. Once the point goes in, it follows the way.
    const turn = rad(kf([[8.4, -31], [12, -215]], t)), follow = kf([[12.2, 0], [13, 1]], t), [x0, y0] = onWay(back(t));
    return Array.from({length: N + 1}, (_, i) => { const d = LEN * i / N, [x, y, z] = onWay(back(t) + d); return [lerp(x0 + Math.cos(turn) * d, x, follow) + off[0] * apart, lerp(y0 + Math.sin(turn) * d, y, follow) + off[1] * apart, t < 13 ? 2 : z]; });
  };
  // a see-through outline of the fid while it is inside
  const ghost = times.filter(t => t >= 16 && t <= 20).map(t => [t, ...onWay(back(t)).slice(0, 2), 180, 1]);
  const blue = [-760, -600, -460, -340, -240, -150, -75, -15, 40, 95, 155, 220, 290, 360, 420, 470, 515, 555, 595, 640, 680, 720, 780, 860, 960, 1080, 1200].map(x => [x, 300, 2]);
  const hole = (i, ...gap) => ({i, half: .9, z: [0, 4], gap});
  return rig({dur: 39, still: 6.9, finish: "Tail buried", done: [33, 99], view: [[0, 500, 335, .64], [8, 500, 335, .64], [9.6, 560, 190, .58], [11.6, 560, 190, .58], [13.2, 500, 290, .64], [19, 480, 290, .64], [21, 220, 330, .64], [24, 110, 360, .58], [26.8, 110, 360, .58], [28.5, 220, 330, .64], [31.5, 490, 290, .64]],
    words: [[110, 265, "Long part", .5, 4.5, BLUE, 26], [150, 540, "Tail", .5, 4.5, MAG, 26], [640, 560, "Fid", .5, 4.5, INK, 26]],
    pulls: [[790, 320, -31, 5.5, 8.2], [330, 245, 180, 14.5, 19], [-60, 440, 149, 20.5, 24]],
    items: [{z: 9, html: `<path d="M0 -7H210Q290 -5 ${LEN} 0Q290 5 210 7H0Z" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-width="2.5" stroke-dasharray="8 6"/>`, at: ghost, show: [[16.6, 0], [17, 1], [19.2, 1], [19.7, 0]]},
      {z: 9, html: buried(300, 150, 522), show: [[29, 0], [31, 1], [36, 1], [37, .6]]}],
    ropes: [
      {...BRAID, w: THICK, c: BLUE, p: blue, fat: {from: [[0, 16.3], [13.4, 16.3], [19.5, 8.7]], to: 16.3, add: [[13, 0], [14, 7]]},
        holes: [hole(8, [18.6, 0], [19.8, 12], [28, 12], [31.5, 0]), hole(17, [12, 0], [13, 12], [28, 12], [31.5, 4]), hole(20, [4.4, 0], [5.2, 13], [28, 13], [31.5, 6])]},
      {...BRAID, w: 13, c: MAG, p: way, blunt: true, go: end.map(([t, i]) => [t, i / (way.length - 1)]), fat: {from: 31, to: 99, add: [[26.6, 0], [27.4, -5]]}},
      {w: THICK, c: "#9aa8b3", weave: "none", sub: 3, blunt: true, even: [0, 99], keys: times.map(t => [t, fid(t)]), show: [[0, 1], [26, 1], [26.8, 0]], wide: i => i < 13 ? 1 : lerp(1, .25, Math.pow((i - 13) / (N - 13), 1.5))}],
    steps: [[0, "A fid is a smooth, pointed tube, about 20 times as long as the rope is thick. Tape the end of the tail to a point, and push it firmly into the hollow back of the fid."], [4.5, "To go through a rope, ease the point between the strands, straight through the middle. Part the strands, and don’t spear them."], [8.2, "Pull the fid right out, and the tail follows it. Pull through as much as you need, then turn the fid round."],
      [12.4, "To bury the tail, put the point back into the rope. This time turn it to run along the hollow middle."], [16, "Slide the fid along inside. Bunch the rope up over it as you go, and check that the point has not poked out."], [19.5, "When you have gone far enough, bring the point out between the strands, and pull the fid and the tail out after it."], [25, "Take the fid off. Cut away some strands to thin the tail, so it ends in a taper."], [27.5, "Hold the rope at the place where the tail goes in, and smooth the cover away from you. The end of the tail slips inside."], [33, "Finished: the tail is hidden in the middle of the rope. When the rope is pulled, it squeezes the tail and holds it."]]});
})();

// ---- Deadeye in Dyneema: an endless loop closed with a Brummel lock. One end goes through the other. Then that end is
// unbraided, turned back towards the loop, split round the other side of the loop, and braided up again. The two ropes lie
// in opposite directions, so each one goes through the other, and then runs on round the loop. MAG is the end that is unbraided.
const DYNEEMA_LOOP = (() => {
  const LEG = [[320,10,2],[205,40,2],[160,130,2],[190,225,2]], over = P => P.map(([x, y, z]) => [640 - x, y, z]), LEG2 = over(LEG);
  const fine = P => sample(P, 4).map((p, i) => i && i < 4 ? [p[0], lerp(10, p[1], i / 4), p[2]] : p), // level at the top, where the two colours meet
    row = (x, y, n, dx, dy, z = 2) => Array.from({length: n}, (_, i) => [x + dx * i, y + dy * i, z]), J = 57; // 15 points, then 57 closer ones
  // points 5 and 7 are the two crossings: MAG goes through BLUE at (275, 300), and BLUE goes through MAG at (365, 300)
  const APART = fine([...LEG, [245,278,2], ...row(264, 325, 10, -1, 50)]);
  const IN = [...LEG, [232,272,2], [275,300,2], [320,324,2]];
  const HANG = fine([...IN, [352,368,2], [366,420,2], ...row(372, 472, 6, 1, 52)]);  // through the other rope, then straight down
  const RIGHT = fine([...IN, [368,338,2], ...row(420, 346, 7, 52, 4)]);              // swung out sideways
  const back = z => fine([...IN, [365,300,2], [394,260,2], [385,207,2], [366,155,z], ...row(352, 102, 4, -6, -53, z)]), CROSS = back(2), CLEAR = back(8); // back round the other side of the loop
  const SNUG = fine([...LEG, [246,274,2], [298,297,2], [320,308,2], [342,297,2], [378,262,2], [380,208,2], [366,155,8], ...row(352, 102, 4, -6, -53, 8)]);
  // straight after the lock, each end goes inside the other one's side of the loop, and follows the middle of it
  const M = [...LEG, [246,274,2], [298,297,2], [320,308,2], [342,297,2]], B = [...LEG2, [396,290,2], [342,297,2], [320,286,2], [298,297,2]];
  const inside = P => [18, 15, 12, 10, 7, 4, 2].map((i, n) => [...fine(P)[i].slice(0, 2), n ? -3 : -1]), BURIED = fine([...M, ...inside(B)]), BURIED2 = fine([...B, ...inside(M)]);
  const IN2 = [...LEG2, [412,312,2], [365,300,2], [320,276,2], [275,300,2], [240,338,2]], CROSS2 = fine([...IN2, ...row(200, 374, 6, -42, 34)]);
  const SNUG2 = fine([...LEG2, [396,290,2], [342,297,2], [320,286,2], [298,297,2], [254,322,2], [204,338,2], ...row(150, 346, 5, -54, 0)]);
  const reach = CROSS.map((q, i, P) => i ? Math.hypot(q[0] - P[i-1][0], q[1] - P[i-1][1]) : 0).map((_, i, d) => d.slice(0, i + 1).reduce((a, b) => a + b, 0)), FLAT = reach.map(d => [320 - d, 300, 2]);
  // the end goes through a place in the rope: up to point j nothing moves, then there is a loop, then the part that is through. q goes from 0 to 1.
  const through = (P, j, q, side) => {
    const len = [0]; for (let i = j + 1; i < J; i++) len.push(len[len.length-1] + Math.hypot(P[i][0] - P[i-1][0], P[i][1] - P[i-1][1]));
    const on = d => { let i = 1; while (i < len.length - 1 && len[i] < d) i++; const f = clamp((d - len[i-1]) / (len[i] - len[i-1]), 0, 1); return P[j + i].map((v, k) => lerp(P[j + i - 1][k], v, f)); };
    const all = len[len.length-1], left = all * (1 - q), r = left / (2 * Math.PI), [a, b] = [P[j], on(5)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return P.map((p, i) => { if (i <= j) return p; const d = all * (i - j) / (J - 1 - j); if (d >= left) return on(d - left);
      const w = 2 * Math.PI * d / left, e = side * r * (1 - Math.cos(w)), g = r * Math.sin(w); return [a[0] + u[0] * g - u[1] * e, a[1] + u[1] * g + u[0] * e, lerp(a[2], 8, clamp(Math.min(d, left - d) / 15, 0, 1))]; });
  };
  const play = (keys, t) => { let i = keys.length - 1; while (i && t < keys[i][0]) i--; const [a, p] = keys[i], n = keys[i + 1]; return n && t > a ? mix(p, n[1], smooth((t - a) / (n[0] - a))) : p; };
  const BURY = [31, 35.5];
  const bury = (P, t) => through(P, 30, smooth((t - BURY[0]) / (BURY[1] - BURY[0])), -1);
  const mag = t => t > 8 && t < 11 ? through(HANG, 18, smooth((t - 8) / 3), -1) : t > BURY[0] ? bury(BURIED, t) :
    play([[0, FLAT], [3.5, FLAT], [6, APART], [6.4, APART], [8, through(HANG, 18, 0, -1)], [11, HANG], [14.8, HANG], [16, RIGHT], [17.4, CROSS], [18, CROSS], [20, CLEAR], [25.2, CLEAR], [27.8, SNUG], [29.6, SNUG], [31, bury(BURIED, 31)]], t);
  const blue = t => t > BURY[0] ? bury(BURIED2, t) : play([[0, over(FLAT)], [3.5, over(FLAT)], [6, over(APART)], [6.4, over(APART)], [7.6, CROSS2], [25.2, CROSS2], [27.8, SNUG2], [29.6, SNUG2], [31, bury(BURIED2, 31)]], t);
  // a place beside the middle line of the magenta end: u counts the 15 points, off is how far to the side
  let was = -1, line;
  const beside = (t, u, off, dz) => {
    if (was !== t) { was = t; line = mag(t); }
    const i = clamp(Math.floor(u * 4), 0, J - 2), f = u * 4 - i, a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [lerp(a[0], b[0], f) - (b[1] - a[1]) / l * off, lerp(a[1], b[1], f) + (b[0] - a[0]) / l * off, lerp(a[2], b[2], f) + dz];
  };
  const TOP = 6.5, END = 14, SIDE = [-1, -1, 1, 1], OPEN = [-46, -20, 20, 46];
  // the four plaits: two go behind the blue rope and two in front, then all four are braided together as far down as "done"
  const plait = (g, u, t) => {
    const done = kf([[21.2, 7.5], [25, END + .5]], t), tight = kf([[25.2, 1], [27.8, .8]], t), split = [-9, 4, -4, 9][g] * tight, around = smooth(1 - Math.abs(u - 7) / .5);
    const k = v => v * 4.6, phase = [0, Math.PI, Math.PI / 2, 3 * Math.PI / 2][g], way = g < 2 ? 1 : -1, weave = v => { const a = way * k(v) + phase, c = Math.cos(a); return [6.5 * Math.sin(a), .55 * c + way * .5 * Math.cos(2 * k(v) - Math.PI / 2) * Math.tanh(3 * c)]; };
    const [w, z] = weave(Math.min(u, done)), loose = u < done ? 0 : smooth((u - done) / 1.3), low = u < 7 ? [-7, -2.5, 2.5, 7][g] : lerp(w, OPEN[g], loose);
    return [lerp(low, split, around), lerp(u < 7 ? 0 : lerp(z, SIDE[g] * 2, loose), SIDE[g] * 2, around)];
  };
  const strand = i => t => {
    const g = Math.floor(i / 3), planned = t > 17.5, f = planned ? kf([[17.5, TOP], [21, END - .25]], t) : kf([[11.5, END - .1], [14.4, TOP]], t), parted = smooth((t - 14.6) / 1.4), s = SIDE[g];
    const [p, pz] = planned ? plait(g, f, t) : [(i - 5.5) * 1.5, 0];
    return Array.from({length: 13}, (_, n) => {
      const u = lerp(f, END, n / 12), free = smooth((u - f) / .8), wide = (i - 5.5) * 8 * clamp((u - TOP) / 2.5 + .25, 0, 1), apart = lerp(s * (14 + 2.5 * (s > 0 ? i - 6 : 5 - i)), OPEN[g] * 1.25 + (i % 3 - 1) * 9, smooth((u - 7) / 2));
      return beside(t, u, lerp(p, lerp(wide, apart, parted), free), lerp(pz, s * 2 * parted, free) + i * .01);
    });
  };
  const PINK = "#e079b6", tone = g => g < 2 ? PINK : MAG; // the two halves have two shades, so they can be followed
  const swell = (at, t) => { const q = smooth((t - BURY[0]) / (BURY[1] - BURY[0])); return at < 19 && q > 0 ? 1 + .32 * clamp((at - 19 * (1 - q)) / 2, 0, 1) * clamp((19 - at) / 2, 0, 1) : 1; };
  const thin = (at, t) => at > 36 ? lerp(1, lerp(1, .35, (at - 36) / 20), smooth((t - 28.2) / 1.2)) : 1;
  const SIZE = 46, lie = P => `<path d="M${P.slice(1, 16).map(p => p.slice(0, 2).map(v => v.toFixed(1))).join("L")}"/>`,
    dots = `<g fill="none" stroke="#fff" stroke-width="4.5" stroke-dasharray="10 8" opacity=".9">${lie(BURIED)}${lie(BURIED2)}</g>`;
  const total = reach[J - 1], bar = `<path d="M${320 - total} 225V255M${320 - total} 240H${320 + total}M${320 + total} 225V255" stroke="${INK}" stroke-width="6" fill="none"/>`;
  return rig({dur: 43, finish: "Finished loop", done: [36.5, 99], view: [[0, 320, 300, .32], [3.5, 320, 300, .32], [6, 320, 390, .5], [7.6, 320, 270, .95], [11, 320, 290, .95], [12.2, 320, 470, .72], [14.4, 320, 440, .8], [16, 350, 320, .95], [17.4, 356, 215, 1.25], [25.2, 356, 215, 1.25], [27, 320, 180, 1], [27.8, 320, 180, 1], [28.5, 280, 145, .78], [29.7, 280, 145, .78], [31, 320, 215, .86], [33, 320, 215, .86], [36.5, 320, 170, 1.05]],
    words: [[320, 190, "Twice the length of the loop", .3, 3.5, INK, SIZE], [320, 140, "Loop", 5.6, 6.6, INK, 34], [120, 620, "Half a loop", 4.8, 6.6, MAG, 30], [520, 620, "Half a loop", 4.8, 6.6, BLUE, 30], [520, 560, "12 strands", 13, 15, MAG, 22], [530, 215, "6 in front", 17.2, 18.6, MAG, 20], [255, 215, "6 behind", 17.2, 18.6, "#b8478c", 20], [540, 215, "4 plaits of 3", 19.6, 21.4, MAG, 20], [540, 215, "1 braid of 4", 23, 25.2, MAG, 20]],
    pulls: [[115, 130, 180, 25.6, 27.8], [525, 130, 0, 25.6, 27.8]],
    items: [{z: 9, html: bar, show: [[0, 1], [3.2, 1], [3.7, 0]]}, {z: 9, html: dots, show: [[34.8, 0], [36, 1], [40, 1], [41, .6]]}],
    ropes: [
      {...BRAID, c: BLUE, line: blue, sub: 2, blunt: true, wide: (at, t) => swell(at, t) * thin(at, t), holes: [{i: 28, half: 3, z: [0, 4], gap: [[6.8, 0], [7.8, 15], [25.2, 15], [27.8, 4]]}]},
      {...BRAID, c: MAG, line: mag, sub: 2, blunt: true, wide: swell, go: [[0, 1], [11.5, 1], [14.4, TOP / 14 + .012]].flatMap(([a, v], i) => i < 2 ? [[a, v]] : Array.from({length: 15}, (_, n) => [11.5 + 2.9 * (n + 1) / 15, kf([[11.5, 1], [14.4, TOP / 14 + .012]], 11.5 + 2.9 * (n + 1) / 15)]))},
      ...Array.from({length: 12}, (_, i) => ({w: 7, weave: "none", sub: 2, c: tone(Math.floor(i / 3)), blunt: true, show: [[11.5, 0], [11.6, 1], [20.9, 1], [21.1, 0]], line: strand(i)})),
      ...[0, 1, 2, 3].map(g => ({...BRAID, w: 11, c: tone(g), sub: 2, blunt: true, show: [[17.5, 0], [17.55, 1]], go: [...Array.from({length: 15}, (_, n) => { const t = 17.5 + 3.5 * n / 14; return [t, (kf([[17.5, TOP], [21, END - .25]], t) - TOP) / (END - TOP)]; }), [21.2, 1], [28.2, 1], [29.4, [.7, .9, .8, 1][g]]],
        line: t => Array.from({length: 50}, (_, n) => { const u = lerp(TOP, END, n / 49); return beside(t, u, ...plait(g, u, t)); })}))],
    steps: [[0, "Cut a piece of 12-strand Dyneema twice as long as the loop you want, measured all the way round."], [3.5, "Bend it into the loop. Half a loop of rope is left over at each end."], [6.4, "Where the two parts meet, open a hole in one and pass the other end right through it."], [11.5, "Unbraid the end you passed through, all 12 strands, right back to the crossing."], [14.5, "Turn the strands back towards the loop, and split them into two sixes. Pass one six in front of the other side of the loop and one six behind it, so that rope goes through the middle."],
      [17.5, "Now braid them up again, inside the loop and tight against the rope. Twelve strands at once is very hard, so first make four plaits of three strands."], [21.2, "Then braid the four plaits together, all the way to the end."], [25.2, "Pull the loop hard. Each end now goes through the other, and they lock: this is a Brummel lock."], [28.2, "Taper both ends. Cut the four plaits off at different lengths, and thin the other end."], [30, "Bury each end in the other side of the loop. Go in right beside the lock, so no loose rope is left showing. The two ends nearly meet at the top."], [36.5, "Finished: an endless loop. The lock stops it slipping, and the long buried ends take the load."]]});
})();

// ---- Soft shackles. The stopper knots are woven flat, then drawn up into a ball.
const turned = P => P.map(([x, y, z]) => [470 - x, 640 - y, z]);
const DIA = [[-160,470,0],[-40,460,0],[60,450,0],[120,440,-1],[205,425,1],[330,370,-1],[378,285,0],[350,200,1],[265,152,0],[185,180,-1],[143,222,0],[140,270,1],[160,350,0],[205,425,-1],[285,460,1],[380,455,0],[450,390,0],[478,290,1],[460,190,3],[400,110,2],[300,82,0],[205,100,-5],[150,180,-6],[172,262,-6],[220,305,-5],[246,345,8],[205,420,9],[130,500,9],[70,590,9]];
const BUT_B = [[130,1000,0],[60,700,0],[25,480,0],[60,330,0],[160,235,0],[280,195,0],[400,165,0],[540,165,1],[640,240,1],[678,360,1],[665,470,0],[600,550,0],[480,590,0],[380,585,1],[305,545,1],[225,440,0],[212,330,0],[225,285,0],[320,180,2],[480,110,1],[640,120,0],[725,190,0],[785,310,1],[762,430,1.5],[660,495,2],[560,522,1],[455,485,0],[335,390,0],[225,280,2],[165,228,2],[0,120,1],[-140,60,1]];
const BUT_M = [[900,1000,0],[800,780,0],[690,712,0],[560,650,1],[480,588,2],[453,485,2],[443,400,1],[455,312,0],[500,240,0],[600,188,-1],[725,190,2],[815,270,1],[890,390,0],[880,500,0],[820,620,1],[690,707,2],[520,715,1],[380,655,0],[308,553,-1],[300,450,1],[335,382,2],[453,308,2],[560,340,0],[670,400,-1],[765,432,-1],[880,490,2],[1050,540,1],[1200,490,1]];
const fit = (P, cx, cy, s) => P.map(([x, y, z]) => [320 + (x - cx) * s, 200 + (y - cy) * s, z]);
const strand = (d, c, w = 15) => `<path d="${d}" stroke="${INK}" stroke-width="${w}"/><path d="${d}" stroke="${c}" stroke-width="${w - 4}"/>`;
// the finished ball, seen from the side with the shackle running off to the left
const BALL = `<g fill="none" stroke-linecap="round"><circle r="27" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>${strand("M-21 -14Q-4 -30 13 -21", MAG)}${strand("M21 13Q4 29 -13 21", MAG)}${strand("M-16 -2Q-22 12 -8 22", BLUE)}${strand("M16 2Q22 -12 8 -22", BLUE)}${strand("M-19 5Q0 -6 19 -5", MAG)}${strand("M-4 -15Q-6 3 5 16", BLUE)}</g>`;
const TAILS = `<g fill="none">${strand("M18 -7Q34 -12 46 -15", MAG, 14)}${strand("M18 7Q34 12 46 15", BLUE, 14)}</g>`;
// the whole shackle lying straight, then bent round with the eye over the knot
const ring = (cx, cy, r, a) => [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a))];
const LONG = [[480,200],[430,200],[370,200],[310,200],[250,200],[205,200],[180,186],[148,180],[122,200],[148,220],[180,214],[205,200]].map((q, i) => [...q, i > 10 ? .5 : i > 7 ? 4 : 1]);
const CLOSED = [...[10, 62, 114, 166, 218, 270].map(a => [...ring(330, 225, 95, a), 1]), [...ring(330, 225, 95, 308), 1], [270, 112, 1], [304, 84, 1], [343, 96, 5], [346, 142, 6], [305, 166, 4], [...ring(330, 225, 95, 306), .5]].slice(0, 12);
CLOSED[11] = [258, 168, .5];

const SPLICES = {
  eye: eyeSplice({
    open: [[-40,200,0],[100,200,0],[220,200,0],[330,202,0],[430,212,0],[520,224,0],[590,200,0],[606,130,0],[560,78,0],[480,60,0],[400,62,0]],
    shut: [[-40,200],[100,200],[220,200],[330,200],[420,201],[500,238],[580,256],[632,204],[594,146],[515,140],[448,164]],
    steps: [[0, "Untwist the end of the rope into its three strands. Tape each end so it does not fray."], [4.5, "Bend the rope round to make an eye the size you need."]], end: "Finished: a smooth eye. The strands are all pulled up evenly and trimmed."}),
  deadeye: solid({dur: DEADTRIM + 7, finish: "Finished splice", done: [DEADTRIM + 3, 99], view: [[0, MEET, 120, .78], [4.5, MEET, 120, .78], [7, MEET, 100, .9]],
    words: [[MEET, -62, "Two ends of the same rope", .5, 4.5]], pulls: [[MEET - 70, 90, 0, 4.7, 7], [MEET + 70, 90, 180, 4.7, 7]], strands: deadStrands,
    steps: [[0, "Bend one piece of rope round so its two ends face each other. Untwist both ends into three strands, and tape them."], [4.5, "Push the two ends tight together, so each strand of one end goes between two strands of the other."],
      [8, "Leave one set of strands alone. Tuck the other set into the rope beyond the join: each strand goes under one strand, against the way the rope twists."], [14, "Go round again: over one, under the next. Do at least three full rounds."],
      [DEAD[1].even[0], "Now tuck the other set the same way, into the other side. It is like two back splices running away from each other."], [DEADTRIM, TRIM], [DEADTRIM + 3, "Finished: one endless loop. The splice is thickest in the middle, where the two ends meet."]]}),
  back: solid({dur: BACKTRIM + 7, finish: "Finished splice", done: [BACKTRIM + 3, 99], view: [[0, END, 200, 1.15], [1.6, END, 200, 1.15], [2.6, END, 200, 1.6], [9.4, END, 200, 1.6], [11.2, END, 200, 1.9], [13.2, 300, 200, 1.35]],
    words: [[END, 302, "Looking at the end of the rope", .3, 11]], pulls: [[120, 290, 180, 20.4, 22.4]], strands: backStrands,
    steps: [[0, "Untwist the end into three strands. Tape each end. Look straight at the end of the rope."], [2, "Start a crown knot: fold the first strand across the end of the rope. Leave a loop where it bends over."], [4, "Fold the second strand over the end of the first."], [6, "Fold the third strand over the end of the second, then pass it through the loop the first one made."], [9.4, "Pull all three down evenly. Each end comes out through the loop of the next, and points back down the rope."],
      [11.4, "Turn the rope to see it from the side."], [13.8, "Tuck the middle strand under the nearest strand of the rope, against the way the rope twists."], [16, "Do the same with the other two, turning the rope as you go. That is one round."], [20.4, "Pull them snug, then go round again: over one strand, under the next. Do at least three full rounds. This one has five, the same as the eye splice."], [BACKTRIM, TRIM], [BACKTRIM + 3, "Finished: the end can’t fray. It is thicker than the rope, so check it still fits through your blocks."]]}),
  whip: WHIPPING,
  fid: FID,
  deadeye2: DYNEEMA_LOOP,
  brummel2: rig({...brummelExtras(14), view: [[0, 320, 200, 1], [14, 320, 200, 1], [17, 320, 200, 1.08]],
    words: [[150, 330, "Long part (free end)", .5, 4.5, BLUE], [460, 108, "Tail", .5, 4.5, MAG]],
    ropes: [
      {...BRAID, c: BLUE, go: [[0, 1], [6.5, 1], [8.8, .43], [10, .43], [13, 1]], holes: [{i: 4, half: 1, z: [0, 4], gap: [[1.5, 0], [2.8, 16], [14.5, 16], [16.8, 2.5]]}], fat: {from: 6.2, to: 8.2, add: [[21.5, 0], [23, 9]]},
        keys: [[0, [[560,200,2],[545,255,2],[480,275,2],[410,245,2],[350,200,2],[290,160,2],[230,135,2],[150,122,2],[60,116,2],[-30,112,2]]], [8.8, [[560,200,2],[545,255,2],[480,275,2],[410,245,2],[350,200,2],[290,160,2],[230,135,2],[150,122,2],[60,116,2],[-30,112,2]]], [9.8, [[560,200,2],[545,255,2],[480,275,2],[410,245,2],[350,200,2],[290,158,2],[230,200,2],[160,245,2],[70,268,2],[-30,275,2]]], [14, [[560,200,2],[545,255,2],[480,275,2],[410,245,2],[350,200,2],[290,158,2],[230,200,2],[160,245,2],[70,268,2],[-30,275,2]]], [17, SNUG_S]]},
      {...BRAID, c: MAG, fat: {from: 8.6, to: 12.4, add: [[17.6, 0], [19.2, -13]]}, go: [[0, .3], [2.8, .3], [6, 1]], holes: [{i: 7, half: 1, z: [0, 4], gap: [[7.5, 0], [9, 16], [14.5, 16], [16.8, 2.5]]}],
        keys: [[0, [[560,200,2],[545,145,2],[480,125,2],[410,155,2],[350,200,2],[325,220,2],[290,240,2],[230,262,2],[190,272,2],[140,282,2],[90,290,2],[30,296,2]]], [8.8, [[560,200,2],[545,145,2],[480,125,2],[410,155,2],[350,200,2],[325,220,2],[290,240,2],[230,262,2],[190,272,2],[140,282,2],[90,290,2],[30,296,2]]], [9.8, [[560,200,2],[545,145,2],[480,125,2],[410,155,2],[350,200,2],[325,224,2],[285,238,2],[230,200,2],[190,168,2],[140,145,2],[90,130,2],[30,120,2]]], [14, [[560,200,2],[545,145,2],[480,125,2],[410,155,2],[350,200,2],[325,224,2],[285,238,2],[230,200,2],[190,168,2],[140,145,2],[90,130,2],[30,120,2]]], [17, SNUG_T], [20, SNUG_T], [22.5, BURY_T]]}],
    steps: [[0, "Use this one when both ends are free. Make an eye, with a long tail. Open a hole in the long part with a fid."], [2.8, "Pass the whole tail through the hole in the long part."], [6.5, "Now open a hole in the tail, close to the first crossing. Take the other end of the rope..."], [10, "...and pass all of the long part through the hole in the tail."], ...brummelEnd(14)]}),
  brummel1: (() => {
    const eye = [[560,200,2],[545,145,2],[480,125,2],[410,155,2],[350,200,2]], low = [[560,200,2],[545,255,2],[480,275,2],[410,245,2],[350,200,2]], left = [[290,150,2],[230,120,2],[150,108,2],[80,104,2],[18,102,2]];
    const flatT = [[575,200,2],[560,188,2],[480,188,2],[410,190,2],[350,200,2]], flatS = [[575,200,2],[560,212,2],[480,212,2],[410,210,2],[350,200,2]], S2 = [[290,202,2],[230,202,2],[150,202,2],[80,202,2],[18,202,2]];
    const out = [...eye, [325,222,2],[290,245,2],[235,262,2],[190,272,2],[140,282,2],[90,290,2],[30,296,2]];
    const ringAt = (x, a, b) => [...flatT, a, [x - 8, 118, 2], [x, 200, 2], [x - 8, 282, 2], b, [b[0] - 60, 330, 2], [b[0] - 125, 335, 2]];
    const final = [...eye, [325,224,2],[285,238,2],[230,200,2],[190,168,2],[140,145,2],[90,130,2],[30,120,2]];
    const finalS = [...low, [290,158,2],[230,200,2],[150,232,2],[80,236,2],[18,236,2]];
    const snugS = SNUG_S.slice(0, 7).concat([[190,204,2],[90,204,2],[18,204,2]]);
    const x = brummelExtras(18);
    return rig({...x, view: [[0, 320, 200, 1], [18, 320, 200, 1], [21, 320, 200, 1]],
      items: [...x.items, {z: 7, html: `<rect x="-8" y="-40" width="22" height="80" rx="3" fill="#6b7a86" stroke="${INK}" stroke-width="2"/>`, at: [[0, 8, 102, 0, 1], [6, 8, 102, 0, 1], [8.5, 8, 202, 0, 1], [15, 8, 202, 0, 1], [17, 8, 236, 0, 1], [18, 8, 236, 0, 1], [21, 8, 204, 0, 1]]}],
      words: [[110, 72, "This end is fixed", .5, 5.5, BLUE], [460, 108, "Tail", .5, 5.5, MAG]],
      ropes: [
        {...BRAID, c: BLUE, holes: [{i: 4, half: 1, z: [0, 4], gap: [[1.5, 0], [2.8, 16], [18.5, 16], [20.8, 2.5]]}], fat: {from: 6.2, to: 8.4, add: [[25.5, 0], [27, 9]]},
          keys: [[0, [...low, ...left]], [6.2, [...low, ...left]], [8.5, [...flatS, ...S2]], [15, [...flatS, ...S2]], [17, finalS], [18, finalS], [21, snugS]]},
        {...BRAID, c: MAG, fat: {from: 8.6, to: 12.4, add: [[21.6, 0], [23.2, -13]]}, go: [[0, .3], [2.8, .3], [6, 1]], holes: [{i: 7, half: 1, z: [-2, 6], gap: [[6.2, 0], [8, 20], [15, 20], [17, 16], [18.5, 16], [20.8, 2.5]]}],
          keys: [[0, out], [6.2, out], [8.5, ringAt(605, [430, 112, 2], [520, 325, 2])], [10, ringAt(605, [430, 112, 2], [520, 325, 2])], [12.5, ringAt(440, [375, 120, 2], [380, 325, 2])], [15, ringAt(245, [315, 130, 2], [190, 325, 2])], [17, final], [18, final], [21, SNUG_T], [24, SNUG_T], [26.5, BURY_T]]}],
      steps: [[0, "Use this one when the other end is fixed, so you only have the tail to work with. Open a hole in the long part."], [2.8, "Pass the whole tail through the hole, leaving an eye."], [6.2, "Open a big hole in the tail, close to the first crossing. Pull the tail back through it to turn the hole inside out."], [10, "The fixed end can’t go through, so pass the whole eye through the hole in the tail instead."], [13, "Work the hole right down over the eye and onto the long part. The twist undoes itself as it goes."], ...brummelEnd(18)]});
  })(),
  shackle1: shackle({
    weave: [{c: BLUE, p: fit(DIA, 235, 320, .72), go: [[14, .1], [17, .5], [21, .5], [23.5, 1]]}, {c: MAG, p: fit(turned(DIA), 235, 320, .72), go: [[14, .1], [17, .1], [20.8, .5], [23.5, .5], [26, 1]]}],
    words: [[80, 345, "Leg", 14.5, 17, BLUE], [580, 135, "Leg", 14.5, 17, MAG], [320, 200, "Up through here", 21, 23, GREEN]], lock: true, tails: true, t: 28,
    steps: [[0, "Fold the rope in half. Pass one leg through the other, to leave an eye just big enough for the knot."], [4, "Leave a small gap, then pass the second leg back through the first to lock it."], [8, "Bury one leg inside the other along the body, then bring it out again near the end."], [14, "Close up on the two ends. Make a loop in one, with the end going under its own leg."], [17, "The loop lies on top of the other leg. Weave that end round: over the blue leg, under the blue end, over the loop, under itself, over the loop. This is a carrick bend."], [21, "Turn it into a diamond knot: take the first end round over the other leg, then under everything and up through the middle."], [23.5, "Do the same with the second end. Both ends now come up through the middle."], [26.2, "Pull it up very tight, a little at a time. It should feel as hard as a wooden ball."], [29, "Trim the tails, but leave a little showing in case the knot settles."], [32, "To use it, open the eye, slip the knot through, and slide the eye shut behind it."], [37, "Finished: the diamond knot soft shackle. It is quick to make, with the two tails on top of the knot."]]}),
  shackle2: shackle({
    weave: [{c: BLUE, p: fit(BUT_B, 450, 450, .5), go: [[14, .1], [18.5, 1]]}, {c: MAG, p: fit(BUT_M, 450, 450, .5), go: [[14, .06], [18.5, .06], [25.5, 1]]}],
    words: [[70, 350, "Leg", 14.5, 18, BLUE], [590, 350, "Leg", 14.5, 18, MAG]], lock: false, tails: false, t: 28,
    steps: [[0, "Fold the rope in half. Pass one leg through the other, to leave an eye just big enough for the knot."], [4, "Pull it snug. The two legs stay side by side: nothing is buried yet. Leave long tails."], [14, "Close up on the two ends. Make a pretzel shape with the first: two loops, the second laid over the first."], [18.5, "Weave the other end through: over two blue parts, then under and over."], [22, "Come round: under the first blue part and over the next. Then over itself, under two, and over itself."], [26, "The knot is inside out. Tuck its outer loops through the middle to turn it, then pull it up hard, a little at a time."], [29, "All four parts now leave the knot on the same side. Bury each tail in its own leg, at least 10 times as long as the rope is thick."], [32, "To use it, open the eye, slip the knot through, and slide the eye shut behind it."], [37, "Finished: the button knot soft shackle. It is stronger, with no tails on top, but it takes longer and uses more rope."]]}),
};

function shackle(o) {
  const t = o.t, on = [[0, 1], [12.6, 1], [13.2, 0]], knot = [[13.2, 0], [13.8, 1], [t - 1, 1], [t - .3, 0]], whole = [[t - .4, 0], [t + .3, 1]];
  const A = [[90,200,2],[106,168,2],[146,164,2],[185,200,2],[220,226,2],[256,226,2],[292,200,2],[325,192,2],[400,192,2],[480,192,2],[540,182,2],[620,168,2]];
  const B = A.map(([x, y, z]) => [x, 400 - y, z]), part = A.map(([x, y, z], i) => [x, i < 4 ? y : i < 6 ? y : 234 - (i - 6) * 1.5, z]);
  const straightB = B.map(([x, y, z], i) => [x, i < 6 ? y : 168 - (i - 6), z]), inside = A.map(([x, y, z], i) => i === 7 || i === 8 || i === 9 ? [x, i === 9 ? 204 : 208, -3] : [x, y, z]);
  const plainA = A.map(([x, y, z], i) => [x, i < 4 ? y : 212, z]), plainB = B.map(([x, y, z], i) => [x, i < 4 ? y : 188, z]);
  const eyeHole = {i: 3, half: .9, z: [0, 4], gap: [[.3, 0], [1.2, 13], [4, 13], [5, 5]]};
  const ropes = o.lock ? [
    {...BRAID, w: 20, c: BLUE, show: on, go: [[0, .2], [1, .2], [3.5, 1]], holes: [{i: 6, half: .9, z: [0, 4], gap: [[4.4, 0], [5.2, 13], [7.4, 13], [8, 5]]}], keys: [[0, part], [4.4, part], [5.6, A], [8.2, A], [10.5, inside]]},
    {...BRAID, w: 20, c: MAG, show: on, go: [[0, 1], [4.2, 1], [5.2, .4], [5.8, .4], [7.8, 1]], holes: [eyeHole], fat: {from: 6.8, to: 9.6, add: [[9, 0], [10.5, 8]]}, keys: [[0, straightB], [5.2, straightB], [5.7, B]]}]
    : [{...BRAID, w: 20, c: BLUE, show: on, go: [[0, .2], [1, .2], [3.5, 1]], p: plainA}, {...BRAID, w: 20, c: MAG, show: on, holes: [eyeHole], p: plainB}];
  const bend = P => [[0, P[0]], [33, P[0]], [36, P[1]]], size = o.tails ? 22 : 30, ball = [[0, 494, 200, 0, 1], [33, 494, 200, 0, 1], [36, 308, 122, 186, 1]];
  const tail = side => ({w: 13, c: side < 0 ? MAG : BLUE, blunt: true, show: [[t - .4, 0], [t + .3, 1], [31.6, 1], [32, 0]], keys: [[0, [[478,200 + side * 6,3],[450,200 + side * 26,3],[410,200 + side * 42,3],[350,200 + side * 50,3]]], [29.3, [[478,200 + side * 6,3],[450,200 + side * 26,3],[410,200 + side * 42,3],[350,200 + side * 50,3]]], [31.3, [[478,200 + side * 6,3],[462,200 + side * 12,3],[440,200 + side * 7,-2],[380,200 + side * 7,-2]]]]});
  return rig({dur: 42, finish: "Finished shackle", done: [37, 99], steps: o.steps, words: [[90, 260, "Eye", 3.5, 12, INK], [560, 275, "Knot goes here", 9, 12.4, GREEN], ...o.words], pulls: [[560, 130, 0, 26, t - .8], [80, 130, 180, 26, t - .8]],
    view: [[0, 330, 200, 1], [13, 330, 200, 1], [13.2, 320, 200, 1], [32.8, 320, 200, 1], [36, 320, 205, 1.15]],
    items: [{z: 5, html: BALL, show: whole, at: ball}, ...(o.tails ? [{z: 3, html: TAILS, show: whole, at: ball}] : [])],
    ropes: [...ropes, ...o.weave.map(w => ({w: 17, show: knot, ...w})), {w: size, c: "#8d9fb0", weave: "braid", show: whole, keys: bend([LONG, CLOSED])}, ...(o.tails ? [] : [{w: 3, c: INK, weave: "none", blunt: true, show: whole, keys: bend([LONG, CLOSED].map(P => P.slice(0, 6).map(([x, y]) => [x, y, 1.5])))}, tail(-1), tail(1)])]});
}
