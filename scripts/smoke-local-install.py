"""Clean local install and real process/HTTP/WebSocket smoke for CI.

Run with Python 3.12: python scripts/smoke-local-install.py
Creates an isolated temporary venv; never modifies an existing installation.
"""
from pathlib import Path
import asyncio
import json
import os
import socket
import signal
import shutil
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


def launcher_command():
    if os.name == "nt":
        return ["cmd.exe", "/d", "/c", "run_windows.bat"]
    return ["bash", "run_mac.command" if sys.platform == "darwin" else "run_linux.sh"]


def stop_process(process, launcher):
    if process.poll() is not None:
        return
    if launcher and os.name == "nt":
        # Only the PID started by this smoke test; includes its batch/server children.
        subprocess.run(["taskkill", "/PID", str(process.pid), "/T", "/F"],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
    elif launcher:
        os.killpg(process.pid, signal.SIGTERM)
    else:
        process.terminate()
    try:
        process.wait(timeout=10)
    except subprocess.TimeoutExpired:
        if launcher and os.name != "nt":
            os.killpg(process.pid, signal.SIGKILL)
        else:
            process.kill()
        process.wait(timeout=5)


def smoke(launcher=False):
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    env = dict(os.environ, PORT=str(port), PYTHONUNBUFFERED="1")
    env.pop("HOST", None)  # exercise the safe default, not wildcard binding
    base = f"http://127.0.0.1:{port}"
    if launcher:
        # A fully installed environment must launch without reaching package indexes.
        env.update(KEYSTORIA_NO_BROWSER="1", PIP_NO_INDEX="1", PIP_DISABLE_PIP_VERSION_CHECK="1")
    command = launcher_command() if launcher else [sys.executable, "-m", "server.app"]
    with tempfile.TemporaryDirectory(prefix="keystoria-smoke-log-") as folder:
        log_path = Path(folder) / "server.log"
        with log_path.open("w+b") as log:
            process = subprocess.Popen(command, cwd=APP, env=env, stdout=log,
                                       stderr=subprocess.STDOUT,
                                       start_new_session=launcher and os.name != "nt")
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
                if launcher:
                    conflict = subprocess.run(command, cwd=APP, env=env, stdout=subprocess.PIPE,
                                              stderr=subprocess.STDOUT, timeout=35)
                    assert conflict.returncode != 0, "Second launcher unexpectedly succeeded"
                    assert json.loads(request(base, "/health"))["status"] == "ok", "Original server interrupted"
                    print("PASS: platform launcher refused occupied port without interrupting first server")
                print("PASS: clean local process, health, 10 asset routes, same-origin room and rejected foreign origin")
            finally:
                stop_process(process, launcher)
                log.seek(0)
                print(log.read().decode("utf-8", errors="replace"))
    # Confirm the server created by this test actually stopped.
    deadline = time.monotonic() + 10
    while True:
        with socket.socket() as probe:
            probe.settimeout(.2)
            if probe.connect_ex(("127.0.0.1", port)) != 0:
                break
        if time.monotonic() >= deadline:
            raise RuntimeError("Test server still listening after shutdown")
        time.sleep(.2)


def main():
    launcher = "--launcher" in sys.argv
    if "--inside-venv" in sys.argv:
        smoke(launcher)
        if launcher:
            smoke(launcher)  # fresh port, same warm environment; real restart
        return
    if launcher and "KEYSTORIA_SMOKE_APP" not in os.environ:
        raise SystemExit("--launcher requires an explicitly selected extracted candidate")
    with tempfile.TemporaryDirectory(prefix="keystoria-clean-install-") as folder:
        venv = APP / ".venv" if launcher else Path(folder) / "venv"
        if venv.exists():
            raise SystemExit("Refusing to modify an existing virtual environment")
        try:
            subprocess.run([sys.executable, "-m", "venv", str(venv)], check=True)
            python = venv / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
            subprocess.run([str(python), "-m", "pip", "install", "-r", str(APP / "requirements.txt")], check=True)
            subprocess.run([str(python), "-m", "pip", "check"], check=True)
            args = [str(python), str(Path(__file__).resolve()), "--inside-venv"]
            subprocess.run(args + (["--launcher"] if launcher else []), check=True)
        finally:
            if launcher and venv.exists():
                shutil.rmtree(venv)


if __name__ == "__main__":
    main()
