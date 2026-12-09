# Incident Command pilot — December 8, 2026

Development branch, not released. Six fictional cases, three evidence-led stages per case, eighteen decisions with corrective feedback, explicit progression, first-attempt debrief and retry. No timer, command execution, real incident data, new storage or score integration. Standalone page uses existing appearance preferences without writing them. Both editions link from the home screen. Unit tests cover all correct and incorrect options; browser regression covers six cases at 390 and 1440 widths, keyboard focus, no storage changes, reload and overflow. Physical mobile and assistive technology acceptance remain open.

Future roadmap proposals: (1) evidence board with optional simulated artifacts, (2) alternate safe recovery routes and branching consequences, (3) a team incident handoff exercise using local-only role simulation, (4) spaced concept review separate from typing scores, (5) an accessible authoring schema with provenance and deterministic validation. Start with usability feedback and safety review before adding state, networking or persistence. No claims of real incident competence or certification.

## Evidence Board and integration — December 8, 2026

PR #135 merged as 59aedcb after six passing checks. PR #136 reconciled against that main tree. The Evidence Board introduces 36 fictional artifacts across 18 stages. Optional exploration is tracked separately from decision accuracy, session-only. No real logs, input collection, network or storage writes. Added bounds, duplicate review, stage isolation, terminal-state, keyboard and debrief regressions. Combined CI pending.

Future candidates: branching evidence, incident timeline reconstruction, shift handoff checklist, explicit printable debrief export, and a competency matrix with no certification claims. Validate every safe route; never connect simulated actions to real systems.

## Timeline reconstruction and private debrief — December 8, 2026

PR #136 merged as 01e6f79 after all five PR workflows passed. New development adds six optional four-event chronological exercises, 24 authored events, explicit recovery feedback, independent mistake counts and reset. A user-triggered plain-text debrief export contains only authored case material and session decision/evidence/timeline outcomes; no account data, timestamps, real logs or extra storage. Unit and browser coverage checks all scenarios, ordering, incorrect placement, reset, download contents, decision-score isolation and storage stability. Exact-head CI pending.

Future candidates: multi-route incidents with independently validated safe branches; a virtual shift queue with prioritization and accessibility-friendly untimed mode; a printable role-based practice portfolio; a scenario editor with versioned schema and deterministic validation; a local onboarding tutorial and keyboard navigation walkthrough. Avoid global rankings, real device execution, or mandatory tracking. Physical device and assistive-technology review remain required.

## Virtual Shift Queue (development)

Three original shifts, 12 fictional tickets, explicit priority rubric with ties, four routing teams, corrective feedback, independent priority/routing mistakes and session-only handoff. A simplified practice convention, not an actual SLA. Both editions link from Incident Command; new unit and Chromium regressions cover wrong priority, routing, ties, keyboard focus, completion and no storage changes. Full CI pending.

Future: incoming-ticket waves without a mandatory timer; shift handoff quality rubric with authored options; escalation dependencies and multi-team coordination; optional private skills record with reset/export; accessibility-first keyboard-only practice. Preserve original campaign artwork and separate typing scores. Require deterministic safe paths and no real device execution.

## Advanced shifts: dynamic arrivals and coordination (development)

PR #138 merged after four passing workflows. Advanced mode preserves classic shifts and introduces two deterministic ticket arrivals per shift (six new authored tickets), re-prioritization, lead/support team coordination, independent coordination errors, and full six-ticket handoff. No wall-clock timer or storage. Tests cover future-ticket rejection, valid ties, lead locking, wrong support, reset, completion and both editions. Exact-head CI pending.

Next proposals: an authored handoff-quality challenge (facts, ownership, next action); dependency graph with explicit blocked tickets and safe escalation; optional opt-in local skills passport with versioned schema and deletion/export; guided practice across Speed Lab and Field Academy; campaign expedition 26 with original art and accessibility/performance gates. Do not conflate training outcomes with professional certification.

## Skills Passport (development)

Advanced Shift Queue merged as 64acd6b after three successful checks. New standalone passport shows read-only existing Academy, Speed, Lyric and Story counts; optional explicitly saved Incident Command and Shift Queue records (latest per exercise, 12 max). Explicit enable/save, versioned allowlisted schema, bounded data, no identity or timestamps, no combined rank, export and clear/disable. Clearing leaves existing mode history intact. No background recording or import. Both editions share the implementation. Exact-head CI pending.

Future proposals: optional competency maps with explainable prerequisites and separate mode metrics; curated interleaved review decks; a scenario authoring validator; an offline-first accessibility walkthrough; Expedition 26 original mission with deterministic win/loss and reduced-motion checks. Prioritize user testing and mobile latency before expanding persistent data. No claims of certification.
