"""State-machine tests: no network or browser dependency required."""
import unittest

from server.game import GameEngine, GameError, MISSION_SECONDS, RECONNECT_GRACE
from server.mechanics import WORLD_RULES


class FakeTime:
    def __init__(self):
        self.value = 100.0
    def __call__(self):
        return self.value
    def step(self, seconds):
        self.value += seconds


class EngineTests(unittest.TestCase):
    def setUp(self):
        self.clock = FakeTime()
        self.game = GameEngine(self.clock)
        self.room, self.host = self.game.create("CAPTAIN", "station")
        self.room, self.guest = self.game.join(self.room.code.lower(), "GHOST")

    def launch(self):
        self.game.start(self.room, self.host)
        self.game.ready(self.room, self.host)
        self.game.ready(self.room, self.guest)
        self.clock.step(10.1)
        self.game.tick(self.room)
        self.game.launch(self.room, self.host)
        self.game.launch(self.room, self.guest)

    def resolve_tactic(self, room=None, hacker=None, defender=None):
        room = room or self.room
        if not room.tactic_active:
            return
        hacker = hacker or self.host
        defender = defender or self.guest
        first_choice = next(iter(WORLD_RULES[room.mission]["choices"]))
        self.game.choose_tactic(room, hacker, first_choice)
        if defender.is_bot:
            self.game._bot_action(room, self.clock())
        else:
            task = room.threat_target.copy()
            self.game.submit(room, defender, task["id"], task["text"])

    def test_rift_lanterns_authoritative_content(self):
        from server.content import MISSIONS, PUBLIC_MISSIONS
        from server.objectives import STORY_PATHS, step_description
        from server.field_operations import FIELD_OPERATIONS
        from server.mechanics import public_world, is_failure
        key = "rift_lanterns"
        self.room, self.host = self.game.create("CARTOGRAPHER", key)
        self.room, self.guest = self.game.join(self.room.code, "WARDEN")
        self.assertEqual([5, 6], [len(act) for act in STORY_PATHS[key]])
        for phrase in MISSIONS[key]["commands"] + MISSIONS[key]["defense"]:
            self.assertTrue(step_description(key, phrase))
        self.assertEqual(2, len(FIELD_OPERATIONS[key]))
        self.assertEqual("RIFT INSTABILITY", public_world(key)["label"])
        self.assertTrue(is_failure(key, 100))
        self.assertNotIn("commands", PUBLIC_MISSIONS[key])
        self.launch()
        self.assertEqual(23, self.room.ambient)
        task = self.room.hack_target.copy()
        self.game.submit(self.room, self.host, task["id"], task["text"])
        self.assertEqual(1, self.room.progress)
        self.assertEqual(31, self.room.ambient)

    def test_rift_full_coop_playthrough_all_difficulties(self):
        from server.game import DIFFICULTIES
        for difficulty in DIFFICULTIES:
            with self.subTest(difficulty=difficulty):
                self.clock = FakeTime()
                self.game = GameEngine(self.clock)
                self.room, self.host = self.game.create("CARTOGRAPHER", "rift_lanterns")
                self.room, self.guest = self.game.join(self.room.code, "WARDEN")
                self.game.change_difficulty(self.room, self.host, difficulty)
                self.launch()
                room = self.room
                self.assertEqual(DIFFICULTIES[difficulty]["seconds"], room.remaining)
                with self.assertRaises(GameError):
                    self.game.operate_field(room, self.host, "lens")
                for stage, hacker, defender, goal, field in (
                    (1, self.host, self.guest, 5, "lens"),
                    (2, self.guest, self.host, 6, "brace"),
                ):
                    self.assertEqual(stage, room.stage)
                    self.assertEqual("hacker", room.role_for(hacker.id))
                    self.assertEqual("defender", room.role_for(defender.id))
                    for idx in range(goal):
                        self.clock.step(.25)
                        if room.crisis_active:
                            target = room.threat_target.copy()
                            self.assertEqual("anchor the rescue crossing", target["text"])
                            self.assertTrue(self.game.submit(room, defender, target["id"], target["text"]))
                            self.assertFalse(room.crisis_active)
                        target = room.hack_target.copy()
                        self.assertTrue(self.game.submit(room, hacker, target["id"], target["text"]))
                        self.assertEqual(idx + 1, room.progress)
                        if idx == 0:
                            self.game.operate_field(room, hacker, field)
                            with self.assertRaises(GameError):
                                self.game.operate_field(room, defender, field)
                        if room.tactic_active:
                            with self.assertRaises(GameError):
                                self.game.choose_tactic(room, defender, "anchor")
                            self.game.choose_tactic(room, hacker, "anchor")
                            target = room.threat_target.copy()
                            self.assertEqual("anchor the fractured gate", target["text"])
                            self.assertTrue(self.game.submit(room, defender, target["id"], target["text"]))
                            self.assertFalse(room.tactic_active)
                    if stage == 1:
                        self.assertEqual("switching", room.phase)
                        self.clock.step(5)
                        self.game.tick(room)
                self.assertEqual("won", room.phase)
                self.assertTrue(room.tactic_triggered)
                self.assertTrue(room.crisis_triggered)
                self.assertEqual(2, len(room.field_history))
                self.assertGreater(room.final_score, 0)
                self.assertIn(room.final_grade, ("S", "A", "B"))
                public = self.game.view(room, self.host)
                self.assertEqual(11, public["objectivesComplete"])
                self.assertNotIn("token", public)
                self.assertFalse(any("token" in p for p in public["players"]))

    def test_rift_solo_bot_completes_both_roles(self):
        room, human = self.game.create("SOLO", "rift_lanterns", solo=True)
        self.game.change_difficulty(room, human, "story")
        self.game.start(room, human)
        self.game.ready(room, human)
        self.clock.step(10.1)
        self.game.tick(room)
        self.game.launch(room, human)
        for _ in range(160):
            if room.phase in ("won", "lost"):
                break
            self.clock.step(.5)
            self.game.tick(room)
            if room.phase != "playing":
                continue
            if room.role_for(human.id) == "hacker":
                if room.tactic_active and room.tactic_choice is None:
                    self.game.choose_tactic(room, human, "anchor")
                elif room.hack_target:
                    target = room.hack_target.copy()
                    self.assertTrue(self.game.submit(room, human, target["id"], target["text"]))
            elif room.threat_target:
                target = room.threat_target.copy()
                self.assertTrue(self.game.submit(room, human, target["id"], target["text"]))
        self.assertEqual("won", room.phase)
        self.assertTrue(room.tactic_triggered)
        self.assertTrue(room.crisis_triggered)

    def test_rift_timeout_and_world_failure(self):
        for failure in ("clock", "meter"):
            with self.subTest(failure=failure):
                self.clock = FakeTime()
                self.game = GameEngine(self.clock)
                self.room, self.host = self.game.create("CARTOGRAPHER", "rift_lanterns")
                self.room, self.guest = self.game.join(self.room.code, "WARDEN")
                self.launch()
                if failure == "clock":
                    self.clock.step(300)
                    self.game.tick(self.room)
                    self.assertIn("clock", self.room.finish_reason.lower())
                else:
                    # Let real threats expire; wait for each replacement.
                    for _ in range(8):
                        if self.room.phase == "lost":
                            break
                        self.clock.step(20)
                        self.game.tick(self.room)
                        self.clock.step(2)
                        self.game.tick(self.room)
                    self.assertEqual(100, self.room.ambient)
                    self.assertIn("crossing", self.room.finish_reason.lower())
                self.assertEqual("lost", self.room.phase)
                self.assertEqual("F", self.room.final_grade)

    def test_tidal_lanterns_authoritative_content(self):
        from server.content import MISSIONS, PUBLIC_MISSIONS
        from server.objectives import STORY_PATHS, step_description
        from server.field_operations import FIELD_OPERATIONS
        from server.mechanics import public_world, is_failure
        key = "tide_archive"
        self.room, self.host = self.game.create("ARCHIVIST", key)
        self.room, self.guest = self.game.join(self.room.code, "DIVER")
        self.assertEqual([5, 6], [len(act) for act in STORY_PATHS[key]])
        for phrase in MISSIONS[key]["commands"] + MISSIONS[key]["defense"]:
            self.assertTrue(step_description(key, phrase))
        self.assertEqual(2, len(FIELD_OPERATIONS[key]))
        self.assertEqual("WATER PRESSURE", public_world(key)["label"])
        self.assertTrue(is_failure(key, 100))
        self.assertNotIn("commands", PUBLIC_MISSIONS[key])
        self.launch()
        self.assertEqual(23, self.room.ambient)
        task = self.room.hack_target.copy()
        self.game.submit(self.room, self.host, task["id"], task["text"])
        self.assertEqual(1, self.room.progress)
        self.assertEqual(31, self.room.ambient)

    def test_tidal_full_coop_playthrough_all_difficulties(self):
        from server.game import DIFFICULTIES
        for difficulty in DIFFICULTIES:
            with self.subTest(difficulty=difficulty):
                self.clock = FakeTime()
                self.game = GameEngine(self.clock)
                self.room, self.host = self.game.create("ARCHIVIST", "tide_archive")
                self.room, self.guest = self.game.join(self.room.code, "DIVER")
                self.game.change_difficulty(self.room, self.host, difficulty)
                self.launch()
                room = self.room
                self.assertEqual(DIFFICULTIES[difficulty]["seconds"], room.remaining)
                with self.assertRaises(GameError):
                    self.game.operate_field(room, self.host, "seal")
                for stage, hacker, defender, goal, field in (
                    (1, self.host, self.guest, 5, "seal"),
                    (2, self.guest, self.host, 6, "purge"),
                ):
                    self.assertEqual(stage, room.stage)
                    self.assertEqual("hacker", room.role_for(hacker.id))
                    self.assertEqual("defender", room.role_for(defender.id))
                    for idx in range(goal):
                        self.clock.step(.25)
                        if room.crisis_active:
                            target = room.threat_target.copy()
                            self.assertEqual("stabilize the archive pressure", target["text"])
                            self.assertTrue(self.game.submit(room, defender, target["id"], target["text"]))
                            self.assertFalse(room.crisis_active)
                        target = room.hack_target.copy()
                        self.assertTrue(self.game.submit(room, hacker, target["id"], target["text"]))
                        self.assertEqual(idx + 1, room.progress)
                        if idx == 0:
                            self.game.operate_field(room, hacker, field)
                            with self.assertRaises(GameError):
                                self.game.operate_field(room, defender, field)
                        if room.tactic_active:
                            with self.assertRaises(GameError):
                                self.game.choose_tactic(room, defender, "vent")
                            self.game.choose_tactic(room, hacker, "vent")
                            target = room.threat_target.copy()
                            self.assertEqual("vent the jammed pressure gate", target["text"])
                            self.assertTrue(self.game.submit(room, defender, target["id"], target["text"]))
                            self.assertFalse(room.tactic_active)
                    if stage == 1:
                        self.assertEqual("switching", room.phase)
                        self.clock.step(5)
                        self.game.tick(room)
                self.assertEqual("won", room.phase)
                self.assertTrue(room.tactic_triggered)
                self.assertTrue(room.crisis_triggered)
                self.assertEqual(2, len(room.field_history))
                self.assertGreater(room.final_score, 0)
                self.assertIn(room.final_grade, ("S", "A", "B"))
                public = self.game.view(room, self.host)
                self.assertEqual(11, public["objectivesComplete"])
                self.assertNotIn("token", public)
                self.assertFalse(any("token" in p for p in public["players"]))

    def test_tidal_solo_bot_completes_both_roles(self):
        room, human = self.game.create("SOLO", "tide_archive", solo=True)
        self.game.change_difficulty(room, human, "story")
        self.game.start(room, human)
        self.game.ready(room, human)
        self.clock.step(10.1)
        self.game.tick(room)
        self.game.launch(room, human)
        for _ in range(160):
            if room.phase in ("won", "lost"):
                break
            self.clock.step(.5)
            self.game.tick(room)
            if room.phase != "playing":
                continue
            if room.role_for(human.id) == "hacker":
                if room.tactic_active and room.tactic_choice is None:
                    self.game.choose_tactic(room, human, "vent")
                elif room.hack_target:
                    target = room.hack_target.copy()
                    self.assertTrue(self.game.submit(room, human, target["id"], target["text"]))
            elif room.threat_target:
                target = room.threat_target.copy()
                self.assertTrue(self.game.submit(room, human, target["id"], target["text"]))
        self.assertEqual("won", room.phase)
        self.assertTrue(room.tactic_triggered)
        self.assertTrue(room.crisis_triggered)

    def test_tidal_timeout_and_world_failure(self):
        for failure in ("clock", "meter"):
            with self.subTest(failure=failure):
                self.clock = FakeTime()
                self.game = GameEngine(self.clock)
                self.room, self.host = self.game.create("ARCHIVIST", "tide_archive")
                self.room, self.guest = self.game.join(self.room.code, "DIVER")
                self.launch()
                if failure == "clock":
                    self.clock.step(300)
                    self.game.tick(self.room)
                    self.assertIn("clock", self.room.finish_reason.lower())
                else:
                    # Let real threats expire; wait for each replacement.
                    for _ in range(8):
                        if self.room.phase == "lost":
                            break
                        self.clock.step(20)
                        self.game.tick(self.room)
                        self.clock.step(2)
                        self.game.tick(self.room)
                    self.assertEqual(100, self.room.ambient)
                    self.assertIn("archive", self.room.finish_reason.lower())
                self.assertEqual("lost", self.room.phase)
                self.assertEqual("F", self.room.final_grade)

    def test_sunward_authoritative_content(self):
        from server.content import MISSIONS, PUBLIC_MISSIONS
        from server.objectives import STORY_PATHS, step_description
        from server.field_operations import FIELD_OPERATIONS
        from server.mechanics import public_world, is_failure
        key = "sunward_observatory"
        self.room, self.host = self.game.create("NAVIGATOR", key)
        self.room, self.guest = self.game.join(self.room.code, "MECHANIC")
        self.assertEqual([5, 6], [len(act) for act in STORY_PATHS[key]])
        for phrase in MISSIONS[key]["commands"] + MISSIONS[key]["defense"]:
            self.assertTrue(step_description(key, phrase))
        self.assertEqual(2, len(FIELD_OPERATIONS[key]))
        self.assertEqual("THERMAL LOAD", public_world(key)["label"])
        self.assertTrue(is_failure(key, 100))
        self.assertNotIn("commands", PUBLIC_MISSIONS[key])
        self.launch()
        self.assertEqual(18, self.room.ambient)
        task = self.room.hack_target.copy()
        self.game.submit(self.room, self.host, task["id"], task["text"])
        self.assertEqual(1, self.room.progress)
        self.assertEqual(25, self.room.ambient)

    def test_sunward_full_coop_playthrough_all_difficulties(self):
        from server.game import DIFFICULTIES
        for difficulty in DIFFICULTIES:
            with self.subTest(difficulty=difficulty):
                self.clock = FakeTime()
                self.game = GameEngine(self.clock)
                self.room, self.host = self.game.create("NAVIGATOR", "sunward_observatory")
                self.room, self.guest = self.game.join(self.room.code, "MECHANIC")
                self.game.change_difficulty(self.room, self.host, difficulty)
                self.launch()
                room = self.room
                self.assertEqual(DIFFICULTIES[difficulty]["seconds"], room.remaining)
                with self.assertRaises(GameError):
                    self.game.operate_field(room, self.host, "shade")
                for stage, hacker, defender, goal, field in (
                    (1, self.host, self.guest, 5, "shade"),
                    (2, self.guest, self.host, 6, "flush"),
                ):
                    self.assertEqual(stage, room.stage)
                    self.assertEqual("hacker", room.role_for(hacker.id))
                    self.assertEqual("defender", room.role_for(defender.id))
                    for idx in range(goal):
                        self.clock.step(.25)
                        if room.crisis_active:
                            target = room.threat_target.copy()
                            self.assertEqual("stabilize the walker cooling", target["text"])
                            self.assertTrue(self.game.submit(room, defender, target["id"], target["text"]))
                            self.assertFalse(room.crisis_active)
                        target = room.hack_target.copy()
                        self.assertTrue(self.game.submit(room, hacker, target["id"], target["text"]))
                        self.assertEqual(idx + 1, room.progress)
                        if idx == 0:
                            self.game.operate_field(room, hacker, field)
                            with self.assertRaises(GameError):
                                self.game.operate_field(room, defender, field)
                        if room.tactic_active:
                            with self.assertRaises(GameError):
                                self.game.choose_tactic(room, defender, "cool")
                            self.game.choose_tactic(room, hacker, "cool")
                            target = room.threat_target.copy()
                            self.assertEqual("cool the seized tracking mount", target["text"])
                            self.assertTrue(self.game.submit(room, defender, target["id"], target["text"]))
                            self.assertFalse(room.tactic_active)
                    if stage == 1:
                        self.assertEqual("switching", room.phase)
                        self.clock.step(5)
                        self.game.tick(room)
                self.assertEqual("won", room.phase)
                self.assertTrue(room.tactic_triggered)
                self.assertTrue(room.crisis_triggered)
                self.assertEqual(2, len(room.field_history))
                self.assertGreater(room.final_score, 0)
                self.assertIn(room.final_grade, ("S", "A", "B"))
                public = self.game.view(room, self.host)
                self.assertEqual(11, public["objectivesComplete"])
                self.assertNotIn("token", public)
                self.assertFalse(any("token" in p for p in public["players"]))

    def test_sunward_solo_bot_completes_both_roles(self):
        room, human = self.game.create("SOLO", "sunward_observatory", solo=True)
        self.game.change_difficulty(room, human, "story")
        self.game.start(room, human)
        self.game.ready(room, human)
        self.clock.step(10.1)
        self.game.tick(room)
        self.game.launch(room, human)
        for _ in range(160):
            if room.phase in ("won", "lost"):
                break
            self.clock.step(.5)
            self.game.tick(room)
            if room.phase != "playing":
                continue
            if room.role_for(human.id) == "hacker":
                if room.tactic_active and room.tactic_choice is None:
                    self.game.choose_tactic(room, human, "cool")
                elif room.hack_target:
                    target = room.hack_target.copy()
                    self.assertTrue(self.game.submit(room, human, target["id"], target["text"]))
            elif room.threat_target:
                target = room.threat_target.copy()
                self.assertTrue(self.game.submit(room, human, target["id"], target["text"]))
        self.assertEqual("won", room.phase)
        self.assertTrue(room.tactic_triggered)
        self.assertTrue(room.crisis_triggered)

    def test_sunward_timeout_and_world_failure(self):
        for failure in ("clock", "meter"):
            with self.subTest(failure=failure):
                self.clock = FakeTime()
                self.game = GameEngine(self.clock)
                self.room, self.host = self.game.create("NAVIGATOR", "sunward_observatory")
                self.room, self.guest = self.game.join(self.room.code, "MECHANIC")
                self.launch()
                if failure == "clock":
                    self.clock.step(300)
                    self.game.tick(self.room)
                    self.assertIn("clock", self.room.finish_reason.lower())
                else:
                    # Let real threats expire; wait for each replacement.
                    for _ in range(8):
                        if self.room.phase == "lost":
                            break
                        self.clock.step(20)
                        self.game.tick(self.room)
                        self.clock.step(2)
                        self.game.tick(self.room)
                    self.assertEqual(100, self.room.ambient)
                    self.assertIn("walker", self.room.finish_reason.lower())
                self.assertEqual("lost", self.room.phase)
                self.assertEqual("F", self.room.final_grade)

    def test_sunward_distinct_thermal_tradeoffs(self):
        from server.field_operations import FIELD_OPERATIONS
        from server.mechanics import public_world, risk_level, is_failure
        key = "sunward_observatory"
        rule = WORLD_RULES[key]
        self.assertEqual((18, 7, -14, 22, -15, 62), tuple(rule[k] for k in ("initial", "hack", "defend", "breach", "pulse", "warning")))
        self.assertFalse(risk_level(key, 61))
        self.assertTrue(risk_level(key, 62))
        self.assertFalse(is_failure(key, 99))
        self.assertTrue(is_failure(key, 100))
        self.assertEqual("high", public_world(key)["direction"])
        self.assertEqual({"meter": -42, "seconds": -11}, rule["choices"]["cool"]["effects"])
        self.assertEqual({"integrity": 18, "meter": -23, "seconds": -15}, rule["choices"]["brace"]["effects"])
        self.assertEqual(2, len(FIELD_OPERATIONS[key]))

    def test_stormglass_authoritative_content(self):
        from server.content import MISSIONS, PUBLIC_MISSIONS
        from server.objectives import STORY_PATHS, step_description
        from server.field_operations import FIELD_OPERATIONS
        from server.mechanics import public_world, is_failure
        key = "stormglass_relay"
        self.room, self.host = self.game.create("SIGNAL KEEPER", key)
        self.room, self.guest = self.game.join(self.room.code, "RIDGE ENGINEER")
        self.assertEqual([5, 6], [len(act) for act in STORY_PATHS[key]])
        for phrase in MISSIONS[key]["commands"] + MISSIONS[key]["defense"]:
            self.assertTrue(step_description(key, phrase))
        self.assertEqual(2, len(FIELD_OPERATIONS[key]))
        self.assertEqual("SIGNAL INTERFERENCE", public_world(key)["label"])
        self.assertTrue(is_failure(key, 100))
        self.assertNotIn("commands", PUBLIC_MISSIONS[key])
        self.launch()
        self.assertEqual(21, self.room.ambient)
        task = self.room.hack_target.copy()
        self.game.submit(self.room, self.host, task["id"], task["text"])
        self.assertEqual(1, self.room.progress)
        self.assertEqual(28, self.room.ambient)

    def test_stormglass_full_coop_playthrough_all_difficulties(self):
        from server.game import DIFFICULTIES
        for difficulty in DIFFICULTIES:
            with self.subTest(difficulty=difficulty):
                self.clock = FakeTime()
                self.game = GameEngine(self.clock)
                self.room, self.host = self.game.create("SIGNAL KEEPER", "stormglass_relay")
                self.room, self.guest = self.game.join(self.room.code, "RIDGE ENGINEER")
                self.game.change_difficulty(self.room, self.host, difficulty)
                self.launch()
                room = self.room
                self.assertEqual(DIFFICULTIES[difficulty]["seconds"], room.remaining)
                with self.assertRaises(GameError):
                    self.game.operate_field(room, self.host, "shield")
                for stage, hacker, defender, goal, field in (
                    (1, self.host, self.guest, 5, "shield"),
                    (2, self.guest, self.host, 6, "sync"),
                ):
                    self.assertEqual(stage, room.stage)
                    self.assertEqual("hacker", room.role_for(hacker.id))
                    self.assertEqual("defender", room.role_for(defender.id))
                    for idx in range(goal):
                        self.clock.step(.25)
                        if room.crisis_active:
                            target = room.threat_target.copy()
                            self.assertEqual("stabilize the ridge network", target["text"])
                            self.assertTrue(self.game.submit(room, defender, target["id"], target["text"]))
                            self.assertFalse(room.crisis_active)
                        target = room.hack_target.copy()
                        self.assertTrue(self.game.submit(room, hacker, target["id"], target["text"]))
                        self.assertEqual(idx + 1, room.progress)
                        if idx == 0:
                            self.game.operate_field(room, hacker, field)
                            with self.assertRaises(GameError):
                                self.game.operate_field(room, defender, field)
                        if room.tactic_active:
                            with self.assertRaises(GameError):
                                self.game.choose_tactic(room, defender, "deice")
                            self.game.choose_tactic(room, hacker, "deice")
                            target = room.threat_target.copy()
                            self.assertEqual("clear the frozen mast", target["text"])
                            self.assertTrue(self.game.submit(room, defender, target["id"], target["text"]))
                            self.assertFalse(room.tactic_active)
                    if stage == 1:
                        self.assertEqual("switching", room.phase)
                        self.clock.step(5)
                        self.game.tick(room)
                self.assertEqual("won", room.phase)
                self.assertTrue(room.tactic_triggered)
                self.assertTrue(room.crisis_triggered)
                self.assertEqual(2, len(room.field_history))
                self.assertGreater(room.final_score, 0)
                self.assertIn(room.final_grade, ("S", "A", "B"))
                public = self.game.view(room, self.host)
                self.assertEqual(11, public["objectivesComplete"])
                self.assertNotIn("token", public)
                self.assertFalse(any("token" in p for p in public["players"]))

    def test_stormglass_solo_bot_completes_both_roles(self):
        room, human = self.game.create("SOLO", "stormglass_relay", solo=True)
        self.game.change_difficulty(room, human, "story")
        self.game.start(room, human)
        self.game.ready(room, human)
        self.clock.step(10.1)
        self.game.tick(room)
        self.game.launch(room, human)
        for _ in range(160):
            if room.phase in ("won", "lost"):
                break
            self.clock.step(.5)
            self.game.tick(room)
            if room.phase != "playing":
                continue
            if room.role_for(human.id) == "hacker":
                if room.tactic_active and room.tactic_choice is None:
                    self.game.choose_tactic(room, human, "deice")
                elif room.hack_target:
                    target = room.hack_target.copy()
                    self.assertTrue(self.game.submit(room, human, target["id"], target["text"]))
            elif room.threat_target:
                target = room.threat_target.copy()
                self.assertTrue(self.game.submit(room, human, target["id"], target["text"]))
        self.assertEqual("won", room.phase)
        self.assertTrue(room.tactic_triggered)
        self.assertTrue(room.crisis_triggered)

    def test_stormglass_timeout_and_world_failure(self):
        for failure in ("clock", "meter"):
            with self.subTest(failure=failure):
                self.clock = FakeTime()
                self.game = GameEngine(self.clock)
                self.room, self.host = self.game.create("SIGNAL KEEPER", "stormglass_relay")
                self.room, self.guest = self.game.join(self.room.code, "RIDGE ENGINEER")
                self.launch()
                if failure == "clock":
                    self.clock.step(300)
                    self.game.tick(self.room)
                    self.assertIn("clock", self.room.finish_reason.lower())
                else:
                    # Let real threats expire; wait for each replacement.
                    for _ in range(8):
                        if self.room.phase == "lost":
                            break
                        self.clock.step(20)
                        self.game.tick(self.room)
                        self.clock.step(2)
                        self.game.tick(self.room)
                    self.assertEqual(100, self.room.ambient)
                    self.assertIn("ridge", self.room.finish_reason.lower())
                self.assertEqual("lost", self.room.phase)
                self.assertEqual("F", self.room.final_grade)

    def test_stormglass_distinct_interference_tradeoffs(self):
        from server.field_operations import FIELD_OPERATIONS
        from server.mechanics import public_world, risk_level, is_failure
        key = "stormglass_relay"
        rule = WORLD_RULES[key]
        self.assertEqual((21, 7, -16, 21, -17, 64), tuple(rule[k] for k in ("initial", "hack", "defend", "breach", "pulse", "warning")))
        self.assertFalse(risk_level(key, 63))
        self.assertTrue(risk_level(key, 64))
        self.assertFalse(is_failure(key, 99))
        self.assertTrue(is_failure(key, 100))
        self.assertEqual("high", public_world(key)["direction"])
        self.assertEqual({"meter": -46, "seconds": -12}, rule["choices"]["deice"]["effects"])
        self.assertEqual({"integrity": 17, "meter": -24, "seconds": -16}, rule["choices"]["bypass"]["effects"])
        self.assertEqual(2, len(FIELD_OPERATIONS[key]))

    def test_verdant_authoritative_content(self):
        from server.content import MISSIONS, PUBLIC_MISSIONS
        from server.objectives import STORY_PATHS, step_description
        from server.field_operations import FIELD_OPERATIONS
        from server.mechanics import public_world, is_failure
        key = "verdant_sanctuary"
        self.room, self.host = self.game.create("BOTANIST", key)
        self.room, self.guest = self.game.join(self.room.code, "HABITAT ENGINEER")
        self.assertEqual([5, 6], [len(act) for act in STORY_PATHS[key]])
        for phrase in MISSIONS[key]["commands"] + MISSIONS[key]["defense"]:
            self.assertTrue(step_description(key, phrase))
        self.assertEqual(2, len(FIELD_OPERATIONS[key]))
        self.assertEqual("HABITAT IMBALANCE", public_world(key)["label"])
        self.assertTrue(is_failure(key, 100))
        self.assertNotIn("commands", PUBLIC_MISSIONS[key])
        self.launch()
        self.assertEqual(22, self.room.ambient)
        task = self.room.hack_target.copy()
        self.game.submit(self.room, self.host, task["id"], task["text"])
        self.assertEqual(1, self.room.progress)
        self.assertEqual(29, self.room.ambient)

    def test_verdant_full_coop_playthrough_all_difficulties(self):
        from server.game import DIFFICULTIES
        for difficulty in DIFFICULTIES:
            with self.subTest(difficulty=difficulty):
                self.clock = FakeTime()
                self.game = GameEngine(self.clock)
                self.room, self.host = self.game.create("BOTANIST", "verdant_sanctuary")
                self.room, self.guest = self.game.join(self.room.code, "HABITAT ENGINEER")
                self.game.change_difficulty(self.room, self.host, difficulty)
                self.launch()
                room = self.room
                self.assertEqual(DIFFICULTIES[difficulty]["seconds"], room.remaining)
                with self.assertRaises(GameError):
                    self.game.operate_field(room, self.host, "restore")
                for stage, hacker, defender, goal, field in (
                    (1, self.host, self.guest, 5, "restore"),
                    (2, self.guest, self.host, 6, "balance"),
                ):
                    self.assertEqual(stage, room.stage)
                    self.assertEqual("hacker", room.role_for(hacker.id))
                    self.assertEqual("defender", room.role_for(defender.id))
                    for idx in range(goal):
                        self.clock.step(.25)
                        if room.crisis_active:
                            target = room.threat_target.copy()
                            self.assertEqual("stabilize the sanctuary habitats", target["text"])
                            self.assertTrue(self.game.submit(room, defender, target["id"], target["text"]))
                            self.assertFalse(room.crisis_active)
                        target = room.hack_target.copy()
                        self.assertTrue(self.game.submit(room, hacker, target["id"], target["text"]))
                        self.assertEqual(idx + 1, room.progress)
                        if idx == 0:
                            self.game.operate_field(room, hacker, field)
                            with self.assertRaises(GameError):
                                self.game.operate_field(room, defender, field)
                        if room.tactic_active:
                            with self.assertRaises(GameError):
                                self.game.choose_tactic(room, defender, "circulate")
                            self.game.choose_tactic(room, hacker, "circulate")
                            target = room.threat_target.copy()
                            self.assertEqual("restore the irrigation valve", target["text"])
                            self.assertTrue(self.game.submit(room, defender, target["id"], target["text"]))
                            self.assertFalse(room.tactic_active)
                    if stage == 1:
                        self.assertEqual("switching", room.phase)
                        self.clock.step(5)
                        self.game.tick(room)
                self.assertEqual("won", room.phase)
                self.assertTrue(room.tactic_triggered)
                self.assertTrue(room.crisis_triggered)
                self.assertEqual(2, len(room.field_history))
                self.assertGreater(room.final_score, 0)
                self.assertIn(room.final_grade, ("S", "A", "B"))
                public = self.game.view(room, self.host)
                self.assertEqual(11, public["objectivesComplete"])
                self.assertNotIn("token", public)
                self.assertFalse(any("token" in p for p in public["players"]))

    def test_verdant_solo_bot_completes_both_roles(self):
        room, human = self.game.create("SOLO", "verdant_sanctuary", solo=True)
        self.game.change_difficulty(room, human, "story")
        self.game.start(room, human)
        self.game.ready(room, human)
        self.clock.step(10.1)
        self.game.tick(room)
        self.game.launch(room, human)
        for _ in range(160):
            if room.phase in ("won", "lost"):
                break
            self.clock.step(.5)
            self.game.tick(room)
            if room.phase != "playing":
                continue
            if room.role_for(human.id) == "hacker":
                if room.tactic_active and room.tactic_choice is None:
                    self.game.choose_tactic(room, human, "circulate")
                elif room.hack_target:
                    target = room.hack_target.copy()
                    self.assertTrue(self.game.submit(room, human, target["id"], target["text"]))
            elif room.threat_target:
                target = room.threat_target.copy()
                self.assertTrue(self.game.submit(room, human, target["id"], target["text"]))
        self.assertEqual("won", room.phase)
        self.assertTrue(room.tactic_triggered)
        self.assertTrue(room.crisis_triggered)

    def test_verdant_timeout_and_world_failure(self):
        for failure in ("clock", "meter"):
            with self.subTest(failure=failure):
                self.clock = FakeTime()
                self.game = GameEngine(self.clock)
                self.room, self.host = self.game.create("BOTANIST", "verdant_sanctuary")
                self.room, self.guest = self.game.join(self.room.code, "HABITAT ENGINEER")
                self.launch()
                if failure == "clock":
                    self.clock.step(300)
                    self.game.tick(self.room)
                    self.assertIn("clock", self.room.finish_reason.lower())
                else:
                    # Let real threats expire; wait for each replacement.
                    for _ in range(8):
                        if self.room.phase == "lost":
                            break
                        self.clock.step(20)
                        self.game.tick(self.room)
                        self.clock.step(2)
                        self.game.tick(self.room)
                    self.assertEqual(100, self.room.ambient)
                    self.assertIn("sanctuary", self.room.finish_reason.lower())
                self.assertEqual("lost", self.room.phase)
                self.assertEqual("F", self.room.final_grade)

    def test_verdant_distinct_habitat_tradeoffs(self):
        from server.field_operations import FIELD_OPERATIONS
        from server.mechanics import public_world, risk_level, is_failure
        key = "verdant_sanctuary"
        rule = WORLD_RULES[key]
        self.assertEqual((22, 7, -15, 21, -16, 63), tuple(rule[k] for k in ("initial", "hack", "defend", "breach", "pulse", "warning")))
        self.assertFalse(risk_level(key, 62))
        self.assertTrue(risk_level(key, 63))
        self.assertFalse(is_failure(key, 99))
        self.assertTrue(is_failure(key, 100))
        self.assertEqual("high", public_world(key)["direction"])
        self.assertEqual({"meter": -45, "seconds": -12}, rule["choices"]["circulate"]["effects"])
        self.assertEqual({"integrity": 20, "meter": -24, "seconds": -16}, rule["choices"]["shelter"]["effects"])
        self.assertEqual(2, len(FIELD_OPERATIONS[key]))

    def test_concord_authoritative_content(self):
        from server.content import MISSIONS, PUBLIC_MISSIONS
        from server.objectives import STORY_PATHS, step_description
        from server.field_operations import FIELD_OPERATIONS
        from server.mechanics import public_world, is_failure
        key = "concord_beacon"
        self.room, self.host = self.game.create("COORDINATOR", key)
        self.room, self.guest = self.game.join(self.room.code, "ENGINEER")
        self.assertEqual([5, 6], [len(act) for act in STORY_PATHS[key]])
        for phrase in MISSIONS[key]["commands"] + MISSIONS[key]["defense"]:
            self.assertTrue(step_description(key, phrase))
        self.assertEqual(2, len(FIELD_OPERATIONS[key]))
        self.assertEqual("CHANNEL DESYNCHRONIZATION", public_world(key)["label"])
        self.assertTrue(is_failure(key, 100))
        self.assertNotIn("commands", PUBLIC_MISSIONS[key])
        self.launch()
        self.assertEqual(24, self.room.ambient)
        task = self.room.hack_target.copy()
        self.game.submit(self.room, self.host, task["id"], task["text"])
        self.assertEqual(1, self.room.progress)
        self.assertEqual(32, self.room.ambient)

    def test_concord_full_coop_playthrough_all_difficulties(self):
        from server.game import DIFFICULTIES
        for difficulty in DIFFICULTIES:
            with self.subTest(difficulty=difficulty):
                self.clock = FakeTime()
                self.game = GameEngine(self.clock)
                self.room, self.host = self.game.create("COORDINATOR", "concord_beacon")
                self.room, self.guest = self.game.join(self.room.code, "ENGINEER")
                self.game.change_difficulty(self.room, self.host, difficulty)
                self.launch()
                room = self.room
                self.assertEqual(DIFFICULTIES[difficulty]["seconds"], room.remaining)
                with self.assertRaises(GameError):
                    self.game.operate_field(room, self.host, "shield")
                for stage, hacker, defender, goal, field in (
                    (1, self.host, self.guest, 5, "shield"),
                    (2, self.guest, self.host, 6, "sync"),
                ):
                    self.assertEqual(stage, room.stage)
                    self.assertEqual("hacker", room.role_for(hacker.id))
                    self.assertEqual("defender", room.role_for(defender.id))
                    for idx in range(goal):
                        self.clock.step(.25)
                        if room.crisis_active:
                            target = room.threat_target.copy()
                            self.assertEqual("stabilize the concord network", target["text"])
                            self.assertTrue(self.game.submit(room, defender, target["id"], target["text"]))
                            self.assertFalse(room.crisis_active)
                        target = room.hack_target.copy()
                        self.assertTrue(self.game.submit(room, hacker, target["id"], target["text"]))
                        self.assertEqual(idx + 1, room.progress)
                        if idx == 0:
                            self.game.operate_field(room, hacker, field)
                            with self.assertRaises(GameError):
                                self.game.operate_field(room, defender, field)
                        if room.tactic_active:
                            with self.assertRaises(GameError):
                                self.game.choose_tactic(room, defender, "align")
                            self.game.choose_tactic(room, hacker, "align")
                            target = room.threat_target.copy()
                            self.assertEqual("align the concord coupler", target["text"])
                            self.assertTrue(self.game.submit(room, defender, target["id"], target["text"]))
                            self.assertFalse(room.tactic_active)
                    if stage == 1:
                        self.assertEqual("switching", room.phase)
                        self.clock.step(5)
                        self.game.tick(room)
                self.assertEqual("won", room.phase)
                self.assertTrue(room.tactic_triggered)
                self.assertTrue(room.crisis_triggered)
                self.assertEqual(2, len(room.field_history))
                self.assertGreater(room.final_score, 0)
                self.assertIn(room.final_grade, ("S", "A", "B"))
                public = self.game.view(room, self.host)
                self.assertEqual(11, public["objectivesComplete"])
                self.assertNotIn("token", public)
                self.assertFalse(any("token" in p for p in public["players"]))

    def test_concord_solo_bot_completes_both_roles(self):
        room, human = self.game.create("SOLO", "concord_beacon", solo=True)
        self.game.change_difficulty(room, human, "story")
        self.game.start(room, human)
        self.game.ready(room, human)
        self.clock.step(10.1)
        self.game.tick(room)
        self.game.launch(room, human)
        for _ in range(160):
            if room.phase in ("won", "lost"):
                break
            self.clock.step(.5)
            self.game.tick(room)
            if room.phase != "playing":
                continue
            if room.role_for(human.id) == "hacker":
                if room.tactic_active and room.tactic_choice is None:
                    self.game.choose_tactic(room, human, "align")
                elif room.hack_target:
                    target = room.hack_target.copy()
                    self.assertTrue(self.game.submit(room, human, target["id"], target["text"]))
            elif room.threat_target:
                target = room.threat_target.copy()
                self.assertTrue(self.game.submit(room, human, target["id"], target["text"]))
        self.assertEqual("won", room.phase)
        self.assertTrue(room.tactic_triggered)
        self.assertTrue(room.crisis_triggered)

    def test_concord_timeout_and_world_failure(self):
        for failure in ("clock", "meter"):
            with self.subTest(failure=failure):
                self.clock = FakeTime()
                self.game = GameEngine(self.clock)
                self.room, self.host = self.game.create("COORDINATOR", "concord_beacon")
                self.room, self.guest = self.game.join(self.room.code, "ENGINEER")
                self.launch()
                if failure == "clock":
                    self.clock.step(300)
                    self.game.tick(self.room)
                    self.assertIn("clock", self.room.finish_reason.lower())
                else:
                    # Let real threats expire; wait for each replacement.
                    for _ in range(8):
                        if self.room.phase == "lost":
                            break
                        self.clock.step(20)
                        self.game.tick(self.room)
                        self.clock.step(2)
                        self.game.tick(self.room)
                    self.assertEqual(100, self.room.ambient)
                    self.assertIn("concord", self.room.finish_reason.lower())
                self.assertEqual("lost", self.room.phase)
                self.assertEqual("F", self.room.final_grade)

    def test_concord_distinct_channel_tradeoffs(self):
        from server.field_operations import FIELD_OPERATIONS
        from server.mechanics import public_world, risk_level, is_failure
        key = "concord_beacon"
        rule = WORLD_RULES[key]
        self.assertEqual((24, 8, -16, 21, -17, 64), tuple(rule[k] for k in ("initial", "hack", "defend", "breach", "pulse", "warning")))
        self.assertFalse(risk_level(key, 63))
        self.assertTrue(risk_level(key, 64))
        self.assertFalse(is_failure(key, 99))
        self.assertTrue(is_failure(key, 100))
        self.assertEqual("high", public_world(key)["direction"])
        self.assertEqual({"meter": -47, "seconds": -13}, rule["choices"]["align"]["effects"])
        self.assertEqual({"integrity": 21, "meter": -25, "seconds": -17}, rule["choices"]["bypass"]["effects"])
        self.assertEqual(2, len(FIELD_OPERATIONS[key]))

    def test_campaign_registry_integrity(self):
        from server.content import MISSIONS, PUBLIC_MISSIONS
        from server.objectives import STORY_PATHS, step_description
        from server.field_operations import FIELD_OPERATIONS
        self.assertEqual(30, len(MISSIONS))
        self.assertEqual(set(MISSIONS), set(PUBLIC_MISSIONS))
        self.assertEqual(set(MISSIONS), set(STORY_PATHS))
        self.assertEqual(set(MISSIONS), set(WORLD_RULES))
        self.assertEqual(set(MISSIONS), set(FIELD_OPERATIONS))
        for key in MISSIONS:
            with self.subTest(mission=key):
                self.assertEqual([5, 6], [len(act) for act in STORY_PATHS[key]])
                self.assertTrue(all(step_description(key, phrase) for act in STORY_PATHS[key] for phrase in act))
                self.assertNotIn("commands", PUBLIC_MISSIONS[key])
                self.assertTrue(PUBLIC_MISSIONS[key]["briefing"])

    def test_room_code_and_player_private_tokens(self):
        self.assertEqual(6, len(self.room.code))
        self.assertNotEqual(self.host.token, self.guest.token)
        self.assertEqual(self.host.id, self.room.host_id)
        with self.assertRaises(GameError):
            self.game.join(self.room.code, "THIRD")

    def test_room_snapshots_require_the_exact_registered_player(self):
        separate_room, separate_host = self.game.create("SAME CALLSIGN", "station")
        own = self.game.view(self.room, self.host)
        self.assertEqual(own["code"], self.room.code)
        self.assertEqual(own["viewerId"], self.host.id)
        self.assertNotIn("token", own)
        self.assertFalse(any("token" in player for player in own["players"]))
        for unauthorized in (separate_host, object()):
            with self.subTest(viewer=type(unauthorized).__name__):
                with self.assertRaisesRegex(GameError, "not a member"):
                    self.game.view(self.room, unauthorized)
        # Even an object with a spoofed ID is not an enrolled player.
        from server.game import Player
        impostor = Player(self.host.id, "fake-pass", self.host.name)
        with self.assertRaisesRegex(GameError, "not a member"):
            self.game.view(self.room, impostor)
        self.assertEqual(self.game.view(separate_room, separate_host)["code"], separate_room.code)

    def test_host_controls_mission(self):
        with self.assertRaises(GameError):
            self.game.change_mission(self.room, self.guest, "hollow")
        self.game.change_mission(self.room, self.host, "hollow")
        self.assertEqual(self.room.mission, "hollow")
        self.assertIn("THE HOLLOW HOUSE", self.game.view(self.room, self.host)["missionInfo"]["title"])

    def test_two_players_required_for_coop(self):
        empty_room, owner = self.game.create("SOLO-NOT-A-BOT")
        with self.assertRaises(GameError):
            self.game.start(empty_room, owner)
        with self.assertRaises(GameError):
            self.game.start(self.room, self.guest)

    def test_stages_and_roles_reverse(self):
        self.launch()
        self.assertEqual("hacker", self.room.role_for(self.host.id))
        self.assertEqual("defender", self.room.role_for(self.guest.id))
        for idx in range(5):
            command = self.room.hack_target.copy()
            self.assertTrue(self.game.submit(self.room, self.host, command["id"], command["text"].upper()))
            self.resolve_tactic()
            self.assertEqual(idx + 1, self.room.progress)
            self.clock.step(.20)
        self.assertEqual("switching", self.room.phase)
        self.clock.step(5)
        self.game.tick(self.room)
        self.assertEqual("playing", self.room.phase)
        self.assertEqual(2, self.room.stage)
        self.assertEqual("defender", self.room.role_for(self.host.id))
        self.assertEqual("hacker", self.room.role_for(self.guest.id))
        self.assertEqual(0, self.room.progress)
        for _ in range(6):
            if self.room.crisis_active:
                defense = self.room.threat_target.copy()
                self.assertTrue(self.game.submit(self.room, self.host, defense["id"], defense["text"]))
                self.clock.step(.2)
            command = self.room.hack_target.copy()
            self.assertTrue(self.game.submit(self.room, self.guest, command["id"], command["text"]))
            self.clock.step(.2)
        self.assertEqual("won", self.room.phase)
        self.assertGreater(self.room.final_score, 1000)
        self.assertIn(self.room.final_grade, ("S", "A", "B"))

    def test_wrong_input_costs_integrity(self):
        self.launch()
        target = self.room.hack_target["id"]
        self.assertFalse(self.game.submit(self.room, self.host, target, "wrong input"))
        self.assertEqual(98, self.room.stability)
        self.assertEqual(1, self.host.mistakes)
        self.assertEqual(0, self.room.progress)
        self.assertEqual(0, self.guest.mistakes)

    def test_outdated_target_is_safely_ignored(self):
        self.launch()
        target = self.room.hack_target.copy()
        self.game.submit(self.room, self.host, target["id"], target["text"])
        self.clock.step(.3)
        self.assertFalse(self.game.submit(self.room, self.host, target["id"], target["text"]))
        self.assertEqual(1, self.host.correct)
        self.assertEqual(1, self.room.progress)

    def test_defense_prevents_impact(self):
        self.launch()
        threat = self.room.threat_target.copy()
        self.assertTrue(self.game.submit(self.room, self.guest, threat["id"], threat["text"]))
        self.assertEqual(100, self.room.stability)
        self.assertIsNone(self.room.threat_target)
        self.clock.step(1.2)
        self.game.tick(self.room)
        self.assertIsNotNone(self.room.threat_target)
        self.assertNotEqual(threat["id"], self.room.threat_target["id"])

    def test_missed_enemy_damages_team(self):
        self.launch()
        self.clock.step(13.1)
        self.game.tick(self.room)
        self.assertEqual(83, self.room.stability)
        self.assertIsNone(self.room.threat_target)

    def test_elapsed_time_is_monotonic_even_after_delayed_tick(self):
        self.launch()
        self.clock.step(30)
        self.game.tick(self.room)
        self.assertEqual(MISSION_SECONDS - 30, self.room.remaining)

    def test_game_clock_timeout(self):
        self.launch()
        for _ in range(MISSION_SECONDS + 1):
            self.clock.step(1)
            self.game.tick(self.room)
        self.assertEqual("lost", self.room.phase)
        self.assertEqual("F", self.room.final_grade)

    def test_reconnect_after_grace_finishes_before_periodic_tick(self):
        for phase in ("briefing", "countdown", "armed", "playing", "switching"):
            with self.subTest(phase=phase):
                self.setUp()
                self.launch()
                self.room.phase = phase
                self.game.disconnect(self.room, self.guest)
                token = self.guest.token
                self.clock.step(RECONNECT_GRACE + .01)
                self.game.reconnect(self.room.code, token)
                self.assertEqual("lost", self.room.phase)
                self.assertIn("connection timeout", self.room.finish_reason.lower())
                self.assertIsNone(self.room.paused_since)
                self.assertTrue(self.guest.connected)
                self.assertNotEqual(token, self.guest.token)

    def test_briefing_reconnect_preserves_readiness_without_deadlock(self):
        self.game.start(self.room, self.host)
        self.game.ready(self.room, self.host)
        self.game.disconnect(self.room, self.guest)
        with self.assertRaises(GameError):
            self.game.ready(self.room, self.host)
        self.clock.step(12)
        self.game.reconnect(self.room.code, self.guest.token)
        self.assertEqual({self.host.id}, self.room.briefing_ready)
        self.assertIsNone(self.room.paused_since)
        self.game.ready(self.room, self.guest)
        self.assertEqual("countdown", self.room.phase)

    def test_paused_snapshots_and_deadlines_freeze(self):
        for phase, attr, field in (("countdown", "countdown_until", "countdownSeconds"),
                                   ("switching", "switch_until", "switchSeconds"),
                                   ("playing", "threat_due", "threatSeconds")):
            with self.subTest(phase=phase):
                self.setUp()
                self.launch()
                self.room.phase = phase
                setattr(self.room, attr, self.clock() + 7)
                self.room.accusation_cooldown_until = self.clock() + 2
                self.game.disconnect(self.room, self.guest)
                self.clock.step(19)
                self.assertEqual(7, self.game.view(self.room, self.host)[field])
                self.game.reconnect(self.room.code, self.guest.token)
                self.assertEqual(7, self.game.view(self.room, self.host)[field])
                self.assertAlmostEqual(self.clock() + 2, self.room.accusation_cooldown_until)

    def test_lobby_grace_reclaimed_without_tick_and_duplicate_disconnect_is_idempotent(self):
        self.game.disconnect(self.room, self.guest)
        original = self.guest.disconnected_at
        token = self.guest.token
        self.clock.step(20)
        self.game.disconnect(self.room, self.guest)
        self.assertEqual(original, self.guest.disconnected_at)
        self.clock.step(11)
        with self.assertRaisesRegex(GameError, "reconnect pass"):
            self.game.reconnect(self.room.code, token)
        self.assertNotIn(self.guest, self.room.players)
        _, replacement = self.game.join(self.room.code, "NEW")
        self.game.disconnect(self.room, replacement)
        self.clock.step(31)
        _, next_guest = self.game.join(self.room.code, "NEXT")
        self.assertIs(self.room.players[-1], next_guest)

    def test_old_target_cannot_score_again_after_rematch(self):
        self.launch()
        old = self.room.hack_target.copy()
        self.clock.step(300)
        self.game.tick(self.room)
        self.game.rematch(self.room, self.host)
        self.launch()
        self.assertNotEqual(old["id"], self.room.hack_target["id"])
        self.assertFalse(self.game.submit(self.room, self.host, old["id"], old["text"]))
        self.assertEqual(0, self.room.progress)
        self.assertEqual(0, self.host.correct)
        self.assertEqual(0, self.host.mistakes)

    def test_reconnect_at_grace_boundary_preserves_active_run(self):
        self.launch()
        self.game.disconnect(self.room, self.guest)
        remaining = self.room.remaining
        self.clock.step(RECONNECT_GRACE)
        self.game.reconnect(self.room.code, self.guest.token)
        self.assertEqual("playing", self.room.phase)
        self.assertEqual(remaining, self.room.remaining)
        self.assertIsNone(self.room.paused_since)

    def test_disconnect_pauses_and_recovers(self):
        self.launch()
        self.game.disconnect(self.room, self.guest)
        start = self.room.remaining
        self.clock.step(13)
        self.game.tick(self.room)
        self.assertEqual(start, self.room.remaining)
        self.game.reconnect(self.room.code, self.guest.token)
        self.clock.step(1)
        self.game.tick(self.room)
        self.assertEqual(start - 1, self.room.remaining)

    def test_reconnect_uses_single_use_rotating_pass_without_changing_identity(self):
        original = self.guest.token
        identity = self.guest.id
        self.game.disconnect(self.room, self.guest)
        room, player = self.game.reconnect(self.room.code, original)
        self.assertIs(room, self.room)
        self.assertIs(player, self.guest)
        self.assertEqual(player.id, identity)
        self.assertNotEqual(player.token, original)
        self.assertTrue(player.connected)
        self.assertIsNone(player.disconnected_at)
        with self.assertRaisesRegex(GameError, "reconnect pass"):
            self.game.reconnect(self.room.code, original)
        rotated = player.token
        self.game.reconnect(self.room.code, rotated)
        self.assertNotEqual(player.token, rotated, "every successful reconnect refreshes the pass")

    def test_reconnect_does_not_accept_foreign_room_or_malformed_credentials(self):
        other_room, other_player = self.game.create("OTHER", "station")
        original = self.host.token
        for bad in (None, True, 1, ["token"], "", "x" * 200, "☃"):
            with self.subTest(token=repr(bad)[:25]):
                with self.assertRaisesRegex(GameError, "reconnect pass"):
                    self.game.reconnect(self.room.code, bad)
        with self.assertRaisesRegex(GameError, "reconnect pass"):
            self.game.reconnect(other_room.code, original)
        self.assertEqual(self.host.token, original)
        self.assertEqual(other_room.players[0].token, other_player.token)

    def test_disconnect_has_grace_period(self):
        self.launch()
        self.game.disconnect(self.room, self.guest)
        self.clock.step(RECONNECT_GRACE + 1)
        self.game.tick(self.room)
        self.assertEqual("lost", self.room.phase)

    def test_echo_defense_deadline_tracks_each_new_threat(self):
        for difficulty in ("story", "standard", "overdrive"):
            with self.subTest(difficulty=difficulty):
                room, human = self.game.create("SOLO", "concord_beacon", solo=True)
                self.game.change_difficulty(room, human, difficulty)
                self.game.start(room, human)
                self.game.ready(room, human)
                self.clock.step(10.1)
                self.game.tick(room)
                self.game.launch(room, human)
                bot = room.players[1]
                for _ in range(12):
                    self.assertLess(room.next_bot_at, room.threat_due)
                    self.assertGreater(room.next_bot_at, self.clock())
                    self.clock.step(room.next_bot_at - self.clock() + .001)
                    self.game.tick(room)
                    self.assertEqual("playing", room.phase)
                    self.assertIsNone(room.threat_target)
                    self.assertEqual(0, room.next_bot_at)
                    self.clock.step(1.01)
                    self.game.tick(room)
                self.assertEqual(12, bot.correct)
                self.assertEqual(bot.successful_chars, bot.submitted_chars)
                self.assertEqual(100, room.stability)

    def test_echo_recovery_shifts_target_and_response_together(self):
        room, human = self.game.create("SOLO", "concord_beacon", solo=True)
        self.game.change_difficulty(room, human, "overdrive")
        self.game.start(room, human)
        self.game.ready(room, human)
        self.clock.step(10.1)
        self.game.tick(room)
        self.game.launch(room, human)
        due = room.threat_due
        response = room.next_bot_at
        self.game.disconnect(room, human)
        self.clock.step(9)
        self.game.tick(room)
        self.game.reconnect(room.code, human.token)
        self.assertAlmostEqual(due + 9, room.threat_due)
        self.assertAlmostEqual(response + 9, room.next_bot_at)
        self.clock.step(room.next_bot_at - self.clock() + .001)
        self.game.tick(room)
        self.assertEqual(1, room.players[1].correct)
        self.assertEqual(100, room.stability)

    def test_echo_scheduling_does_not_change_human_defense(self):
        self.game.change_difficulty(self.room, self.host, "overdrive")
        self.launch()
        self.assertEqual(0, self.room.next_bot_at)
        deadline = self.room.threat_due
        self.clock.step(5.01)
        self.game.tick(self.room)
        self.assertEqual(deadline, self.room.threat_due)
        self.assertIsNotNone(self.room.threat_target)
        self.assertEqual(0, self.guest.correct)
        self.assertEqual(100, self.room.stability)

    def test_echo_does_not_clear_an_already_expired_threat(self):
        room, human = self.game.create("SOLO", "concord_beacon", solo=True)
        self.game.change_difficulty(room, human, "overdrive")
        self.game.start(room, human)
        self.game.ready(room, human)
        self.clock.step(10.1)
        self.game.tick(room)
        self.game.launch(room, human)
        self.clock.step(room.threat_due - self.clock() + .01)
        self.game.tick(room)
        self.assertEqual(0, room.players[1].correct)
        self.assertLess(room.stability, 100)
        self.assertEqual("playing", room.phase)

    def test_solo_room_has_bot_which_types(self):
        room, host = self.game.create("LONE_WOLF", "outbreak", solo=True)
        self.game.start(room, host)
        self.game.ready(room, host)
        self.clock.step(10.1)
        self.game.tick(room)
        self.game.launch(room, host)
        self.clock.step(5.1)
        self.game.tick(room)
        bot = next(p for p in room.players if p.is_bot)
        self.assertGreaterEqual(bot.correct, 1)
        self.assertEqual("hacker", room.role_for(host.id))

    def test_disconnected_lobby_slot_reopens(self):
        self.game.disconnect(self.room, self.guest)
        self.clock.step(31)
        self.game.tick(self.room)
        self.assertEqual(1, len(self.room.players))
        new_room, new_guest = self.game.join(self.room.code, "REPLACEMENT")
        self.assertIs(new_room, self.room)
        self.assertEqual("REPLACEMENT", new_guest.name)

    def test_difficulty_presets_change_time_damage_and_require_host(self):
        with self.assertRaises(GameError):
            self.game.change_difficulty(self.room, self.guest, "story")
        with self.assertRaises(GameError):
            self.game.change_difficulty(self.room, self.host, "impossible")
        self.game.change_difficulty(self.room, self.host, "overdrive")
        self.launch()
        self.assertEqual(165, self.room.remaining)
        self.assertEqual("Overdrive", self.game.view(self.room, self.host)["difficultyLabel"])
        target = self.room.hack_target.copy()
        self.game.submit(self.room, self.host, target["id"], "wrong")
        self.assertEqual(97, self.room.stability)
        self.clock.step(self.room.threat_total + .1)
        self.game.tick(self.room)
        self.assertEqual(74, self.room.stability)

    def test_signal_pulse_needs_two_roles_and_restores_integrity(self):
        self.launch()
        for _ in range(4):
            hack = self.room.hack_target.copy()
            self.game.submit(self.room, self.host, hack["id"], hack["text"])
            self.resolve_tactic()
            self.clock.step(.2)
        self.assertEqual(4, self.room.sync_charge)
        self.assertTrue(self.game.view(self.room, self.host)["syncReady"])
        self.clock.step(.2)
        self.game.submit(self.room, self.host, self.room.hack_target["id"], "wrong")
        self.assertEqual(98, self.room.stability)
        self.game.pulse(self.room, self.guest)
        self.assertEqual(100, self.room.stability)
        self.assertEqual(1, self.room.pulses_used)
        self.assertEqual(0, self.room.sync_charge)
        with self.assertRaises(GameError):
            self.game.pulse(self.room, self.host)

    def test_pulse_requires_distinct_players_after_role_swap(self):
        self.launch()
        for _ in range(5):
            hack = self.room.hack_target.copy()
            self.game.submit(self.room, self.host, hack["id"], hack["text"])
            self.resolve_tactic()
            if self.room.progress == 4:
                self.game.pulse(self.room, self.host)
            self.clock.step(.2)
        # A fresh pulse requires both participants after the role swap.
        self.clock.step(5)
        self.game.tick(self.room)
        defense = self.room.threat_target.copy()
        self.game.submit(self.room, self.host, defense["id"], defense["text"])
        self.assertEqual(2, self.room.sync_charge)
        self.assertFalse(self.game.view(self.room, self.host)["syncReady"])
        with self.assertRaises(GameError):
            self.game.pulse(self.room, self.host)
        self.clock.step(.2)
        hack = self.room.hack_target.copy()
        self.game.submit(self.room, self.guest, hack["id"], hack["text"])
        self.clock.step(.2)
        hack = self.room.hack_target.copy()
        self.game.submit(self.room, self.guest, hack["id"], hack["text"])
        self.assertTrue(self.game.view(self.room, self.host)["syncReady"])

    def test_squad_pings_are_fixed_and_rate_limited(self):
        self.launch()
        self.game.ping(self.room, self.host, "help")
        self.assertIn("REQUESTING SUPPORT", self.room.logs[0]["message"])
        with self.assertRaises(GameError):
            self.game.ping(self.room, self.host, "ready")
        self.clock.step(5.1)
        with self.assertRaises(GameError):
            self.game.ping(self.room, self.host, "injected content")
        self.game.ping(self.room, self.host, "ready")
        self.assertEqual("signal", self.room.logs[0]["kind"])

    def _enter_crisis(self):
        self.launch()
        for _ in range(5):
            hack = self.room.hack_target.copy()
            self.game.submit(self.room, self.host, hack["id"], hack["text"])
            self.resolve_tactic()
            self.clock.step(.2)
        self.clock.step(5)
        self.game.tick(self.room)
        for _ in range(3):
            hack = self.room.hack_target.copy()
            self.game.submit(self.room, self.guest, hack["id"], hack["text"])
            self.clock.step(.2)
        self.assertTrue(self.room.crisis_active)
        self.assertEqual(3, self.room.progress)
        self.assertIsNone(self.room.hack_target)

    def test_climax_blocks_hack_until_partner_clears_threat(self):
        self._enter_crisis()
        defense = self.room.threat_target.copy()
        self.assertTrue(defense["critical"])
        self.assertEqual("stabilize reactor core", defense["text"])
        self.assertFalse(self.game.submit(self.room, self.guest, "H999", "anything"))
        self.game.submit(self.room, self.host, defense["id"], defense["text"])
        self.assertFalse(self.room.crisis_active)
        self.assertIsNotNone(self.room.hack_target)
        self.assertTrue(self.room.crisis_triggered)

    def test_climax_expiry_damages_team_then_releases_hacker(self):
        self._enter_crisis()
        self.clock.step(self.room.threat_total + .1)
        self.game.tick(self.room)
        self.assertEqual(72, self.room.stability)
        self.assertFalse(self.room.crisis_active)
        self.assertIsNotNone(self.room.hack_target)
        self.assertEqual(3, self.room.progress)

    def test_rematch_retains_players_and_clears_round_state(self):
        self.launch()
        self.game._finish(self.room, True)
        with self.assertRaises(GameError):
            self.game.rematch(self.room, self.guest)
        ids = [p.token for p in self.room.players]
        self.game.rematch(self.room, self.host)
        self.assertEqual("lobby", self.room.phase)
        self.assertEqual(ids, [p.token for p in self.room.players])
        self.assertEqual(0, self.room.progress)
        self.assertEqual(0, self.room.final_score)
        self.assertEqual(0, self.room.pulses_used)
        self.game.start(self.room, self.host)
        self.assertEqual("briefing", self.room.phase)
        self.assertEqual(set(), self.room.briefing_ready)

    def test_solo_crisis_does_not_stall_ai_partner(self):
        room, human = self.game.create("SOLO", "hollow", solo=True)
        self.game.start(room, human)
        self.game.ready(room, human)
        self.clock.step(10.1)
        self.game.tick(room)
        self.game.launch(room, human)
        for _ in range(5):
            target = room.hack_target.copy()
            self.game.submit(room, human, target["id"], target["text"])
            self.resolve_tactic(room, human, room.players[1])
            self.clock.step(.2)
        self.clock.step(5)
        self.game.tick(room)
        for _ in range(60):
            self.clock.step(1)
            self.game.tick(room)
            if room.crisis_active:
                break
        self.assertTrue(room.crisis_active)
        defense = room.threat_target.copy()
        self.game.submit(room, human, defense["id"], defense["text"])
        self.assertIsNotNone(room.hack_target)
        self.assertFalse(room.crisis_active)

    def test_cleanup_of_abandoned_rooms(self):
        self.game.disconnect(self.room, self.host)
        self.game.disconnect(self.room, self.guest)
        self.clock.step(16 * 60)
        self.assertEqual(1, self.game.cleanup())
        self.assertNotIn(self.room.code, self.game.rooms)


if __name__ == "__main__":
    unittest.main()
