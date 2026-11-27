# OoT N64 Checklist Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A single-page checklist and how-to-get guide for Ocarina of Time on N64.

**Architecture:** One `index.html` adapted from `D:\work\github\MMchecklist\index.html`. Card data and app code sit in two separate `<script>` blocks (`id="data"`, `id="app"`) so the data can be checked in Node without a browser.

**Tech Stack:** Vanilla HTML, CSS and JavaScript; Node for checks. No dependencies, no build.

**Spec:** `docs/superpowers/specs/2026-11-27-oot-checklist-design.md` (rules: `CLAUDE.md`)

## Global Constraints
- N64 original only. No 3DS changes, no Master Quest. No planner.
- Never commit or push unless the user asks. No commit steps in this plan.
- Never invent a floor, orientation, price, time or order: write "unconfirmed".
- Guide text is written in our own words; at least two sources where possible.
- Ids are never renumbered or reused.
- `APP_VERSION` starts at `"0.1.0"`, is shown on the page and included in exports; bump it with each batch.
- Storage keys start with `oot_`, so they cannot collide with the Majora's Mask page.

## Review Focus
- A card showing as available while a required item or boss is missing: it must stay hidden by "have what's needed".
- Importing a Majora's Mask export: reject it with a message and change nothing.
- Unticking a card or gear: the how-to-get information is still shown.
- Rewording a step after the user ticked it: the tick is kept (legacy step keys).
- A phone-width screen: no sideways scrolling.

## Shared interfaces
Card:
`{ id, type, age: "child"|"adult"|"either", tod: "day"|"night"|"any", region, title, requiresGear: [gearId | [anyOf...]], req, guide, desc, steps: [string] }`

`type`: `container` (`hc`), `heart` (`hp`), `skulltula` (`gs`), `bottle` (`b`), `song` (`s`), `fairy` (`f`), `gear` (`e`), `trade` (`t`). Id is the prefix plus a number.

Globals in the data block: `APP_VERSION`, `GEAR_ITEMS: {id, group, label}[]`, `ITEMS`, `CARD_TO_GEAR: {cardId: gearId}`, `LEGACY_STEP_KEYS`.

Boss gear ids: `g_gohma, g_dodongo, g_barinade, g_phantom_ganon, g_volvagia, g_morpha, g_bongo, g_twinrova`.

Export format: `{ app: "oot-checklist", version, checked, substeps, gear, notes }`.

## Files
- `index.html` — the whole app.
- `test/check.js` — runs with `node test/check.js`; reads `index.html`.
- `README.md` — what it is, how to run the check, sources.

---

### Task 1: App shell with sample cards
**Files:** Create `index.html`, `test/check.js`, `README.md`.
**Produces:** the shared interfaces above.

- [ ] Write `test/check.js`: evaluate the `data` block with `vm`, syntax-check the `app` block with `new vm.Script`, and fail on: duplicate id; id prefix not matching type; unknown `age`, `tod`, `type`; `requiresGear` or `CARD_TO_GEAR` naming unknown gear; empty `steps`; a `LEGACY_STEP_KEYS` target that is not a current step key; the text "3-day" or "mm3d_" anywhere.
- [ ] Run it; expect failure (no `index.html`).
- [ ] Copy the Majora's Mask page and remove: planner and "now" views, `SCHEDULES` and related constants, Day / time filters, fairy counters, bottle tracker extras, all Majora data and legacy keys. Keep: gear sync, filters, search, substeps, notes, jump links with Back, export / import.
- [ ] Add an Age filter and a Day/night filter; type filter lists the eight types; counters show `done / total` computed from `ITEMS`.
- [ ] `buildExport()` / `applyImport(data)` use the export format; `applyImport` refuses any other `app` value.
- [ ] Add sample cards: Deku Tree Heart Container (`hc1`), Zelda's Lullaby (`s1`), one Kokiri Forest Gold Skulltula card (`gs1`).
- [ ] Run `node test/check.js`; expect `OK`.
- [ ] Open the page in the browser pane if its scripts run there; tick, untick, export, import, check phone width. If they do not run, say so and ask the user to check these.
- [ ] Stop for review.

### Task 2: Heart Containers, songs, bottles
**Files:** Modify `index.html`, `test/check.js`.
- [ ] Add to `check.js`: exactly 8 `container`, 13 `song` (12 plus Scarecrow's Song), 4 `bottle`. Run; expect failure.
- [ ] Research and add the cards and their gear. Songs include the button order on the N64 controller.
- [ ] Run the check; expect `OK`. List unconfirmed points for the user. Stop for review.

### Task 3: Equipment, items and upgrades
**Files:** Modify `index.html`.
- [ ] Take the list from Thonky's upgrades and walkthrough pages, compare with the GameFAQs 100% walkthrough, and report the count and any differences.
- [ ] One `gear` card per item or upgrade, linked through `CARD_TO_GEAR`.
- [ ] Run the check; expect `OK`. Stop for review.

### Task 4: Pieces of Heart
**Files:** Modify `index.html`, `test/check.js`.
- [ ] Add to `check.js`: exactly 36 `heart`. Run; expect failure.
- [ ] Add 36 cards, cross-checked (Thonky, TNocturne FAQ).
- [ ] Run; expect `OK`. List unconfirmed points. Stop for review.

### Task 5: Gold Skulltulas
**Files:** Modify `index.html`, `test/check.js`.
- [ ] Add to `check.js`: steps beginning "Skulltula " across all `skulltula` cards number exactly 100. Run; expect failure.
- [ ] One card per area (dungeons separate), one step per Skulltula with location and, in dungeons, floor and orientation where sourced; reward milestones as their own card. Cross-check Thonky and the CyricZ guide.
- [ ] Run; expect `OK`. Stop for review.

### Task 6: Great Fairies and trade sequences
**Files:** Modify `index.html`, `test/check.js`.
- [ ] Add to `check.js`: exactly 6 `fairy`, 2 `trade`. Run; expect failure.
- [ ] Add them. Each trade card has one step per exchange with who, where, when, and any time limit.
- [ ] Run; expect `OK`. Stop for review.

### Task 7: Requirement audit
**Files:** Modify `index.html`, `test/check.js`.
- [ ] Add to `check.js`: every card located behind a boss lists that boss or an item only obtainable after it, from an explicit table in the test; no card requires its own reward.
- [ ] Go through every card for missing requirements, travel steps and missable warnings; fix.
- [ ] Run; expect `OK`. Walk the Review Focus list and report each result.
