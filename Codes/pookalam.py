"""
Code-a-Pookalam 2026 - Vismaya Pookalam
Main entry Python runner for launching the Pookalam application in your default browser.
"""
import os
import sys
import webbrowser
import http.server
import socketserver
import threading
import time

def run():
    port = 8000
    script_dir = os.path.dirname(os.path.abspath(__file__))
    
    # Anchor to the workspace root directory so both Codes/ and Audio/ are accessible
    root_dir = os.path.abspath(os.path.join(script_dir, "..")) if os.path.basename(script_dir) == "Codes" else script_dir
    os.chdir(root_dir)

    index_rel_path = "Codes/index.html" if os.path.exists(os.path.join(root_dir, "Codes", "index.html")) else "index.html"

    print("=" * 65)
    print(" 🌸 Code-a-Pookalam 2026 — Vismaya Pookalam 🌸 ")
    print("=" * 65)
    print(f" Launching Vismaya Pookalam in your default browser...")

    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, format, *args):
            pass  # Suppress request logging for clean terminal output

    url = f"http://localhost:{port}/{index_rel_path}"
    try:
        httpd = socketserver.TCPServer(("", port), QuietHandler)
        server_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        server_thread.start()
        print(f" Serving at: {url}")
        print(" Press Ctrl+C in terminal to stop.")
        webbrowser.open(url)
        while True:
            time.sleep(1)
    except OSError:
        # Port already in use or socket blocked, fallback to direct file opening
        direct_path = os.path.join(root_dir, index_rel_path)
        print(f" Port {port} busy. Opening {direct_path} directly...")
        webbrowser.open(f"file:///{os.path.abspath(direct_path)}")
    except KeyboardInterrupt:
        print("\n Server stopped. Happy Onam!")

if __name__ == "__main__":
    run()
