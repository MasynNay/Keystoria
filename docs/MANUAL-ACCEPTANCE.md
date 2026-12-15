# Keystoria 1.0 manual acceptance runbook (candidate only)

Use a fixed main revision and a verified candidate artifact from that revision. Review the SHA-256 sums before extracting. Do not test in your everyday browser profile: use a separate disposable profile and fictional player names. Never overwrite real progress or expose room credentials. Record only observations actually made, not inferred from CI. See [release evidence](RELEASE-EVIDENCE.md).

| Check | Actions | Acceptance |
| --- | --- | --- |
| Windows | Extract ZIP to a folder containing spaces; launch run_windows.bat; allow dependencies to install; open local page; play a solo operation; stop and restart | Browser loads; server remains local; no unexpected console errors; progress survives restart |
| macOS | Extract TAR.GZ; launch run_mac.command; open localhost; complete a solo operation; stop with Control+C, restart | Browser opens or printed URL works; no orphan server; progress survives |
| Linux | Extract TAR.GZ; use bash run_linux.sh; start second copy on same port; stop original; restart | Conflict reported, first server still works; no root needed; port freed after shutdown |
| Physical mobile | Open hosted practice page on real iOS/Android device; run Speed/Numpad, Academy and Lyric demo; reopen keyboard and rotate screen; use rehearsal hints | No blocked inputs, hidden active word or unrecoverable scroll; document any latency or dropped characters |
| Accessibility | Use keyboard only; test real screen reader announcements for errors, confirmation, navigation and typing feedback; enable larger type, high contrast and reduced motion | All controls reachable, focus visible, statuses announced, no essential action requires color or mouse |
| Backup | In disposable profile create sample campaign, Academy, Speed, Lyric and optional Passport data; export; import in fresh profile; deselect Passport then explicitly restore it; compare re-export; test bad file and stale preview | Six supported sections transfer; excluded keys and consent preserved; invalid or stale file cannot overwrite data |
| Story/co-op | Local server only; play solo and two-human representative operations; disconnect during briefing, active play and role switch, reconnect within grace; verify terminal timeout | Role, timer and progress recover within grace; no stale action accepted; after timeout no resurrection |
| Release notes | Review candidate version, exact commit, installation, local-only security model, checksums and known limitations | No unsupported claims, no public co-op deployment, no native installer/offline cold-start claim |

## Record evidence

Generate the blank revision-bound manual template with the readiness CLI. For each check record passed/failed/pending, UTC date, device or OS/browser version, and concrete observations. If an environment is unavailable, leave pending. Screenshots are optional and must be scrubbed of personal details. Repeat any failed gate on the fixed revision. Do not transfer an attestation to another revision.

Automated Chromium profiles do not establish actual mobile hardware, real assistive technology, or human launcher UX. The new six-section browser transfer regression is complementary evidence, not a substitute for manual sign-off.
