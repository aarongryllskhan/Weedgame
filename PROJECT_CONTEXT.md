# Kush County project handoff

Last updated 14 December 2026. This is the working memory for the project. Read alongside [README.md](README.md) before changing gameplay. Update this file when a decision, save format, or interaction changes. It summarizes the decisions and implementation available in the project, not a verbatim chat archive.

## Creative direction

Aaron wants a long-running mobile-first, single-player 3D business game. Keep the original low-poly comic style, hard ink edges, expressive characters, yellow brush lettering, physical rewards and lively shops. Keep manual interactions meaningful before gradually introducing automation. The design evolved from the Canopy Row GDD and player feedback. Later explicit decisions below supersede early concepts.

- Fresh games, resets and prestige start Underground in the basement. Level 5 and $5,000 unlock The Green Door through Empire or Business. No district requirement. Existing legal studio saves and dual routes remain playable. Keep the old legal tutorial for saves in progress. Grow → Next planting changes the route for future crops. Door buyers appear on the right. Reserve the left shortcut for dispensaries and store alerts.
- Use text dialogue and effects. Remove synthesized voices. Keep fixed base pricing. Do not restore the fluctuating marketplace, conveyor-like stripes, old HQ button grid or separate Dispatch tab.
- Start with one equipped plot, three seeds and six water units. Buy seeds and water as supplies. Choose the strain when planting, show the estimated price per bud, and open a small purchase menu on a bare plot.
- Water the actual plant base, cut actual 3D buds on all sides, and use the animated press to make individual pouches. Sideways drags starting off a bud rotate the plant. Vertical strokes or strokes starting on a bud cut. Each pull or hold seals one load, then requires a new press. Shop → Gear and Grow sell 2/4/8/16/32 capacity at levels 2/4/7/12/20 for $120/$450/$2,200/$12,000/$65,000. Crew use one load per shift. Save each completed load, keep partial batches and award packing XP only once per completed harvest. The optional state.supply.press is a zero-based tier. Default to 0, or grant tiers 2–5 to previously hired packers by crew rank. Crop readiness has a gold silhouette. Bulk orders are separate from regular customers.
- Grow → Plant All is a one-use premium power-up. Charge 1 Golden Nug on successful planting of at least two matching seeds. A single pot is free. Linked pairs retain their own rack action. state.league.goldenNugs defaults to 0 and carries through prestige. Claiming the last of three daily jobs and the weekly contract each grant one. No real-money purchase flow.
- Yellow marks active filter tabs. Use a dark overlay without backdrop blur for menus to avoid mirrored mobile backgrounds. Tiled wall extensions and a larger floor cover distant views.
- Loose, packed, shipped, stored, displayed and reserved legal flower count once. Merchandise is separate. Cash and stash piles are instanced and scale visually. Tap for exact amounts. Reject invalid money and retain the saved bank fallback.
- Players choose the farm and store for deliveries from inventory, Grow or the store’s Stock menu. A shopper must be tapped at the till unless automation is active. The sign remains open when empty. Grow-room notices direct players to waiting customers or an empty display.
- Business has Today, Upgrades and Collection. Settings and Jobs link to Roxy’s guide. Keep phone controls legible in both orientations. Respect reduced motion and sound settings.

## Progression and scope

- Eight districts, four properties per district, 8/20/40/80 sockets per property, four shared room shells. Up to nine dispensaries with shop-specific stock, wings, decor, jobs and staff. Endgame includes Orion Station, cosmic strains and alien visitors.
- Thirty named seed varieties with fictional stats, 256 mixes from a 16×16 selection, six signature strains, four rotating seasonal editions and three cosmic varieties. Some old catalogue IDs remain allocated for save compatibility. Mixing opens at level 8. Preserve the IDs for strain, stock, quality and mastery data.
- Equipment includes pots, light coverage, power, hydro pairs, charge refills, pumps, spotlights, growth programs, fertiliser and equipment merging. Four crew ranks act every 26, 14, 6 or 2 seconds. Rank two trimmers can replant. Staff need inventory and room capacity.
- Workshop jobs, processing, accessories, orders, research, achievements, brand reputation, rivals, timed events, challenges, boost tickets, prestige and offline production are local game systems. The economy has not been validated over months of real play. Rival rankings are simulated. No live ad provider, payments or hosted backend. The ad hook is documented in README.
- County Cards is a separate 30-card album with five rarities and three unique pulls per pack. All 30 are pack-only. Each draw rolls 50/30/14/5/1 percent from Common to Mythic, then chooses an unused card at that rarity. No customer offers or Singles. Ignore old guest and deals data. Trade 24 duplicate foil for another booster. The seam tear awards in one save, then cards flip individually. Preserve resume and duplicate foil. Rare and higher cards respond to pointer tilt, with optional device motion. The physical phone sensor remains untested. Store shelves can sell boosters.
- Lighting, floor mats, fittings and wall cases are customisable. Each case holds three owned cards and has four finishes. Displaying a card does not consume it. The case has three supported wall positions.

## Build mode handoff

- **Build** opens in the current 3D space after the tutorial or Skip. The game pauses. The orthographic camera supports drag, tap-to-place, pan, zoom, Fit, fixed pot squares and mandatory quarter-unit snapping for other objects. Green and red placement feedback, a facing arrow and marked walk-up points explain placement. Each room keeps its own layout.
- Editable farm objects include planted pots with lamps, pairs with hydro hardware, supply shelves, the cash and stash display, and basement furniture. The store supports moving the main sales shelf, tills, glass counter and palms. Walls, entrances, stairs, permanent fittings and the three card-case mounting points remain architectural. New furniture and ornaments include seating, table, bookcase, cactus, lamp, arcade and stereo. Added items have five finishes and local storage.
- New functional items cost $60 per covered pot, $240 per locker (+20 shared farm storage), $260 per power box (+3 local power) and $180 per display (+2 local stock slots). Remove a pending purchase to cancel its charge. Stored items are reusable in the same location. Keep stock, lighting, power, footprint and customer access checks when adding types.
- Save data is optional `state.rooms[i].layout` or `state.floorData[id].layout`. Poses use stable keys, floor coordinates x and z and a quarter-turn index r. The item array holds type, key, pose, tint and storage status. The serial provides unique IDs. Never reorder crops or stock to move their models. Bare sockets stay on a 3 × 2.85 grid. Reserve every square, including bare ones. Keep old overflow poses if a saved layout still needs them. Align restores neighbouring pot spacing. Linked pairs snap by their midpoint and use the corresponding row or column spacing. Saves without layouts use defaults.
- Keep editing transactional. Work on a draft, undo up to 40 edits, validate again on Save, charge once, and discard temporary pot and purchase flags. Cancel leaves the owner unchanged. Do not serialize Three.js objects or path caches. A saved shop generates walkable routes to Fresh Picks and both checkout positions. Store changes should preserve staff clearance and the reserved speaker spaces.
- `build-check.cjs` tests touch and mouse placement, cash and capacity, collision checks, undo, cancel, hydro, all four room sizes, checkout with moved fixtures and save/reload. Captures include 320 and 390 pixel portrait, short landscape and desktop. Mobile verification uses emulated viewports.

## Code map

| File | Responsibility |
| --- | --- |
| index.html, game.css | HUD, panels, guide, task overlays, phone breakpoints and animations |
| layout.js, furniture.js | Layout drafts, catalogue, collision and path checks, camera and reusable 3D furniture models |
| game.js | Save initialization, simulation loop, tutorial, input, modal routing, core transactions |
| yard.js, tasks.js | Three.js grow room, batched shapes, piles, workers, gold mask, interactive chores |
| rig.js, empire.js | Purchased equipment, layouts of sockets, supply counts, crew schedules, districts, seed mixing |
| floor.js, shop-art.js | Store simulation, reservations and receipts, visitors, animated checkout, stock and scenery |
| retail.js, workshop.js | Branch shipments, inventory ledger, wholesale and product jobs |
| enterprise.js, league.js, people.js | Business menus, prestige, achievements, live calendar, characters |
| cards.js, booster.js, showcase.js | Collection, pack opening, holographics and physical display cases |
| records.js | Seven or thirty game-day graphs, location breakdowns and cumulative run totals |
| build.cjs | Packs source, fonts, card artwork, renderer and licences into the standalone HTML |

## Continuity and release

1. Edit the source files. Run `node build.cjs` before testing or delivering [Kush County.html](Kush%20County.html). Opening index.html uses separate browser storage on some browsers. Keep the release filename stable.
2. The scripts are plain JavaScript loaded in order. The browser save key is `kush-county-v1`. Use optional fields and lazy defaults to read existing saves. Avoid deleting browser data. Day length is 90 seconds, offline cap one hour or eight with research. Farm indexes start at zero. Floor zero is Foundry Row, and legal floor IDs are branch index plus one.
3. Chrome and Playwright tests run offline with disposable browser contexts. They use simulated time, test currency and injected game state for late features. Illustrated previews and screenshots are examples, not player saves.
4. Run `node check.cjs`, `node check.cjs --legal`, `node business-check.cjs`, `node floor-check.cjs`, `node ledger-check.cjs`, `node play-check.cjs`, `node build-check.cjs` and `node progression-check.cjs`. The --legal variant loads a prior legal save with legacy-save.cjs. The progression check covers gates, premium planting, mobile menus, zoom and seeded booster draws. The bundled Node environment may need NODE_PATH set to the Codex runtime's node_modules directory. Watch the browser console and review portrait, landscape and large-property captures.
5. Keep the user’s playable file local and offline. Current research links, art credits, play instructions and test setup are in the README. The generated card atlas and its generation prompt live under assets.

