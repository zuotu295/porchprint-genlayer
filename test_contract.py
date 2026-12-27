"""Offline state tests. The oracle is scripted, not a GenVM emulator."""
import json
import sys
import unittest
from types import SimpleNamespace as NS
from unittest.mock import patch

gl = NS(Contract=object, public=NS(view=lambda f: f, write=lambda f: f),
        vm=NS(UserError=ValueError), message=NS(sender_address="owner"),
        nondet=NS(), eq_principle=NS(strict_eq=lambda f: f()))
with patch.dict(sys.modules, genlayer=NS(gl=gl, TreeMap=dict)):
    from contracts.main import Porchprint, decide


class TestState(unittest.TestCase):
    def setUp(self):
        gl.message.sender_address = "owner"
        self.app = Porchprint()
        self.app.records = {}

    def vote(self, label):
        gl.nondet.exec_prompt = lambda prompt: label

    def state(self, key="owner"):
        return json.loads(self.app.inspect_record(key))

    def reject(self, method, *args):
        before = self.app.records.copy()
        with self.assertRaises(ValueError):
            method(*args)
        self.assertEqual(before, self.app.records)

    def test_invalid_output(self):
        self.vote("invented")
        self.reject(decide, "test", "evidence", ["YES", "NO"])

    def test_distinct_witnesses(self):
        self.app.pin("Elm pier", "Yellow sail")
        self.reject(self.app.annotate, "owner", "Self vote")
        for actor in ("a", "b"):
            gl.message.sender_address = actor
            self.vote("SUPPORT")
            self.app.annotate("owner", "I saw yellow")
            self.reject(self.app.annotate, "owner", "Repeat vote")
        self.assertEqual(self.state()["status"], "corroborated")
        gl.message.sender_address = "c"
        self.vote("CONFLICT")
        self.app.annotate("owner", "I saw red")
        self.assertEqual(self.state()["status"], "contested")

    def test_aside(self):
        self.app.pin("Elm pier", "Yellow sail")
        self.reject(self.app.pin, "Other scene", "Replacement")
        gl.message.sender_address = "b"
        self.vote("ASIDE")
        self.app.annotate("owner", "Unrelated observation")
        self.assertEqual(self.state()["support"], 0)
