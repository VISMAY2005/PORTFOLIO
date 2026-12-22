#!/usr/bin/env python3
"""serve.py — local server for the portfolio with automatic media discovery.

    python serve.py            # http://localhost:8000
    python serve.py 5500       # another port

Drag photographs / gallery images / music into assets/media/... then simply REFRESH the page:
data/media-manifest.js is regenerated on every request, and nothing is cached."""
import sys, os, webbrowser, http.server, socketserver, threading
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
import importlib.util
spec = importlib.util.spec_from_file_location('build_media', os.path.join(HERE, 'tools', 'build-media.py'))
bm = importlib.util.module_from_spec(spec); spec.loader.exec_module(bm)

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, max-age=0')
        super().end_headers()
    def do_GET(self):
        if self.path.split('?')[0] == '/data/media-manifest.js':
            try:
                body = bm.build(thumbs=True, quiet=True).encode('utf-8')
            except Exception as e:
                body = ('window.MEDIA_MANIFEST = null; /* scan failed: %s */' % e).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/javascript; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers(); self.wfile.write(body); return
        return super().do_GET()
    def log_message(self, fmt, *args):
        if '/assets/' not in (args[0] if args else ''):
            super().log_message(fmt, *args)

class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    srv = Server(('127.0.0.1', port), Handler)
    url = 'http://localhost:%d/' % port
    print('Vismay XP running at', url, ' (Ctrl+C to stop)')
    print('Drop files into assets/media/photography, assets/media/gallery/<category>, assets/media/music and refresh.')
    if '--no-browser' not in sys.argv:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try: srv.serve_forever()
    except KeyboardInterrupt: print('\nstopped')
