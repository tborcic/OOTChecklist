// Data and syntax checks for index.html. Run: node test/check.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const errors = [];
const fail = msg => errors.push(msg);

function block(id) {
  const m = html.match(new RegExp('<script id="' + id + '">([\\s\\S]*?)</script>'));
  if (!m) { console.error('FAIL: no <script id="' + id + '"> block'); process.exit(1); }
  return m[1];
}

const ctx = {};
vm.createContext(ctx);
vm.runInContext(block("data") +
  "\n;this.D = { APP_VERSION, GEAR_ITEMS, ITEMS, CARD_TO_GEAR, LEGACY_STEP_KEYS, hashText };", ctx);
new vm.Script(block("app")); // syntax only
const { APP_VERSION, GEAR_ITEMS, ITEMS, CARD_TO_GEAR, LEGACY_STEP_KEYS, hashText } = ctx.D;

const PREFIX = { container: "hc", heart: "hp", skulltula: "gs", bottle: "b", song: "s", fairy: "f", gear: "e", trade: "t" };
const gear = new Set(GEAR_ITEMS.map(g => g.id));
if (gear.size !== GEAR_ITEMS.length) fail("duplicate gear id");
const ids = new Set();
const stepKeys = new Set();

if (!/^\d+\.\d+\.\d+$/.test(APP_VERSION)) fail("bad APP_VERSION");
for (const it of ITEMS) {
  if (ids.has(it.id)) fail("duplicate id " + it.id);
  ids.add(it.id);
  if (!PREFIX[it.type]) fail(it.id + ": unknown type " + it.type);
  else if (!new RegExp("^" + PREFIX[it.type] + "\\d+$").test(it.id)) fail(it.id + ": id does not match type " + it.type);
  if (!["child", "adult", "either"].includes(it.age)) fail(it.id + ": bad age");
  if (!["day", "night", "any"].includes(it.tod)) fail(it.id + ": bad tod");
  for (const k of ["region", "title", "req", "guide", "desc"]) if (typeof it[k] !== "string" || !it[k]) fail(it.id + ": missing " + k);
  for (const g of (it.requiresGear || []).flat()) if (!gear.has(g)) fail(it.id + ": unknown gear " + g);
  if (!it.steps || !it.steps.length) fail(it.id + ": no steps");
  else it.steps.forEach(s => stepKeys.add(it.id + "~" + hashText(s)));
  if (CARD_TO_GEAR[it.id] && (it.requiresGear || []).flat().includes(CARD_TO_GEAR[it.id])) fail(it.id + ": requires its own reward");
}
for (const [card, g] of Object.entries(CARD_TO_GEAR)) {
  if (!ids.has(card)) fail("CARD_TO_GEAR: unknown card " + card);
  if (!gear.has(g)) fail("CARD_TO_GEAR: unknown gear " + g);
}
for (const target of Object.values(LEGACY_STEP_KEYS)) if (!stepKeys.has(target)) fail("stale legacy step key " + target);
for (const bad of ["3-day", "mm3d_", "Majora"]) if (html.includes(bad)) fail("leftover Majora text: " + bad);

// Counts per finished category
for (const [type, n] of Object.entries({ container: 8, heart: 36, song: 13, bottle: 4, fairy: 6, trade: 2 })) {
  const got = ITEMS.filter(i => i.type === type).length;
  if (got !== n) fail(type + ": expected " + n + " cards, found " + got);
}

// No card may depend on itself through the gear other cards give (it could never become available)
const cardFor = Object.fromEntries(Object.entries(CARD_TO_GEAR).map(([c, g]) => [g, c]));
const obtainable = new Set(GEAR_ITEMS.map(g => g.id).filter(g => !cardFor[g]));
let left = ITEMS.slice(), progress = true;
while (progress) {
  const ready = left.filter(i => (i.requiresGear || []).every(r => [].concat(r).some(g => obtainable.has(g))));
  progress = ready.length > 0;
  ready.forEach(i => CARD_TO_GEAR[i.id] && obtainable.add(CARD_TO_GEAR[i.id]));
  left = left.filter(i => !ready.includes(i));
}
if (left.length) fail("circular requirements: " + left.map(i => i.id).join(", "));

// Every item or upgrade has its own card, except those a later batch adds (fairy rewards, masks, tokens)
const LATER = new Set(["g_skull_mask", "g_tokens_10", "g_tokens_20", "g_tokens_30", "g_tokens_40", "g_tokens_50", "g_tokens_100"]);
for (const g of GEAR_ITEMS) {
  if (["Equipment", "Items", "Upgrades"].includes(g.group) && !cardFor[g.id] && !LATER.has(g.id)) fail("no card for " + g.id);
}

// Every one of the 100 Gold Skulltulas has its own step, numbered 1-100 across the area cards
const nums = ITEMS.filter(i => i.type === "skulltula").flatMap(i => i.steps)
  .map(s => (s.match(/^Skulltula (\d+)\b/) || [])[1]).filter(Boolean).map(Number).sort((a, b) => a - b);
if (nums.length !== 100 || nums.some((n, k) => n !== k + 1)) fail("expected Skulltula steps 1-100, found " + nums.length);

// Requirement audit. needs(card) = every gear the card depends on, following the cards that give gear.
// For an any-of requirement only what ALL options share counts.
const memo = {};
function needs(id, seen = new Set()) {
  if (memo[id]) return memo[id];
  const it = ITEMS.find(i => i.id === id), out = new Set();
  seen = new Set(seen).add(id);
  for (const r of it.requiresGear || []) {
    const sets = [].concat(r).map(g => {
      const s = new Set([g]);
      if (cardFor[g] && !seen.has(cardFor[g])) needs(cardFor[g], seen).forEach(x => s.add(x));
      return s;
    });
    [...sets[0]].filter(x => sets.every(s => s.has(x))).forEach(x => out.add(x));
  }
  return (memo[id] = out);
}
const must = (id, gears, why) => gears.forEach(g => { if (!needs(id).has(g)) fail("audit " + id + ": needs " + g + " (" + why + ")"); });
const FOREST = ["Kokiri Forest", "Lost Woods", "Sacred Forest Meadow"];
for (const it of ITEMS) {
  const flat = (it.requiresGear || []).flat();
  if (it.age === "adult") must(it.id, ["g_master_sword"], "adult only");
  if (!FOREST.includes(it.region) && !["hc1", "e1", "e2", "e4", "e5"].includes(it.id)) must(it.id, ["g_gohma"], "outside the forest");
  if (needs(it.id).has("g_master_sword")) must(it.id, ["g_gohma", "g_dodongo", "g_barinade", "g_ocarina"], "adult needs the three stones");
  if (flat.some(g => /^g_(lullaby|saria|sun|time|storms|epona_song)$/.test(g))) must(it.id, ["g_ocarina"], "plays a song");
  // an adult-only item that is not one option among several
  for (const g of ["g_hookshot", "g_bow", "g_hammer", "g_longshot"]) if ((it.requiresGear || []).includes(g)) must(it.id, ["g_master_sword"], g + " is adult only");
}
// Gates on the way to a region
for (const it of ITEMS) {
  if (it.region === "Death Mountain") must(it.id, ["g_lullaby"], "the Death Mountain gate opens with Zelda's letter");
  if (["Zora's River", "Zora's Domain", "Zora's Fountain"].includes(it.region)) must(it.id, ["g_bombs"], "boulders block Zora's River") ;
  if (it.region === "Desert Colossus" && it.id !== "s10") must(it.id, ["g_requiem"], "way to the Colossus");
}
const AFTER = { s5: ["g_gohma", "g_dodongo", "g_barinade"], s11: ["g_phantom_ganon", "g_volvagia", "g_morpha"], s12: ["g_phantom_ganon"],
  hc5: ["g_phantom_ganon"], f3: ["g_phantom_ganon", "g_volvagia", "g_morpha", "g_bongo", "g_twinrova"] };
for (const [id, gears] of Object.entries(AFTER)) must(id, gears, "boss order");

// A step that was ever shipped must still exist or be mapped in LEGACY_STEP_KEYS, or the player loses the tick.
// Run with --snapshot to record new step keys.
const SNAP = path.join(__dirname, "step-keys.json");
const seenKeys = fs.existsSync(SNAP) ? JSON.parse(fs.readFileSync(SNAP, "utf8")) : [];
for (const k of seenKeys) if (!stepKeys.has(k) && !stepKeys.has(LEGACY_STEP_KEYS[k])) fail("step reworded without a legacy mapping: " + k);
if (process.argv.includes("--snapshot") && !errors.length) {
  fs.writeFileSync(SNAP, JSON.stringify([...new Set([...seenKeys, ...stepKeys])].sort()) + "\n");
}

// Findings from the final review
const card = id => ITEMS.find(i => i.id === id);
const byTitle = t => ITEMS.find(i => i.title.startsWith(t));
const direct = (it, g) => (it.requiresGear || []).includes(g);
const lacks = (it, gears) => gears.forEach(g => { if (!direct(it, g)) fail(it.id + ": should list " + g); });
if (!card("s2").desc.includes("C-Up, C-Left, C-Right, C-Up, C-Left, C-Right")) fail("s2: wrong Epona's Song order");
lacks(byTitle("Ice Arrows"), ["g_hookshot", "g_lens", "g_magic", "g_hammer", "g_silver_gauntlets", "g_iron_boots", "g_longshot"]);
lacks(byTitle("Giant's Knife"), ["g_wallet_adult"]);
for (const it of [card("hc6"), byTitle("Longshot"), ITEMS.find(i => i.type === "skulltula" && i.title.startsWith("Water Temple"))]) lacks(it, ["g_zora_tunic", "g_lullaby"]);
for (const id of ["hp21", "hp34"]) {
  const owned = new Set(["g_scarecrow", "g_master_sword", "g_epona"]);
  if ((card(id).requiresGear || []).every(r => [].concat(r).some(g => owned.has(g)))) fail(id + ": Scarecrow's Song alone is not enough");
}
for (const t of ["Kakariko Village —", "Gerudo Fortress —"]) { const it = ITEMS.find(i => i.type === "skulltula" && i.title.startsWith(t)); if (it.tod !== "night") fail(it.id + ": night only"); }
for (const id of ["hp11", "hp15"]) if (card(id).age !== "either") fail(id + ": child or adult");
for (const t of ["Bomb Bag", "Boomerang", "Lens of Truth", "Hover Boots", "Silver Gauntlets", "Mirror Shield"]) {
  const it = ITEMS.find(i => i.type === "gear" && i.title === t);
  if (it.steps.join(" ").length < 220) fail(it.id + " (" + t + "): steps too vague");
}
if (/minmax\(280px/.test(html)) fail("gear grid scrolls sideways on narrow phones");

// Second review pass
// A song or tool that a card's steps tell you to use must be required, directly or earlier in the chain
const USED = { "Zelda's Lullaby": "g_lullaby", "Song of Storms": "g_storms", "Sun's Song": "g_sun", "Song of Time": "g_time",
  "Requiem of Spirit": "g_requiem", "Bolero of Fire": "g_bolero", "Hookshot": "g_hookshot", "Slingshot": "g_slingshot",
  "Boomerang": "g_boomerang", "Lens of Truth": "g_lens", "Iron Boots": "g_iron_boots", "Megaton Hammer": "g_hammer" };
for (const it of ITEMS) {
  const text = it.steps.join(" ");
  // obtained inside that card's own dungeon, or only mentioned
  const INSIDE = { hc1: ["Slingshot"], hc3: ["Boomerang"], hc5: ["Megaton Hammer"], hp27: ["Iron Boots"] };
  const have = needs(it.id), any = new Set((it.requiresGear || []).flat()), own = CARD_TO_GEAR[it.id];
  for (const [word, g] of Object.entries(USED)) {
    if (!(INSIDE[it.id] || []).includes(word) && text.includes(word) && !have.has(g) && !any.has(g) && own !== g) fail("steps of " + it.id + " use " + word + " but do not require it");
  }
}
for (const n of [40, 100]) if (!ITEMS.some(i => (i.requiresGear || []).includes("g_tokens_" + n))) fail("no reward card for " + n + " tokens");
for (const id of ["hc7"]) if (card(id).req.includes("not yet checked")) fail(id + ": Din's Fire is confirmed");
for (const id of ["hc5", "s10"]) if (!/strict/i.test(card(id).req)) fail(id + ": say that it is stricter than the game");

// Requirements taken from the GameFAQs walkthrough audit (docs/requirement-audit-gamefaqs.md)
const gsTitle = t => ITEMS.find(i => i.type === "skulltula" && i.title.startsWith(t));
const gearCard = t => ITEMS.find(i => i.type === "gear" && i.title.startsWith(t));
const has = (it, g) => (it.requiresGear || []).some(r => [].concat(r).includes(g));
const listed = (its, gears) => its.forEach(it => gears.forEach(g => { if (!has(it, g)) fail("audit " + it.id + ": should list " + g); }));
const shadow = gsTitle("Shadow Temple"), water = gsTitle("Water Temple"), spiritChild = gearCard("Silver Gauntlets");
listed([gearCard("Lens of Truth"), spiritChild, card("hp18"), card("hp23"), card("hp36"), gsTitle("Market"), gsTitle("Goron City"), gsTitle("Haunted")], ["g_phantom_ganon"]);
listed([gearCard("Iron Boots"), card("s9"), gsTitle("Ice Cavern")], ["g_bottle_1", "g_bottle_2"]);
listed([gsTitle("Zora's River")], ["g_bottle_1"]);
listed([card("hc2"), gearCard("Bomb Bag"), gsTitle("Dodongo")], ["g_slingshot"]);
listed([card("hc7"), shadow], ["g_iron_boots", "g_longshot", "g_bombs", "g_lullaby"]);
listed([card("hc6"), gearCard("Longshot"), water], ["g_bow", "g_bombs", "g_dins_fire", "g_magic"]);
listed([card("hc5")], ["g_bow"]);
listed([spiritChild], ["g_boomerang"]);
listed([card("hc8")], ["g_lullaby", "g_bow", "g_bombs"]);
listed([gearCard("Mirror Shield")], ["g_lullaby", "g_hover_boots"]);
listed([gearCard("Ice Arrows")], ["g_scarecrow", "g_hover_boots"]);
listed([card("hp19")], ["g_longshot"]);
for (const it of [card("hp5"), card("hp19"), card("hp24"), gearCard("Golden Scale"), gearCard("Gerudo Membership")]) if (!it.req.includes("walkthrough")) fail("audit " + it.id + ": note what the walkthrough does");
for (const it of [gearCard("Hylian Shield"), gearCard("Deku Nut Upgrade (40)"), gearCard("Magic Beans"), card("hp31")]) if (/unconfirmed|not yet checked/i.test(it.req)) fail("audit " + it.id + ": now confirmed");

if (errors.length) { console.error("FAIL\n" + errors.join("\n")); process.exit(1); }
console.log("OK " + ITEMS.length + " cards, " + GEAR_ITEMS.length + " gear, v" + APP_VERSION);
