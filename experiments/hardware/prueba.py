"""Requires Python 3.8+. No installations, outgoing requests or browser flags."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent

class Files(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.mjs': 'text/javascript', '.js': 'text/javascript'}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        if self.path not in ('/', '/index.html', '/app.js', '/stage.mjs', '/machine.raw', '/gifts.raw', '/shelf.raw', '/font.css', '/OFL.txt', '/heart.webp', '/rose.webp'):
            self.send_error(404)
            return None
        return super().send_head()

    def end_headers(self):
        self.send_header('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; font-src data:; img-src 'self' data:; frame-ancestors 'none'")
        self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
        super().end_headers()

if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), Files) as server:
        print(f'Abre http://127.0.0.1:{server.server_port}/ en tu navegador. Ctrl+C para cerrar.', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
