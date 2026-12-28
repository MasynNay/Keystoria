# Current pause notice — December 27, 2026

Start with the repository-level [temporary pause point](../docs/PAUSE_POINT.md). It supersedes the older dated handoff entries below and records the verified stopping state, known limits and the ordered resume plan. The historical notes remain below for provenance; do not treat their older checkpoints as current.

# Keystoria — current development handoff

**Checkpoint:** December 2, 2026 (America/Denver) — main is at `c602a5b` after screenshot refresh; story mastery/replay PR #128 merged as `4fad008`; post-merge Pages, Mobile, Themes, Security and screenshot workflows all passed; physical mobile hardware evidence remains the primary release blocker.  
**Repository:** [MasynNay/Keystoria](https://github.com/MasynNay/Keystoria)  
**Website:** https://keystoria.masynnay.com/  
**Playable static browser edition:** https://keystoria.masynnay.com/play/  
**Current work tracker:** [docs/ROADMAP.md](../docs/ROADMAP.md) and [open issues](https://github.com/MasynNay/Keystoria/issues)

## December 2 review and next action

- Main is currently at [`c602a5b`](https://github.com/MasynNay/Keystoria/commit/c602a5b3984beb7cafa74cc5a768196ce4412a6f) after screenshot refresh; [PR #128](https://github.com/MasynNay/Keystoria/pull/128) merged as [`4fad008`](https://github.com/MasynNay/Keystoria/commit/4fad0082e7d461e4d2b3b51525f1a784cacf86ba). Its exact head [`30d648b`](https://github.com/MasynNay/Keystoria/commit/30d648bf3dc941bd686dc50a80dceb7e878c384c) passed all four PR workflows: [Pages browser regression](https://github.com/MasynNay/Keystoria/actions/runs/46458326178), [Mobile Typing](https://github.com/MasynNay/Keystoria/actions/runs/46458326210), [Themes](https://github.com/MasynNay/Keystoria/actions/runs/46458326278), and [Local Co-op Security](https://github.com/MasynNay/Keystoria/actions/runs/46458326214). Main-branch [Mobile Typing](https://github.com/MasynNay/Keystoria/actions/runs/46920946177), [Themes](https://github.com/MasynNay/Keystoria/actions/runs/46920946199), [Local Co-op Security](https://github.com/MasynNay/Keystoria/actions/runs/46920946360), and [screenshot refresh](https://github.com/MasynNay/Keystoria/actions/runs/46920946141) passed. Main [Pages deployment](https://github.com/MasynNay/Keystoria/actions/runs/46920946161) succeeded. The docs PR's [Pages browser gate](https://github.com/MasynNay/Keystoria/actions/runs/46921537648) remains in progress on the earlier docs head `2789c98`; the latest docs head has no exact-head workflow run yet. The merge's Pages deployment is now confirmed; the documentation PR still needs exact-head Pages/browser validation.
- [Issue #82](https://github.com/MasynNay/Keystoria/issues/82) remains the urgent user-reported physical-phone lag regression from November 22. The app already has Settings → Phone Performance Check with optional local-only, mode-specific responsiveness and supported slow-keyboard Event Timing diagnostics. No phone model, OS, browser, affected mode, or before/after trace has been supplied. Do not add speculative hot-path changes or close #82 without physical-device evidence.
- [Issue #11](https://github.com/MasynNay/Keystoria/issues/11) remains open for actual iPhone Safari and Android Chrome software-keyboard verification. [PR #12](https://github.com/MasynNay/Keystoria/pull/12) is already merged (November 12); do not recreate it. [PR #8](https://github.com/MasynNay/Keystoria/pull/8) merged on November 9; retain `integration/numpad-mobile-compatibility` as historical provenance, not a direct merge target.
- [Issue #3](https://github.com/MasynNay/Keystoria/issues/3) remains open for actual screen-reader, keyboard-only, zoom, reduced-motion and physical-device verification. PR #128's reached-scene status semantics and automated regression are merged, but are not WCAG or assistive-technology certification.
- [Issue #7](https://github.com/MasynNay/Keystoria/issues/7) is closed: all six professional vocabulary packs shipped through PR #14. Reliability issues #1 and #2 are closed.
- [Issue #4](https://github.com/MasynNay/Keystoria/issues/4) remains an investigation only: the merged [co-op hosting decision](https://github.com/MasynNay/Keystoria/pull/25) is a proposal, not a public server, proof of concept, or authorization to deploy. Keep story co-op local until cost, threat model, operational runbook and security review are complete.
- [Issue #5](https://github.com/MasynNay/Keystoria/issues/5) remains open despite the merged Practice Compass/progression work; broader progression should follow actual player feedback and the outstanding device/accessibility verification, not speculative feature expansion.
- [PR #129](https://github.com/MasynNay/Keystoria/pull/129) adds the 25th story mission and remains intentionally stacked on `feat/story-mastery-replay` at [`30d648b`](https://github.com/MasynNay/Keystoria/commit/30d648bf3dc941bd686dc50a80dceb7e878c384c). PR #128 was squash-merged, so changing #129's base directly to main duplicates dependency changes. GitHub currently reports `mergeable_state=dirty`: its head `abe11cf` descends from the earlier dependency commit `c3d5ced`, not final tested head `30d648b`. No rebase, force-push or conflict-resolution attempt was made. Keep the diff stacked until a safe refresh can preserve the 25th mission. Full playthrough, visual review, mission/server regressions and physical local co-op QA are outstanding. Do not merge it yet.

## Safe continuation order

1. Main-branch Pages, Mobile Typing, Themes, Local Co-op Security and screenshot refresh all passed for merge commit `4fad008`. Keep the documentation PR in draft until the latest docs head receives its own Pages/browser validation.
2. Keep #82 open and collect the affected phone's local Phone Performance Check report and mode-specific observations before selecting another performance change.
3. Keep #11 open until real iPhone Safari and Android Chrome keyboard-open behavior, prompt/input visibility, focus continuity and thumb controls are checked on devices.
4. Keep #3 open until manual keyboard-only, screen-reader, reduced-motion and 200–400% zoom checks are documented.
5. Refresh PR #129 against current main without duplicating #128; then require complete mission playthrough, visual review and all relevant CI before merge.
6. Preserve the November 9 numpad release and merged mobile PR #12. Do not merge the integration test branch directly or overwrite newer documentation.

---

# Keystoria — current development handoff

**Checkpoint:** November 18, 2026 (America/Denver) — verified production through PR #60; reconnect recovery UI next.  
**Repository:** [MasynNay/Keystoria](https://github.com/MasynNay/Keystoria)  
**Website:** https://keystoria.masynnay.com/  
**Playable static browser edition:** https://keystoria.masynnay.com/play/  
**Current work tracker:** [docs/ROADMAP.md](../docs/ROADMAP.md) and [open issues](https://github.com/MasynNay/Keystoria/issues)

## Current reconnect recovery pass — November 18, 2026

[PR #60](https://github.com/MasynNay/Keystoria/pull/60) merged as `ab6a76f`, with [green post-merge security CI](https://github.com/MasynNay/Keystoria/actions/runs/44457856372) and [successful Pages publishing](https://github.com/MasynNay/Keystoria/actions/runs/44457856448). Local story co-op room probing is now rate-limited.

**In development:** `fix/local-coop-reconnect-recovery`. Add a persistent accessible local-story browser panel for invalid/expired vs temporary throttled session recovery. Terminal errors clear saved passes and offer create/join, while temporary cooldowns preserve passes and permit deliberate retry. Test pure recovery classification/UI copy in both security and Pages gates, and validate syntax plus all existing server and gameplay regressions before merging. Keep public co-op hosting disabled and security issue #4 open.

## Latest verified release — Word Focus, November 18, 2026

[PR #53](https://github.com/MasynNay/Keystoria/pull/53) merged as `225895e`; [production Pages run 44351316321](https://github.com/MasynNay/Keystoria/actions/runs/44351316321) passed browser regression and publishing. Post-merge mobile, theme and README screenshot checks also succeeded. Word Focus is an optional local-preference compact touch presentation; the full score reference, keyboard assistance and native input are unaffected. Screenshot refresh advanced main to `8dabce4`.

**In development, not yet released:** Practice Compass accuracy-qualified personal best on branch `feat/practice-compass-qualified-best`. Clarify the five-run trend scope and show the best matching locally saved run meeting the selected goal across the full capped 25 results. Preserve goal buttons, focus, live status, existing history exports and exact/assisted/Numpad metric isolation. Merge only after all PR checks and verify production Pages. Real phone and screen-reader QA remain open in #3/#11; #5 still needs user feedback.

## Latest shipped work — Speed Lab caret corrections (November 18, 2026)

[PR #50](https://github.com/MasynNay/Keystoria/pull/50) merged at `640a9be`; [production Pages run 44234682503](https://github.com/MasynNay/Keystoria/actions/runs/44234682503) succeeded. All five PR checks and all four post-merge checks (Pages, Mobile Typing, Themes, README screenshots) passed. Both the mobile next-character cue and spoken word/Numpad group cue now follow the real textarea caret, not merely the end of input, while preserving native typing and score accuracy.

**Subsequently shipped:** Lyric Lab completion focus and replay in [PR #51](https://github.com/MasynNay/Keystoria/pull/51), and full-passage native caret guidance in [PR #52](https://github.com/MasynNay/Keystoria/pull/52). Manual phone and assistive-technology QA remains open.

## Latest verified release — keyboard navigation and phone typing (November 17, 2026)

[PR #49](https://github.com/MasynNay/Keystoria/pull/49) repaired keyboard focus after selecting Speed Lab categories/durations with Enter or Space, retained pointer-to-input focus, and cancelled stale asynchronous focus requests. [Production Pages run 44230747978](https://github.com/MasynNay/Keystoria/actions/runs/44230747978) succeeded. Post-merge Mobile Typing run 44230747889, Themes run 44230747922 and screenshot run 44230747910 all succeeded. There are no unintended open PRs at this checkpoint.

Earlier [PR #48](https://github.com/MasynNay/Keystoria/pull/48) aligned Speed Lab gameplay text with all 15 themes and added rendered color-pair checks at phone and desktop sizes. [PR #47](https://github.com/MasynNay/Keystoria/pull/47) added screen-reader word/group cues. [PR #46](https://github.com/MasynNay/Keystoria/pull/46) preserved the Practice Compass live region and focus during accuracy-goal/history updates. [PR #45](https://github.com/MasynNay/Keystoria/pull/45) added native, caret-aware Back Word correction.

**Next engineering task:** Keep both the visible next-character cue and screen-reader target aligned with native caret movement during earlier-word/number-group corrections (unit tests plus Chromium mobile/desktop), then release only after green CI and Pages deployment. This remains an accessibility/mobile improvement, not proof of actual hardware-keyboard or screen-reader compatibility. Issues #3 and #11 stay open for physical iOS/Android and assistive-technology verification.

## Earlier shipped milestone — Practice Compass portable results (November 16, 2026)

The versioned **RESTORE EXPORT** flow shipped via [PR #28](https://github.com/MasynNay/Keystoria/pull/28) and [successful gated Pages deployment 43984376330](https://github.com/MasynNay/Keystoria/actions/runs/43984376330). It validates and sanitizes a maximum of 25 Speed Lab records from a JSON export (128 KB cap), confirms before overwriting history, preserves accuracy goals and typing focus, and has mobile/desktop browser regression tests. It is manual data portability, **not account sync**. Keep [issue #5](https://github.com/MasynNay/Keystoria/issues/5) open for user feedback and broader progression; physical phone picker behavior is not yet verified.

## Current November 16, 2026 milestone

**Published feature:** [Practice Compass in PR #27](https://github.com/MasynNay/Keystoria/pull/27), passing [Mobile QA](https://github.com/MasynNay/Keystoria/actions/runs/43981317208) and [gated GitHub Pages deployment](https://github.com/MasynNay/Keystoria/actions/runs/43981861050). Speed Lab offers local-only comparable session insights, accuracy goals, JSON export and confirmed history deletion, without replacing the native typing field. No remote storage was introduced; local history stays capped at 25.

**Other merged work:** [PR #26](https://github.com/MasynNay/Keystoria/pull/26) adds keyboard input at narrow desktop widths, and [PR #25](https://github.com/MasynNay/Keystoria/pull/25) proposes local-only co-op hosting and security gates in [COOP-HOSTING-DECISION.md](../docs/COOP-HOSTING-DECISION.md). Neither certifies real device accessibility nor hosts multiplayer.

**Next priorities:** Verify phone native keyboard prediction strip and full virtual-keyboard usability in [issue #11](https://github.com/MasynNay/Keystoria/issues/11); complete screen-reader and real zoom checks [#3](https://github.com/MasynNay/Keystoria/issues/3); obtain real feedback before expanding Practice Compass [#5](https://github.com/MasynNay/Keystoria/issues/5); review co-op threat model and security design before any public proof [#4](https://github.com/MasynNay/Keystoria/issues/4). All remain open. Keep the release honest: passing Chromium is not real iOS/Android QA.

## Previous Speed Lab mobile fixes — November 11, 2026

The user reported that Speed Lab was **unusable due to mobile lag**. [PR #23](https://github.com/MasynNay/Keystoria/pull/23) was merged, and [production GitHub Pages run 43148220125](https://github.com/MasynNay/Keystoria/actions/runs/43148220125) passed. A mobile-sized DOM window now renders no more than 220 characters from the full 700-word exercise, clock-only updates avoid redundant text/layout work, and the timer updates at 250ms. Full reference/scoring and desktop behavior are preserved; the new long-session browser QA passed.

**Subsequent user feedback:** The user confirmed the Speed Lab lag was **much better**. The remaining open question is whether native keyboard predictions actually appear and typing stays usable during longer sessions. Do not substitute Chromium emulation for device testing.

## Mobile keyboard usability follow-up

After [PR #23](https://github.com/MasynNay/Keystoria/pull/23), the user confirmed mobile Speed Lab performance was **much better**, but the native keyboard lacked suggestions and autocorrect. New native keyboard assist work enables those device features for phone word drills by default, with an exact-typing toggle and clearly separated score labels. This follow-up shipped in [PR #24](https://github.com/MasynNay/Keystoria/pull/24), passed six PR test suites, and [production Pages deployment 43150052557](https://github.com/MasynNay/Keystoria/actions/runs/43150052557) succeeded. **Real mobile keyboards are still not testable via Chromium automation.** Check the actual phone's keyboard settings and test the feature on iOS/Android, and keep issue #11 open.

## Practice Compass development history (now shipped)

A lightweight Practice Compass pilot was shipped in [PR #27](https://github.com/MasynNay/Keystoria/pull/27), with production Pages deployment verified. It offers progress summaries only for comparable Speed Lab records (same category/duration/input mode), an on-device 90/95/98% accuracy goal, manual JSON export and confirmation-protected local history deletion. Storage remains capped at 25. Do not close issue #5 until real user feedback is obtained.

## Historical November 11 checkpoint (preserved for provenance)

- All development PRs from tonight through [#22](https://github.com/MasynNay/Keystoria/pull/22) have been merged into `main`; **no open pull requests** were present at the checkpoint.
- Last verified gated Pages release before this documentation checkpoint: [GitHub Actions run 43146026599](https://github.com/MasynNay/Keystoria/actions/runs/43146026599), conclusion **success** for commit `150333b913b6ea6002b1d351a4e57164549606d6`. The browser regression and deploy jobs both passed.
- The subsequent `main` commit observed at checkpoint, `c0d87da1e3dbd73a54b82661c2ab9c482f090fa4`, only refreshed current README screenshot assets; it did **not** add unpublished application code.
- This handoff documentation update must itself pass the standard Pages release gate; verify the associated workflow before describing this documentation change as deployed. An automated screenshot refresh may advance `main` after deployment.
- Public GitHub Pages supports **Lyric Lab, Speed Lab and Field Academy**. The 24 authored story/co-op missions are **local-server functionality only**, not a public multiplayer service.

## Released work to preserve

- Browser release safety: Playwright gameplay checks, negative controls deliberately breaking the Play link/app loading, and a deploy job gated on passing tests. [Issue #1](https://github.com/MasynNay/Keystoria/issues/1) closed.
- Lyric Lab: bounded provider/video lookup, request cancellation, recovery from unavailable/blocked embeds and a silent practice option that keeps the lyric session. [Issue #2](https://github.com/MasynNay/Keystoria/issues/2) closed.
- Numpad and six workplace categories in Speed Lab, with isolated scoring checks.
- Mobile practice Phase 1 plus keyboard-visible navigation, dialog focus management, score announcements and reduce-motion behavior.
- Fifteen themes with automated foreground/surface contrast and CSS/JavaScript palette parity checks. **This is not a full WCAG or real-device certification.**
- Current documentation and screenshots in README, [changelog](CHANGELOG.md), [browser QA](../docs/QA.md), and [accessibility QA](../docs/ACCESSIBILITY-QA.md).

## Next session: work in this order

1. **Mobile typing and real-device evidence — [#11](https://github.com/MasynNay/Keystoria/issues/11).** Verify iPhone Safari and Android Chrome physical soft-keyboard behavior for all three browser modes. Check keyboard-open target visibility, portrait/landscape, safe areas, autocorrect/IME, focus continuity and touch actions. Browser emulation does not satisfy this acceptance criterion. With no hardware evidence yet, limit autonomous work to bounded, testable ergonomic fixes; keep the issue open.
2. **Finish the accessibility audit — [#3](https://github.com/MasynNay/Keystoria/issues/3).** Test actual NVDA/VoiceOver/TalkBack, visible focus, 200–400% zoom, contrast of *rendered components* across themes, and reduced-motion interactions. Add reproducible failures as regression tests; don't mark the overall audit complete based only on token contrast or Chromium.
3. **Decide on co-op deployment — [#4](https://github.com/MasynNay/Keystoria/issues/4).** Compare local-only, controlled demo and secure hosted backend. Document cost, WebSocket/WSS, origin and abuse controls, room limits/expiration, single-worker state, reconnect semantics and monitoring. **No public service launch** before a tested security design.
4. **Explore useful local practice progress — [#5](https://github.com/MasynNay/Keystoria/issues/5).** Design a bounded private-history dashboard with realistic goals, export/reset and optional suggestions. Get feedback before claiming a shipped feature.

For every next change, work from the fresh `main` SHA, use a feature branch and PR, keep local and `site/play/` editions aligned, run relevant automated checks, merge only on green CI, verify the gated production Pages deployment, and update the roadmap with evidence. Leave completed history intact.

## Repeatable verification

From the repository root, follow [docs/QA.md](../docs/QA.md) for dependencies and run `bash scripts/run-browser-qa.sh`. GitHub [Pages workflow](../.github/workflows/pages.yml) performs the authoritative predeployment browser gate. Treat live custom-domain/browser, software keyboard and external music-provider behaviors as **not independently verified** unless explicitly tested.

## Historic reference

The previous `v0.24` rebrand checkpoint is preserved in [DEV_JOURNAL_V024.md](docs/DEV_JOURNAL_V024.md). Its statements that nothing was publicly deployed are historical, **not** the current release status. Do not rename legacy `panic.*` browser storage keys without an explicit data migration.
