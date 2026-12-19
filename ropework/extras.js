// Useful extras: knots beyond the youth stages.
const squash = (P, cx, cy, sx, sy, reach) => P.map(([x, y]) => [Math.abs(x - cx) < reach ? cx + (x - cx) * sx : x - Math.sign(x - cx) * 0, cy + (y - cy) * sy]);

// ---- Vice versa: blue is laid first, then red is woven through it
const VVB = [[20,160,0],[130,162,-1],[225,165,2],[325,166,0],[375,185,2],[430,222,0],[480,246,0],[520,198,2],[470,148,1],[420,156,0],[375,185,-1],[328,212,3],[265,218,3],[200,224,1],[140,222,-1],[115,224,0],[92,227,0]];
const VVR = [[620,160,0],[510,170,0],[400,172,4],[340,177,4],[265,204,0],[205,242,0],[170,243,0],[138,195,2.5],[180,146,1],[225,165,0],[265,200,1.5],[325,226,1],[430,224,2],[515,225,0],[535,227,0],[556,230,0]];

// ---- Highwayman's hitch: one rope, three bights. a, b and c are how high each bight has been pushed, and
// right and left are how low the loops under the rail hang. With b or c null, that side is still hanging straight.
function highway(a, b, c, right = 352, left = 352, az = 3) {
  const q = d => lerp(.5, 1, (d - 258) / 94), base = d => d - 32 * q(d), R = b === null ? 320 : base(right), L = c === null ? 320 : base(left);
  const side = y => Math.max(lerp(y, a, az < 0 ? .5 : .7), a < 200 ? 206 : 0), hang = (x, n, from, to) => Array.from({length: n}, (_, i) => [x, lerp(from, to, i / (n - 1)), .5]);
  const blue = b === null ? hang(379, 12, 520, 322) : [[286,430,1],[288,330,1],[291,lerp(320,b,.3),1],[294,lerp(320,b,.78),1],[303,lerp(320,b,.95),4],[320,b,5],[337,lerp(R,b,.95),4],[346,lerp(R,b,.78),1],[349,lerp(R,b,.3),1],
    [353,right - 22*q(right),1],[367,right,0],[380,right - 30*q(right),-1]];
  const pink = c === null ? hang(261, 13, 322, 520) : [[259,left - 30*q(left),-1],[268,left,2],[290,left + 2,4],[307,left - 22*q(left),4],[310,lerp(L,c,.3),4],[311,lerp(L,c,.8),4],[313,lerp(L,c,.95),4],[320,c,4],
    [327,lerp(320,c,.95),4],[329,lerp(320,c,.8),4],[331,lerp(320,c,.3),4],[334,350,4],[342,430,4]];
  return [...blue, [378,lerp(R,a,az < 0 ? .15 : .3),-8],[374,side(R),-8],[352,lerp(R,a,az < 0 ? .84 : .95),az],[320,a,az],[288,lerp(L,a,az < 0 ? .84 : .95),az],[266,side(L),-8],[262,lerp(L,a,az < 0 ? .15 : .3),-8], ...pink];
}

// ---- Sheepshank: the right half is the left half turned round
const spin = P => P.map(([x, y, z]) => [640 - x, 380 - y, z]).reverse();
const shank = (L, R) => [...L, [350,232,0],[480,232,0],[507,211,0],[480,190,0],[320,190,0],[160,190,0],[133,169,0],[160,148,0],[290,148,0], ...spin(R)];
const PLAIN = [[-20,232,0],[30,232,0],[70,232,0],[81,232,0],[88,232,0],[95,232,0],[106,232,0],[150,232,0]];
// the half hitch is twisted up beside the bight, clear of its end, and only then slides over it
const CURL = [[-20,232,0],[30,233,0],[84,232,0],[103,213,-2],[88,194,0],[72,213,3],[84,236,2],[150,233,1]];
const OPEN = [[-20,232,0],[20,234,0],[80,232,0],[112,185,-2],[84,124,0],[52,185,3],[70,244,2],[150,236,1]];
const HALF = [[-20,232,0],[60,234,0],[140,232,0],[170,185,-2],[144,123,0],[116,185,3],[134,246,2],[210,240,1]];
const HITCH = [[-20,232,0],[130,234,0],[214,230,0],[236,185,-2],[218,122,0],[196,185,3],[206,246,2],[270,242,1]];
const SH = [shank(PLAIN, PLAIN), shank(HITCH, PLAIN), shank(HITCH, HITCH)];
const SH0 = SH[0].map((q, i) => [-20 + 680 * i / (SH[0].length - 1), 190 + 26 * Math.sin(i * .9), 0]);
const SHT = SH[2].map(([x, y, z], i) => [x < 280 && y !== 190 && y !== 148 && i < 8 ? (x > 100 ? 205 + (x - 214) * .7 : x) : x > 360 && i > 16 ? (x < 540 ? 435 + (x - 426) * .7 : x) : x, 190 + (y - 190) * .42, z]);

// ---- Monkey's fist: worked out in three dimensions, then drawn from a corner.
// Each set of turns goes outside the one before it, and the third goes inside the first.
// size(n) is how big the knot is at point n along the rope, so slack can travel round it. tail: 0 hanging out, 1 half way, 2 tucked in
function fist(size, tail) {
  const out = [], push = put => { const s = size(out.length); out.push(put(82 * s, 112 * s, 12 + 11 * s, s)); };
  const turn = (from, to, put) => { for (let a = from; a <= to + .1; a += 30) push((i, o, d) => put(rad(a), lerp(-d, d, (a - from) / (to - from)), i, o)); };
  const yaw = rad(34), tip = rad(24);
  [[[-50,182,22],[-47,166,20],[-42,150,17],[-34,132,10]], [[-30,98,112],[-34,122,104],[-36,138,78],[-30,134,38]], [[4,6,-6],[0,24,4],[-8,48,18],[-18,84,24]]][tail].forEach(([x, y, z]) => push((i, o, d, s) => tail ? [x * s, y * s, z * s] : [x, y, z]));
  turn(90, 90 + 1080 + 270, (a, x, i, o) => [x, o * Math.sin(a), i * Math.cos(a)]);
  turn(30, 90 + 1080, (a, x, i, o) => [i * Math.sin(a), x, o * Math.cos(a)]);
  turn(20, 90 + 1080, (a, x, i, o) => [o * Math.cos(a), i * Math.sin(a), -x]);
  push((i, o, d, s) => [20, 60 + 130 * s, 0]); push(() => [40, 330, 0]);
  return out.map(([x, y, z]) => {
    const X = x * Math.cos(yaw) + z * Math.sin(yaw), Z = -x * Math.sin(yaw) + z * Math.cos(yaw);
    return [320 + X, 165 + y * Math.cos(tip) + Z * Math.sin(tip), (Z * Math.cos(tip) - y * Math.sin(tip)) / 10];
  });
}
// Three trips round the knot. On each one a loop of slack runs from the starting end to the long part, and the turns behind it are tighter.
const SIZES = [1, .74, .55, .4], TRIP = 5, FIST_AT = 28.5;
const SLACK = [0, 1, 2].flatMap(k => Array.from({length: 26}, (_, i) => {
  const front = -10 + 150 * i / 25;
  return [FIST_AT + TRIP * (k + i / 25.01), fist(n => lerp(SIZES[k + 1], SIZES[k], clamp((n - front) / 8 + .5, 0, 1)) + .3 * SIZES[k] * Math.exp(-(((n - front) / 4.5) ** 2)), 2)];
}));

// ---- Fisherman's bend: loose turns, turns pulled tight, half hitch added, half hitch pulled tight
const FB = [[190,400,0],[190,330,.5],[190,270,.5],[188,195,1],[185,150,3],[189,119,0],[200,150,-2],[208,182,0],[213,150,3],[219,119,0],[230,150,-2],[238,186,1],[224,212,2],[188,216,3],[150,202,2],[140,172,1],[160,152,1],[188,150,1.5],[214,150,1.5],[247,148,2],
  [282,147,1],[315,148,1],[350,149,1],[350,200,2],[300,250,0],[260,280,-1],[230,290,1],[194,304,4],[150,330,2],[110,345,1]];
const flat = (P, from) => P.map(([x, y], i) => [x, y, FB[from + i][2]]);
const FBTURNS = flat([[190,400],[190,330],[190,255],[188,185],[186,150],[189,120],[198,150],[202,172],[203,150],[206,120],[212,150],[216,172],[208,183],[188,186],[171,180],[166,167],[172,156],[188,152],[206,151],[230,151]], 0);
const FBSNUG = [...FBTURNS, ...FB.slice(20)];
const FBHITCH = [...FBTURNS, ...flat([[258,170],[264,230],[238,278],[190,286],[154,267],[190,248],[222,256],[194,304],[150,330],[110,345]], 20)];
const FBTIGHT = [...FBTURNS, ...flat([[238,166],[237,190],[222,210],[190,215],[172,208],[190,199],[207,201],[192,218],[160,231],[125,242]], 20)];

// ---- Turk's head: three strands wide, with five bights on each edge, round a tiller. The rope goes three times round the
// tiller while it zigzags five times from side to side, then follows its own path twice more.
// a is how far along the zigzag a point is, in degrees: the rope is at an edge at 0 and 180, and crosses another part of
// itself at 60, 120, 240 and 300. It starts, changes lane and stops at 60, where it is hidden under a crossing.
const TURKSHEAD = (() => {
  const WOOD = 46, R = 8, GAP = 2 * R + .5, A0 = 60, PASS = 1800, round = a => rad(a) * 3 / 5;
  const end = t => A0 + kf([[1, 0], [6.5, 600], [7.5, 600], [13.5, 1200], [14.5, 1200], [24, PASS]], t) + kf([[26, 0], [37, PASS], [38, PASS], [49, 2 * PASS]], t);
  const spin = t => round(end(t)) - .25 + kf([[57, 0], [66, 2 * Math.PI]], t); // the tiller turns, so the working end stays in front
  const strands = t => {
    const tight = kf([[50, 0], [54.5, 1]], t), wide = lerp(80, 66, tight), out = lerp(74, 64, tight), high = lerp(10, 8.5, tight), mid = kf([[26, 0], [37, .5], [38, .5], [49, 1]], t), turn = spin(t), stop = end(t);
    const put = (x, th, r) => [320 + x, 200 + r * Math.sin(th - turn), r * Math.cos(th - turn), R];
    const spot = a => {
      const q = rad(a), lane = (smooth((a - A0 - PASS + 18) / 36) + smooth((a - A0 - 2 * PASS + 18) / 36) - mid) * GAP;
      const dx = -wide * Math.sin(q) * 5 / 3, l = Math.hypot(dx, out); // lanes lie side by side, square to the way the rope is going
      return put(wide * Math.cos(q) - lane * out / l, round(a) + lane * dx / l / out, out - high * Math.tanh(1.7 * Math.sin(2 * q)) / .9);
    };
    const tail = lerp(150, 0, kf([[54.5, 0], [56, 1]], t)), first = [];
    if (tail > 1) for (let i = 24; i > 0; i--) { const f = i / 24, [x0, y0, z0] = spot(A0), th = round(A0) - .28 * (1 - (1 - f) ** 3); first.push(put(wide / 2 + mid * GAP * .5 + tail * f, th, lerp(out - high, WOOD + R - 1, Math.min(1, f * 4)))); }
    const passes = [BLUE, MAG, GREEN].map((c, k) => {
      const from = A0 + k * PASS, to = Math.min(stop, from + PASS), p = k ? [] : first; if (to <= from) return {c, p: k ? [] : p};
      for (let a = from; a < to; a += 6) p.push(spot(a)); p.push(spot(to)); return {c, p};
    });
    return [{c: "#c79a5b", p: [[100, 200, 0, WOOD], [560, 200, 0, WOOD]]}, ...passes];
  };
  return solid({dur: 67, still: 56.8, done: [56.2, 99], view: [[0, 330, 200, 1.45], [50, 330, 200, 1.45], [55, 320, 200, 1.7]], strands,
    words: [[440, 85, "First time round", 2, 6.8, BLUE], [440, 85, "Second time round", 7.5, 13.8, BLUE], [440, 85, "Third time round", 14.5, 24.5, BLUE], [440, 85, "Follow the blue", 26, 37.5, MAG], [440, 85, "Follow it once more", 38, 49.5, GREEN]],
    steps: [[0, "Leave a short end lying along the tiller. Wind the rope round, letting it zigzag from one side to the other."], [7, "Go round a second time. Each time you meet the first turn, go over it."], [14, "Third time round, weave. Go under the first turn, then over the second. Do that three times."], [24, "You are back at the start, and the pattern is complete: a plait of three, joined in a ring."],
      [26, "Now follow the rope you have laid. Keep beside it on the same side all the way, going over where it goes over and under where it goes under."], [37.5, "Follow it once more, so there are three ropes side by side everywhere."], [49.5, "Tighten it slowly. Start at one end and work the slack along the rope, a little at a time, right through to the other end."], [54.5, "Cut off both ends where they are hidden under a crossing."], [56.5, "Finished: a plaited ring that grips the tiller."]]});
})();

const EXTRAS = {
  fisherman: rig({dur: 28, done: [23.8, 99], view: [[0, 203.5, 230, 1.13], [23.3, 203.5, 230, 1.13], [24.8, 202.7, 220, 1.47]],
    items: [{z: 0, html: RAIL}],
    pulls: [[395, 149, 0, 11, 13.8], [235, 345, 90, 11, 13.8], [88, 278, 160, 20.8, 23.3], [235, 345, 90, 20.8, 23.3]],
    ropes: [{go: [[0, .1], [4, .39], [5, .39], [9, .65], [9.2, .65], [10.6, 22 / 29], [14.6, 22 / 29], [20, 1]],
      keys: [[0, FB], [11.2, FB], [13.6, FBSNUG], [14.6, FBSNUG], [16.6, FBHITCH], [21, FBHITCH], [23.2, FBTIGHT]]}],
    steps: [[0, "Pass the end over the ring, rail or anchor."], [2, "Go round again, side by side: a full round turn. Leave it a little loose."], [5, "Bring the end across the front of the standing part."], [7, "Tuck it under both turns, between the rope and the rail. This is what makes it so secure."], [11, "Pull it tight now, before the half hitch. Pull the end and the long part, so both turns grip the end."], [14.6, "Add a half hitch round the standing part."], [20.8, "Pull it tight again: pull the end to close the half hitch up against the turns, then pull the long part."], [23.8, "Finished: two turns side by side with the end trapped beneath them, and a half hitch close below."]]}),
  highwayman: rig({dur: 35, done: [22.3, 26.4], still: 24, finish: "Finished hitch", view: [[0, 320, 215, 1], [21.8, 320, 215, 1], [22.8, 320, 222, 1.2], [26, 320, 222, 1.2], [27, 320, 215, 1]],
    items: [{z: 0, html: '<rect x="120" y="200" width="400" height="40" rx="6" fill="#b98a4a" stroke="#14304a" stroke-width="2"/>'}],
    words: [[490, 330, "Long part: to the boat", .3, 12.4, BLUE], [190, 330, "Loose end", .3, 12.4, MAG], [165, 330, "Long part: to the boat", 15, 26.8, BLUE], [420, 330, "Loose end", 15, 29, MAG]],
    pulls: [[410, 120, -90, 10.6, 12.3], [410, 100, -90, 17, 18.8], [256, 385, 90, 19.4, 21.6], [372, 385, 90, 27, 29.2]],
    ropes: [{c: BLUE, c2: [15, MAG], keys: [[0, highway(254, null, null, 352, 352, -2)], [1.5, highway(254, null, null, 352, 352, -2)], [4, highway(160, null, null, 352, 352, -2)], [5, highway(160, null, null)], [6, highway(160, null, null)],
      [7.8, highway(160, 300, null)], [10.5, highway(160, 100, null)], [12, highway(160, 80, null, 251)], [12.8, highway(160, 80, null, 251)], [14.6, highway(160, 80, 300, 251)], [17, highway(160, 80, 50, 251)], [18.6, highway(160, 80, 32, 251, 251)], [19.4, highway(160, 80, 32, 251, 251)], [21.6, highway(168, 148, 108, 251, 251)],
      [27, highway(168, 148, 108, 251, 251)], [28.4, highway(168, 148, 290, 251, 290)], [29.4, highway(165, 148, null, 251)], [30.8, highway(165, 300, null, 330)], [31.8, highway(165, null, null)], [32.2, highway(165, null, null, 352, 352, -2)], [34.2, highway(254, null, null, 352, 352, -2)]]}],
    steps: [[0, "Start with a simple bight. The long part goes to the boat. The loose end stays in your hand."], [1.5, "First bight: push it up behind the rail, so it shows over the top."], [6, "Second bight: take a bight of the long part up the front of the rail and through the first bight."], [10.5, "Pull it up until the loop below is snug against the rail."], [12.8, "Third bight: take a bight of the loose end up the front and through the second bight."], [17, "Pull that up too, until its loop is snug against the rail."], [19.4, "Tighten: pull the long part. The second bight closes down and grips the third. Don’t pull the loose end, as that undoes it."], [22.3, "Finished: three bights, each holding the next, with both lower loops snug to the rail. The long part takes the load."], [26.8, "To let go, tug the loose end. The whole hitch falls apart and nothing is left round the rail."]]}),
  sheepshank: rig({dur: 29, done: [23.5, 99], view: [[0, 320, 190, 1], [23, 320, 190, 1], [24.5, 320, 190, 1.12]],
    pulls: [[172, 85, 0, 8.4, 10.6], [468, 295, 180, 15.9, 18.1], [60, 150, 180, 20, 23.5], [580, 235, 0, 20, 23.5]],
    ropes: [{w: 16, keys: [[0, SH0], [1, SH0], [4, SH[0]], [5, SH[0]], [6.2, shank(CURL, PLAIN)], [7.8, shank(OPEN, PLAIN)], [8.6, shank(OPEN, PLAIN)], [9.6, shank(HALF, PLAIN)], [10.8, SH[1]], [12.5, SH[1]],
      [13.7, shank(HITCH, CURL)], [15.3, shank(HITCH, OPEN)], [16.1, shank(HITCH, OPEN)], [17.1, shank(HITCH, HALF)], [18.3, SH[2]], [20.3, SH[2]], [23, SHT]]}],
    steps: [[0, "The rope is too long, or has a worn patch in the middle."], [1, "Fold it into a flat S, so three parts lie side by side. Put any worn patch in the middle part."], [5, "Twist a loop in the long part, just beyond the end of the bight."], [8.4, "Slip the loop over the end of the bight. This makes a half hitch round it."], [12.5, "At the other end, twist a loop in the other long part in the same way."], [15.9, "Slip it over the end of that bight."], [20, "Tighten: pull the two long parts apart, and keep pulling."], [23.5, "Finished: a half hitch holds each bight. It only stays tied while there is a pull on it."]]}),
  monkeyfist: rig({dur: 49, done: [44.2, 99], view: [[0, 320, 190, 1], [33.5, 320, 190, 1], [43.5, 320, 180, 1.35], [45, 320, 172, 1.7]],
    pulls: [[395, 340, 83, 32.3, 33.8], [395, 325, 83, 37.3, 38.8], [390, 305, 83, 42.3, 44]],
    words: [[205, 345, "Starting end", .3, 25, BLUE], [425, 315, "Long part", 23.6, 43, MAG]],
    ropes: [{w: 17, sub: 3, c: BLUE, c2: [3.3, MAG], even: [FIST_AT, FIST_AT + TRIP * 3], keys: [[0, fist(() => 1, 0)], [25, fist(() => 1, 0)], [26.3, fist(() => 1, 1)], [27.8, fist(() => 1, 2)], ...SLACK, [44, fist(() => SIZES[3], 2)]],
      go: [[0, .035], [7.5, .38], [8.5, .38], [15.5, .682], [16.5, .682], [24.2, 1]]}],
    steps: [[0, "Leave a short starting end sticking out. Wind three turns round your hand, side by side."], [8.5, "Hold those turns and wind three more across them, round the outside."], [16.5, "Now three last turns: over the second set, but inside the first set."], [24.8, "Tuck the starting end into the middle, where it will be hidden. You can put a small, light ball in there too, but you don’t have to."], [28.3, "Work the slack through: start at the hidden end and pull each turn snug in order, until the slack comes out along the long part."], [33.5, "Go round again from the hidden end. Each trip makes the knot smaller, so keep the turns side by side."], [38.5, "Once more, and pull the last of the slack out along the long part."], [44, "Finished: a tight, round ball with three neat strands on every face, and the starting end hidden inside."]]}),
  turkshead: TURKSHEAD,
  viceversa: knot({dur: 24, pull: [[16.5, 0], [19.5, 1]], arrows: [[60, 125, 180], [130, 262, 180], [580, 125, 0], [510, 262, 0]], zoom: [320, 195, 1.6], tf: "",
    ropes: [{c: BLUE, go: [[0, .12], [4, .68], [12, .68], [15.5, 1]], p: VVB, tight: [...squash(VVB, 320, 195, .42, .42, 215).slice(0, -2), [222,208], [196,210]]}, {go: [[4, 0], [6, .2], [12, 1]], p: VVR, tight: [...squash(VVR, 320, 195, .42, .42, 215).slice(0, -2), [420,208], [446,210]]}],
    steps: [[0, "Make a loop in the first rope: bring the end round and back under its own long part."], [4, "Bring the second rope in through that loop, from the other side, and over the blue rope."], [7, "Take it round the blue rope and back over itself, to make a second loop."], [9.5, "Lead the end back out through the blue loop, beside its own long part."], [12, "Now pass the blue end out through the second loop, beside its own long part."], [16, "Tighten: pull all four ends, a little at a time, so both sides close evenly."], [20, "Finished: each rope makes a loop round both parts of the other. The two loops sit close together in the middle."]]}),
};
