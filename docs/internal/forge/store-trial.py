"""Measure Forge v0.2.3 object traffic on loopback from a TikTools-app checkout."""
import collections
import hashlib
import http.server
import json
import os
from pathlib import Path
import re
import secrets
import subprocess
import tempfile
import threading
import time

BUDGET = 32 * 1024 * 1024
TOOLCHAIN = "1.100.1"


class Store(http.server.ThreadingHTTPServer):
    def __init__(self):
        self.bucket = "trial-" + secrets.token_hex(10)
        self.objects = {}
        self.lock = threading.Lock()
        self.counts = collections.Counter()
        self.writable = False
        super().__init__(("127.0.0.1", 0), Handler)


class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def reply(self, code, length=0):
        self.send_response(code)
        self.send_header("Content-Length", str(length))
        self.send_header("ETag", '"trial"')
        self.send_header("Last-Modified", self.date_time_string())
        self.end_headers()

    def do_GET(self):
        store = self.server
        with store.lock:
            content = store.objects.get(self.path)
            if content is None:
                store.counts[self.command + "_miss"] += 1
                return self.reply(404)
            store.counts[self.command] += 1
            if self.command == "GET":
                store.counts["read_bytes"] += len(content)
        self.reply(200, len(content))
        if self.command == "GET":
            self.wfile.write(content)

    do_HEAD = do_GET

    def do_PUT(self):
        store = self.server
        if not self.path.startswith("/" + store.bucket + "/"):
            return self.reply(403)
        length = self.headers.get("Content-Length", "")
        if not length.isdecimal() or not 0 < int(length) <= BUDGET:
            return self.reply(413)
        self.connection.settimeout(5)
        with store.lock:
            store.counts["PUT"] += 1
            if not store.writable:
                return self.reply(403)
            if sum(map(len, store.objects.values())) + int(length) > BUDGET:
                return self.reply(507)
            data = self.rfile.read(int(length))
            if len(data) != int(length):
                return self.reply(400)
            store.objects[self.path] = data
            store.counts["written_bytes"] += len(data)
        self.reply(200)


def measure(root, store, mode):
    offline = mode in ("warm", "cold")
    store.writable = mode == "writer"
    store.counts.clear()
    home = "writer" if mode == "warm" else mode
    env = {key: os.environ[key] for key in ("PATH", "HOME", "USER") if key in os.environ}
    env.update(
        RUSTUP_TOOLCHAIN=TOOLCHAIN, FORGE_BACKEND=str(Path.home() / ".forge/backend/librustc_codegen_forge.so"),
        FORGE_HOME=str(root / home), CARGO_TARGET_DIR=str(root / (mode + "-target")),
        CARGO_BUILD_BUILD_DIR=str(root / (mode + "-build")), CARGO_INCREMENTAL="0",
        CARGO_BUILD_JOBS="1", CARGO_PROFILE_TEST_DEBUG="0", CARGO_HTTP_PROXY="http://127.0.0.1:1",
        FORGE_JOBS="1", FORGE_THREADS="1", FORGE_CODEGEN_THREADS="1",
        FORGE_NATIVE_CACHE="0", RUSTC_WRAPPER="", FORGE_OFFLINE="1" if offline else "0",
        FORGE_STORE_S3_BUCKET=store.bucket, FORGE_STORE_S3_REGION="us-east-1",
        FORGE_STORE_S3_ENDPOINT=f"http://127.0.0.1:{store.server_port}",
        FORGE_STORE_S3_PATH_STYLE="true", FORGE_STORE_S3_TIMEOUT_SECS="2",
        FORGE_STORE_S3_ACCESS_KEY_ID=secrets.token_hex(12),
        FORGE_STORE_S3_SECRET_ACCESS_KEY=secrets.token_hex(24),
        FORGE_STORE_S3_READ_ONLY="false" if store.writable else "true",
    )
    started = time.monotonic()
    result = subprocess.run(
        [str(Path.home() / ".forge/bin/forge"), "+" + TOOLCHAIN, "test", "--no-llvm-fallback",
         "--locked", "-p", "tiktools-aggregation"],
        env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=240,
    )
    seconds = round(time.monotonic() - started, 2)
    log = re.sub(r"\x1b\[[0-9;]*m", "", result.stdout)
    tests = sum(map(int, re.findall(r"test result: ok\. (\d+) passed", log)))
    units = re.search(r"forge: (\d+) units? from the store.*?, (\d+) compiled", log)
    if result.returncode or not tests or not units:
        raise RuntimeError(f"{mode} failed or missing results (exit {result.returncode})")
    reused, compiled = map(int, units.groups())
    counts = store.counts
    if mode != "writer" and counts["PUT"]:
        raise RuntimeError("Unexpected write attempt")
    if offline and counts:
        raise RuntimeError("Unexpected network activity")
    if mode == "writer" and not counts["written_bytes"]:
        raise RuntimeError(f"No objects uploaded ({dict(counts)}, {units.group(0)})")
    if mode == "reader" and not (counts["read_bytes"] and reused):
        raise RuntimeError("No remote reuse")
    if mode == "warm" and not reused:
        raise RuntimeError("No local reuse")
    print(json.dumps(dict(mode=mode, seconds=seconds, tests=tests, reused=reused, compiled=compiled,
                          bytes=sum(map(len, store.objects.values())), objects=len(store.objects),
                          requests=counts)), flush=True)
    return tests


def main():
    pins = Path("scripts/lib/forge-compiler.mjs").read_text()
    for name, key in (("bin/forge", "EXECUTABLE"), ("backend/librustc_codegen_forge.so", "BACKEND")):
        digest = hashlib.sha256((Path.home() / ".forge" / name).read_bytes()).hexdigest()
        if f"const FORGE_{key}_SHA = '{digest}'" not in pins:
            raise RuntimeError(f"Installed {name} does not match the app pin")
    with tempfile.TemporaryDirectory() as temp, Store() as store:
        thread = threading.Thread(target=store.serve_forever, daemon=True)
        thread.start()
        try:
            totals = [measure(Path(temp), store, m) for m in ("writer", "reader", "warm", "cold")]
        finally:
            store.shutdown()
            thread.join()
        store.server_close()
        totals.append(measure(Path(temp), store, "outage"))
        if len(set(totals)) != 1:
            raise RuntimeError("Test count changed across runs")


if __name__ == "__main__":
    main()
