# Tactical Rehearsal authoring lab

Keystoria includes the offline Rehearsal Studio and a separate story player. It does **not** enable community uploads, import new drills into either player edition, modify campaign missions, add scoring, or access player profiles. These web tools are separate from the local release candidate.

## Published web pages

Play [The Last Ferry](https://keystoria.masynnay.com/last-ferry/) or open [Rehearsal Studio](https://keystoria.masynnay.com/studio/). **Download for offline use** saves the published version. Use **Download playable HTML** in Studio to save a player containing the current draft. Editing a draft never uploads it.

After changing the examples, validator, editor or player, run `node scripts/build-rehearsal-pages.mjs` to refresh the two generated index files in `site/`. Run it with `--check` to detect drift. The public browser regression also checks both pages before deployment.

## Run the authoring checks

From a repository checkout using Node.js 22 or newer (no package installation):

```sh
node scripts/validate-rehearsal-pack.mjs --builtin --strict
node scripts/validate-rehearsal-pack.mjs --file docs/examples/rehearsal-pack-v1.json --strict
node scripts/validate-rehearsal-pack.mjs --file docs/examples/rehearsal-pack-v1.json --json
node --test scripts/test-rehearsal-authoring.mjs
```

The command prints every choice's final meter, integrity, reserve seconds, and safe/warning status. `--json` produces structured diagnostics and previews for a future editor. Exit **0** means structurally and mechanically valid; **1** means validation errors (or balancing warnings with `--strict`); **2** means invalid input, file or argument error. The tool never writes, executes a practice phrase, or calls a network service. Review story quality and test accessibility and device behavior separately.

## Version 1 schema

The top-level JSON object has exactly two fields: `format` with value `keystoria.rehearsal-pack.v1`, and `drills`, an array of 1–32 entries. Maximum encoded file size is 128 KiB; use UTF-8. Unknown fields, missing fields, unexpected types and duplicate IDs are errors. Use fictional simulations and no sensitive or personal information.

| Drill field | Rule |
| --- | --- |
| id | Unique lowercase slug, 1–32 ASCII characters (letters, digits and hyphens; starts with letter) |
| title | Unique, plain single-line text, 1–64 code units |
| setting | Plain single-line text, up to 96 |
| meter | Plain single-line text, up to 40 |
| direction | high (lower safer) or low (higher safer) |
| warning | Integer from 1–99, inclusive risk boundary |
| start | Integer from 0–100; must begin at or beyond warning |
| integrity | Integer from 1–100 |
| seconds | Integer from 1–999 (reserve, not a running timer) |
| brief | Plain single-line text up to 360; explain the situation and trade-off |
| choices | Exactly two choices |

Each choice has `id` (unique within its drill), `label` (distinct within drill; max 72 code units), `note` (max 240), `phrase` (2+ lowercase ASCII words separated by one space, max 160; unique across the pack), and `effect` with exactly three integer deltas: `meter` and `integrity` in −100..100, `seconds` in −999..999. All required text is nonempty, trimmed, and excludes markup delimiters, control/format characters and line/paragraph separators. Practice phrases are display-only text; authors must choose fictional training commands and review their appropriateness.

The start state is independent for each drill. Apply each effect to the initial values, clamp meter/integrity to 0..100 and reserve to 0..999. The risk threshold is inclusive. A stable outcome requires a safe meter plus positive integrity and reserve. At least one choice must stabilize the drill; both branches must produce distinct clamped outcomes. If a choice depletes resources, or strictly dominates the other across all three metrics (accounting for risk direction), a balancing warning invites author review. A warning is not an assertion that the scenario is unfair.

Invalid packs produce no approved previews, even if only one entry is invalid. Error paths and codes are structured and do not echo unknown fields. Existing six builtin drills are checked against the current runtime's actual choice/submit logic for every branch and local/hosted parity, so the developer simulator cannot silently drift from the current game.

## Example pack

The illustrative pack includes four original fictional scenarios: Frostline refuge, Memory vault, Canopy lanterns, and Starlight harbor, with eight alternatives. Both high-risk and low-risk directions are included. This pack is **not** loaded by the game or release archive. Use Studio to play these scenarios independently.

## Visual creator

Build the standalone local **Rehearsal Studio** without dependencies:

```sh
node scripts/build-rehearsal-editor.mjs --out rehearsal-studio.html
```

Open the generated file directly in a browser. It starts with the four example scenarios, supports editing every version-1 field, adding/removing/reordering drills, previews both final outcomes with reserves and warning status, and identifies validation issues. Create or import a pack; valid files load only after validation and a discard confirmation if the current draft has unsaved edits. Export is blocked on errors, and balance warnings require an explicit acknowledgment reset on every edit. Invalid imports leave the draft unchanged. The editor uses the exact shared validator and preserves version 1 for ordinary sequential packs.

The HTML embeds the validator, editor and examples with a content security policy allowing only those exact inline scripts and styles. It requires no server, CDN, local storage, account or game data. The two existing game editions stay separate from Studio and the standalone player. Download JSON to keep a draft; the browser requests a download rather than verifying a file was saved. The builder refuses to overwrite an existing HTML output.

Run the model/build regression with `node --test scripts/test-rehearsal-editor.mjs`. The dedicated CI also opens the generated local HTML with Chromium at 1280px and 390px, exercises editing, validation, download, imports, warning acknowledgment and no network requests. Automated viewport tests are not a physical-device or assistive-technology sign-off.

## Export a playable story

Use **Download playable HTML** for a single file containing a copy of the current pack and a player. Open that file in a modern browser, choose **Start story**, then type the phrase shown for each decision. No server or network is needed. The title, setting and introduction come from the first scenario. The player shows the shortest and longest run, the number of decision sequences and how many choices you have tried. Several sequences may reach the same ending.

Use **Export pack** separately to keep an editable JSON copy. Both download buttons require a valid pack and acknowledgment of current balance warnings. The HTML contains the whole story, including all branches and phrases. The export inserts escaped JSON as data and uses the same fixed player script for every pack. Only open HTML from a source you trust.

To build The Last Ferry or your own validated JSON pack from the command line, use a new output filename for each build.

```sh
node scripts/build-rehearsal-editor.mjs --story --out last-ferry.html
node scripts/build-rehearsal-editor.mjs --story --file docs/examples/rehearsal-pack-v1.json --out examples.html
node --test scripts/test-rehearsal-player.mjs
```

After a run, expand a decision and select **Replay from here**. Earlier stages stay in the review. Choices count as explored when you advance beyond their result, including when you finish the run. Retrying a scene before advancing does not count. The suggested route looks ahead for the path with the most unexplored choices. It calculates the best remaining count once per scene in reverse order, so a pack with billions of possible sequences still works without listing them all.

Returning to the title preserves the standalone player's exploration count. Reloading or closing the page clears it. In Studio, exiting a playtest resets exploration. The browser checks open the downloaded file offline, take an alternate ending and confirm a reload starts fresh.

## Future design work

- Separate authoring IDs from the shipped catalog; use an explicit namespace and reject collisions when combining packs.
- Narration and additional accessibility review for the typing simulator.
- Curated published packs reviewed for story continuity, inclusive language, balance, accessibility and asset licensing.
- After RC1 release acceptance, independently gate runtime integration, local/hosted parity, physical device responsiveness and no storage mutation. Do not add automatic community publishing or hosted sharing without a separate security and privacy design.

## Playing a draft

Choose **Test selected** for a single scene or **Play pack** to start at the first scene. **Play story** opens the included Glasswater rescue story, The Last Ferry, without replacing the editor draft. **Edit story** loads those six scenes for editing. Export changes to keep them. The playtest reads a separate copy of the validated draft. Nothing typed during a playtest enters the export.

Each decision opens a typing prompt. Match case, with extra whitespace allowed. The highlight tracks the first mismatch. Use **Word hint** to find the next expected word, **Change choice** to reconsider, or **Retry scenario** to replace the current attempt before continuing. Each scene has its own starting resources. The reserve is an untimed scenario value. Stable and warning outcomes both follow the authored destination. A final review shows the route, results, hints and corrections. Escape or **Exit playtest** discards the session.

## Branching packs

Version 1 plays every scene in order. Changing a destination creates a version 2 pack with format `keystoria.rehearsal-pack.v2`. Each choice then has a required `next` field. Use `"next"` to follow the order, `"end"` to finish, or a one-based integer to jump to a later scene. The final sequential choice ends the run. Authors can join routes by pointing different choices at the same scene. The route map lists both destinations for every scene.

Numbered links track the same scene through reordering. If a move creates a backward link, choose a new destination or undo the move. Removing a target switches incoming numbered links to the next-in-order rule. The validator blocks invalid links, cycles and unreachable scenes. All paths finish within 32 stages. The current player editions do not consume these studio files.

Run `node --test scripts/test-rehearsal-routes.mjs` to verify all 16 decision sequences in The Last Ferry, all 64 combinations of the six shipped drills, legacy behavior and editing safety. The dedicated browser test covers two complete playthroughs, single-scene play, error recovery and version 2 export/import at desktop and mobile widths.
