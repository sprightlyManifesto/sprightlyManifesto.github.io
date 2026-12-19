// The words for each knot. The drawings are in knots.js, under the same id.
const ROPEWORK = [
  {id: "eight", title: "Figure of eight", use: "Stops a rope running out", stages: [1],
    notes: ["A stopper knot.", "Use it at the end of a sheet so the rope cannot run out through the fairlead."],
    ask: ["What kind of knot is a figure of eight?", "A stopper knot."]},
  {id: "cleat", title: "Cleating a halyard", use: "Holds a sail up", stages: [1],
    notes: ["One full turn round the base, then one figure of eight. More turns only make it slower to undo.", "Pull every turn tight as you go. Only the last, twisted loop starts loose.", "Finish with a locking turn: twist the last loop so the loose end is underneath, and put it over the top horn.", "To undo it, lift the locking turn off first, then unwind.", "Coil the spare halyard and stow it."],
    ask: ["What locks the halyard on the cleat?", "The twist in the last loop. It traps the loose end under its own turn."]},
  {id: "rtthh", title: "Round turn and two half hitches", use: "Ties up a boat", stages: [2, 4],
    notes: ["Ties a rope to a ring, post or rail.", "The round turn takes the strain, so you can tie and untie it under load.", "Pull each half hitch tight before you tie the next one."],
    ask: ["What does the round turn do?", "It takes the load while you tie or untie the half hitches."]},
  {id: "clove", title: "Clove hitch", use: "Ties to a rail quickly", stages: [2, 3, 4],
    notes: ["A quick way to tie to a rail or post, such as hanging up fenders.", "It can slip or work loose, so add two half hitches if it matters."]},
  {id: "bowline", title: "Bowline", use: "Makes a loop that won’t slip", stages: [3, 4],
    notes: ["Makes a loop that does not slip or jam.", "Use it to tie jib sheets to the sail, or to drop a loop over a post.", "You can’t undo it while it is under load."],
    ask: ["Rabbit, tree, hole: what is the rabbit?", "The working end of the rope."]},
  {id: "rolling", title: "Rolling hitch", use: "Grips a rope or pole", stages: [3, 4],
    notes: ["Grips a rope or pole when pulled along it.", "Put the two turns on the side the pull comes from.", "Use it to take the strain off a jammed sheet or a tow rope."]},
  {id: "sheetbend", title: "Sheet bend", use: "Joins two ropes", stages: [4],
    notes: ["Joins two ropes, even if one is thicker.", "Make the bight in the thicker rope.", "Go round twice (a double sheet bend) for more grip."]},
  {id: "reefknot", title: "Reef knot", use: "Ties up a reefed sail", stages: [4],
    notes: ["Right over left and under, left over right and under.", "Use it to tie up a reefed sail or a parcel."]},
];
const byId = id => document.getElementById(id);

function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const k in props) k in e ? e[k] = props[k] : e.setAttribute(k, props[k]);
  e.append(...kids); return e;
}

// An animation with its caption and controls
function player(scene, label) {
  const svg = el("svg", {viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": label + ". The text below it describes what is happening."});
  const cap = h("p", {className: "cap"}), sc = scene(svg), times = sc.steps.map(s => s[0]);
  let t = 0, last = 0, rate = 1, playing = false;
  const play = h("button", {className: "play", type: "button"});
  const scrub = h("input", {type: "range", min: 0, max: sc.dur, step: .01, "aria-label": "Position in the animation"});
  const draw = () => {
    const i = times.filter(x => x <= t + .001).length - 1, s = `${i + 1}. ${sc.steps[i][1]}`;
    if (cap.textContent !== s) cap.textContent = s;
    scrub.value = t; sc.draw(t);
  };
  const tick = now => {
    if (!playing) return;
    t += Math.min(.05, (now - (last || now)) / 1000) * rate; last = now;
    if (t >= sc.dur) { t = sc.dur; setPlay(false); }
    draw(); requestAnimationFrame(tick);
  };
  const setPlay = p => {
    const start = p && !playing; playing = p; play.textContent = p ? "Pause" : t >= sc.dur ? "Replay" : "Play";
    if (start) { last = 0; requestAnimationFrame(tick); }
  };
  const step = d => () => { t = d > 0 ? times.find(x => x > t + .01) ?? t : times.filter(x => x < t - .6).pop() ?? 0; setPlay(false); draw(); };
  play.onclick = () => { if (!playing && t >= sc.dur) t = 0; setPlay(!playing); draw(); };
  scrub.oninput = () => { t = +scrub.value; setPlay(false); draw(); };
  const speed = h("select", {"aria-label": "Speed"}, ...[[.5, "Slow"], [1, "Normal"], [1.5, "Fast"]].map(([v, l]) => h("option", {value: v, textContent: l, selected: v === 1})));
  speed.onchange = () => rate = +speed.value;
  setPlay(false); draw();
  return h("div", {className: "stage"}, svg, cap, h("div", {className: "bar"}, play,
    h("button", {type: "button", textContent: "Back", "aria-label": "Previous step", onclick: step(-1)}),
    h("button", {type: "button", textContent: "Next", "aria-label": "Next step", onclick: step(1)}), scrub, speed));
}

// A still picture of the finished knot
function thumb(scene) {
  const svg = el("svg", {viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true"}), sc = scene(svg);
  sc.draw(sc.dur);
  svg.querySelectorAll("text").forEach(t => { if (t.textContent.includes("Finished")) t.remove(); });
  return svg;
}

ROPEWORK.forEach(k => {
  byId("pick").append(h("a", {href: "#" + k.id}, thumb(KNOTS[k.id]), h("strong", {textContent: k.title}), h("span", {textContent: k.use})));
  const stages = `In Stage${k.stages.length > 1 ? "s" : ""} ${k.stages.join(", ").replace(/, (\d)$/, " and $1")}`;
  const notes = h("div", {className: "notes"}, h("p", {className: "stages", textContent: stages}), h("h3", {textContent: "Remember"}), h("ul", {}, ...k.notes.map(s => h("li", {textContent: s}))));
  if (k.ask) notes.append(h("details", {}, h("summary", {textContent: k.ask[0]}), h("p", {textContent: k.ask[1]})));
  notes.append(h("a", {className: "top", href: "#top", textContent: "Back to all knots"}));
  byId("knots").append(h("section", {className: "knot", id: k.id}, h("h2", {textContent: k.title}), h("div", {className: "row"}, player(KNOTS[k.id], k.title), notes)));
});
// The sections are built after the page loads, so go to the knot named in the address now
if (location.hash.length > 1) byId(location.hash.slice(1))?.scrollIntoView();
