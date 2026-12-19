// Three-strand rope with real depth. Every strand is a tube along a line of [x, y, z, radius] points, and each dot of the
// picture shows whichever tube is nearest there. So a strand that goes under another is hidden exactly where it should be,
// at every moment, however the rope is moving. It is drawn on a canvas behind the rig, which adds the arrows and words.
//   strands: t => [{c, p: [[x, y, z, radius], ...]}, ...]
//   solid: [[time, 0..1], ...] fades the whole rope in
// dots per unit: fewer on a small screen, so a phone can keep up
const SS = matchMedia("(max-width: 900px)").matches ? 1.25 : 2, CW = W * SS, CH = H * SS, FAR = -1e9;
const near = new Float32Array(CW * CH), along = new Float32Array(CW * CH), who = new Uint8Array(CW * CH);

function ball(id, [x, y, z, r], v) {
  for (let Y = Math.max(0, Math.ceil(y - r)); Y <= Math.min(CH - 1, y + r); Y++) for (let X = Math.max(0, Math.ceil(x - r)); X <= Math.min(CW - 1, x + r); X++) {
    const q = r * r - (X - x) ** 2 - (Y - y) ** 2, at = Y * CW + X, d = z + .6 * Math.sqrt(q);
    if (q >= 0 && d > near[at]) { near[at] = d; who[at] = id; along[at] = v; }
  }
}
function tube(id, p, vx, vy, s) {
  const k = s * SS, last = p.length - 1, q = p.map(([x, y, z, r]) => [((x - vx) * s + W / 2) * SS, ((y - vy) * s + H / 2) * SS, z * k, r * k]);
  const nor = q.map((_, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(last, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; });
  let u = 0;
  for (let i = 0; i < last; i++) {
    const a = q[i], b = q[i + 1], [ax, ay] = nor[i], [bx, by] = nor[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), long = Math.hypot(dx, dy, b[2] - a[2]);
    if (Math.max(a[0], b[0]) < -60 || Math.min(a[0], b[0]) > CW + 60) { u += long; continue; }
    if (long > 2.5 * len) ball(id, b, u / k); // nearly end on, so its round section shows
    // enough steps that the outside of a bend has no holes in it
    const n = Math.max(1, Math.ceil(Math.max(Math.hypot(dx + bx * b[3] - ax * a[3], dy + by * b[3] - ay * a[3]), Math.hypot(dx - bx * b[3] + ax * a[3], dy - by * b[3] + ay * a[3])) / .7));
    for (let j = 0; j < n; j++) {
      const f = j / n, x = a[0] + dx * f, y = a[1] + dy * f, z = a[2] + (b[2] - a[2]) * f, r = a[3] + (b[3] - a[3]) * f, nx = ax + (bx - ax) * f, ny = ay + (by - ay) * f, v = (u + long * f) / k;
      for (let o = -r; o <= r; o += .7) {
        const X = Math.round(x + nx * o), Y = Math.round(y + ny * o); if (X < 0 || Y < 0 || X >= CW || Y >= CH) continue;
        const at = Y * CW + X, d = z + .6 * Math.sqrt(r * r - o * o);
        if (d > near[at]) { near[at] = d; who[at] = id; along[at] = v; }
      }
    }
    u += long;
  }
}
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));

function solid(o) {
  const over = rig({...o, ropes: o.ropes || []});
  return root => {
    const sc = over(root), canvas = document.createElement("canvas"), g = canvas.getContext("2d"), rope = document.createElement("canvas"), rg = rope.getContext("2d");
    canvas.width = rope.width = CW; canvas.height = rope.height = CH;
    root.firstChild.setAttribute("fill", "none"); // the canvas has the background
    const img = rg.createImageData(CW, CH), px = new Uint32Array(img.data.buffer), pack = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0, ink = pack(rgb(INK));
    const paint = t => {
      const [vx, vy, s] = nums(o.view, t), fade = o.solid ? kf(o.solid, t) : 1;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = "#e6f1f3"; g.fillRect(0, 0, CW, CH);
      if (!fade) return;
      near.fill(FAR); who.fill(0); px.fill(0);
      const strands = o.strands(t), cols = strands.map(q => pack(rgb(q.c)));
      strands.forEach((q, i) => q.p.length > 1 && tube(i + 1, q.p, vx, vy, s));
      // a line goes round the outside, and wherever one strand, or another part of the same strand, passes in front
      const dots = r => { const out = []; for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) if (x * x + y * y <= r * r) out.push(y * CW + x); return out; };
      const thick = dots(1.8 * s * SS), thin = dots(1.1 * s * SS), edge = 10, stop = CW * (CH - edge), jump = 24;
      for (let i = CW * edge; i < stop; i++) if (who[i]) px[i] = cols[who[i] - 1];
      const mark = (i, j) => {
        const a = who[i], b = who[j]; if (a === b && (!a || Math.abs(along[i] - along[j]) <= jump)) return;
        for (const d of a && b ? thin : thick) if (who[i + d]) px[i + d] = ink;
      };
      for (let i = CW * edge; i < stop; i++) { mark(i, i + 1); mark(i, i + CW); }
      rg.putImageData(img, 0, 0);
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = fade; g.drawImage(rope, 0, 0);
    };
    let was = -1;
    return {...sc, canvas, draw(t) { if (t !== was) paint(was = t); sc.draw(t); }};
  };
}
