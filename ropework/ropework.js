// The words for each knot. The drawings are in knots.js, extras.js and splices.js, under the same id.
// "group" starts a new block on the page. "noFid" says that the fids have been left out of the drawing.
const ROPEWORK = [
  {group: "Knots for Stages 1 to 4", id: "eight", title: "Figure of eight", use: "Stops a rope running out", stages: [1],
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
  {group: "Useful extras", id: "fisherman", title: "Fisherman’s bend", use: "Ties a rope to an anchor",
    notes: ["Also called an anchor hitch. It is a hitch, even though its name says bend.", "The first half hitch goes under both turns. That is what makes it stronger than a round turn and two half hitches.", "Pull it tight twice: once before the half hitch, and again after it.", "If it will stay tied for a long time, tape or tie the end down to the long part."],
    ask: ["How is it different from a round turn and two half hitches?", "The first half hitch is tucked under the round turn."]},
  {id: "highwayman", title: "Highwayman’s hitch", use: "Lets go with one tug",
    notes: ["A slipped hitch: you can undo it from the boat by pulling the loose end.", "Only the long part can take a load. Pulling the loose end undoes it.", "It can shake loose, so use it for a short stop, not to leave a boat."],
    ask: ["Which end undoes it?", "The loose end. It pulls out the last bight, and the rest falls apart."]},
  {id: "sheepshank", title: "Sheepshank", use: "Shortens a rope without cutting it",
    notes: ["Shortens a rope, or takes the strain off a worn patch.", "It falls apart when the rope goes slack, so keep a steady pull on it.", "It can slip in modern, slippery rope."],
    ask: ["Where should a worn patch go?", "In the middle part, where it carries the least load."]},
  {id: "monkeyfist", title: "Monkey’s fist", use: "Weights the end of a heaving line",
    notes: ["Makes a ball on the end of a line, so the line is easier to throw.", "Three turns, three turns round those, then three turns through the middle.", "Tuck the starting end inside, so only the long part comes out.", "A small, light ball in the middle is optional. It helps the knot keep its shape.", "Tighten it slowly. Work the slack from the hidden end to the long part, one turn at a time."]},
  {id: "turkshead", title: "Turk’s head", use: "A plaited ring round a tiller or rail",
    notes: ["Often used to mark the middle of a wheel, so you can feel when the rudder is straight. It also makes a good grip.", "It is one piece of rope. The three colours show the three times you follow the pattern.", "The pattern is a plait of three, with five curves along each edge.", "In the finished pattern the rope always goes over, then under. If you find two overs in a row, go back and look.", "Keep it loose until the end. You need room to pass the rope under."],
    ask: ["How do you know where to go on the second and third trips?", "Stay beside the rope that is already there, and do exactly what it does."]},
  {id: "viceversa", title: "Vice versa", use: "Joins two slippery or stretchy ropes",
    notes: ["A bend for wet, slippery or stretchy rope, where a sheet bend could slip.", "Good for joining shock cord to itself, or to another rope.", "Each rope makes a loop round the other. The two halves match.", "Tighten all four parts evenly, and leave a little of each free end showing."]},
  {group: "Splicing", id: "eye", title: "Eye splice", use: "A permanent eye in three-strand rope",
    notes: ["Always tuck against the twist of the rope: over one strand, under the next.", "The tucked strands spiral round the rope the opposite way to its own twist.", "After each round there should be one strand coming out of every gap.", "Use at least three full rounds in natural fibre rope, and five or more in slippery synthetic rope.", "For a neat taper, thin the strands before the last rounds."],
    ask: ["How do you know the first round is right?", "There is one strand coming out of each gap, all at the same level."]},
  {id: "back", title: "Back splice", use: "Stops a three-strand end fraying",
    notes: ["Start with a crown knot, then tuck the strands back down the rope.", "The tucks are the same as in an eye splice: over one, under one.", "It makes the end fatter. If the end has to run through a block, use a whipping instead."],
    ask: ["What does the crown knot do?", "It turns the three strands round so they point back down the rope."]},
  {id: "whip", title: "Whipping", use: "Stops a rope end fraying with twine",
    notes: ["Twine wound tightly round the end of a rope, so the strands can’t untwist.", "It hardly makes the rope any thicker, so the end still runs through a block.", "Make it about five strands long.", "Every turn must be tight, and touch the one before it.", "Leave a little rope showing past the whipping, so it can’t slide off the end."],
    ask: ["When is a whipping better than a back splice?", "When the end of the rope has to run through a block or a fairlead."]},
  {id: "deadeye", title: "Deadeye splice", use: "Makes an endless loop of rope",
    notes: ["It joins the two ends of one piece of rope to make a loop.", "It is like two back splices running away from each other: each end is tucked into the other.", "Push the ends tight together before you tuck. A gap in the middle is a weak point.", "Do the same number of rounds on both sides."],
    ask: ["How is it different from an eye splice?", "An eye splice tucks one end into the side of the rope. Here two ends meet, and each is tucked into the other."]},
  {id: "fid", title: "Using a fid", use: "Threads and buries a hollow rope",
    notes: ["For hollow braided rope, such as Dyneema.", "Use a fid that matches the rope: about 20 times as long as the rope is thick. If it is too fat it drags the strands out of place.", "Go between the strands, never through one.", "Keep the rope slack and bunched up while you bury. A tight rope closes on the fid.", "No hollow fid? A loop of thin wire pulls the tail through in the same way."],
    ask: ["Why bunch the rope up?", "Pushing it together makes it fatter, so the hollow middle opens and the fid slides easily."]},
  {id: "brummel2", noFid: true, title: "Brummel lock: both ends free", use: "A locked eye in Dyneema",
    notes: ["For hollow braided Dyneema, when you can reach both ends of the rope.", "Each part goes through the other, once each.", "The lock only stops the splice slipping. The long buried tail carries the load.", "Bury about 72 times the thickness of the rope: 36 cm for 5 mm rope. Too long is better than too short.", "Always taper the tail. A sudden step makes a weak point."],
    ask: ["Which part takes the load?", "The buried tail. The rope squeezes it harder as the pull gets stronger."]},
  {id: "brummel1", noFid: true, title: "Brummel lock: one end free", use: "The same lock when one end is fixed",
    notes: ["For when the far end is already spliced, or fixed to something.", "Turn the hole in the tail inside out, then pass the eye through it.", "It finishes exactly the same as the version with both ends free.", "The eye has to fit through the hole, so it must be empty. Put on anything that can’t be opened, such as a ring, before you start."],
    ask: ["Why pass the eye through the tail?", "The far end of the rope is fixed, so it can’t be passed through."]},
  {id: "deadeye2", noFid: true, title: "Dyneema deadeye", use: "An endless loop with a Brummel lock",
    notes: ["For 12-strand hollow braided Dyneema.", "Cut the rope twice as long as the loop. Half of it makes the loop, and a quarter is buried from each end.", "Unbraiding one end lets you make the lock when there is no free end left to pass through.", "Four plaits of three use all 12 strands, and are much easier to braid than 12 at once.", "Taper both ends before you bury them."],
    ask: ["Why split the strands into two sixes?", "So the other end passes through the middle of them. Each end then goes through the other, which makes the lock."]},
  {id: "shackle1", noFid: true, title: "Soft shackle: diamond knot", use: "A quick rope shackle in Dyneema",
    notes: ["One leg is buried inside the other, and the tails stay on top of the knot.", "Make the eye only just big enough for the knot to squeeze through.", "Tighten the knot very hard before you use it. A loose one can slip.", "Leave about 25 mm of tail until it has been loaded, then trim to about 6 mm."]},
  {id: "shackle2", noFid: true, title: "Soft shackle: button knot", use: "A stronger one, with buried tails",
    notes: ["All four parts leave the knot on the same side, so the tails can be buried back in the legs.", "Bury each tail at least 10 times the thickness of the rope. 16 times is better.", "Taper the tails before you bury them.", "It takes more rope and more time than the diamond knot version."],
    ask: ["Why is it stronger?", "The tails help carry the load, because they are buried in the legs."]},
];
const SCENES = {...KNOTS, ...EXTRAS, ...SPLICES};
const byId = id => document.getElementById(id);

function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const k in props) k in e ? e[k] = props[k] : e.setAttribute(k, props[k]);
  e.append(...kids); return e;
}

// Three-strand rope is drawn on a canvas, which goes behind the rest of the picture
const picture = (svg, sc) => sc.canvas ? h("div", {className: "pic"}, sc.canvas, svg) : svg;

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
  return h("div", {className: "stage"}, picture(svg, sc), cap, h("div", {className: "bar"}, play,
    h("button", {type: "button", textContent: "Back", "aria-label": "Previous step", onclick: step(-1)}),
    h("button", {type: "button", textContent: "Next", "aria-label": "Next step", onclick: step(1)}), scrub, speed));
}

// A still picture of the finished knot
function thumb(scene) {
  const svg = el("svg", {viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true"}), sc = scene(svg);
  sc.draw(sc.still ?? sc.dur);
  svg.querySelectorAll("text").forEach(t => t.remove());
  return picture(svg, sc);
}

let cards;
ROPEWORK.forEach(k => {
  if (k.group) {
    cards = h("div", {className: "pick"});
    byId("pick").append(h("h2", {textContent: k.group}), cards);
    byId("knots").append(h("h2", {className: "group", textContent: k.group}));
  }
  cards.append(h("a", {href: "#" + k.id}, thumb(SCENES[k.id]), h("strong", {textContent: k.title}), h("span", {textContent: k.use})));
  const stages = k.stages && `In Stage${k.stages.length > 1 ? "s" : ""} ${k.stages.join(", ").replace(/, (\d)$/, " and $1")}`;
  const notes = h("div", {className: "notes"}, ...(stages ? [h("p", {className: "stages", textContent: stages})] : []), ...(k.noFid ? [h("p", {className: "stages"}, "For simplicity, the fids are not shown. See ", h("a", {href: "#fid", textContent: "Using a fid"}), ".")] : []), h("h4", {textContent: "Remember"}), h("ul", {}, ...k.notes.map(s => h("li", {textContent: s}))));
  if (k.ask) notes.append(h("details", {}, h("summary", {textContent: k.ask[0]}), h("p", {textContent: k.ask[1]})));
  notes.append(h("a", {className: "top", href: "#top", textContent: "Back to all knots"}));
  byId("knots").append(h("section", {className: "knot", id: k.id}, h("h3", {className: "name", textContent: k.title}), h("div", {className: "row"}, player(SCENES[k.id], k.title), notes)));
});
// The sections are built after the page loads, so go to the knot named in the address now
if (location.hash.length > 1) byId(location.hash.slice(1))?.scrollIntoView();
