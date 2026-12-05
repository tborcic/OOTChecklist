# Ocarina of Time (N64) checklist

A single-page checklist and how-to-get guide for the Nintendo 64 original.
Open `index.html` in a browser. Progress is saved in that browser; use
Export / Import to move it.

**Status:** all categories filled in. Several details are marked unconfirmed on their cards.

## Checks

    node test/check.js
    node test/smoke.js

Before a release run `node test/check.js --snapshot`. It records every step so a
later rewording fails the check unless the old key is mapped in `LEGACY_STEP_KEYS`.

## Sources

Entries are written in our own words from these pages. Where they disagree, the card says so.

**GameFAQs text guides (N64)**
- [Guide list](https://gamefaqs.gamespot.com/n64/197771-the-legend-of-zelda-ocarina-of-time/faqs)
- [100% Item Walkthrough, Lando_Kashmir](https://gamefaqs.gamespot.com/n64/197771-the-legend-of-zelda-ocarina-of-time/faqs/48435): also used for the requirement audit in `docs/requirement-audit-gamefaqs.md`
- [Heart Piece FAQ, TNocturne](https://gamefaqs.gamespot.com/n64/197771-the-legend-of-zelda-ocarina-of-time/faqs/3487)
- [Gold Skulltula Guide, CyricZ](https://gamefaqs.gamespot.com/n64/197771-the-legend-of-zelda-ocarina-of-time/faqs/21898)

**Thonky** (`https://www.thonky.com/ocarina-of-time/`)
- Walkthrough: `reach-the-deku-tree`, `inside-deku-tree`, `leaving-the-forest`, `saria-revisited`,
  `kakariko-village`, `death-mountain-trail`, `dodongos-cavern`, `zora-domain`, `jabu-jabus-belly`,
  `before-temple-time`, `temple-of-time`
- Dungeons: `forest-temple`, `fire-temple`, `ice-cavern`, `water-temple`, `under-the-well`,
  `shadow-temple`, `spirit-temple-young`, `spirit-temple-adult`, `ganons-castle`
- Lists: `pieces-of-heart`, `gold-skulltula-guide`, `ocarina-songs`, `list-of-bottles`, `upgrades`,
  `big-poe-locations`, `how-to-get-epona`, `mask-trading-sequence`, `biggoron-sword`

**Zelda Wiki**
- [Piece of Heart](https://zeldawiki.wiki/wiki/Piece_of_Heart)
- [Great Fairy Fountain](https://zeldawiki.wiki/wiki/Great_Fairy_Fountain)
- [Scarecrow's Song](https://zeldawiki.wiki/wiki/Scarecrow%27s_Song)

**Looked at, little used:** [Zelda Universe](https://zeldauniverse.net/guides/ocarina-of-time/) (index only).
Zelda Dungeon blocks automated reading, so it was not used.

**Known gap:** a few cards link to Thonky pages that were not read when the cards were written
(`carpenter-rescue`, `gerudo-training-ground`, `journey-desert-colossus`, `death-mountain-crater`,
`final-dungeon-preparations`). Those cards rest on the GameFAQs guides instead.
