#!/usr/bin/env python3
"""
NexusCRM Enterprise System Health & Observability Diagnostic Tool
"""
import sys
import json
import urllib.request
import urllib.error

BASE_URL = "http://localhost:8000/api/v1"


def check_endpoint(name: str, url: str) -> dict:
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "NexusCRM-HealthProbe/1.0"})
        with urllib.request.urlopen(req, timeout=5) as response:
            status_code = response.getcode()
            body = json.loads(response.read().decode())
            return {"name": name, "status": "HEALTHY", "code": status_code, "data": body.get("data", {})}
    except Exception as exc:
        return {"name": name, "status": "UNHEALTHY", "error": str(exc)}


def main():
    print("=" * 65)
    print(" 🩺  NexusCRM System Health & Observability Diagnostic")
    print("=" * 65)

    checks = [
        ("Base Health Check", f"{BASE_URL}/health"),
        ("Database Connection", f"{BASE_URL}/health/db"),
        ("System Metrics & Telemetry", f"{BASE_URL}/health/metrics"),
        ("Active Domain Modules", f"{BASE_URL}/health/modules"),
    ]

    all_passed = True
    for name, url in checks:
        res = check_endpoint(name, url)
        status_icon = "✅" if res["status"] == "HEALTHY" else "❌"
        print(f" {status_icon}  {name:<30} [{res['status']}]")
        if res["status"] != "HEALTHY":
            all_passed = False
            print(f"     Error: {res.get('error')}")
        else:
            if "total_modules" in res.get("data", {}):
                print(f"     Registered Modules: {res['data']['total_modules']} active domains")

    print("-" * 65)
    if all_passed:
        print(" 🎉  All NexusCRM system probes operating at peak performance.")
        sys.exit(0)
    else:
        print(" ⚠️  One or more service health checks failed.")
        sys.exit(1)


if __name__ == "__main__":
    main()
