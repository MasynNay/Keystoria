# Keystoria 1.0 release evidence checklist

This checklist is intentionally not a certificate of completion. Record the exact commit, runner/device, date and evidence link for each gate. A skipped or unavailable environment is **not verified**.

| Gate | Evidence required | State at introduction |
| --- | --- | --- |
| 30 missions / 90 mastery slots | Exact-commit registry and scene integrity tests | Automated |
| All-world co-op | Full deterministic tactical/field/difficulty matrix | Automated |
| All-world solo | ECHO matrix across all worlds, difficulties and tactics | Added; pending CI |
| Local network security | Origin, ownership, reconnect, rate limit and private snapshot tests | Automated |
| Portable backup | Round trip, selective restore, storage fault injection and browser UI | Automated |
| Browser practice | Desktop/mobile typing, themes, lyric recovery, training | Automated |
| Clean install | Linux, macOS, Windows Python 3.12, real process + assets + WebSocket | Added; pending CI |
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

## Candidate packaging gate

`python scripts/package-release.py --out candidate` builds deterministic ZIP and tar.gz local source candidates from a named committed tree, not untracked files or working-directory modifications. A SHA-256 file manifest and archive checksums identify exact content. CI checks byte reproducibility, permissions and archive equivalence, then checks archive and per-file checksums and runs the actual local server from the extracted TAR on Linux/macOS and ZIP on Windows, in a directory containing spaces. Artifacts are candidates, not verified until every matrix job passes. Candidate artifacts are retained for review only; no GitHub Release is published. Python and dependencies are required; archives are not native installers. Manual launcher and accessibility acceptance remain required for 1.0.
