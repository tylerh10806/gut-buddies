import functools
import html
import http.server
import os
import sys
import urllib.parse


def hidden(path):
    """True if any part of the requested path is a dotfile or dot folder (.git, .env, ..).
    The path is decoded until it stops changing, so %2e and %252e are seen as dots."""
    path = path.split("?", 1)[0].split("#", 1)[0]
    for _ in range(5):
        decoded = urllib.parse.unquote(path)
        if decoded == path:
            break
        path = decoded
    return any(part.startswith(".") for part in path.replace("\\", "/").split("/"))


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        super().end_headers()

    # The game and admin are plain files; nothing starting with a dot is part of them.
    def send_head(self):
        if hidden(self.path):
            self.send_error(404, "File not found")
            return None
        return super().send_head()

    def list_directory(self, path):
        # Same listing as the standard one, without the dot entries.
        import io
        names = sorted((n for n in os.listdir(path) if not n.startswith(".")), key=str.lower)
        rows = "".join(
            '<li><a href="{}">{}</a></li>'.format(
                urllib.parse.quote(n + ("/" if os.path.isdir(os.path.join(path, n)) else "")),
                html.escape(n + ("/" if os.path.isdir(os.path.join(path, n)) else "")),
            )
            for n in names
        )
        title = html.escape(urllib.parse.unquote(self.path.split("?", 1)[0]))
        body = f"<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>Directory listing for {title}</title></head><body><h1>Directory listing for {title}</h1><hr><ul>{rows}</ul><hr></body></html>".encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        return io.BytesIO(body)


if __name__ == "__main__":
    script_dir = os.path.dirname(os.path.abspath(__file__))
    handler = functools.partial(NoCacheHandler, directory=script_dir)
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8731
    http.server.test(HandlerClass=handler, port=port)
