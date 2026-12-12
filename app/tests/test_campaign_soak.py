"""Deterministic engine release matrix: all authored missions, difficulty presets and decisions.

No network, sleeps, fake victories, or changes to mission content. A scripted
pair of fast, accurate operators completes real engine targets and uses every
tactical/field combination. This is a state-machine exercise, not human UX QA.
"""
import itertools
import unittest

from server.content import MISSIONS
from server.field_operations import FIELD_OPERATIONS
from server.game import DIFFICULTIES, GameEngine
from server.mechanics import WORLD_RULES
from server.objectives import STORY_PATHS


class Clock:
    def __init__(self):
        self.now = 100.0

    def __call__(self):
        return self.now

    def advance(self, seconds):
        self.now += seconds


class CampaignSoak(unittest.TestCase):
    def play(self, mission, difficulty, tactic, fields):
        clock = Clock()
        game = GameEngine(clock)
        room, host = game.create("OPERATOR ONE", mission)
        _, guest = game.join(room.code, "OPERATOR TWO")
        room.rng.seed(f"{mission}/{difficulty}/{tactic}/{fields}")
        game.change_difficulty(room, host, difficulty)
        game.start(room, host)
        game.ready(room, host)
        game.ready(room, guest)
        clock.advance(10.1)
        game.tick(room)
        game.launch(room, host)
        game.launch(room, guest)
        self.assertEqual("playing", room.phase)

        def tick(seconds=1.2):
            clock.advance(seconds)
            game.tick(room)
            self.assertEqual("playing", room.phase, room.finish_reason)

        def submit(player, target):
            self.assertIsNotNone(target)
            self.assertTrue(game.submit(room, player, target["id"], target["text"]))
            self.assertEqual(0, player.mistakes)

        for stage, hacker, defender in ((1, host, guest), (2, guest, host)):
            self.assertEqual(stage, room.stage)
            self.assertEqual("hacker", room.role_for(hacker.id))
            self.assertEqual("defender", room.role_for(defender.id))
            for index, phrase in enumerate(STORY_PATHS[mission][stage - 1]):
                tick()
                # Let the normal defender protect the team each turn. Waiting
                # for the next real threat avoids artificial meter resets.
                if room.threat_target:
                    submit(defender, room.threat_target.copy())
                target = room.hack_target.copy()
                self.assertEqual(phrase, target["text"])
                submit(hacker, target)
                self.assertEqual(index + 1, room.progress)
                if room.phase != "playing":
                    break
                # Stale packets must not count as a second correct answer.
                score = hacker.score
                self.assertFalse(game.submit(room, hacker, target["id"], target["text"]))
                self.assertEqual(score, hacker.score)
                if index == 0:
                    game.operate_field(room, hacker, fields[stage - 1])
                    self.assertEqual("playing", room.phase, room.finish_reason)
                    if stage == 2:
                        # Exercise real reconnect/pause logic in every run.
                        remaining = room.remaining
                        target_before = room.hack_target.copy()
                        game.disconnect(room, defender)
                        clock.advance(3)
                        game.tick(room)
                        self.assertEqual(remaining, room.remaining)
                        game.reconnect(room.code, defender.token)
                        self.assertIsNone(room.paused_since)
                        self.assertEqual(target_before, room.hack_target)
                if room.tactic_active:
                    game.choose_tactic(room, hacker, tactic)
                    clock.advance(.25)
                    submit(defender, room.threat_target.copy())
                    self.assertFalse(room.tactic_active)
                if room.crisis_active:
                    clock.advance(.25)
                    submit(defender, room.threat_target.copy())
                    self.assertFalse(room.crisis_active)
                if room.accusation_active:
                    game.accuse(room, hacker, MISSIONS[mission]["culprit"])
                    self.assertFalse(room.accusation_active)
            if stage == 1:
                self.assertEqual("switching", room.phase, room.finish_reason)
                clock.advance(4.4)
                game.tick(room)
                self.assertEqual("playing", room.phase)
        self.assertEqual("won", room.phase, room.finish_reason)
        self.assertTrue(room.tactic_triggered)
        self.assertTrue(room.crisis_triggered)
        self.assertEqual(2, len(room.field_history))
        self.assertEqual(list(fields), [room.field_actions[1], room.field_actions[2]])
        self.assertGreater(room.final_score, 0)
        self.assertIn(room.final_grade, ("S", "A", "B"))
        self.assertGreater(host.correct, 0)
        self.assertGreater(guest.correct, 0)
        for viewer in (host, guest):
            view = game.view(room, viewer)
            self.assertEqual(11, view["objectivesComplete"])
            self.assertNotIn("token", view)
            self.assertFalse(any("token" in player for player in view["players"]))

    def test_every_mission_difficulty_and_decision_combination(self):
        self.assertEqual(30, len(MISSIONS))
        completed = 0
        for mission in MISSIONS:
            options = [[option["id"] for option in act["options"]]
                       for act in FIELD_OPERATIONS[mission]]
            for difficulty, tactic, first, second in itertools.product(
                    DIFFICULTIES, WORLD_RULES[mission]["choices"], *options):
                with self.subTest(mission=mission, difficulty=difficulty, tactic=tactic,
                                  first=first, second=second):
                    self.play(mission, difficulty, tactic, (first, second))
                    completed += 1
        self.assertGreaterEqual(completed, 720)


    def test_solo_all_worlds_all_difficulties_and_tactics(self):
        completed = 0
        for mission, difficulty in itertools.product(MISSIONS, DIFFICULTIES):
            for tactic in WORLD_RULES[mission]["choices"]:
                with self.subTest(mission=mission, difficulty=difficulty, tactic=tactic):
                    clock = Clock()
                    game = GameEngine(clock)
                    room, human = game.create("SOLO", mission, solo=True)
                    bot = room.players[1]
                    room.rng.seed(f"solo/{mission}/{difficulty}/{tactic}")
                    game.change_difficulty(room, human, difficulty)
                    game.start(room, human)
                    game.ready(room, human)
                    clock.advance(10.1)
                    game.tick(room)
                    game.launch(room, human)
                    disconnected = False
                    for _ in range(1500):
                        if room.phase in ("won", "lost"):
                            break
                        clock.advance(.25)
                        game.tick(room)
                        if room.phase != "playing":
                            continue
                        role = room.role_for(human.id)
                        if room.stage == 2 and not disconnected:
                            remaining = room.remaining
                            game.disconnect(room, human)
                            clock.advance(5)
                            game.tick(room)
                            self.assertEqual(remaining, room.remaining)
                            game.reconnect(room.code, human.token)
                            disconnected = True
                        if role == "hacker" and room.tactic_active and room.tactic_choice is None:
                            game.choose_tactic(room, human, tactic)
                        else:
                            target = room.hack_target if role == "hacker" else room.threat_target
                            if target:
                                self.assertTrue(game.submit(room, human, target["id"], target["text"]))
                    self.assertEqual("won", room.phase, room.finish_reason)
                    self.assertTrue(room.tactic_triggered)
                    self.assertTrue(room.crisis_triggered)
                    self.assertTrue(disconnected)
                    self.assertEqual(0, human.mistakes)
                    self.assertGreater(bot.correct, 0)
                    self.assertEqual(bot.submitted_chars, bot.successful_chars)
                    self.assertEqual(11, game.view(room, human)["objectivesComplete"])
                    completed += 1
        self.assertGreaterEqual(completed, 180)

if __name__ == "__main__":
    unittest.main()
