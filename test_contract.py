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
    from contracts.main import Porchprint, findings


A, B, C, D, E = ["0x" + ch * 40 for ch in "abcde"]
TEXT = "Original testimony"


class TestState(unittest.TestCase):
    def setUp(self):
        gl.message.sender_address = A
        self.app = Porchprint()
        self.app.records = {}


    def vote(self, *values):
        def reply(prompt):
            schema = json.loads(prompt.split("Schema: ")[1].split(" CONTEXT:")[0])
            return json.dumps(dict(zip(schema, values), quote="Original"))
        gl.nondet.exec_prompt = reply

    def state(self, key=A):
        return json.loads(self.app.inspect_record(key))

    def reject(self, method, *args):
        before = self.app.records.copy()
        with self.assertRaises(ValueError):
            method(*args)
        self.assertEqual(before, self.app.records)

    def test_unanchored(self):
        self.vote("OK")
        self.reject(findings, "test", [], "unrelated", {"check": ["OK"]})

    def test_invalid_label(self):
        self.vote("INVENTED")
        self.reject(findings, "test", [], TEXT, {"check": ["OK"]})

    def test_independence(self):
        self.app.pin("Lantern Pier", TEXT)
        self.reject(self.app.annotate, A, "diary A", TEXT)
        self.vote("SAME", "SUPPORT", "DIRECT", "NEW")
        for who, source in [(B,"diary A"),(C,"DIARY A"),(D,"diary D")]:
            gl.message.sender_address = who
            self.app.annotate(A, source, TEXT+who)
        self.assertEqual(self.state()["support"], 2)
        self.assertEqual(self.state()["status"], "corroborated")
        gl.message.sender_address = E
        self.vote("SAME", "CONFLICT", "DIRECT", "NEW")
        self.app.annotate(A, "record E", TEXT)
        self.assertEqual(self.state()["status"], "contested")

    def test_hearsay(self):
        self.app.pin("Lantern Pier", TEXT)
        gl.message.sender_address = B
        self.vote("SAME", "CONFLICT", "HEARSAY", "NEW")
        self.app.annotate(A, "diary B", TEXT)
        self.assertEqual(self.state()["status"], "open")
        self.reject(self.app.annotate, A, "diary C", TEXT)
