"""Exercise the actual packaged engine with isolated synthetic data."""
import base64
import json
import os
from pathlib import Path
import subprocess
import tempfile
from zipfile import ZipFile
from io import BytesIO

engine = Path("src-tauri/engine/studio-engine.exe").resolve()
with tempfile.TemporaryDirectory() as tmp:
    env = dict(os.environ, LOCALAPPDATA=tmp, FACE_RECOGNITION_OFFLINE="1")

    def call(action, **args):
        result = subprocess.run(
            [str(engine)], input=json.dumps({"action": action, "args": args}) + "\n",
            capture_output=True, text=True, encoding="utf-8", env=env, timeout=90, check=True,
        )
        response = json.loads(result.stdout)
        assert response["ok"], response
        return response["result"]

    notice = call("privacy.notice")
    assert not notice["accepted"]
    call("privacy.accept", confirmed=True, version=notice["version"])
    assert call("privacy.notice")["accepted"]
    assert call("people.list") == []
    person = call("people.add", code="CI-1", name="Synthetic Test", role="CI")
    assert call("attendance.lookup", code="CI-1")["id"] == person["id"]
    call("settings.cooldown", value=120)
    assert call("settings.get")["cooldown"] == 120
    args = dict(code="CI-1", person_id=person["id"], confirmed=True)
    assert call("attendance.manual", **args)["recorded"]
    assert not call("attendance.manual", **args)["recorded"]
    assert len(call("attendance.history")) == 1
    csv = base64.b64decode(call("reports.export", format="csv")["base64"])
    assert b"CI-1" in csv
    xlsx = base64.b64decode(call("reports.export", format="xlsx")["base64"])
    with ZipFile(BytesIO(xlsx)) as book:
        assert b"CI-1" in book.read("xl/worksheets/sheet1.xml")
    call("people.delete", id=person["id"], confirmed=True)
    assert call("people.list") == []
    assert call("attendance.history") == []
print("Packaged engine smoke test passed.")
