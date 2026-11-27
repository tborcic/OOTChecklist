// Runs the page scripts against a minimal fake DOM and checks behaviour. Run: node test/smoke.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const block = id => html.match(new RegExp('<script id="' + id + '">([\\s\\S]*?)</script>'))[1];

const els = {};
const defaults = { "type-filter": "all", "age-filter": "all", "tod-filter": "all", "region-filter": "all", "status-filter": "all" };
const el = id => els[id] || (els[id] = { value: defaults[id] || "", checked: false, innerHTML: "", textContent: "", style: {}, classList: { add() {}, remove() {} }, scrollIntoView() {} });
const store = {};
const ctx = {
  document: { getElementById: el, addEventListener() {}, createElement: () => ({}), body: { appendChild() {} } },
  window: { scrollY: 0, scrollTo() {}, addEventListener() {} },
  history: { replaceState() {}, pushState() {} },
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } },
  confirm: () => true, alert() {}, setTimeout: () => 0, clearTimeout() {}
};
vm.createContext(ctx);
vm.runInContext(block("data"), ctx);
vm.runInContext(block("app") + "\n;this.T = { toggleItem, toggleGear, buildExport, applyImport, toggleSubStep, setAllGear, resetProgress, stepKey, importProgress, ITEM_BY_ID, state: () => ({ checkedSet, ownedGearSet, subCheckedSet }) };", ctx);
const T = ctx.T;
const page = () => el("app").innerHTML;
const render = () => vm.runInContext("render()", ctx);

assert(page().includes("Zelda&#39;s Lullaby") || page().includes("Zelda's Lullaby"), "cards render");

el("owned-only-filter").checked = true; render();
assert(!page().includes('id="item-s1"'), "a card with a missing boss is hidden by Items I Have On Me");
el("owned-only-filter").checked = false;

T.toggleItem("hc1");
assert(T.state().ownedGearSet.has("g_gohma"), "ticking a card ticks its gear");
T.toggleGear("g_gohma");
assert(!T.state().checkedSet.has("hc1"), "unticking gear unticks its card");
assert(/id="item-hc1"[\s\S]*?Pick up the Heart Container/.test(page()), "the unticked card is back with its steps");

T.toggleItem("hc1");
const save = JSON.parse(JSON.stringify(T.buildExport()));
assert.strictEqual(save.app, "oot-checklist");
assert.strictEqual(save.version, vm.runInContext("APP_VERSION", ctx), "export carries the version");
T.toggleItem("hc1");
T.applyImport(save);
assert(T.state().checkedSet.has("hc1"), "import restores ticks");
assert.throws(() => T.applyImport({ app: "mm3d-tracker", checked: [] }), "another game's save is rejected");
assert(T.state().checkedSet.has("hc1"), "a rejected import changes nothing");

el("age-filter").value = "adult"; render();
assert(page().includes('id="item-gs1"') && !page().includes('id="item-s1"'), "age filter");

// A tick for a step this version does not know is kept, not thrown away
T.applyImport({ app: "oot-checklist", substeps: ["hc1~zzzz"] });
assert(T.state().subCheckedSet.has("hc1~zzzz"), "unknown step ticks are preserved");
T.applyImport({ app: "oot-checklist", substeps: ["<img>"] });
assert.strictEqual(T.state().subCheckedSet.size, 0, "junk step keys are dropped");

// Bulk gear buttons and reset
el("age-filter").value = "all";
T.setAllGear(true);
assert(T.state().checkedSet.has("hc1") && T.state().checkedSet.has("s1"), "Check All Gear ticks linked cards");
T.setAllGear(false);
assert.strictEqual(T.state().checkedSet.size + T.state().ownedGearSet.size, 0, "Clear Gear clears both");
T.toggleItem("hc1"); T.resetProgress();
assert.strictEqual(T.state().checkedSet.size, 0, "reset");

// A reworded step stays ticked through the legacy map
const legacy = Object.entries(vm.runInContext("LEGACY_STEP_KEYS", ctx))[0];
T.applyImport({ app: "oot-checklist", substeps: [legacy[0]] });
assert(T.state().subCheckedSet.has(legacy[1]), "legacy step key is mapped");

// Names that exist on every object are not accepted as ids
T.applyImport({ app: "oot-checklist", checked: ["constructor", "toString"], gear: ["__proto__", "constructor"] });
assert.strictEqual(T.state().checkedSet.size + T.state().ownedGearSet.size, 0, "prototype names rejected");

// Ticking Skulltula steps counts tokens
T.applyImport({ app: "oot-checklist" });
const gs = T.ITEM_BY_ID.gs2, first = T.ITEM_BY_ID.gs1, three = T.ITEM_BY_ID.gs3;
for (const it of [first, gs, three]) it.steps.forEach((_, n) => T.toggleSubStep(T.stepKey(it, n), it.id));
assert(T.state().ownedGearSet.has("g_tokens_10") && !T.state().ownedGearSet.has("g_tokens_20"), "11 ticked Skulltulas give the 10-token box");

// Ticking gear that hides a card offers Undo
T.applyImport({ app: "oot-checklist" });
el("toast").innerHTML = "";
T.toggleGear("g_gohma");
assert(el("toast").innerHTML.includes("Undo"), "undo offered when gear hides a card");

// A wrong file is refused before asking to replace progress
let asked = 0, alerted = "";
ctx.confirm = () => { asked++; return true; };
ctx.alert = m => { alerted = m; };
ctx.FileReader = function () { this.readAsText = f => { this.result = f.text; this.onload(); }; };
T.importProgress({ files: [{ text: '{"app":"mm3d-tracker"}' }], value: "x" });
assert(asked === 0 && alerted.includes("isn't"), "no replace question for a wrong file");

// The Skulltula counter counts the 100 Skulltulas, not the area cards
const stat = () => el("stats").innerHTML.match(/Gold Skulltulas<\/div><div class="stat-value">([^<]*)/)[1];
T.applyImport({ app: "oot-checklist" }); render();
assert.strictEqual(stat(), "0 / 100");
T.toggleSubStep(T.stepKey(T.ITEM_BY_ID.gs1, 0), "gs1");
assert.strictEqual(stat(), "1 / 100", "one ticked step counts one");
T.toggleItem("gs2");
assert.strictEqual(stat(), "5 / 100", "a ticked card counts all its Skulltulas");

// The hidden pop-up must not peek into the screen
assert(/\.toast \{[^}]*visibility: hidden/.test(html) && /\.toast\.show \{[^}]*visibility: visible/.test(html), "hidden toast is invisible");

console.log("OK smoke");
