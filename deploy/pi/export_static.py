#!/usr/bin/env python3
"""Copy the built invitation and render its two public pages for Raspberry Pi."""

from pathlib import Path
import shutil
from urllib.request import urlopen


ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "deploy" / "pi" / "site"
PREVIEW = "http://127.0.0.1:8787"


def main() -> None:
    built = ROOT / "dist" / "client"
    if not (built / "_next").is_dir():
        raise SystemExit("Build the site first with `npm run build`.")
    shutil.rmtree(OUTPUT, ignore_errors=True)
    shutil.copytree(built, OUTPUT)
    for route, filename in (("/", "index.html"), ("/organizer", "organizer.html")):
        with urlopen(PREVIEW + route, timeout=15) as response:
            if response.status != 200:
                raise RuntimeError(f"Preview returned {response.status} for {route}")
            html = response.read()
        if b"<html" not in html or b"</html>" not in html:
            raise RuntimeError(f"Incomplete HTML for {route}")
        (OUTPUT / filename).write_bytes(html)
    print(f"Exported invitation to {OUTPUT}")


if __name__ == "__main__":
    main()
