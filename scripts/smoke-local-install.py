"""Clean local install and real process/HTTP/WebSocket smoke for CI.

Run with Python 3.12: python scripts/smoke-local-install.py
Creates an isolated temporary venv; never modifies an existing installation.
"""
from pathlib import Path
import asyncio
import json
import os
import socket
import subprocess
import sys
import tempfile
import time
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
APP = Path(os.environ.get("KEYSTORIA_SMOKE_APP", str(ROOT / "app"))).resolve()


def request(base, path):
    with urlopen(base + path, timeout=3) as response:
        assert response.status == 200, path
        return response.read()


async def sockets(base):
    import aiohttp
    async with aiohttp.ClientSession() as session:
        async with session.ws_connect(base + "/ws", headers={"Origin": base}) as ws:
            await ws.send_json({"type": "create", "name": "SMOKE", "mission": "concord_beacon", "solo": True})
            welcome = await ws.receive_json(timeout=5)
            assert welcome["type"] == "welcome"
            assert welcome["code"]
            for _ in range(20):
                data = await ws.receive_json(timeout=3)
                if data.get("type") == "snapshot":
                    room = data["room"]
                    assert room["mission"] == "concord_beacon"
                    assert room["phase"] == "lobby"
                    assert "token" not in room
                    assert not any("token" in p for p in room["players"])
                    break
            else:
                raise AssertionError("No lobby snapshot")
        try:
            async with session.ws_connect(base + "/ws", headers={"Origin": "https://invalid.example"}):
                raise AssertionError("Foreign origin accepted")
        except aiohttp.WSServerHandshakeError as exc:
            assert exc.status == 403


def smoke():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    env = dict(os.environ, PORT=str(port), PYTHONUNBUFFERED="1")
    env.pop("HOST", None)  # exercise the safe default, not wildcard binding
    base = f"http://127.0.0.1:{port}"
    with tempfile.TemporaryDirectory(prefix="keystoria-smoke-log-") as folder:
        log_path = Path(folder) / "server.log"
        with log_path.open("w+b") as log:
            process = subprocess.Popen([sys.executable, "-m", "server.app"], cwd=APP,
                                       env=env, stdout=log, stderr=subprocess.STDOUT)
            try:
                deadline = time.monotonic() + 35
                while True:
                    if process.poll() is not None:
                        raise RuntimeError(f"Server exited: {process.returncode}")
                    try:
                        health = json.loads(request(base, "/health"))
                        assert health["status"] == "ok"
                        break
                    except OSError:
                        if time.monotonic() > deadline:
                            raise
                        time.sleep(.25)
                assert b"Keystoria" in request(base, "/")
                for path, expected in (
                    ("/assets/app.js", b"createViews"),
                    ("/assets/ui/missions.js", b"concord_beacon"),
                    ("/assets/player-backup.html", b"Restore selected sections"),
                    ("/assets/skills-passport.html", b"SKILLS"),
                    ("/assets/incident-command.html", b"INCIDENT"),
                    ("/assets/shift-queue.html", b"SHIFT"),
                    ("/assets/ui/player-backup.js", b"keystoria.player-backup"),
                    ("/assets/tactical-rehearsal.html", b"guided six-part circuit"),
                    ("/assets/ui/tactical-rehearsal.js", b"startCircuit"),
                ):
                    assert expected in request(base, path), path
                asyncio.run(sockets(base))
                print("PASS: clean local process, health, 10 asset routes, same-origin room and rejected foreign origin")
            finally:
                if process.poll() is None:
                    process.terminate()
                    try:
                        process.wait(timeout=10)
                    except subprocess.TimeoutExpired:
                        process.kill()
                        process.wait(timeout=5)
                log.seek(0)
                print(log.read().decode("utf-8", errors="replace"))


def main():
    if "--inside-venv" in sys.argv:
        smoke()
        return
    with tempfile.TemporaryDirectory(prefix="keystoria-clean-install-") as folder:
        venv = Path(folder) / "venv"
        subprocess.run([sys.executable, "-m", "venv", str(venv)], check=True)
        python = venv / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
        subprocess.run([str(python), "-m", "pip", "install", "-r", str(APP / "requirements.txt")], check=True)
        subprocess.run([str(python), "-m", "pip", "check"], check=True)
        subprocess.run([str(python), str(Path(__file__).resolve()), "--inside-venv"], check=True)


if __name__ == "__main__":
    main()
