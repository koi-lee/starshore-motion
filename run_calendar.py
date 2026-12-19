from public_calendar import lookup, RateLimited
import json, re, subprocess
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
HOST = '127.0.0.1:19650'
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT),**kwargs)
    def log_message(self,*args):pass
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Frame-Options','DENY')
        super().end_headers()
    def send_head(self):
        path=Path(self.translate_path(self.path)).resolve()
        if self.headers.get('Host')!=HOST or not path.is_relative_to(ROOT) or any(p.startswith('.') for p in path.relative_to(ROOT).parts) or (path.is_dir() and not (path/'index.html').is_file()) or path.suffix=='.py':
            return self.send_error(404)
        return super().send_head()
    def do_POST(self):
        if self.path!='/contributions/calendar' or self.headers.get('Host')!=HOST or self.headers.get('Origin')!='http://'+HOST:
            return self.send_error(403)
        try:
            size=int(self.headers.get('Content-Length','0'))
            if not 1<=size<=39:raise ValueError
            login=self.rfile.read(size).decode('ascii')
        except ValueError:return self.send_error(400)
        if not re.fullmatch('[a-zA-Z0-9]+(-[a-zA-Z0-9]+)*',login):return self.send_error(400)
        try:payload=json.dumps(lookup(login)).encode()
        except (BlockingIOError,RateLimited) as exc:
            self.send_response(429)
            self.send_header('Retry-After',str(getattr(exc,'seconds',2)))
            self.end_headers()
            return
        except KeyError:return self.send_error(502)
        except LookupError:return self.send_error(404)
        except (OSError,subprocess.SubprocessError,RuntimeError,ValueError,TypeError):return self.send_error(502)
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.end_headers()
        self.wfile.write(payload)

if __name__=='__main__':
    print('http://'+HOST+'/contributions/',flush=True)
    ThreadingHTTPServer(('127.0.0.1',19650),Handler).serve_forever()
