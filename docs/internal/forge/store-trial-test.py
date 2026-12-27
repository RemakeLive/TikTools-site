"""Check loopback object accounting and access boundaries without running Cargo."""
from http.client import HTTPConnection
from pathlib import Path
import runpy
import threading
import unittest

trial = runpy.run_path(str(Path(__file__).with_name("store-trial.py")))


class StoreTest(unittest.TestCase):
    def setUp(self):
        self.store = trial["Store"]()
        self.addCleanup(self.store.server_close)
        threading.Thread(target=self.store.serve_forever, daemon=True).start()
        self.addCleanup(self.store.shutdown)
        self.key = f"/{self.store.bucket}/sample"

    def request(self, method, content=None, path=None, **headers):
        client = HTTPConnection(*self.store.server_address, timeout=3)
        try:
            client.request(method, path or self.key, body=content, headers=headers)
            response = client.getresponse()
            return response.status, response.read()
        finally:
            client.close()

    def test_reader_cannot_replace_a_published_object(self):
        self.assertEqual(self.request("GET"), (404, b""))
        self.store.writable = True
        self.assertEqual(self.request("PUT", b"abc"), (200, b""))
        self.store.writable = False
        self.assertEqual(self.request("PUT", b"xyz"), (403, b""))
        self.assertEqual(self.request("HEAD"), (200, b""))
        self.assertEqual(self.request("GET"), (200, b"abc"))
        self.assertEqual(self.store.counts, {
            "GET_miss": 1, "GET": 1, "HEAD": 1, "PUT": 2, "written_bytes": 3, "read_bytes": 3,
        })

    def test_writer_is_confined_to_the_disposable_bucket_and_byte_limit(self):
        self.store.writable = True
        self.assertEqual(self.request("PUT", b"a", "/other/key"), (403, b""))
        oversized = {"Content-Length": str(trial["BUDGET"] + 1)}
        self.assertEqual(self.request("PUT", **oversized), (413, b""))
        self.assertEqual(self.request("PUT", b"a"), (200, b""))
        full = {"Content-Length": str(trial["BUDGET"])}
        self.assertEqual(self.request("PUT", path=self.key + "2", **full), (507, b""))
        self.assertEqual(self.store.objects, {self.key: b"a"})


if __name__ == "__main__":
    unittest.main()
