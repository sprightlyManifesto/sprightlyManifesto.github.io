// Useful extras: knots beyond the youth stages.
const squash = (P, cx, cy, sx, sy, reach) => P.map(([x, y]) => [Math.abs(x - cx) < reach ? cx + (x - cx) * sx : x - Math.sign(x - cx) * 0, cy + (y - cy) * sy]);

// ---- Vice versa: blue is laid first, then red is woven through it
const VVB = [[20,160,0],[130,162,-1],[225,165,2],[325,166,0],[375,185,2],[430,222,0],[480,246,0],[520,198,2],[470,148,1],[420,156,0],[375,185,-1],[328,212,3],[265,218,3],[200,224,1],[140,222,-1],[70,230,0],[20,240,0]];
const VVR = [[620,160,0],[510,170,0],[400,172,4],[340,177,4],[265,204,0],[205,242,0],[170,243,0],[138,195,2.5],[180,146,1],[225,165,0],[265,200,1.5],[325,226,1],[430,224,2],[515,225,0],[570,230,0],[620,240,0]];

// ---- Highwayman's hitch: one rope, three bights. a, b and c are how high each bight has been pushed
function highway(a, b, c, az = 3) {
  const up = (y, f) => lerp(320, y, f);
  return [[286,430,1],[288,330,1],[291,up(b,.3),1],[294,up(b,.78),1],[303,up(b,.95),4],[320,b,5],[337,up(b,.95),4],[346,up(b,.78),1],[349,up(b,.3),1],
    [353,330,1],[367,348,0],[380,322,-1],[378,up(a,.3),-8],[374,up(a,.7),-8],[352,up(a,.95),az],[320,a,az],[288,up(a,.95),az],[266,up(a,.7),-8],[262,up(a,.3),-8],
    [259,322,-1],[268,352,2],[290,356,4],[307,330,4],[310,up(c,.3),4],[311,up(c,.8),4],[313,up(c,.95),4],[320,c,4],[327,up(c,.95),4],[329,up(c,.8),4],[331,up(c,.3),4],[334,350,4],[342,430,4]];
}

// ---- Sheepshank: the right half is the left half turned round
const spin = P => P.map(([x, y, z]) => [640 - x, 380 - y, z]).reverse();
const shank = (L, R) => [...L, [350,232,0],[480,232,0],[507,211,0],[480,190,0],[320,190,0],[160,190,0],[133,169,0],[160,148,0],[290,148,0], ...spin(R)];
const PLAIN = [[-20,232,0],[60,232,0],[140,232,0],[190,232,0],[215,232,0],[240,232,0],[262,232,0],[290,232,0]];
const HITCH = [[-20,232,0],[130,234,0],[214,230,0],[236,185,-2],[218,122,0],[196,185,3],[206,246,2],[270,242,1]];
const SH = [shank(PLAIN, PLAIN), shank(HITCH, PLAIN), shank(HITCH, HITCH)];
const SH0 = SH[0].map((q, i) => [-20 + 680 * i / (SH[0].length - 1), 190 + 26 * Math.sin(i * .9), 0]);
const SHT = SH[2].map(([x, y, z], i) => [x < 280 && y !== 190 && y !== 148 && i < 8 ? (x > 100 ? 205 + (x - 214) * .7 : x) : x > 360 && i > 16 ? (x < 540 ? 435 + (x - 426) * .7 : x) : x, 190 + (y - 190) * .42, z]);

// ---- Monkey's fist: worked out in three dimensions, then drawn from a corner.
// Each set of turns goes outside the one before it, and the third goes inside the first.
function fist(inner, outer, d) {
  const out = [], turn = (from, to, put) => { for (let a = from; a <= to + .1; a += 30) { const f = (a - from) / (to - from); out.push(put(rad(a), lerp(-d, d, f))); } };
  const yaw = rad(34), tip = rad(24);
  out.push([-d - 30, 330, 30], [-d - 12, 190, 20]);
  turn(90, 90 + 1080 + 270, (a, o) => [o, outer * Math.sin(a), inner * Math.cos(a)]);
  turn(30, 90 + 1080, (a, o) => [inner * Math.sin(a), o, outer * Math.cos(a)]);
  turn(20, 90 + 1080, (a, o) => [outer * Math.cos(a), inner * Math.sin(a), -o]);
  out.push([20, 190, 0], [40, 330, 0]);
  return out.map(([x, y, z]) => {
    const X = x * Math.cos(yaw) + z * Math.sin(yaw), Z = -x * Math.sin(yaw) + z * Math.cos(yaw);
    return [320 + X, 165 + y * Math.cos(tip) + Z * Math.sin(tip), (Z * Math.cos(tip) - y * Math.sin(tip)) / 10];
  });
}

const EXTRAS = {
  fisherman: knot({dur: 24, pull: [[16.5, 0], [19.2, 1]], arrows: [[92, 262, 160], [222, 345, 90]], zoom: [200, 190, 1.3], tf: "translate(90 -60) scale(1.13)", solid: RAIL, go: [[0, .1], [4, .39], [5, .39], [9, .65], [10, .65], [16, 1]],
    ropes: [{tight: [[190,400],[190,330],[190,255],[188,185],[186,150],[189,120],[198,150],[204,178],[204,150],[208,120],[216,150],[222,178],[212,193],[188,196],[168,188],[162,170],[170,156],[188,153],[206,151],[230,153],[240,172],[240,200],[224,224],[190,230],[171,222],[190,212],[208,214],[192,232],[160,245],[125,256]],
      p: [[190,400,0],[190,330,.5],[190,270,.5],[188,195,1],[185,150,3],[189,119,0],[200,150,-2],[208,182,0],[213,150,3],[219,119,0],[230,150,-2],[238,186,1],[224,212,2],[188,216,3],[150,202,2],[140,172,1],[160,152,1],[188,150,1.5],[214,150,1.5],[247,148,2],[272,170,1],[275,235,1],[242,286,1],[190,289,2],[156,270,0],[190,251,-1],[222,257,1],[194,304,4],[150,330,2],[110,345,1]]}],
    steps: [[0, "Pass the end over the ring, rail or anchor."], [2, "Go round again, side by side: a full round turn. Leave it a little loose."], [5, "Bring the end across the front of the standing part."], [7, "Tuck it under both turns, between the rope and the rail. This is what makes it so secure."], [10, "Add a half hitch round the standing part."], [16, "Tighten: pull the end to lock both turns down on it, snug up the half hitch, then pull the long part."], [19.7, "Finished: two turns side by side with the end trapped beneath them, and a half hitch close below."]]}),
  highwayman: rig({dur: 31, done: [20.5, 24], still: 22, finish: "Finished hitch", view: [[0, 320, 215, 1], [19.5, 320, 215, 1], [20.5, 320, 225, 1.2], [24, 320, 225, 1.2], [25, 320, 215, 1]],
    items: [{z: 0, html: '<rect x="120" y="200" width="400" height="40" rx="6" fill="#b98a4a" stroke="#14304a" stroke-width="2"/>'}],
    words: [[140, 330, "Long part: to the boat", 1, 24.5, BLUE], [505, 330, "Loose end", 1, 30.5, MAG]],
    pulls: [[368, 392, 90, 16.3, 18], [256, 392, 90, 18, 20], [368, 392, 90, 24.8, 27]],
    ropes: [{c: BLUE, c2: [15, MAG], keys: [[0, highway(310, 312, 312, -2)], [1.5, highway(310, 312, 312, -2)], [4, highway(150, 312, 312, -2)], [5, highway(160, 312, 312)], [6, highway(160, 312, 312)], [9, highway(160, 95, 312)], [11, highway(160, 95, 312)], [14, highway(160, 95, 45)], [16.6, highway(160, 95, 45)], [18, highway(168, 110, 60)], [20, highway(168, 158, 118)],
      [25.3, highway(168, 158, 118)], [26.5, highway(168, 158, 312)], [28, highway(168, 312, 312)], [30, highway(312, 312, 312, -2)]]}],
    steps: [[0, "Find the middle of the rope. The long part goes to the boat. The other end stays in your hand."], [1.8, "First bight: push a bight up behind the rail."], [6, "Second bight: push a bight of the long part up the front of the rail and through the first bight."], [11, "Third bight: push a bight of the loose end up the front and through the second bight."], [16.5, "Tighten: pull the loose side first to close the first bight, then pull the long part to lock the rest."], [20.5, "Finished: three bights, each holding the next. The long part takes the load."], [24.8, "To let go, tug the loose end. The whole hitch falls apart and nothing is left round the rail."]]}),
  sheepshank: rig({dur: 23, done: [17.5, 99], view: [[0, 320, 190, 1], [17, 320, 190, 1], [18.5, 320, 190, 1.12]],
    pulls: [[60, 150, 180, 14, 17.5], [580, 235, 0, 14, 17.5]],
    ropes: [{w: 16, keys: [[0, SH0], [1, SH0], [4, SH[0]], [5, SH[0]], [8, SH[1]], [9.5, SH[1]], [12.5, SH[2]], [14.3, SH[2]], [17, SHT]]}],
    steps: [[0, "The rope is too long, or has a worn patch in the middle."], [1, "Fold it into a flat S, so three parts lie side by side. Put any worn patch in the middle part."], [5, "Twist a half hitch in one long part and slip it over the bight beside it."], [9.5, "Do the same at the other end."], [14, "Tighten: pull the two long parts apart, and keep pulling."], [17.5, "Finished: a half hitch holds each bight. It only stays tied while there is a pull on it."]]}),
  monkeyfist: rig({dur: 33, done: [29, 99], view: [[0, 320, 190, 1], [28.5, 320, 190, 1], [30, 320, 175, 1.5]], pulls: [[270, 345, 100, 25, 28.5], [400, 345, 80, 25, 28.5]],
    items: [{z: 0, html: `<circle cx="320" cy="165" r="26" fill="#f0dca3" stroke="${INK}" stroke-width="2"/>`, show: [[15.5, 0], [17, 1]]}],
    ropes: [{w: 17, sub: 3, keys: [[0, fist(82, 112, 23)], [25, fist(82, 112, 23)], [28.5, fist(35, 50, 16.5)]], go: [[0, .02], [7.5, .375], [8.5, .375], [15.5, .685], [17, .685], [24.5, 1]]}],
    steps: [[0, "Wind three turns round your hand, side by side."], [8.5, "Hold those turns and wind three more across them, round the outside."], [15.5, "Slip a small, light ball or a knot into the middle to fill it."], [17, "Now three last turns: over the second set, but inside the first set."], [25, "Tighten: work the slack through one turn at a time, from one end to the other. Go round two or three times."], [29, "Finished: a round ball with three neat strands on every face."]]}),
  viceversa: knot({dur: 24, pull: [[16.5, 0], [19.5, 1]], arrows: [[60, 125, 180], [60, 275, 180], [580, 125, 0], [580, 275, 0]], zoom: [320, 195, 1.6], tf: "",
    ropes: [{c: BLUE, go: [[0, .12], [4, .68], [12, .68], [15.5, 1]], p: VVB, tight: squash(VVB, 320, 195,  .42, .42, 215)}, {go: [[4, 0], [6, .2], [12, 1]], p: VVR, tight: squash(VVR, 320, 195,  .42, .42, 215)}],
    steps: [[0, "Make a loop in the first rope: bring the end round and back under its own long part."], [4, "Bring the second rope in through that loop, from the other side, and over the blue rope."], [7, "Take it round the blue rope and back over itself, to make a second loop."], [9.5, "Lead the end back out through the blue loop, beside its own long part."], [12, "Now pass the blue end out through the second loop, beside its own long part."], [16, "Tighten: pull all four ends, a little at a time, so both sides close evenly."], [20, "Finished: each rope makes a loop round both parts of the other. The two loops sit close together in the middle."]]}),
};
