# Keystoria 1.0 release evidence checklist

This checklist is intentionally not a certificate of completion. Record the exact commit, runner/device, date and evidence link for each gate. A skipped or unavailable environment is **not verified**.

| Gate | Evidence required | State at introduction |
| --- | --- | --- |
| 30 missions / 90 mastery slots | Exact-commit registry and scene integrity tests | Automated |
| All-world co-op | Full deterministic tactical/field/difficulty matrix | Automated |
| All-world solo | ECHO matrix across all worlds, difficulties and tactics | Added; pending CI |
| Local network security | Origin, ownership, reconnect, rate limit and private snapshot tests | Automated |
| Portable backup | Round trip, selective restore, storage fault injection and browser UI | Automated |
| Browser practice | Desktop/mobile typing, themes, lyric recovery, training; core practice with external services blocked | Automated; exact-commit CI required |
| Guided rehearsal | All 64 choice sequences, keyboard navigation, hints, no storage changes | Added; exact-commit browser CI required |
| Clean install | Linux, macOS 15, Windows Python 3.12, real process + assets + WebSocket | Added; pending CI |
| Docker | Build and loopback-published HTTP smoke | Added; pending CI |
| Real device | Physical phone typing and touch/keyboard interactions | Manual |
| Accessibility | Keyboard-only, screen reader, large text, reduced motion and contrast | Manual |
| Distribution | Extract source archive; run actual launchers; clean shutdown and port conflict | Manual |
| Release | Release notes, checksums if archives distributed, known limitations, exact tested revision | Pending |

## Manual acceptance

- Windows: clean extracted directory, double-click batch launcher, play a solo mission, stop server, relaunch with preserved progress.
- macOS: run command launcher from an extracted directory with spaces; verify browser and stop behavior.
- Linux: run shell launcher as an ordinary user with Python/venv installed, verify loopback access, port conflict and shutdown.
- Mobile: record device/browser, typing mode, visible focus, keyboard reopening and scrolling, 390px-equivalent layout, and any latency or dropped-input observations.
- Accessibility: navigate all practice modes and backup selection/confirmation with keyboard alone; verify announcements with a real screen reader; test reduced motion and larger type across available themes.
- Backup: export a private test file; restore to a clean profile; verify career/mastery, Academy, Speed, Lyric, Passport and settings; verify deselected records remain unchanged.
- Story: complete representative solo and two-human operations; reconnect during briefing, play and role switch; verify no hosted multiplayer claim in static edition.

No personal data or credentials should appear in screenshots, logs or public evidence. Do not promote 1.0 solely because the content target is complete.

## Verified installation evidence (PR #148)

- Commit `6e570bc42aeb76aece6d31520295a1b2e6a14ede`: [clean installation run 49451987730](https://github.com/MasynNay/Keystoria/actions/runs/49451987730) passed all four jobs: Ubuntu 24.04, macOS 15, Windows 2022 and Docker. Prior macOS 14 jobs were cancelled before execution; they are not evidence of installation compatibility. This is automated clean-install evidence, not a manual double-click test.
- The guided circuit branch extends the runtime asset smoke and verifies all browser practice modes under an external-service block. These changes require their own exact-commit results.

## Candidate packaging gate

`python scripts/package-release.py --out candidate` builds deterministic ZIP and tar.gz local source candidates from a named committed tree, not untracked files or working-directory modifications. A SHA-256 file manifest and archive checksums identify exact content. CI checks byte reproducibility, permissions and archive equivalence, then checks archive and per-file checksums and runs the actual local server from the extracted TAR on Linux/macOS and ZIP on Windows, in a directory containing spaces. Artifacts are candidates, not verified until every matrix job passes. Candidate artifacts are retained for review only; no GitHub Release is published. Python and dependencies are required; archives are not native installers. Manual launcher and accessibility acceptance remain required for 1.0.

## Guided rehearsal verification

- [PR #149](https://github.com/MasynNay/Keystoria/pull/149), head `fb8cdcf26c74ea3392dc986ee7a0e9bb7fa52456`: all six validation workflows succeeded, including [the full browser gate](https://github.com/MasynNay/Keystoria/actions/runs/49590621244). Merged as `fc67e452ea74b22cc0712c534830df827d58c798`; exact merged production checks remain separate.
- [PR #150 initial candidate workflow](https://github.com/MasynNay/Keystoria/actions/runs/49591507408): reproducible archive build and Windows/Linux extracted installs passed; macOS job cancelled. No pass inferred for a cancelled job.

The candidate smoke now invokes the actual platform launchers twice with a freshly prepared environment, external package indexes disabled after dependency setup, checks real HTTP/WebSocket behavior, requires a second launch on the occupied port to fail without affecting the first server, and verifies the test server stops. Browser opening is suppressed in CI. This is automated warm-start/restart verification, not a manual double-click or clean first-launch UX test.

## Verified packaging milestone

[PR #150](https://github.com/MasynNay/Keystoria/pull/150), head `724d38ddacf3ffebc9f27ef3f2988b8a2f0919bb`, passed all four workflows, including [all three extracted launcher jobs](https://github.com/MasynNay/Keystoria/actions/runs/49601331503). Merged as `cd4da670de69a0f3d99f1505a353c9cb30deacf0`. PR validation is not a substitute for exact main-revision evidence.

## Exact-revision readiness report

Choose a fixed main commit, not the moving branch name. The read-only evaluator expects GitHub Actions workflow and artifact JSON plus optional manually recorded acceptance. For example, from a repository checkout with an authenticated GitHub CLI:

```bash
SHA=$(git rev-parse HEAD)
gh api --paginate "repos/MasynNay/Keystoria/actions/runs?head_sha=$SHA&per_page=100" --jq '.workflow_runs[]' | jq -s . > runs.json
gh api --paginate "repos/MasynNay/Keystoria/actions/artifacts?per_page=100" --jq '.artifacts[]' | jq -s . > artifacts.json
node scripts/check-release-readiness.mjs --commit "$SHA" --template --out manual.json
node scripts/check-release-readiness.mjs --commit "$SHA" --runs runs.json --artifacts artifacts.json --manual manual.json --out readiness.md
```

Run the template command only once per revision. Complete each record only after doing the actual manual test: set status to passed or failed, record UTC date (YYYY-MM-DD), device/OS/browser/environment and concise observations. Never put credentials or personal records in the notes. Keep the evidence files local or in an explicitly reviewed release evidence store. The CLI refuses to overwrite existing output files. Exit 0 means all evidence is recorded, 1 means gates remain open, 2 means input/output error. This does not authorize or publish a release. Missing workflow results may be collected using the existing workflow_dispatch triggers on the intended main revision; do not use a newer SHA as a substitute. Artifact expiry must be checked again immediately before distribution. Checksums establish integrity, not publisher authenticity. Manual attestations are not proof that a test actually occurred.

A maintainer can also run the **Review Release Readiness** workflow with the fixed SHA. It retrieves current GitHub evidence with read-only permissions and retains a review report and blank manual template. It intentionally never supplies manual passes. A successful report-generation job is not a successful release gate; the report itself shows the missing evidence. The local CLI evaluates supplied records rather than independently authenticating them; use current API responses and actual manual observations, not edited success claims.

## Backup startup regression

PR #151 browser run 49608309210 timed out waiting for a backup download. The backup page previously rendered interactive controls before the module attached handlers. It now renders all action controls disabled, enables them after initialization, and enables confirmation only after successful validation. Browser regression deliberately delays the entry module, checks that controls remain disabled, releases the module, waits for readiness, and inspects the actual downloaded JSON. Both editions are byte-identical; the Pages gate checks that parity. The regression requires new CI results; earlier passes do not prove the corrected revision.

## Consolidated candidate validation

Both [PR #151](https://github.com/MasynNay/Keystoria/pull/151) and [PR #152](https://github.com/MasynNay/Keystoria/pull/152) passed all six PR workflows, including the full cross-profile backup regression. The latter merged as `57b4610295d6812611976e7bef5ebf5e3bbcd8bb`. This is historical PR evidence only. The [candidate marker](RELEASE-CANDIDATE.md) triggers all nine required workflows on the main revision that changes it; all results must refer to that fixed SHA. Update the marker for a new candidate rather than collecting different SHA results. The marker never publishes a release, and manual tests remain required. Existing specialist feature-branch triggers are retained for their relevant source paths.
