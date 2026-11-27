# Ocarina of Time (N64) checklist — design

## Intent
A guide and progress checklist for Ocarina of Time on the N64, working like the
Majora's Mask 3D checklist in `D:\work\github\MMchecklist`. Entries say exactly
where to go and what to do. Writing and behaviour rules are in `CLAUDE.md`.

## Goals
- One `index.html` that runs from a file or GitHub Pages, with no build step.
- Track everything collectible, with what each item needs and how to get it.

## Not included
- A planner (the Majora's Mask "Cycle Planner" equivalent). Not wanted for now.
- Ocarina of Time 3D changes and Master Quest.
- Publishing or a GitHub repository, until asked.

## Approaches
1. **Copy the Majora's Mask app and replace its content (chosen).** Keeps the
   tested features. Cost: Majora-only code (3-day cycle, planner, masks as a
   category, region list) has to be removed.
2. Write a new app with the data in separate files. Cleaner, but rebuilds
   features that already work and breaks the single-file setup.
3. One shared engine for both games. Least duplication, but means changing the
   live Majora's Mask site.

## Content
| Category | Count to verify |
|---|---|
| Pieces of Heart | 36 |
| Boss Heart Containers | 8 |
| Gold Skulltulas | 100, as one card per area with a substep for each |
| Bottles | 4 |
| Songs, plus the Scarecrow's Song | 12 + 1 |
| Great Fairy Fountains | 6 |
| Equipment, items and upgrades | from sources |
| Child mask trades and the adult Biggoron's Sword trades | one card per chain |

Every card records: area, child / adult, day / night, what it needs, steps, and a
guide link. Age and time are kept so a planner could be added later.

## Features carried over
Gear tracking linked to cards, "have what's needed" filtering that includes bosses,
substeps, notes, search and filters, links between entries with browser Back,
export / import including the version, and a visible version number.
New filter: child or adult.

## Sources
Thonky's OoT guide, Zelda Wiki, Zelda Universe and the N64 text guides on GameFAQs.
Zelda Dungeon blocks automated reading. Facts are checked against at least two
sources where possible and written in our own words. Anything with no source is
marked unconfirmed, including floor and orientation.

## Order of work
1. App shell from the Majora's Mask page, with a few sample cards.
2. Heart Containers, songs, bottles, equipment and upgrades.
3. Pieces of Heart.
4. Gold Skulltulas.
5. Great Fairies and trade sequences.
6. Requirement check across all cards.

Each batch is shown for review before the next.

## Left to the builder
Colours and layout details, id scheme, region grouping.
