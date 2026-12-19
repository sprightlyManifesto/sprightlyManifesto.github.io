// Boats seen from above. The wind blows from the top of the picture. Headings are degrees clockwise: 0 = head to wind,
// 45 = close-hauled on port tack, -45 = close-hauled on starboard tack, 180 = running.
// A boat is not moved along a drawn line. It is given headings and speeds over time, and sails from there, so it always
// points the way it is going. Everything is worked out from the time, so it can be moved in either direction.
//   boats: [{c, at: [time, x, y], h: [[time, heading], ...], v: speed or [[time, speed], ...], name, n: [dx, dy], show, sail, flat}]
//   hold: [[time, seconds], ...]    stops the boats there while something is explained. All other times ignore the holds
//   tags: [[boat, words, from, to, dx, dy, colour], ...]        words that follow a boat
//   words: [[x, y, words, from, to, colour], ...]               things: [[svg, from, to], ...]
//   lines: [[boat, from, to], ...]   the line across a boat's stern that decides if boats are overlapped
//   ghosts: [[x, y, heading, from, to, colour, words], ...]     what not to do, with a cross
//   view: [x, y, zoom]              steps: [[time, words], ...]
const W = 640, H = 400, INK = "#14304a", MAG = "#b0166f", GREEN = "#1b7f4b", BLUE = "#1f5fa8", RED = "#c9302c", LEN = 44, ZONE = 3 * LEN;

function el(tag, attrs, parent) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k in attrs) k === "text" ? e.textContent = attrs[k] : e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const grp = (p, a) => el("g", a || {}, p);
const raw = (p, html) => { const g = grp(p); g.innerHTML = html; return g; };
const txt = (p, x, y, s, a) => el("text", {x, y, text: s, "font-size": 15, "font-weight": 700, fill: INK, "text-anchor": "middle", stroke: "#e6f3f7", "stroke-width": 4, "stroke-linejoin": "round", "paint-order": "stroke", ...a}, p);
const vis = (e, o) => e.setAttribute("opacity", Math.max(0, Math.min(1, +o)));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, f) => a + (b - a) * f;
const ease = f => f * f * (3 - 2 * f);
const rad = d => d * Math.PI / 180;
const norm = a => ((a % 360) + 540) % 360 - 180;
function kf(keys, t) {
  if (typeof keys === "number") return keys;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [a, u] = keys[i-1], [b, v] = keys[i]; return lerp(u, v, ease((t - a) / (b - a || 1))); }
  return keys[keys.length-1][1];
}
const fade = (t, from, to) => clamp((t - from) / .4, 0, 1) * clamp((to - t) / .4, 0, 1);

// where a boat is at any time: [x, y, heading, speed]
function course(b, end) {
  const DT = .02, n = Math.ceil(end / DT) + 2, P = [[0, 0]];
  for (let i = 1; i < n; i++) { const t = (i - .5) * DT, v = kf(b.v, t) * DT, h = rad(kf(b.h, t)), [x, y] = P[i-1]; P.push([x + Math.sin(h) * v, y - Math.cos(h) * v]); }
  const i0 = Math.round(b.at[0] / DT), ox = b.at[1] - P[i0][0], oy = b.at[2] - P[i0][1];
  return t => { const q = clamp(t / DT, 0, n - 1.001), i = Math.floor(q), f = q - i; return [lerp(P[i][0], P[i+1][0], f) + ox, lerp(P[i][1], P[i+1][1], f) + oy, kf(b.h, t), kf(b.v, t)]; };
}
const HULL = "M0 -22C7 -13 10 2 8 20H-8C-10 2 -7 -13 0 -22Z";
function boat(p, c, flat) {
  const g = grp(p);
  if (flat) { // capsized: the hull on its side, with the mast and sail flat on the water
    raw(g, `<path d="M8 -10L50 -10L8 14Z" fill="#fff" stroke="${INK}" stroke-width="1.5"/><path d="M0 -10H52" stroke="${INK}" stroke-width="3"/><path d="M0 -22C9 -12 9 6 6 20H-6C-9 6 -7 -12 0 -22Z" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M-6 0H-20" stroke="${INK}" stroke-width="4"/>`);
    return (x, y, h) => g.setAttribute("transform", `translate(${x} ${y}) rotate(${h})`);
  }
  const wake = el("path", {d: "M-5 24Q-8 36 -13 46M5 24Q8 36 13 46", stroke: "#fff", "stroke-width": 2.5, fill: "none"}, g);
  el("path", {d: HULL, fill: c, stroke: INK, "stroke-width": 2}, g);
  el("path", {d: "M0 -5C5 -2 5 8 4.5 16H-4.5C-5 8 -5 -2 0 -5Z", fill: "#fff", opacity: .35}, g);
  const sails = [0, 1].map(() => el("path", {fill: "#fff", stroke: INK, "stroke-width": 1.6, "stroke-linejoin": "round"}, g));
  return (x, y, h, v, boom) => {
    g.setAttribute("transform", `translate(${x} ${y}) rotate(${h})`); vis(wake, v > 0 ? v / 30 : 0);
    // the sail goes out on the side away from the wind, and points straight downwind when the boat is nearly head to wind
    const a = norm(h), off = Math.abs(a), out = boom ?? (a < 0 ? -1 : 1) * Math.min(off, 14 + Math.max(0, off - 45) * .5) * clamp((180 - off) / 8, -1, 1);
    const full = clamp((off - 18) / 14, .12, 1) * Math.sign(out || 1);
    [[0, -6, 27], [0, -20, 14]].forEach(([mx, my, l], i) => { const q = rad(out), X = mx + Math.sin(q) * l, Y = my + Math.cos(q) * l, b = l * .26 * full; sails[i].setAttribute("d", `M${mx} ${my}Q${(mx + X) / 2 + Math.cos(q) * b} ${(my + Y) / 2 - Math.sin(q) * b} ${X} ${Y}Z`); });
  };
}
const MARK = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#f08a24" stroke="${INK}" stroke-width="2"/>`;
const RING = (x, y) => `<circle cx="${x}" cy="${y}" r="${ZONE}" fill="#fff" fill-opacity=".25" stroke="${INK}" stroke-width="2" stroke-dasharray="7 7"/>`;
const DASH = (d, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.5" stroke-dasharray="8 7"/>`;
// a starting or finishing line between a buoy and a committee boat
const START = (x0, x1, y) => `<path d="M${x0} ${y}H${x1}" stroke="${INK}" stroke-width="2" stroke-dasharray="10 5"/>${MARK(x0, y)}<g transform="translate(${x1} ${y})"><path d="M0 -30C11 -18 13 4 10 26H-10C-13 4 -11 -18 0 -30Z" fill="#e8eef1" stroke="${INK}" stroke-width="2"/><path d="M-6 -4H6V12H-6Z" fill="#9fb3bf" stroke="${INK}"/><circle r="2.5" fill="${INK}"/></g>`;

function scene(o) {
  const later = s => s + o.hold.reduce((n, [a, d]) => n + (a < s - .001 ? d : 0), 0), dur = later(o.end) , steps = o.steps.map(([s, w]) => [later(s), w]);
  const clock = t => { for (const [a, d] of o.hold) { if (t <= a) return t; if (t <= a + d) return a; t -= d; } return t; };
  const ways = o.boats.map(b => course(b, o.end));
  const make = root => {
    el("rect", {width: W, height: H, fill: "#cbe5ee"}, root);
    const [vx, vy, vs] = o.view || [320, 200, 1], g = grp(root, {transform: `translate(320 200) scale(${vs}) translate(${-vx} ${-vy})`}), span = (a, b) => [later(a), b >= o.end ? 1e9 : later(b)];
    const puffs = Array.from({length: 9}, () => el("path", {d: "M0 0V22", stroke: "#fff", "stroke-width": 2.5, "stroke-linecap": "round", opacity: .6}, g));
    const shown = [], show = (e, a, b) => shown.push([e, ...span(a, b)]);
    (o.things || []).forEach(([s, a = -1, b = 1e9]) => show(raw(g, s), a, b));
    const trails = o.boats.map(b => b.flat || b.trail === false ? null : el("path", {fill: "none", stroke: b.c, "stroke-width": 2.5, "stroke-dasharray": "2 7", "stroke-linecap": "round", opacity: .7}, g));
    const sterns = (o.lines || []).map(([i, a, b]) => { const e = raw(g, `<path d="M-95 20H95" stroke="${INK}" stroke-width="2" stroke-dasharray="5 5"/>`), k = grp(g); k.append(e); show(k, a, b); return [i, e]; });
    (o.ghosts || []).forEach(([x, y, h, a, b, c, s, dx = 0, dy = 48]) => {
      const k = grp(g), q = grp(k, {opacity: .5}); boat(q, c)(x, y, h, 0);
      raw(k, `<path d="M${x - 15} ${y - 15}L${x + 15} ${y + 15}M${x + 15} ${y - 15}L${x - 15} ${y + 15}" stroke="${RED}" stroke-width="5" stroke-linecap="round"/>`); txt(k, x + dx, y + dy, s, {fill: RED}); show(k, a, b);
    });
    const sail = o.boats.map(b => boat(g, b.c, b.flat));
    const names = o.boats.map(b => b.name ? txt(g, 0, 0, b.name, {fill: b.c}) : null);
    const tags = (o.tags || []).map(([i, s, a, b, dx, dy, c]) => { const e = txt(g, 0, 0, s, {fill: c || o.boats[i].c}); show(e, a, b); return [i, e, dx, dy]; });
    (o.words || []).forEach(([x, y, s, a = -1, b = 1e9, c = INK]) => show(txt(g, x, y, s, {fill: c}), a, b));
    raw(root, `<path d="M34 16V50M24 38L34 52L44 38" fill="none" stroke="${BLUE}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`); txt(root, 34, 72, "Wind", {fill: BLUE});
    return {dur, steps, still: o.still === undefined ? dur : later(o.still) + .9, draw(t) {
      const s = clock(t);
      puffs.forEach((e, i) => e.setAttribute("transform", `translate(${(i * 271 + 60) % 640} ${(i * 137 + t * 45) % 480 - 40})`));
      ways.forEach((w, i) => {
        const b = o.boats[i], [x, y, h, v] = w(s); sail[i](x, y, h, v, b.sail && kf(b.sail, s));
        if (names[i]) { names[i].setAttribute("x", x + b.n[0]); names[i].setAttribute("y", y + b.n[1] + 5); }
        if (trails[i]) { const P = []; for (let q = Math.max(0, s - 5); q < s; q += .1) P.push(w(q)); trails[i].setAttribute("d", P.length > 1 ? "M" + P.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") : "M0 0"); }
      });
      sterns.forEach(([i, e]) => { const [x, y, h] = ways[i](s); e.setAttribute("transform", `translate(${x} ${y}) rotate(${h})`); });
      tags.forEach(([i, e, dx, dy]) => { const [x, y] = ways[i](s); e.setAttribute("x", x + dx); e.setAttribute("y", y + dy + 5); });
      shown.forEach(([e, a, b]) => vis(e, fade(t, a, b)));
    }};
  };
  make.o = o; make.ways = ways; return make;
}
