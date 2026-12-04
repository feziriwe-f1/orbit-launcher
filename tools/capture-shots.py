"""Screenshot every ORBIT screen headlessly (Windows).

Build first:  dotnet build src/Orbit/Orbit.csproj
Then run:     python tools/capture-shots.py
"""
import os
import subprocess
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXE = os.path.join(ROOT, "src", "Orbit", "bin", "Debug", "net11.0-windows", "Orbit.exe")
OUT = os.path.join(ROOT, "docs", "screenshots")

ROUTES = [
    ("", "library.png"),
    ("game=<first-game-id>", "game.png"),  # ORBIT_ROUTE accepts a real game id
    ("import", "import.png"),
    ("settings", "settings.png"),
    ("welcome", "welcome.png"),
]

os.makedirs(OUT, exist_ok=True)
for route, name in ROUTES:
    target = os.path.join(OUT, name)
    if os.path.exists(target):
        os.remove(target)

    env = dict(os.environ, ORBIT_CAPTURE=target)
    if route:
        env["ORBIT_ROUTE"] = route
    else:
        env.pop("ORBIT_ROUTE", None)

    proc = subprocess.Popen([EXE], env=env, cwd=os.path.dirname(EXE))
    deadline = time.time() + 25
    while time.time() < deadline and not os.path.exists(target):
        time.sleep(0.4)
    time.sleep(2.0)
    proc.terminate()
    try:
        proc.wait(timeout=8)
    except Exception:
        subprocess.run(["taskkill", "/F", "/IM", "Orbit.exe"], capture_output=True)
    time.sleep(1.0)
    print(name, "ok" if os.path.exists(target) else "missing")
