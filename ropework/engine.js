// Drawing helpers and the knot engine. A knot is a pure function of time, so it can be scrubbed in either direction.
const W = 640, H = 400, INK = "#14304a", MAG = "#b0166f", GREEN = "#1b7f4b", BLUE = "#1f5fa8";

function el(tag, attrs, parent) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k in attrs) k === "text" ? e.textContent = attrs[k] : e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const set = (e, attrs) => { for (const k in attrs) k === "text" ? e.textContent = attrs[k] : e.setAttribute(k, attrs[k]); };
const grp = (p, a) => el("g", a || {}, p);
const raw = (p, html) => { const g = grp(p); g.innerHTML = html; return g; };
const txt = (p, x, y, s, a) => el("text", Object.assign({x, y, text: s, "font-size": 16, fill: INK, "text-anchor": "middle"}, a), p);
const vis = (e, o) => e.setAttribute("opacity", Math.max(0, Math.min(1, +o)));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, f) => a + (b - a) * f;
const ease = f => f * f * (3 - 2 * f);
// value of a keyframe list [[time, value], ...] at time t
function kf(keys, t, smooth = true) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const [a, u] = keys[i-1], [b, v] = keys[i], f = (t - a) / (b - a || 1);
    return lerp(u, v, smooth ? ease(f) : f);
  }
  return keys[keys.length-1][1];
}
const fade = (t, from, to = 1e9) => clamp((t - from) / .5, 0, 1) * clamp((to - t) / .5, 0, 1);

// Knots. A rope is a list of [x, y, z]; it is cut into short pieces stacked by z, so ropes really pass
// over and under one another while the knot is being tied. Objects (rails, cleats) sit at z = 0.
function knot(o) {
  return root => {
    el("rect", {width: W, height: H, fill: "#e6f1f3"}, root);
    const g = grp(root), bits = []; if (o.back) raw(g, o.back);
    const sample = P => {
      const pts = [];
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[i-1] || P[i], b = P[i], c = P[i+1], d = P[i+2] || c;
        for (let s = 0; s < 14; s++) { const u = s / 14; pts.push([0, 1, 2].map(k => k == 2 ? lerp(b[2], c[2], ease(u)) :
          .5 * (2*b[k] + (c[k]-a[k])*u + (2*a[k]-5*b[k]+4*c[k]-d[k])*u*u + (3*b[k]-a[k]-3*c[k]+d[k])*u*u*u))); }
      }
      pts.push(P[P.length-1]); return pts;
    };
    const piece = (pts, i) => "M" + pts.slice(Math.max(0, i - 1), i + 3).map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L");
    // "tight" holds the same points after the knot is pulled tight (pull goes 0 to 1)
    // a rope with "from" starts in those positions and slides to its final ones (p) as "move" goes 0 to 1
    const shape = (r, m, pull = 0) => sample(r.p.map((q, i) => q.map((v, k) => k > 1 ? v : lerp(r.from && r.from[i] ? lerp(r.from[i][k], v, m) : v, r.tight ? r.tight[i][k] : v, pull))));
    o.ropes.forEach((r, ri) => {
      const pts = shape(r, 1);
      for (let i = 0; i < pts.length - 1; i++) {
        const d = piece(pts, i);
        bits.push({z: (pts[i][2] + pts[i+1][2]) / 2, f: i / (pts.length - 1), d, c: r.c || MAG, w: r.w || 15, r: ri, i});
      }
    });
    const solid = {z: 0, html: o.solid || ""};
    [...bits, solid].sort((a, b) => a.z - b.z).forEach(b => {
      if (b === solid) { raw(g, b.html); return; }
      b.g = grp(g, {"stroke-linejoin": "round"}); el("path", {d: b.d, stroke: INK, "stroke-width": b.w, fill: "none"}, b.g); el("path", {d: b.d, stroke: b.c, "stroke-width": b.w - 4, fill: "none"}, b.g);
      if (b.i % 4 == 0) el("path", {d: b.d, stroke: "#fff", "stroke-width": 3, opacity: .55, fill: "none"}, b.g);
    });
    const ends = o.ropes.map(r => el("circle", {r: 5, fill: "#fff", stroke: INK, "stroke-width": 2}, g));
    const labels = raw(g, o.labels || "");
    const pulls = list => raw(g, list.map(([x, y, a]) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M-22 0H20M8 -11L21 0L8 11" stroke="${GREEN}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("")), arrows = pulls(o.arrows), early = o.early && pulls(o.early), mv = o.ropes[0].move;
    const fin = txt(root, 24, 36, "✓ Finished knot", {"text-anchor": "start", "font-weight": 700, fill: GREEN, "font-size": 20}), [zx, zy, zs] = o.zoom, done = o.pull[1][0];
    return {dur: o.dur, steps: o.steps, draw(t) {
      const z = kf([[done, 1], [done + 1.5, zs]], t);
      g.setAttribute("transform", `${o.tf || ""} translate(${zx} ${zy}) scale(${z}) translate(${-zx} ${-zy})`);
      vis(arrows, fade(t, o.pull[0][0] - .3, done + .3)); if (early) vis(early, fade(t, mv[0][0] - .3, mv[1][0] + .3)); vis(fin, fade(t, done + .5)); vis(labels, 1 - fade(t, done));
      o.ropes.forEach((r, ri) => {
        const p = kf(r.go || o.go, t, false); let last;
        const m1 = r.from ? kf(r.move, t) : 1, pl = kf(o.pull, t), key = m1 + "/" + pl;
        if (r.key !== key || r.g !== g) { r.key = key; r.g = g; const pts = shape(r, m1, pl); bits.forEach(b => { if (b.r == ri) { b.d = piece(pts, b.i); b.g.childNodes.forEach(e => e.setAttribute("d", b.d)); } }); }
        bits.forEach(b => { if (b.r == ri) { const on = p > 0 && b.f <= p; b.g.setAttribute("display", on ? "" : "none"); if (on) last = b; } });
        const m = last && last.d.split("L").pop().split(" "); if (m) set(ends[ri], {cx: m[0], cy: m[1]}); vis(ends[ri], p <= 0 || p >= .995 ? 0 : last && last.z < 0 ? .3 : 1);
      });
    }};
  };
}
