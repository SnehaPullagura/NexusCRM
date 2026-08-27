#!/usr/bin/env python3
"""
NexusCRM Enterprise Repository Archiver
Properly archives the entire repository including .git directory, dotfiles, lockfiles, and configs.
"""
import os
import sys
import zipfile
import time

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZIP_DEST = "D:\\NexusCRM.zip"

EXCLUDE_DIRS = {
    "__pycache__",
    ".pytest_cache",
    "dist",
    ".vite",
}


def make_zip():
    print(f"[*] Starting enterprise archive creation for: {ROOT_DIR}")
    print(f"[*] Target output file: {ZIP_DEST}")
    t0 = time.time()

    file_count = 0
    with zipfile.ZipFile(ZIP_DEST, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as zipf:
        for root, dirs, files in os.walk(ROOT_DIR):
            # Skip caches
            dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS and not d.endswith(".egg-info")]

            for file in files:
                # Skip temp/swap/zip files themselves
                if file.endswith((".pyc", ".pyo", ".pyd", ".swp")) or file == "NexusCRM.zip":
                    continue

                abs_path = os.path.join(root, file)
                # Archive relative to ROOT_DIR so inside the zip it's NexusCRM/... or root
                rel_path = os.path.relpath(abs_path, ROOT_DIR)

                zipf.write(abs_path, rel_path)
                file_count += 1
                if file_count % 1000 == 0:
                    print(f"   Processed {file_count} files (including .git history & dotfiles)...")

    duration = time.time() - t0
    size_mb = os.path.getsize(ZIP_DEST) / (1024 * 1024)
    print(f"\n[+] Archive completed successfully in {duration:.2f}s!")
    print(f"[+] Total files archived: {file_count}")
    print(f"[+] Archive Size: {size_mb:.2f} MB")
    print(f"[+] Location: {ZIP_DEST}")


if __name__ == "__main__":
    make_zip()
