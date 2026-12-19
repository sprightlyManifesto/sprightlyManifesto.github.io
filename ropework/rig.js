// A second, more flexible engine for the extras and the splices.
// A rope here can change shape several times (keys), change what it goes over or under as it moves,
// open a hole in its own weave for another rope to pass through, and swell where something is buried in it.
//   ropes: [{keys: [[time, [[x, y, z], ...]], ...], go: [[time, 0..1], ...], c, w, weave, show, holes, fat}]
//   c2: [point, colour] changes the colour part way along
//   weave "lay" is three strands twisted together, drawn one by one. twist is the length of one full twist,
//     and phase (0 to 1) turns the whole rope round.
//     The strands stand 1 above and below the z of the rope, so another rope can thread between them.
//   even: [from, to] between these times the keys run on at a steady speed, without easing in and out of each one
//   items: [{z, html, show, at: [[time, x, y, turn, size], ...]}]   pulls: [[x, y, angle, from, to], ...]
//   words: [[x, y, text, from, to, colour], ...]                    view: [[time, x, y, zoom], ...]
const rad = d => d * Math.PI / 180;
const at = (e, x, y, r = 0, s = 1) => e.setAttribute("transform", `translate(${x} ${y}) rotate(${r}) scale(${s})`);
const mix = (A, B, f) => A.map((q, i) => q.map((v, k) => lerp(v, B[i][k], f)));
// value of a list of keys whose values are arrays
function keyed(keys, t, even) {
  let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1];
  const f = b && clamp((t - a[0]) / (b[0] - a[0] || 1), 0, 1);
  return b ? [i, even && a[0] >= even[0] && b[0] <= even[1] ? f : ease(f)] : [i, 0];
}
const nums = (keys, t) => { const [i, f] = keyed(keys, t), a = keys[i].slice(1); return f ? a.map((v, k) => lerp(v, keys[i + 1][k + 1], f)) : a; };

function rig(o) {
  return root => {
    el("rect", {width: W, height: H, fill: "#e6f1f3"}, root);
    const g = grp(root), layer = grp(g), bits = [], items = (o.items || []).map(it => ({...it, z: it.z || 0, node: raw(layer, it.html)}));
    const ropes = o.ropes.map(r => ({c: MAG, w: 15, weave: "fleck", sub: 8, holes: [], go: [[0, 1]], ...r, keys: r.keys || [[0, r.p]]}));
    const sample = (P, n) => {
      const pts = [];
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[i-1] || P[i], b = P[i], c = P[i+1], d = P[i+2] || c;
        for (let s = 0; s < n; s++) { const u = s / n; pts.push([0, 1, 2].map(k => k == 2 ? lerp(b[2], c[2], ease(u)) :
          .5 * (2*b[k] + (c[k]-a[k])*u + (2*a[k]-5*b[k]+4*c[k]-d[k])*u*u + (3*b[k]-a[k]-3*c[k]+d[k])*u*u*u))); }
      }
      pts.push(P[P.length-1]); return pts;
    };
    const part = (r, i, side, c) => {
      const node = grp(layer, {"stroke-linejoin": "round", fill: "none"});
      const b = {r, i, side, node, out: el("path", {stroke: INK}, node), col: el("path", {stroke: c ? c : r.c2 && i >= r.c2[0] * r.sub ? r.c2[1] : r.c}, node), z: 0};
      if (!side && r.weave !== "none") b.mark = el("path", {stroke: r.weave === "fleck" ? "#fff" : INK, "stroke-width": r.weave === "fleck" ? 3 : 1.4, opacity: r.weave === "fleck" ? .55 : .5}, node);
      bits.push(b); return b;
    };
    ropes.forEach(r => {
      r.n = (r.keys[0][1].length - 1) * r.sub; r.bits = [];
      for (let i = 0; i < r.n; i++) {
        const at = i / r.sub, hole = r.holes.find(q => Math.abs(at - q.i) < q.half);
        if (r.weave === "lay") { r.bits.push({lay: [0, 1, 2].map(k => part(r, i, 1, r.c[k]))}); continue; }
        r.bits.push({hole, main: part(r, i, 0), two: hole && [part(r, i, -1), part(r, i, 1)]});
      }
      r.tip = el("circle", {r: 5, fill: "#fff", stroke: INK, "stroke-width": 2}, g);
    });
    const f1 = p => p[0].toFixed(1) + " " + p[1].toFixed(1);
    const shape = (r, t) => {
      const [k, f] = keyed(r.keys, t, r.even), gaps = r.holes.map(q => kf(q.gap, t)), add = r.fat ? kf(r.fat.add, t) : 0, key = [k, f, gaps, add].join();
      if (r.key === key) return false; r.key = key;
      const pts = sample(f ? mix(r.keys[k][1], r.keys[k + 1][1], f) : r.keys[k][1], r.sub), last = pts.length - 1;
      const nor = pts.map((p, i) => { const a = pts[Math.max(0, i-1)], b = pts[Math.min(last, i+1)], x = b[0]-a[0], y = b[1]-a[1], l = Math.hypot(x, y) || 1; return [-y/l, x/l]; });
      r.pts = pts;
      const len = [0]; for (let i = 1; i <= last; i++) len.push(len[i-1] + Math.hypot(pts[i][0] - pts[i-1][0], pts[i][1] - pts[i-1][1]));
      const step = r.weave === "fleck" ? 24 : r.w * (.4);
      if (r.weave === "lay") {
        const ang = (j, k) => 2 * Math.PI * (len[j] / r.twist + k / 3 + (r.phase || 0)), off = (j, k) => { const e = -r.w * .27 * Math.sin(ang(j, k)); return f1([pts[j][0] + nor[j][0]*e, pts[j][1] + nor[j][1]*e]); };
        r.bits.forEach((b, i) => b.lay.forEach((m, k) => {
          const d = "M" + [i-1, i, i+1, i+2].filter(j => j >= 0 && j <= last).map(j => off(j, k)).join("L");
          m.on = true; m.z = (pts[i][2] + pts[i+1][2]) / 2 + Math.cos((ang(i, k) + ang(i + 1, k)) / 2);
          m.out.setAttribute("d", d); m.col.setAttribute("d", d); m.out.setAttribute("stroke-width", r.w * .5); m.col.setAttribute("stroke-width", r.w * .5 - 3);
        }));
        return true;
      }
      r.bits.forEach((b, i) => {
        const at = i / r.sub, w = r.w + (r.fat ? add * clamp(Math.min(at - r.fat.from, r.fat.to - at) * 2 + .5, 0, 1) : 0), z = (pts[i][2] + pts[i+1][2]) / 2;
        const ids = [i-1, i, i+1, i+2].filter(j => j >= 0 && j <= last), gap = b.hole ? gaps[r.holes.indexOf(b.hole)] : 0, open = gap > .4;
        const m = b.main; m.z = z; m.on = !open; m.out.setAttribute("d", "M" + ids.map(j => f1(pts[j])).join("L")); m.col.setAttribute("d", m.out.getAttribute("d"));
        m.out.setAttribute("stroke-width", w); m.col.setAttribute("stroke-width", Math.max(0, w - 4));
        if (m.mark) {
          // Marks are spaced evenly along the rope, however the points are spread. Each one is drawn with a
          // later piece, so the next pieces do not paint over it, unless the rope goes over or under in between.
          const height = j => (pts[j][2] + pts[j+1][2]) / 2, late = j => j + 3 < r.n && Math.abs(height(j) - height(j + 3)) < .6 ? j + 3 : j;
          let d = "";
          for (const n of [i - 3, i]) if (n >= 0 && late(n) === i) for (let k = Math.ceil(len[n] / step); k * step < len[n+1]; k++) {
            const f = (k * step - len[n]) / (len[n+1] - len[n]), p = [lerp(pts[n][0], pts[n+1][0], f), lerp(pts[n][1], pts[n+1][1], f)], [nx, ny] = nor[n], h = w / 2 - 2, tx = ny, ty = -nx;
            const q = (u, a) => f1([p[0] + nx*h*u + tx*a, p[1] + ny*h*u + ty*a]);
            d += r.weave === "fleck" ? `M${q(0, -4)}L${q(0, 4)}` : `M${q(-1, -w*.2)}L${q(0, w*.1)}L${q(1, -w*.2)}`;
          }
          m.mark.setAttribute("d", d || "M0 0");
        }
        if (b.two) b.two.forEach((s, n) => {
          s.on = open; s.z = b.hole.z[n];
          const off = j => { const c = Math.cos(clamp((j / r.sub - b.hole.i) / b.hole.half, -1, 1) * Math.PI / 2), e = s.side * (w / 4 + gap * c * c); return [pts[j][0] + nor[j][0]*e, pts[j][1] + nor[j][1]*e]; };
          s.out.setAttribute("d", "M" + ids.map(j => f1(off(j))).join("L")); s.col.setAttribute("d", s.out.getAttribute("d"));
          s.out.setAttribute("stroke-width", w / 2 + 2); s.col.setAttribute("stroke-width", w / 2 - 1);
        });
      });
      return true;
    };
    const pulls = (o.pulls || []).map(([x, y, a, t0, t1]) => [raw(g, `<path transform="translate(${x} ${y}) rotate(${a})" d="M-22 0H20M8 -11L21 0L8 11" stroke="${GREEN}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`), t0, t1]);
    const words = (o.words || []).map(([x, y, s, t0, t1, c]) => [txt(g, x, y, s, {"font-weight": 700, fill: c || INK, stroke: "#e6f1f3", "stroke-width": 4, "paint-order": "stroke"}), t0, t1]);
    const fin = txt(root, 24, 36, "✓ " + (o.finish || "Finished knot"), {"text-anchor": "start", "font-weight": 700, fill: GREEN, "font-size": 20});
    let order = "";
    return {dur: o.dur, steps: o.steps, still: o.still, draw(t) {
      const [x, y, s] = nums(o.view || [[0, 320, 200, 1]], t);
      g.setAttribute("transform", `translate(320 200) scale(${s}) translate(${-x} ${-y})`);
      pulls.forEach(([e, a, b]) => vis(e, fade(t, a, b))); words.forEach(([e, a, b]) => vis(e, fade(t, a, b)));
      vis(fin, fade(t, o.done[0], o.done[1]));
      items.forEach(it => { vis(it.node, it.show ? kf(it.show, t) : 1); if (it.at) { const [x, y, a, k] = nums(it.at, t); at(it.node, x, y, a, k); } });
      let moved = false;
      ropes.forEach(r => {
        moved = shape(r, t) || moved;
        const p = kf(r.go, t, false), a = r.show ? kf(r.show, t) : 1, upto = Math.round(p * r.n);
        const put = (b, on) => { b.node.setAttribute("display", on && b.on && a > 0 ? "" : "none"); b.node.setAttribute("opacity", a); };
        r.bits.forEach((b, i) => { const on = i < upto; if (b.lay) { b.lay.forEach(s => put(s, on)); return; } put(b.main, on); if (b.two) b.two.forEach(s => put(s, on)); });
        const q = r.pts[upto]; set(r.tip, {cx: q[0], cy: q[1]}); vis(r.tip, p > 0 && p < .995 && !r.blunt ? a * (q[2] < 0 ? .3 : 1) : 0);
      });
      if (moved || !order) {
        const all = [...bits, ...items].map((b, i) => [b, i]).sort((a, b) => a[0].z - b[0].z || a[1] - b[1]), now = all.map(a => a[1]).join();
        if (now !== order) { order = now; layer.append(...all.map(a => a[0].node)); }
      }
    }};
  };
}
