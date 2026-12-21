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
                person = dispatch(store, {"action": "people.add", "args": {
                    "code": "A1", "name": "Teste", "role": "Turma"}})
                self.assertEqual(len(dispatch(store, {"action": "people.list"})), 1)
                req = {"action": "attendance.manual", "args": {"code": "A1"}}
                self.assertTrue(dispatch(store, req)["recorded"])
                self.assertFalse(dispatch(store, req)["recorded"])
                self.assertEqual(len(dispatch(store, {"action": "attendance.history"})), 1)
                dispatch(store, {"action": "people.active", "args": {
                    "id": person["id"], "active": False}})
                with self.assertRaises(ValueError):
                    dispatch(store, req)
                with self.assertRaises(ValueError):
                    dispatch(store, {"action": "unknown"})
            finally:
                store.close()
