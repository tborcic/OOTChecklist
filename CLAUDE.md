# OoT Checklist — working rules

A checklist and "how to get it" guide for The Legend of Zelda: Ocarina of Time (N64),
modelled on the Majora's Mask 3D checklist in `D:\work\github\MMchecklist`.

These rules were collected from feedback on the Majora's Mask project.

## Git and deploying

- Never commit or push unless asked. "commit" means commit only. "deploy" or
  "commit and deploy" means commit and push.
- After deploying, poll the live page until it shows the new `APP_VERSION` string.
- Show a version number in the app, and bump it with every change.
- Exports must include the version number, and export/import must cover everything
  the app stores.

## Writing guide entries

- Say exactly where things are. For dungeon locations give **floor and orientation**,
  e.g. "2F, south-west". A route or list of directions is not a substitute.
- Say exactly what to do. No "talk to this and that guy" when the answer is known:
  give the order, the dialogue line, the time.
- If something may differ per save or is unconfirmed, say so, still give the known
  answer, and say how to find your own (who to talk to).
- Never make up a floor, direction, price, time or order. Mark it unconfirmed.
- If an entry involves meeting someone or doing something at a set time, give the
  exact time it is available. When asked "when", give the final time, not all steps.
- Give substeps for collectibles inside a quest (every fairy, every Gold Skulltula)
  with its location.
- Warn about anything missable or that is lost if not picked up right away.
- Guide links go to the walkthrough section for that item, not a wiki item description.
- Check facts against more than one site and compare them.
- When one entry is wrong or vague, check for other cases like it and report them.

## Requirements and visibility

- An item must not show as available until everything it needs is done, including
  required bosses. Err on the strict side.
- Requirements must be complete, including how to reach each spot.
- Merging entries into one must keep all their requirements and travel steps.
- Link to another entry's steps when one depends on them.

## App behaviour

- No "substeps done" counter.
- Keep trackers (such as bottles) out of the way: separate, not mixed into gear.
- Everything obtainable (gear, songs and so on) is also a card in the checklist,
  not only a requirement.
- Ticking something collected checks off the matching gear, and the reverse.
  Items the player has marked as owned must stay checked.
- If an item is unticked, the app must still show how to get it again.
- The planner must account for chains: something obtained earlier unlocks what
  comes after it. Things doable at any time are listed once, at the start.
- After an in-page jump, the browser Back button returns to the previous position.
- Never renumber or reuse item ids; saved progress depends on them.
