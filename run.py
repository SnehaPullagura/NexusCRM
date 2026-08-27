"""
NexusCRM Enterprise — Unified Entry Point & Local Development Launcher
"""
import argparse
import os
import subprocess
import sys
import time

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")
FRONTEND_DIR = os.path.join(ROOT_DIR, "frontend")


def start_backend(port: int = 8000, reload: bool = True):
    print(f"🚀 Starting NexusCRM FastAPI Backend on http://localhost:{port}...")
    cmd = [sys.executable, "-m", "uvicorn", "app.main:app", "--port", str(port), "--host", "0.0.0.0"]
    if reload:
        cmd.append("--reload")
    return subprocess.Popen(cmd, cwd=BACKEND_DIR)


def start_frontend(port: int = 5173):
    print(f"✨ Starting NexusCRM React+Vite Frontend on http://localhost:{port}...")
    npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
    return subprocess.Popen([npm_cmd, "run", "dev"], cwd=FRONTEND_DIR)


def main():
    parser = argparse.ArgumentParser(description="NexusCRM Unified Application Runner")
    parser.add_argument("--backend", action="store_true", help="Run FastAPI backend only")
    parser.add_argument("--frontend", action="store_true", help="Run React frontend only")
    parser.add_argument("--all", action="store_true", default=True, help="Run both backend and frontend servers")
    parser.add_argument("--port", type=int, default=8000, help="Backend port (default 8000)")
    args = parser.parse_args()

    processes = []
    try:
        if args.backend or (args.all and not args.frontend):
            p_back = start_backend(port=args.port)
            processes.append(p_back)

        if args.frontend or (args.all and not args.backend):
            p_front = start_frontend()
            processes.append(p_front)

        print("\nNexusCRM services are running. Press Ctrl+C to terminate all services.\n")
        while True:
            time.sleep(1)
            for p in processes:
                if p.poll() is not None:
                    print(f"A service exited with code {p.returncode}. Shutting down...")
                    return

    except KeyboardInterrupt:
        print("\nShutting down NexusCRM services...")
    finally:
        for p in processes:
            p.terminate()
            p.wait()
        print("All NexusCRM services stopped.")


if __name__ == "__main__":
    main()
