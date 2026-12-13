"""Launch the isolated GESAMTWERK test package over local HTTP."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import argparse
import functools
import webbrowser

root = Path(__file__).resolve().parent
if not (root / 'gesamtwerk-test.html').is_file():
    root = root.parent
parser = argparse.ArgumentParser()
parser.add_argument('--port', type=int, default=8765)
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
assert (root / 'gesamtwerk-test.html').is_file()
assert (root / 'preview-ow3' / 'weltbau.html').is_file()
assert (root / 'vendor' / 'playcanvas' / 'build' / 'playcanvas.mjs').is_file(), 'Use the packaged build'
if args.check:
    print('Game entry and local engine present')
    raise SystemExit(0)
class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.mjs': 'text/javascript', '.wasm':'application/wasm'}
    def end_headers(self):
        self.send_header('Cache-Control','no-cache')
        super().end_headers()
with ThreadingHTTPServer(('127.0.0.1', args.port),functools.partial(Handler,directory=str(root))) as httpd:
    url=f'http://127.0.0.1:{args.port}/gesamtwerk-test.html'
    print(url, flush=True)
    webbrowser.open(url)
    httpd.serve_forever()
