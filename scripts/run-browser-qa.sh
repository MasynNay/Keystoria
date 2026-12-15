#!/usr/bin/env bash
# Run the same browser checks as the Pages gate against the checked-out site.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 -m http.server 8765 --bind 127.0.0.1 --directory site >/tmp/keystoria-local-qa.log 2>&1 &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true' EXIT
for attempt in $(seq 1 20); do
 if curl --fail --silent http://127.0.0.1:8765/ >/dev/null; then break; fi
 if ! kill -0 "$server_pid" 2>/dev/null; then echo "QA server failed to start. Is port 8765 already in use?" >&2; exit 1; fi
 sleep 0.25
done
curl --fail --silent --show-error http://127.0.0.1:8765/ >/dev/null
node scripts/test-release-browser.mjs
node scripts/test-release-negative.mjs
node --test app/tests/test_incident_command.mjs
node scripts/test-incident-browser.mjs
node --test app/tests/test_shift_queue.mjs
node scripts/test-shift-browser.mjs
node --test app/tests/test_skills_passport.mjs
node scripts/test-passport-browser.mjs
node --test app/tests/test_player_backup.mjs
node scripts/test-player-backup-browser.mjs
node --test scripts/test-backup-transfer-fixture.mjs
node scripts/test-backup-transfer-browser.mjs
node --test app/tests/test_tactical_rehearsal.mjs
node scripts/test-tactical-rehearsal-browser.mjs
node scripts/test-vocabulary-browser.mjs
node scripts/test-lyric-recovery.mjs
node scripts/test-lyric-tick-compositor.mjs
node scripts/test-lyric-idle-scheduler.mjs
node scripts/test-lyric-history-browser.mjs
node scripts/test-dialog-keyboard.mjs
node scripts/test-navigation-accessibility.mjs
# Keep modal isolation in the local browser QA sequence.
node scripts/test-mobile-viewport-recovery.mjs
node scripts/test-mobile-compositor.mjs
node scripts/test-academy-focus.mjs
node scripts/test-practice-composition.mjs
node scripts/test-speed-mobile-performance.mjs
node scripts/test-speed-idle-ticks.mjs
node scripts/test-speed-caret-bursts.mjs
node scripts/test-performance-check.mjs
node scripts/test-typing-dom-performance.mjs
node scripts/test-speed-interruption.mjs
node scripts/test-speed-keyboard-assist.mjs
node scripts/test-speed-insights-browser.mjs
node scripts/test-speed-history-restore.mjs
echo "PASS: Keystoria local browser QA completed."
