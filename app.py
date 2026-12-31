"""Run Handwritten Mail on your own computer:  python app.py
Needs only Python 3. Nothing to install, and your letters stay in the browser unless you connect an AI service."""
import functools, http.server, os, threading, webbrowser

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("PORT", 5000))

if __name__ == "__main__":
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=HERE)
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as server:
        url = f"http://127.0.0.1:{PORT}"
        print(f"Handwritten Mail is open at {url}  (Ctrl+C to stop)")
        threading.Timer(0.5, webbrowser.open, [url]).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
