# Keystoria — temporary pause point

**Checkpoint:** December 27, 2026 (America/Denver)  
**Repository:** [MasynNay/Keystoria](https://github.com/MasynNay/Keystoria)  
**Stabilization baseline:** [`c543158`](https://github.com/MasynNay/Keystoria/commit/c54315823eb2179c5d8dbac4249af2745a82401f) (built from reviewed main revision `407786b`)  
**Website:** <https://keystoria.masynnay.com/>  
**Playable browser edition:** <https://keystoria.masynnay.com/play/>

This is the authoritative handoff for the temporary development break. The project is intentionally being paused at a stable, documented point rather than expanded with another feature. Older entries in `docs/ROADMAP.md` and `app/CONTINUE_HERE.md` are preserved as history; use this document first when work resumes.

At this boundary, the nine required automated candidate gates passed on the recorded main revision, but the candidate archive has expired and all eight manual acceptance records remain pending. There is no stable 1.0 tag or release. Open PR [#154](https://github.com/MasynNay/Keystoria/pull/154) (The Last Ferry and Rehearsal Studio) is separate, unmerged work and is deliberately parked while the project is paused.

## What is in a good stopping state

- The public portfolio and browser edition are established and linked from the README.
- The browser edition includes Lyric Lab, Speed Lab, Field Academy, Tactical Rehearsal, Portable Player Backup, Skills Passport, Incident Command, Virtual Shift Queue and the other shipped practice experiences described in the feature list.
- The local application contains the cooperative story campaign, ECHO solo support, local co-op rooms, launcher scripts and the Python/WebSocket server.
- The repository has a broad automated test and release-gate system covering pages, engine/security, clean installation, packaging, mobile typing, themes, lyric recovery, numpad and vocabulary.
- The project has a clear release-readiness evaluator and manual-acceptance format. Passing browser automation is not being treated as proof of physical-device or assistive-technology compatibility.

## Verification completed for this pause

On the checkpoint checkout, the local source health check passed:

```text
cd app
make check
```

That check compiled the Python server and passed Node syntax checks across the application modules. The complete `make test` target also passed locally: 156 Python tests and 302 Node tests. These local results do **not** replace the GitHub Actions release gates, a clean-install run, physical-device testing or manual accessibility review.

## Known limits to keep honest

- The hosted site is a static/browser practice edition. Do not describe it as hosted multiplayer.
- Story co-op remains local-only until the security, cost, operations and abuse-control design is deliberately reviewed.
- Real iPhone Safari and Android Chrome keyboard behavior is still unverified; Chromium emulation is not equivalent. Keep issues [#11](https://github.com/MasynNay/Keystoria/issues/11) and [#82](https://github.com/MasynNay/Keystoria/issues/82) open until device evidence exists.
- Screen-reader, keyboard-only, zoom, reduced-motion and rendered-contrast review still needs human verification. Keep [#3](https://github.com/MasynNay/Keystoria/issues/3) open.
- Do not call a 1.0 release complete until the exact-revision automated gates, candidate artifact and manual acceptance records all agree on one commit.

## Resume plan, in order

### 1. Re-establish the exact starting point

1. Start from a fresh branch based on current `main`.
2. Read this file, `docs/ROADMAP.md`, `docs/QA.md`, `docs/ACCESSIBILITY-QA.md` and `docs/RELEASE-CANDIDATE.md`.
3. Run `cd app && make check`, then the focused tests for any area that is about to change.
4. Check GitHub Actions on the exact commit before relying on old evidence; never copy a prior run to a new revision.

### 2. Finish evidence before adding scope

1. Complete the release-readiness workflow set and retain the candidate archive produced by the exact passing packaging run.
2. Record the manual acceptance matrix for Windows, macOS, Linux, mobile, accessibility, backup, story play and release notes.
3. Fix only reproducible failures. Keep a known-limit entry when a device or environment is unavailable.

### 3. Do the human verification that automation cannot do

- iPhone Safari and Android Chrome: keyboard opening/reopening, focus continuity, scrolling, safe areas, autocorrect/IME, portrait/landscape and long-session typing.
- Keyboard-only and screen-reader review, including VoiceOver/TalkBack/NVDA where available, visible focus, 200–400% zoom and reduced motion.
- Double-click launcher behavior, port-conflict handling, clean shutdown and restart on each supported desktop operating system.
- Solo campaign and representative local co-op play, including reconnect during briefing, active play and role changes.

### 4. Only then decide what comes after 1.0

Use player feedback to choose among the existing proposals: a bounded local progression view, a spoiler-safe field journal, replayable accessible practice, a validated scenario-authoring sandbox, or a carefully reviewed co-op hosting path. These are options, not commitments. Preserve existing artwork, save compatibility, local-only privacy and the separation between practice and professional certification.

## Do-not-do list during the pause

- Do not start another large expedition, theme expansion or persistence system just to keep the project moving.
- Do not deploy a public WebSocket/co-op service without a written threat model, origin policy, room limits, expiration, monitoring and cost decision.
- Do not rename legacy storage keys or change backup schemas without an explicit migration plan.
- Do not claim “mobile ready,” “accessible,” “certified,” or “stable 1.0” from automated browser results alone.
- Do not resume PR #154 by default; first decide whether its standalone story/editor scope belongs in the next milestone and rerun its cancelled macOS installation check if it is revived.

## First small task when returning

Open the live browser edition, run the local `make check`, inspect the current GitHub Actions summary and choose **one** unresolved acceptance item. Record the result in the release evidence or the relevant issue before writing new feature code.
