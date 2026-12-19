// The words for each rule. The animations are in scenes.js, under the same id. "basic" rules stay when "Just the basics" is ticked.
// The rule numbers are from the 2025-2028 edition.
const RULES = [
  {group: "Section A: Right of way", intro: "These rules decide who keeps clear. The other boat has right of way, but the rules in Section B still limit what she can do.",
    id: "r10", basic: true, n: "10", title: "Port and starboard", use: "Opposite tacks",
    notes: ["Your tack is the side the wind comes over. If the boom is out on the right, the wind is on the left, so you are on port tack.", "It works on every point of sailing, not just upwind.", "The starboard boat often hails “Starboard!”. The rules don’t make her do it, but it helps.", "Port can pass behind or tack away. Do it early and make it obvious."],
    ask: ["The boom is over the port side. Who are you?", "The starboard-tack boat. The wind is on your starboard side, so port-tack boats keep clear of you."]},
  {id: "r11", basic: true, n: "11", title: "Windward boat", use: "Same tack, side by side",
    notes: ["The windward boat is the one nearer to where the wind comes from.", "Leeward may turn up towards the wind, but she has to give windward room to respond (rule 16).", "It matters most on a starting line, where lots of boats are side by side."],
    ask: ["Why is it fair that windward keeps clear?", "She has the clean wind and space to turn up. The leeward boat is sitting in her wind shadow."]},
  {id: "r12", n: "12", title: "Clear astern", use: "Same tack, one behind the other",
    notes: ["Draw a line across the stern of the boat in front. If all of your boat is behind it, you are clear astern.", "It is like driving: don’t run into the one in front.", "As soon as there is an overlap, rule 11 takes over."]},
  {id: "r13", n: "13", title: "While tacking", use: "Between head to wind and close-hauled",
    notes: ["It starts when the bow passes through the wind, not when you push the tiller.", "It ends when you are pointing on a close-hauled course, even if the sails are not full yet.", "If two boats are tacking at once, the one on the other’s port side keeps clear. If one is behind, it is the one behind.", "There is no such rule for gybing."],
    ask: ["Can you tack right in front of a starboard boat?", "Only if you finish the tack and she then has room to keep clear of you."]},
  {group: "Section B: General limitations", intro: "Having right of way does not mean you can do what you like. These rules limit it.",
    id: "r14", n: "14", title: "Avoiding contact", use: "Everyone, always",
    notes: ["This applies to every boat, even one with right of way.", "A boat with right of way, or one sailing in the room she is owed, can wait until it is clear that the other boat is not keeping clear.", "Not causing contact between others was added in the 2025 rules."],
    ask: ["You are on starboard and a port boat hits you. Could you be in the wrong as well?", "Yes, if you could reasonably have avoided it once it was clear she was not keeping clear, and there was damage or injury."]},
  {id: "r15", n: "15", title: "Getting right of way", use: "Give her a chance first",
    notes: ["You can’t suddenly get right of way and expect her to vanish.", "It only protects her at the start. If she is slow to act, that is her problem.", "If she tacks from starboard onto port in front of you, you got right of way through her action. So this rule does not protect her."]},
  {id: "r161", n: "16.1", title: "Changing course", use: "Leave room when you turn",
    notes: ["Room means space for her to act promptly, in a normal, seamanlike way.", "The closer you are, the more slowly you need to turn.", "Holding a steady course can never break this rule."]},
  {id: "r162", n: "16.2", title: "Hunting", use: "Don’t turn down at a boat passing behind",
    notes: ["It only applies on a beat to windward.", "This is as well as rule 16.1, so you can break it even if she still has room to dodge."]},
  {id: "r17", n: "17", title: "Proper course", use: "Catching up to leeward",
    notes: ["Your proper course is the one you would sail to get round the course fastest if she were not there.", "You may sail above it if you promptly go behind her.", "The limit is on the leeward boat only. Windward still has to keep clear.", "Before the starting signal there is no proper course, so you may turn up then, if you give room."],
    ask: ["What if the windward boat came from astern and went past you to windward?", "Then rule 17 does not limit you. You may turn up towards the wind, as long as you give her room."]},
  {group: "Section C: At marks and obstructions", intro: "These rules do not apply at a starting mark with water all round it, from when you approach it to start until you have left it behind. So don’t barge in at the committee boat.",
    id: "r18", basic: true, n: "18", title: "Mark-room: overlapped", use: "Outside gives room to inside",
    notes: ["The zone is a circle round the mark, three boat lengths from it.", "What counts is the moment the first boat reaches the zone. Breaking the overlap later changes nothing.", "Mark-room is enough space to sail to the mark, round it and leave it behind. It is not as much as you like.", "It does not apply between boats on opposite tacks on a beat. There, port keeps clear of starboard as usual.", "If you can’t tell whether there was an overlap in time, assume there was not."],
    ask: ["When do you look to see if there is an overlap?", "When the first boat gets to the zone, three lengths from the mark."]},
  {id: "r18b", basic: true, n: "18", title: "Mark-room: not overlapped", use: "First to the zone gets room",
    notes: ["Don’t dive into the gap. Going round behind and close to the mark often gains more anyway.", "It stays like this until mark-room has been given, or the boat in front leaves the zone or passes head to wind."],
    ask: ["You catch up inside the zone and get an inside overlap. Are you owed room?", "No. It was settled when the first boat reached the zone."]},
  {id: "r183", n: "18.3", title: "Tacking in the zone", use: "Coming in on port at the windward mark",
    notes: ["Fetching means she can get round the mark without tacking.", "It is safest to come in on starboard tack, with plenty of time.", "While you are still on port tack you have to keep clear of her anyway (rule 10)."]},
  {id: "r184", n: "18.4", title: "Gybing in the zone", use: "Don’t carry on past the mark",
    notes: ["Without this rule you could take the other boat a long way past the mark.", "It does not apply at a gate, because there you can choose either mark."]},
  {id: "r19", n: "19", title: "Room at an obstruction", use: "Rocks, shores and other boats",
    notes: ["An obstruction is something you would have to turn a lot to miss, or that can only be passed on one side.", "If she turns while choosing her side, the boat with right of way has to give the other one room to keep clear.", "If the outside boat has been unable to give room since the overlap began, she does not have to.", "Beside a long obstruction, such as a shore, don’t push into a gap from behind if it is too small when you get there. You get no room, and you must keep clear."]},
  {id: "r20", n: "20", title: "Room to tack", use: "Hailing near the shore",
    notes: ["Hail loudly, and early enough for her to respond.", "If you hail, you must tack as soon as she responds.", "The boat you hail must respond, even if she thinks you should not have hailed. She can protest afterwards.", "If another boat is stopping her from tacking, she may hail that boat too.", "Don’t hail at a mark if a boat fetching it would have to change course."],
    ask: ["What are the two possible responses?", "Tack as soon as possible, or reply “You tack” at once and give room."]},
  {group: "Section D: Other rules", intro: "When rule 21 or 22 applies between two boats, the Section A rules do not.",
    id: "r211", n: "21.1", title: "Starting errors", use: "Going back after an early start",
    notes: ["It is the same if you are going back round an end because the sailing instructions or flag I say so.", "It starts when you sail back towards the line. Until then the normal rules apply.", "Slow down first and wait for a gap. Don’t turn into the boats beside you."]},
  {id: "r212", n: "21.2", title: "Taking a penalty", use: "Keep clear while you spin",
    notes: ["Get well clear of other boats first, as soon as you can, then make your turns promptly.", "A turn is one tack and one gybe, in the same direction.", "The standard penalty for breaking a Part 2 rule is two turns. Many dinghy races change it to one."]},
  {id: "r213", n: "21.3", title: "Moving backwards", use: "Backing a sail",
    notes: ["Backing a sail means holding it out so the wind pushes on the wrong side.", "Look behind you before you do it, above all on a busy starting line."]},
  {id: "r22", n: "22", title: "Capsized, anchored or aground", use: "Avoid boats in trouble",
    notes: ["A boat is capsized when the top of her mast is in the water.", "Leave space for ropes, sails and people in the water.", "If anyone is in danger, stop racing and help. You can ask for your score to be put right afterwards."]},
  {id: "r23", n: "23", title: "Interfering with another boat", use: "Stay out of other people’s races",
    notes: ["If she is on another leg or taking a penalty, you may still sail your own proper course after the start.", "Once you have finished, go well away from the finishing line and from other races.", "Crossing the course? Go behind the boats that are racing, and stay out of their wind."]},
  {group: "Touching a mark", intro: "These rules are not in Part 2. They come from Part 3 (rule 31) and Part 4 (rules 43 and 44), but you need them when boats meet at a mark.",
    id: "r31", n: "31", title: "Touching a mark", use: "Don’t hit it",
    notes: ["Any touch counts: hull, sail, sheet or crew.", "A committee boat at the end of the line is a mark as well.", "You may touch a mark that is not part of the leg you are on. But if it is in the way, it can still be an obstruction.", "The anchor line is not part of the mark. Touching it breaks no rule, but it can pull the mark onto you."],
    ask: ["You brush the buoy with your sail, and nobody sees. What should you do?", "Take a One-Turn Penalty. In sailing you are expected to own up and put it right yourself."]},
  {id: "r44", n: "44", title: "Penalty for touching a mark", use: "One turn, then carry on",
    notes: ["It is one turn for touching a mark, and two turns for breaking a Part 2 rule, unless the sailing instructions say something else.", "If you may have broken a Part 2 rule and touched the mark in the same incident, you only need the Part 2 penalty.", "If you gained a lot by touching it, even after your turn, or caused injury or serious damage, you must retire.", "At the finishing line, your whole hull must be back on the course side of the line before you finish."],
    ask: ["Can you do your turn right beside the mark?", "Not if other boats are near. Get well clear first, because you have to keep clear of everyone while you turn."]},
  {id: "r431", n: "43.1", title: "Forced onto the mark", use: "When you are let off",
    notes: ["It also covers you while you are sailing in mark-room that you are owed, if the other boat does not give it.", "You take no penalty, but hail “Protest” if the other boat does not take hers. Bigger boats need a red flag too.", "It only works if the other boat broke a rule. If you just misjudged it, take your turn."],
    ask: ["You push in late with no right to room, and hit the mark. Are you let off?", "No. She did not have to give you room, so it was your own doing."]},
];
// Short, exact quotations from the 2025-2028 rules, shown when the full text is not in official.js. World Sailing owns the
// copyright, so only the key words are here. "…" shows where words are left out.
const EXACT = {
  r10: "… a port-tack boat shall keep clear of a starboard-tack boat.",
  r11: "When boats are on the same tack and overlapped, a windward boat shall keep clear of a leeward boat.",
  r12: "When boats are on the same tack and not overlapped, a boat clear astern shall keep clear of a boat clear ahead.",
  r13: "After a boat passes head to wind, she shall keep clear of other boats until she is on a close-hauled course. …",
  r14: "If reasonably possible, a boat shall (a) avoid contact with another boat, …",
  r15: "When a boat acquires right of way, she shall initially give the other boat room to keep clear, …",
  r161: "When a right-of-way boat changes course, she shall give the other boat room to keep clear.",
  r162: "… the starboard-tack boat shall not bear away if as a result the port-tack boat must change course immediately to continue keeping clear.",
  r17: "… she shall not sail above her proper course while they remain on the same tack and overlapped within that distance, …",
  r18: "… if the boats are overlapped, the outside boat at that moment shall give the inside boat mark-room …",
  r18b: "… if the boats are not overlapped, the boat that has not reached the zone at that moment shall give the other boat mark-room. …",
  r183: "… shall not cause the other boat to sail above close-hauled to avoid contact, …",
  r184: "When an inside overlapped right-of-way boat must gybe at a mark to sail her proper course, until she gybes she shall sail … than needed to sail that course. …",
  r19: "… the outside boat shall give the inside boat room between her and the obstruction, …",
  r20: "… The hailed boat shall respond either by tacking as soon as possible, or by immediately replying ‘You tack’ …",
  r211: "… shall keep clear of a boat not doing so until her hull is completely on the pre-start side.",
  r212: "A boat taking a penalty shall keep clear of one that is not.",
  r213: "A boat moving astern, or sideways to windward, through the water by backing a sail shall keep clear of one that is not.",
  r22: "If possible, a boat shall avoid a boat that is capsized or has not regained control after capsizing, is anchored or aground, …",
  r23: "If reasonably possible, a boat not racing shall not interfere with a boat that is racing. …",
  r31: "While racing, a boat shall not touch a starting mark before starting, a mark that begins, bounds or ends the leg of the course on which she is sailing, or a finishing mark after finishing.",
  r44: "… She may take a One-Turn Penalty when she may have broken rule 31. …",
  r431: "When as a consequence of breaking a rule a boat has compelled another boat to break a rule, the other boat is exonerated for her breach. …",
};
// The parts of the full rule that each explanation is about. They are highlighted. Rules not listed here are explained as a whole.
const PARTS = {r161: ["16.1"], r162: ["16.2"], r18: ["18.2(a)(1)"], r18b: ["18.2(a)(2)"], r183: ["18.3"], r184: ["18.4"], r19: ["19.2(a)", "19.2(b)"], r20: ["20.1", "20.2"],
  r211: ["21.1"], r212: ["21.2"], r213: ["21.3"], r44: ["44.1", "44.2"], r431: ["43.1(a)", "43.1(b)"]};
// Splits the pasted text into {rule number: {title, paras: [[part, words, depth], ...]}}. A part is written like 18.2(a)(1)
function readRules(text) {
  const rules = {}; let rule, sub = "", letter = "", num = "", para = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim(), head = line.match(/^(\d{1,2})\s+([A-Z][A-Z ,;’'\-]{4,})$/);
    if (head) { rule = rules[head[1]] = {title: line, paras: []}; sub = head[1]; letter = num = ""; para = null; continue; }
    if (/^(SECTION [A-D]|PART \d)\b/i.test(line)) { rule = null; continue; }
    if (!rule) continue;
    if (!line) { para = null; continue; }
    const s = line.match(/^(\d{1,2}\.\d+)\s/), a = line.match(/^\(([a-z])\)\s/), n = line.match(/^\((\d)\)\s/);
    if (s) { sub = s[1]; letter = num = ""; } else if (a) { letter = a[0].trim(); num = ""; } else if (n) num = n[0].trim();
    if (s || a || n || !para) {
      if (!s && !a && !n) num = ""; // a new paragraph after a list goes back to the part above it
      rule.paras.push(para = [sub + letter + num, line, n ? 2 : a ? 1 : 0]);
    } else para[1] += /[a-z]-$/.test(para[1]) ? line : " " + line;
  }
  return rules;
}
const FULLTEXT = readRules(typeof OFFICIAL === "string" ? OFFICIAL : "");
function exactBox(r) {
  const rule = FULLTEXT[parseInt(r.n)], parts = PARTS[r.id];
  if (!rule || !rule.paras.length) return h("div", {className: "exact"}, h("strong", {textContent: "Exact words"}), h("q", {textContent: EXACT[r.id]}));
  const hot = p => parts && parts.some(q => p === q || p.startsWith(q + "("));
  return h("div", {className: "exact"}, h("strong", {textContent: "Exact words" + (parts ? ". The highlighted part is the one explained here." : "")}), h("p", {className: "head", textContent: rule.title}),
    ...rule.paras.map(([p, words, depth]) => h("p", {className: "in" + depth}, hot(p) ? h("mark", {textContent: words}) : words)));
}
const WORDS = [
  ["Port and starboard tack", "Named after the side the wind comes over. Wind over the left side is port tack, over the right side is starboard tack.", 1],
  ["Windward and leeward", "Windward is the side the wind comes from. Leeward is the side away from it.", 1],
  ["Keep clear", "She can sail her course without having to dodge you. If you are overlapped, she can also turn either way without hitting you at once.", 1],
  ["Right of way", "You have it when the other boat has to keep clear of you.", 1],
  ["Clear astern and overlapped", "Imagine a line across a boat’s stern. If all of you is behind it, you are clear astern. If neither boat is behind the other, you are overlapped.", 1],
  ["Zone", "A circle round a mark, three hull lengths of the nearer boat from it.", 1],
  ["Mark-room", "Room to sail to the mark, go round it on the correct side, and leave it behind.", 1],
  ["Room", "The space a boat needs to act promptly in a seamanlike way, in the conditions at the time."],
  ["Close-hauled", "Sailing as close to the wind as you can."],
  ["Proper course", "The course you would sail to finish as soon as possible if the other boat were not there."],
  ["Fetching", "You can pass the mark on the correct side without tacking."],
  ["Obstruction", "Something you would have to turn a lot to miss from one boat length away, or can only pass on one side."],
  ["Exonerated", "Let off for breaking a rule, because it was another boat’s fault. You take no penalty."],
];
const byId = id => document.getElementById(id);
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const k in props) k in e ? e[k] = props[k] : e.setAttribute(k, props[k]);
  e.append(...kids); return e;
}

// An animation with its caption and controls
const players = [];
function player(make, label) {
  const svg = el("svg", {viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": label + ". The text below it describes what is happening."});
  const cap = h("p", {className: "cap"}), sc = make(svg), times = sc.steps.map(s => s[0]);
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
  const step = d => () => { t = d > 0 ? times.find(x => x > t + .01) ?? sc.dur : times.filter(x => x < t - .6).pop() ?? 0; setPlay(false); draw(); };
  play.onclick = () => { if (!playing && t >= sc.dur) t = 0; setPlay(!playing); draw(); };
  scrub.oninput = () => { t = +scrub.value; setPlay(false); draw(); };
  const speed = h("select", {"aria-label": "Speed"}, ...[[.5, "Slow"], [1, "Normal"], [1.5, "Fast"]].map(([v, l]) => h("option", {value: v, textContent: l, selected: v === 1})));
  speed.onchange = () => rate = +speed.value;
  players.push(() => setPlay(false));
  setPlay(false); draw();
  return h("div", {className: "stage"}, svg, cap, h("div", {className: "bar"}, play,
    h("button", {type: "button", textContent: "Back", "aria-label": "Previous step", onclick: step(-1)}),
    h("button", {type: "button", textContent: "Next", "aria-label": "Next step", onclick: step(1)}), scrub, speed));
}
function thumb(make) {
  const svg = el("svg", {viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true"}), sc = make(svg);
  sc.draw(sc.still); svg.querySelectorAll("text").forEach(t => t.remove());
  return svg;
}

// Everything that "Just the basics" hides is in extra. A section goes if none of its rules are basic.
const extra = [];
let cards, box;
RULES.forEach(r => {
  if (r.group) {
    const basic = RULES.slice(RULES.indexOf(r)).find((q, i, a) => q.basic && !a.slice(1, i + 1).some(s => s.group));
    cards = h("div", {className: "pick"});
    const top = h("section", {}, h("h2", {textContent: r.group}), cards);
    box = h("section", {}, h("h2", {className: "group", textContent: r.group}), h("p", {className: "lead", textContent: r.intro}));
    byId("pick").append(top); byId("rules").append(box);
    if (!basic) extra.push(top, box);
  }
  const card = h("a", {href: "#" + r.id}, thumb(SCENES[r.id]), h("strong", {textContent: `${r.n} ${r.title}`}), h("span", {textContent: r.use}));
  const notes = h("div", {className: "notes"}, h("h4", {textContent: "Remember"}), h("ul", {}, ...r.notes.map(s => h("li", {textContent: s}))));
  if (r.ask) notes.append(h("details", {}, h("summary", {textContent: r.ask[0]}), h("p", {textContent: r.ask[1]})));
  notes.append(h("a", {href: "#top", textContent: "Back to all rules"}));
  const part = h("section", {id: r.id}, h("h3", {className: "name", textContent: `Rule ${r.n}: ${r.title}`}),
    exactBox(r),
    h("div", {className: "row"}, player(SCENES[r.id], `Rule ${r.n}, ${r.title}`), notes));
  cards.append(card); box.append(part);
  if (!r.basic) extra.push(card, part);
});
WORDS.forEach(([w, s, basic]) => { const d = h("div", {}, h("dt", {textContent: w}), h("dd", {textContent: s})); byId("words").append(d); if (!basic) extra.push(d); });

const tick = byId("basics"), KEY = "rrsBasics";
const choose = on => { tick.checked = on; extra.forEach(e => e.hidden = on); players.forEach(stop => stop()); };
// the choice is remembered, if the browser allows it
tick.onchange = () => { choose(tick.checked); try { localStorage.setItem(KEY, tick.checked ? "1" : ""); } catch {} };
let saved = ""; try { saved = localStorage.getItem(KEY); } catch {}
// a link to a rule must work, even if that rule is not one of the basics
const go = () => { const r = RULES.find(q => "#" + q.id === location.hash); if (r && !r.basic && tick.checked) choose(false); if (r) byId(r.id).scrollIntoView(); };
choose(!!saved); go(); addEventListener("hashchange", go);
