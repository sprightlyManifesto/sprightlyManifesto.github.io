// Splices. In three-strand rope the strands have different colours so you can follow them;
// in braided rope the two colours are the two ends of one rope.
const CREAM = "#eadbb8", STRANDS = [MAG, BLUE, GREEN];
const TWIST = 144, ROPE = {w: 44, c: ["#f3e8cb", "#e3cf9f", "#d3b87e"], weave: "lay", twist: TWIST, phase: 1 / 6, sub: 12};
// The tucked strands wind round the rope the opposite way to its own twist, at the same pitch. So each one meets a
// strand of the rope every sixth of a twist, and goes under one and over the next. The rope starts at x = -40, so they
// meet at x = 24n - 40. first is where they all go under for the first time: two in front and one round the back.
const AROUND = [180, 60, -60];
function spiral(first, s, x) {
  const a = rad(AROUND[s] + 360 * (first - x) / TWIST), over = -Math.cos(Math.PI * (x - first) / (TWIST / 6));
  return [x, 200 - (12 + over * (over > 0 ? 4 * Math.max(0, Math.cos(a)) : 3)) * Math.sin(a), 2 + Math.cos(a) * (1 + 1.1 * over)];
}
// strand s after r full rounds of tucks: the lead, then the spiral, then the part still loose
function tucks(start, s, r, first) {
  const n = [0, 4, 12, 20][r], out = [...start], from = first + 12;
  for (let i = 0; i < n; i++) out.push(spiral(first, s, from - 6 * i));
  const x = from - 6 * n, a = rad(AROUND[s] + 360 * (first - x) / TWIST), [, y] = spiral(first, s, x);
  const rise = r ? -4.5 * Math.sin(a) : [-4.2, -1.4, 4.5][s], z = r ? (Math.cos(a) > -.2 ? 4.5 : 0) : [0, 4.5, 0][s];
  for (let i = 0; i < 28 - n; i++) out.push([x - 6.5 * i, y + rise * i, i ? z : lerp(z, 2, r ? .5 : 0)]);
  return out;
}
const ORDER = [1, 0, 2]; // the middle strand is tucked first
function tuckKeys(s, lead, start, t0, gap, first) {
  const n = ORDER.indexOf(s), keys = [...lead];
  [0, 1, 2].forEach(r => { const a = r ? t0 + gap * 3 + (r - 1) * 3.4 + n : t0 + n * gap, d = r ? .95 : gap - .5; keys.push([a, tucks(start, s, r, first)], [a + d, tucks(start, s, r + 1, first)]); });
  return keys;
}

function eyeSplice(o) {
  const open = o.open, shut = o.shut, end = shut[shut.length - 1], oe = open[open.length - 1], T = 8.5;
  const fan = s => Array.from({length: 30}, (_, j) => [oe[0] + 6 - j * 6, oe[1] + (s - 1) * (8 + j * 1.8), s < 2 ? 4.5 : 0]);
  const lead = s => [[end[0] + 6, end[1] + (s - 1) * 10, [3.2, 3.6, 0][s]], [lerp(end[0], 308, .4), lerp(end[1], 192, .6) + [-7, 3, 8][s], [3.6, 4, 0][s]]];
  return rig({dur: 30, finish: "Finished splice", done: [26, 99], view: [[0, 330, 180, 1], [7, 330, 190, 1], [8.5, 357, 195, 1.24], [30, 357, 195, 1.24]],
    items: o.items, pulls: [[150, 250, 180, 15.2, 17.5]],
    words: [[110, 252, "Long part", .5, 8, "#6b5a2c"], [oe[0] - 120, oe[1] + 82, "Three strands", 2, 5]],
    ropes: [{...ROPE, keys: [[0, open], [4.5, open], [7, shut]].map(([t, P]) => [t, P.map(([x, y]) => [x, y, 2])])},
      ...[0, 1, 2].map(s => ({w: 19, weave: "none", sub: 3, c: STRANDS[s], go: [[.5, 0], [3, 1], [22.5, 1], [24, .8]], blunt: true,
        keys: tuckKeys(s, [[0, fan(s)], [4.5, fan(s)], [7, tucks(lead(s), s, 0, 296)]], lead(s), T, 2.2, 296)}))],
    steps: o.steps});
}
const TUCKING = [[8.5, "Tuck the middle strand under one strand of the long part, against the way the rope twists."], [10.7, "Tuck the next strand under the next strand along. It goes in where the first came out."], [12.9, "Turn the rope over. Tuck the last strand under the one strand that is left."], [15.1, "Pull all three up snug. That is one full round: each strand comes out in its own gap."], [17, "Go round again: over one strand, under the next. The strands wind round the rope the opposite way to its own twist. Do at least three full rounds, or five or more in slippery rope."], [22.5, "Trim the ends, not too close, and roll the splice under your foot to smooth it."]];

// ---- Back splice: a crown knot seen from the end of the rope, then the same tucks
const polar = (r, a) => [320 + r * Math.cos(rad(a)), 200 + r * Math.sin(rad(a))];
const crown = (s, k) => [[12, 0, 3], [58, 3, 3], [72, 32, 3], [62, 78, 2], [42, 116, 0], [46, 148, 0], [92, 172, 0], [150, 180, 0]].map(([r, a, z]) => [...polar(r < 150 ? r * k : 165, a + s * 120 - 90), z]);
const splay = s => [0, 25, 50, 75, 100, 125, 150, 178].map((r, i) => [...polar(Math.max(12, r), s * 120 - 90), i ? 2 : 3]);
const CROWNED = s => [[424, 184 + s * 16, 2], [444, 184 + (s + 1) % 3 * 16, [2.8, 3.2, 3][s]], [430, [184, 200, 208][s], [3.4, 4.2, 0][s]]];

// ---- Braided rope
const BRAID = {w: 24, weave: "braid"}, buried = (y, a, b) => `<path d="M${a} ${y}H${b}" stroke="#fff" stroke-width="5" stroke-dasharray="11 8" fill="none" opacity=".9"/>`;
const stitches = (xs, y) => xs.map(x => `<path d="M${x} ${y - 9}L${x + 12} ${y + 9}" stroke="#14304a" stroke-width="3.5" stroke-linecap="round"/>`).join("");
const SNUG_T = [[560,200,2],[538,154,2],[478,142,2],[400,168,2],[348,200,2],[338,210,2],[322,213,2],[302,200,2],[275,195,2],[200,192,2],[130,186,2],[40,170,2]];
const SNUG_S = [[560,200,2],[538,246,2],[478,258,2],[400,232,2],[348,200,2],[325,187,2],[302,200,2],[262,204,2],[130,204,2],[-30,204,2]];
const BURY_T = SNUG_T.map((q, i) => i < 8 ? q : [[286,203,-3],[225,204,-3],[160,204,-3],[92,204,-3]][i - 8]);
const brummelEnd = t => [[t, "Pull both ends until the two crossings sit tight together. They lock each other, so the eye cannot slip."], [t + 3.5, "Thin the tail: pull out and cut a few strands at a time, so it ends in a long taper."], [t + 6, "Bury the tail inside the hollow long part. Make it long: about 72 times as long as the rope is thick."], [t + 9.5, "Smooth the cover down over the tail, away from the eye, then sew through both so it can’t creep out."], [t + 12.5, "Finished: one smooth rope. The long buried tail takes the load, and the lock keeps it in place."]];
const brummelExtras = t => ({finish: "Finished splice", dur: t + 17, done: [t + 12.5, 99], pulls: [[110, 150, 180, t, t + 2.8], [110, 250, 180, t, t + 2.8]],
  items: [{z: 9, html: buried(204, 100, 282), show: [[t + 8.4, 0], [t + 9.2, 1], [t + 13, 1], [t + 14, .55]]}, {z: 9, html: stitches([255, 232, 209], 204), show: [[t + 10.5, 0], [t + 11.5, 1]]}]});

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
    shut: [[-40,200,0],[100,200,0],[220,200,0],[330,200,0],[420,226,0],[500,262,0],[572,240,0],[588,180,0],[540,132,0],[460,138,0],[392,172,0]],
    steps: [[0, "Untwist the end of the rope into its three strands. Tape each end so it does not fray."], [4.5, "Bend the rope round to make an eye the size you need."], ...TUCKING, [26, "Finished: a smooth eye. The strands are all pulled up evenly and trimmed."]]}),
  deadeye: eyeSplice({
    items: [{z: -5, html: `<circle cx="508" cy="200" r="68" fill="#a8763a" stroke="${INK}" stroke-width="2.5"/><circle cx="508" cy="200" r="46" fill="#c08f50" stroke="${INK}" stroke-width="1.5"/>${[[-17, -12], [17, -12], [0, 18]].map(([x, y]) => `<circle cx="${508 + x}" cy="${200 + y}" r="8.5" fill="${INK}"/>`).join("")}`},
      {z: 8, html: `<g stroke="${INK}" stroke-width="6" stroke-linecap="round">${[0, 1, 2, 3, 4].map(i => `<path d="M${404 + i * 7} 176V224"/><path d="M${404 + i * 7} 177V223" stroke="#fff" stroke-width="3"/>`).join("")}</g>`, show: [[7.2, 0], [8.2, 1]]}],
    open: [[-40,200,0],[100,200,0],[220,200,0],[330,204,0],[430,228,0],[480,268,0],[550,262,0],[588,205,0],[570,130,0],[510,76,0],[410,60,0]],
    shut: [[-40,200,0],[100,200,0],[220,200,0],[340,203,0],[424,220,0],[474,267,0],[548,266,0],[586,205,0],[552,136,0],[478,132,0],[400,176,0]],
    steps: [[0, "A deadeye is a round wooden block with a groove for the rope. Untwist the end of the rope into three strands."], [4.5, "Bend the rope tightly round the groove, and bind it at the neck so the deadeye can’t turn or fall out."], ...TUCKING, [26, "Finished: the rope grips the deadeye all the way round, with the splice close up against it."]]}),
  back: rig({dur: 32, finish: "Finished splice", done: [28, 99], view: [[0, 320, 200, 1], [12, 320, 200, 1], [12.1, 330, 200, 1.35]],
    items: [{z: 0, html: `<circle cx="320" cy="200" r="40" fill="${CREAM}" stroke="${INK}" stroke-width="2"/>`, show: [[11.4, 1], [11.9, 0]]},
      {z: -1, html: `<rect x="0" y="0" width="640" height="400" fill="#e6f1f3"/>`, show: [[11.9, 0], [12, 1]]}],
    words: [[320, 385, "Looking at the end of the rope", .3, 11]], pulls: [[120, 265, 180, 19, 21]],
    ropes: [...[0, 1, 2].map(s => ({w: 24, c: STRANDS[s], blunt: true, show: [[11.4, 1], [11.9, 0]], keys: [[0, splay(s)], [2 + s * 2, splay(s)], [3.8 + s * 2, crown(s, 1)], [8.5, crown(s, 1)], [10.5, crown(s, .62)]]})),
      {...ROPE, show: [[12, 0], [12.4, 1]], p: [-40, 100, 220, 340, 430].map(x => [x, 200, 2])},
      ...[0, 1, 2].map(s => ({w: 19, weave: "none", sub: 3, c: STRANDS[s], blunt: true, go: [[0, 1], [24.5, 1], [26, .81]], show: [[12, 0], [12.4, 1]], keys: tuckKeys(s, [[0, tucks(CROWNED(s), s, 0, 392)]], CROWNED(s), 13, 2, 392)}))],
    steps: [[0, "Untwist the end into three strands. Tape each end. Look straight at the end of the rope."], [2, "Start a crown knot: fold the first strand across, past the next one."], [4, "Fold the second strand over the first."], [6, "Fold the third over the second, and through the loop the first one made."], [8.5, "Pull all three down evenly. The strands now point back down the rope."], [12.2, "From the side: tuck the middle strand over one strand of the rope and under the next."], [15, "Do the same with the other two, turning the rope as you go. That is one round."], [19, "Pull them snug, then tuck two more rounds: over one, under one."], [24.5, "Trim the ends, and roll the splice under your foot."], [28, "Finished: the end can’t fray. It is thicker than the rope, so check it still fits through your blocks."]]}),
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
