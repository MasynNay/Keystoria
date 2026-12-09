# Incident Command pilot — December 8, 2026

Development branch, not released. Six fictional cases, three evidence-led stages per case, eighteen decisions with corrective feedback, explicit progression, first-attempt debrief and retry. No timer, command execution, real incident data, new storage or score integration. Standalone page uses existing appearance preferences without writing them. Both editions link from the home screen. Unit tests cover all correct and incorrect options; browser regression covers six cases at 390 and 1440 widths, keyboard focus, no storage changes, reload and overflow. Physical mobile and assistive technology acceptance remain open.

Future roadmap proposals: (1) evidence board with optional simulated artifacts, (2) alternate safe recovery routes and branching consequences, (3) a team incident handoff exercise using local-only role simulation, (4) spaced concept review separate from typing scores, (5) an accessible authoring schema with provenance and deterministic validation. Start with usability feedback and safety review before adding state, networking or persistence. No claims of real incident competence or certification.

## Evidence Board and integration — December 8, 2026

PR #135 merged as 59aedcb after six passing checks. PR #136 reconciled against that main tree. The Evidence Board introduces 36 fictional artifacts across 18 stages. Optional exploration is tracked separately from decision accuracy, session-only. No real logs, input collection, network or storage writes. Added bounds, duplicate review, stage isolation, terminal-state, keyboard and debrief regressions. Combined CI pending.

Future candidates: branching evidence, incident timeline reconstruction, shift handoff checklist, explicit printable debrief export, and a competency matrix with no certification claims. Validate every safe route; never connect simulated actions to real systems.
