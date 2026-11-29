# F06 · Formal Drakken specimen study

## What is implemented

A physical **SPECIMEN INDEX** card occupies the front edge of the existing B exhibit and opens an accessible paper selector. It selects one of five domains, one of seven strains in that domain, and one of five viewing detents. Earthbinder additionally switches between geologic and volcanic forms without being double-counted. All 35 formal paper sculptures are visible on arrival in five unnumbered holding ranks behind the demonstration floor, separated into physical open stalls. The holding ranks use five immutable batched meshes; they are not conditionally swapped out as the reader changes the specimen. The selected reference alone is also built on the native inspection spindle. Closing the selector releases that inspectable copy and returns the original campaign exhibit. Leaving F06 releases both the spindle copy and the holding ranks. The A chronology and C casualties ledgers remain native and independent.

The criterion of 35 is a count of individually authored 3D paper-study recipes, not GLB file count: 35 selectable identities and 36 forms. Recipes build true sided stock, faceted bodies, voids, rigid folds and/or folded edge forms; geometry uniqueness is tested before color is considered. Motion is confined to stock groups, is elapsed-time driven, and returns to the same neutral pose under reduced motion. Mount contact and turntable diameter derive from actual bounds. The background archive, its intact plates and its historical campaign route are all retained.

## Source scope and limits

- The complete *Draxis Archive: Drakken Terraforming Compendium* blueprint (formal entries pp. 20–48) is the 5×7 roster source. The full named strain entries govern the names and domain assignment, rather than the abbreviated draft index. Earthbinder has two forms (pp. 32–33) but is one rank. The Egg and Mother are Genesis nodes, excluded here.
- [Starsilk Character Dossier, formal/operational taxonomy separation](https://github.com/westkitty/Starsilk_Character_Dossier/blob/a3f6a32dd86da46054d6dbd6334a6408e7398e84/src/content/sections/drakken-registry.body.html) establishes that the expanded operational archive is separate and does not replace the formal 35.
- `DRAXIS_21.json` contains 19 operational strain plates plus the two Genesis nodes. No one-to-one name matches are asserted between that inventory and the formal study. Do not count the old operational models toward the new 35, assume equivalences, or overwrite their historic appearances.
- `f06-formal-roster.json` records the model identity, compact source page, distinguishing silhouette, and intended presentation. Where the compendium describes only a weather effect or result rather than anatomy, the sculpture is an explicitly editorial demonstration of the effect, not a claim about undisclosed canon anatomy.
- Formal references are not evidence that any of these 35 served in F06's specific campaigns. The existing named campaign records, asset registry and plate artwork are not rewritten. Operational strains with supported historic occurrences remain in their existing pages.

## Rebuild and inspect

Run `bun install --frozen-lockfile`, `bun run lint`, and `bun run build` at the repository root. The build uses the existing pinned Encore input and uniquely matched insertion anchors; publication does not substitute Classic for the production Living Folio. At `folio-vnext.html?folio=6`, select the physical SPECIMEN INDEX card (or focus it with Tab and Enter).

`node --test tests/atmosphere-f06-formal-geometry.test.mjs` verifies 35 mesh signatures, source keys, finite geometry, bounded motion, pedestal registration, two Earthbinder forms and disposal events. `node tests/atmosphere-f06-formal-browser.mjs` requires Playwright, and may be pointed to a Chromium executable and production artifact with `PALIMPSEST_CHROME_PATH` and `PALIMPSEST_FORMAL_HTML`. To capture individual views, set `PALIMPSEST_PROOF_DIR`. Geometry and software-WebGL evidence must not be mistaken for physical-device or user acceptance.

`node tests/atmosphere-f06-corrals-browser.mjs` checks that every formal identity has actual body triangles in view at once on the compiled route, with no clipped exhibits in desktop or portrait. The opt-in `?f06-corral-proof=1` helper samples nearest visible 3D body triangles rather than counting DOM entries or just seeing a stand. The test also verifies the original chronology, campaign selector, ledger and a return visit, with all rear ranks kept in place during individual inspection.
