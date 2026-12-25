# Keystoria 1.0 — candidate 2

**Candidate only — not authorization to publish.**

This marker selects the main commit that merges it for an exact-revision validation pass. It triggers all nine automated release workflows without modifying game assets. The merge SHA, not this label or a moving branch name, identifies the candidate. Use its exact GitHub workflow results and unexpired source archive. If code changes, increment the candidate marker in a reviewed change and repeat validation. Do not reuse manual acceptance from an older revision.

## Web update and candidate scope

Candidate 2 follows candidate 1 (`407786b9108a600c14e6b8b8df5da16be2ff6ea0`). The portfolio now offers The Last Ferry and Rehearsal Studio as standalone web experiences. They are separate from the local campaign and its source distribution. The Pages deployment publishes the website only. All release evidence must be collected against the new merge commit.

## Candidate release notes (draft)

- 30 original illustrated story operations, 90 difficulty mastery slots, solo ECHO and local two-player co-op.
- Speed Lab and numeric typing, Lyric Lab including original demo and supported external-provider recovery, Field Academy, technical vocabulary, Incident Command, Virtual Shift Queue and Skills Passport.
- Guided Tactical Rehearsal: six untimed drills, optional hints and outcome comparisons, 64 decision sequences.
- Portable Player Backup: six supported data sections, explicit preview and confirmation, selective replacement and private local files.
- 15 visual themes, keyboard-focused UI, larger type, contrast and reduced-motion settings.
- Reproducible local source ZIP/TAR.GZ candidates with SHA-256 manifest and platform launchers.

## Installation and limitations

The hosted static edition supports browser practice; live story and co-op require a local Python/WebSocket server. Python 3.12 recommended; first launch requires dependency installation. The local server binds to loopback by default; do not expose it to the public internet. No native installers, full offline cold-start, hosted multiplayer, or certification are claimed. Browser storage is device/profile-specific. Backups are not cloud sync; close other tabs before restore and keep a private pre-restore copy. External lyric/music providers may be unavailable. Source archive checksums establish integrity, not publisher authenticity.

## Manual acceptance

All eight records remain pending until actually performed. Follow [manual acceptance](MANUAL-ACCEPTANCE.md) and [release evidence](RELEASE-EVIDENCE.md). Automated desktop/mobile viewport coverage is not physical mobile or screen-reader testing. No official release or version tag is created by this marker. Review exact-commit results and manual sign-off before publication.
