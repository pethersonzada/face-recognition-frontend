import base64
import tempfile
import unittest
from pathlib import Path
from face_capture.storage import Store
from face_capture.studio_bridge import dispatch

class BridgeTests(unittest.TestCase):
    def test_manual_workflow(self):
        with tempfile.TemporaryDirectory() as tmp:
            store = Store(Path(tmp) / "test.sqlite3")
            try:
                notice = dispatch(store, {"action": "privacy.notice"})
                self.assertFalse(notice["accepted"])
                with self.assertRaises(ValueError):
                    dispatch(store, {"action": "people.list"})
                for args in ({"confirmed": False, "version": notice["version"]},
                             {"confirmed": True, "version": "obsolete"}):
                    with self.assertRaises(ValueError):
                        dispatch(store, {"action": "privacy.accept", "args": args})
                dispatch(store, {"action": "privacy.accept", "args": {
                    "confirmed": True, "version": notice["version"]}})
                self.assertTrue(dispatch(store, {"action": "privacy.notice"})["accepted"])
                with self.assertRaises(ValueError):
                    dispatch(store, {"action": "biometrics.enroll", "args": {"person_id": 1, "images": [], "consent": False}})
                person = dispatch(store, {"action": "people.add", "args": {
                    "code": "A1", "name": "Teste", "role": "Turma"}})
                self.assertEqual(len(dispatch(store, {"action": "people.list"})), 1)
                for images in ([], [""] * 9, ["not-base64"] * 3):
                    with self.assertRaises(ValueError):
                        dispatch(store, {"action": "biometrics.enroll", "args": {"person_id": person["id"], "images": images, "consent": True}})
                with self.assertRaisesRegex(ValueError, "18 MB"):
                    dispatch(store, {"action": "biometrics.enroll", "args": {"person_id": person["id"], "images": ["a" * (9 * 1024 * 1024)] * 3, "consent": True}})
                for image in ("not-base64", base64.b64encode(b"not an image").decode("ascii")):
                    with self.assertRaises(ValueError):
                        dispatch(store, {"action": "biometrics.recognize", "args": {"image": image}})
                self.assertEqual(dispatch(store, {"action": "biometrics.recognize", "args": {"image": base64.b64encode(bytes.fromhex("ffd8ff") + b"0" * 10).decode("ascii")}}), {"recognized": False, "recorded": False})
                dispatch(store, {"action": "settings.cooldown", "args": {"value": 120}})
                self.assertEqual(dispatch(store, {"action": "settings.get"})["cooldown"], 120)
                with self.assertRaises(ValueError):
                    dispatch(store, {"action": "attendance.manual", "args": {"code": "A1"}})
                found = dispatch(store, {"action": "attendance.lookup", "args": {"code": "A1"}})
                self.assertEqual(found["id"], person["id"])
                req = {"action": "attendance.manual", "args": {"code": "A1",
                       "person_id": found["id"], "confirmed": True}}
                self.assertTrue(dispatch(store, req)["recorded"])
                self.assertFalse(dispatch(store, req)["recorded"])
                self.assertEqual(len(dispatch(store, {"action": "attendance.history"})), 1)
                for fmt, signature in (("csv", b"\xef\xbb\xbf"), ("xlsx", b"PK")):
                    report = dispatch(store, {"action": "reports.export", "args": {"format": fmt}})
                    self.assertEqual(report["filename"], f"presencas.{fmt}")
                    self.assertTrue(base64.b64decode(report["base64"]).startswith(signature))
                dispatch(store, {"action": "people.active", "args": {
                    "id": person["id"], "active": False}})
                with self.assertRaises(ValueError):
                    dispatch(store, req)
                with self.assertRaises(ValueError):
                    dispatch(store, {"action": "people.delete", "args": {"id": person["id"]}})
                dispatch(store, {"action": "people.delete", "args": {"id": person["id"], "confirmed": True}})
                self.assertEqual(dispatch(store, {"action": "people.list"}), [])
                self.assertEqual(dispatch(store, {"action": "attendance.history"}), [])
                with self.assertRaises(ValueError):
                    dispatch(store, {"action": "unknown"})
            finally:
                store.close()
