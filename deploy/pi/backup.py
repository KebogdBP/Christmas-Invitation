#!/usr/bin/env python3
"""Keep seven consistent local SQLite snapshots of invitation replies."""

from datetime import datetime
import os
from pathlib import Path
import sqlite3


ROOT = Path(__file__).resolve().parent
DATA = Path(os.environ.get("CHRISTMAS_DATA_DIR", str(ROOT / "data")))
SOURCE = DATA / "replies.sqlite3"
BACKUPS = DATA / "backups"


def main() -> None:
    os.umask(0o077)
    BACKUPS.mkdir(parents=True, exist_ok=True)
    target = BACKUPS / f"replies-{datetime.now():%Y-%m-%d}.sqlite3"
    temporary = target.with_suffix(".tmp")
    with sqlite3.connect(SOURCE) as source, sqlite3.connect(temporary) as destination:
        source.backup(destination)
    temporary.replace(target)
    for old in sorted(BACKUPS.glob("replies-*.sqlite3"))[:-7]:
        old.unlink()
    print(f"Backed up RSVP database to {target}")


if __name__ == "__main__":
    main()
