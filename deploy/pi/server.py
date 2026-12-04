#!/usr/bin/env python3
"""Serve the Christmas invitation and its guest and callback forms."""

from contextlib import closing
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import hmac
import json
import mimetypes
import os
from pathlib import Path
import re
import sqlite3
from threading import Event, Thread
from urllib.parse import unquote, urlencode, urlsplit
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parent
SITE = ROOT / "site"
DATA = Path(os.environ.get("CHRISTMAS_DATA_DIR", str(ROOT / "data")))
DATABASE = DATA / "replies.sqlite3"
ORGANIZER_KEY = os.environ.get("RSVP_ORGANIZER_KEY", "")
PUBLIC_ORIGIN = os.environ.get("PUBLIC_ORIGIN", "").rstrip("/")
OLD_ORIGIN = "https://rozhdestvo-timashevsk-2026.kropsoft-corp.chatgpt.site"
UUID = re.compile(r"^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$", re.I)
PHONE = re.compile(r"\+?[0-9 ().-]{10,30}")
MAX_BOT_TOKEN = os.environ.get("MAX_BOT_TOKEN", "")
MAX_TARGET = {
    name: value for name, value in (
        ("chat_id", os.environ.get("MAX_CHAT_ID", "")),
        ("user_id", os.environ.get("MAX_USER_ID", "")),
    ) if re.fullmatch(r"-?[0-9]+", value)
}
MAX_CONFIGURED = bool(MAX_BOT_TOKEN and len(MAX_TARGET) == 1)
MAX_WAKE = Event()


def db() -> sqlite3.Connection:
    connection = sqlite3.connect(DATABASE, timeout=10)
    connection.row_factory = sqlite3.Row
    return connection


def timestamp(value: datetime | None = None) -> str:
    return (value or datetime.now(timezone.utc)).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def init_db() -> None:
    DATA.mkdir(parents=True, exist_ok=True)
    with closing(db()) as connection, connection:
        connection.execute("PRAGMA journal_mode=WAL")
        connection.executescript("""
            CREATE TABLE IF NOT EXISTS replies (
                id TEXT PRIMARY KEY, name TEXT NOT NULL, attendance TEXT NOT NULL,
                children INTEGER NOT NULL, updated_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS visits (id TEXT PRIMARY KEY);
            CREATE TABLE IF NOT EXISTS callback_requests (
                id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL,
                created_at TEXT NOT NULL, max_attempted_at TEXT, max_sent_at TEXT
            );
            INSERT OR IGNORE INTO visits (id) SELECT id FROM replies;
        """)


def counts(connection: sqlite3.Connection) -> dict:
    row = connection.execute("""
        SELECT (SELECT count(*) FROM visits) AS visitors,
               count(CASE WHEN attendance = 'yes' THEN 1 END) AS yes,
               count(CASE WHEN attendance = 'no' THEN 1 END) AS no
        FROM replies
    """).fetchone()
    return dict(row)


def clean_name(value: object) -> str:
    return " ".join(value.split()) if isinstance(value, str) else ""


def clean_phone(value: object) -> str:
    if not isinstance(value, str) or not PHONE.fullmatch(value):
        return ""
    digits = re.sub(r"[^0-9]", "", value)
    if not 10 <= len(digits) <= 15:
        return ""
    if not value.startswith("+") and len(digits) == 11 and digits[0] == "8":
        digits = "7" + digits[1:]
    return ("+" if value.startswith("+") or len(digits) == 11 and digits[0] == "7" else "") + digits


def deliver_callbacks() -> None:
    endpoint = "https://platform-api2.max.ru/messages?" + urlencode(MAX_TARGET)
    while True:
        MAX_WAKE.clear()
        retry_before = timestamp(datetime.now(timezone.utc) - timedelta(minutes=5))
        try:
            with closing(db()) as connection, connection:
                rows = connection.execute("""
                    SELECT id, name, phone FROM callback_requests
                    WHERE max_sent_at IS NULL AND (max_attempted_at IS NULL OR max_attempted_at <= ?)
                    ORDER BY created_at LIMIT 25
                """, (retry_before,)).fetchall()
            for row in rows:
                with closing(db()) as connection, connection:
                    connection.execute("UPDATE callback_requests SET max_attempted_at = ? WHERE id = ?", (timestamp(), row["id"]))
                text = f"Рождественское приглашение · просьба перезвонить\nИмя: {row['name']}\nТелефон: {row['phone']}"
                request = Request(
                    endpoint, json.dumps({"text": text}, ensure_ascii=False).encode(), method="POST",
                    headers={"Content-Type": "application/json", "Authorization": MAX_BOT_TOKEN},
                )
                try:
                    with urlopen(request, timeout=8) as response:
                        if response.status != 200:
                            continue
                except (OSError, ValueError):
                    print("MAX notification will be retried", flush=True)
                    continue
                with closing(db()) as connection, connection:
                    connection.execute("UPDATE callback_requests SET max_sent_at = ? WHERE id = ?", (timestamp(), row["id"]))
        except sqlite3.Error:
            print("Could not update MAX notification queue", flush=True)
        MAX_WAKE.wait(30)


class Handler(BaseHTTPRequestHandler):
    server_version = "ChristmasInvitation/2"

    def send_body(self, status: int, body: bytes, content_type: str, cache: str = "no-store") -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", cache)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Robots-Tag", "noindex")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def json_response(self, status: int, payload: dict) -> None:
        self.send_body(status, json.dumps(payload, ensure_ascii=False).encode(), "application/json; charset=utf-8")

    def organizer_authorized(self) -> bool:
        supplied = self.headers.get("Authorization", "").encode()
        expected = f"Bearer {ORGANIZER_KEY}".encode()
        return bool(ORGANIZER_KEY) and hmac.compare_digest(supplied, expected)

    def send_dashboard(self) -> None:
        with closing(db()) as connection:
            connection.execute("BEGIN")
            rows = connection.execute(
                "SELECT id, name, attendance, nullif(children, -1) AS children, updated_at AS updatedAt "
                "FROM replies ORDER BY updated_at DESC"
            ).fetchall()
            callbacks = connection.execute(
                "SELECT id, name, phone, created_at AS createdAt, max_sent_at AS maxSentAt "
                "FROM callback_requests ORDER BY created_at DESC"
            ).fetchall()
            stats = counts(connection)
        self.json_response(200, {
            "rows": [dict(row) for row in rows], "stats": stats,
            "callbacks": [dict(row) for row in callbacks], "maxConfigured": MAX_CONFIGURED,
        })

    def do_HEAD(self) -> None:
        self.do_GET()

    def do_GET(self) -> None:
        path = urlsplit(self.path).path
        if path == "/api/organizer":
            if not self.organizer_authorized():
                return self.json_response(401, {"error": "unauthorized"})
            return self.send_dashboard()
        if path == "/api/stats":
            with closing(db()) as connection:
                return self.json_response(200, {"stats": counts(connection)})
        if path.startswith("/api/"):
            return self.json_response(404, {"error": "not_found"})

        if path in ("/admin", "/admin/"):
            filename = "admin.html"
        elif path in ("/", "/organizer", "/organizer/"):
            filename = "organizer.html" if path.startswith("/organizer") else "index.html"
        else:
            filename = unquote(path).lstrip("/")
            if any(part.startswith(".") for part in Path(filename).parts):
                return self.send_body(404, b"Not found", "text/plain")
        file = (SITE / filename).resolve()
        if not file.is_relative_to(SITE.resolve()) or not file.is_file():
            return self.send_body(404, b"Not found", "text/plain")
        body = file.read_bytes()
        if filename.endswith(".html") and PUBLIC_ORIGIN:
            body = body.replace(OLD_ORIGIN.encode(), PUBLIC_ORIGIN.encode())
        mime = mimetypes.guess_type(filename)[0] or "application/octet-stream"
        if mime.startswith("text/") or mime in ("application/javascript", "application/json"):
            mime += "; charset=utf-8"
        cache = "public, max-age=31536000, immutable" if filename.startswith("_next/static/") else "no-store"
        self.send_body(200, body, mime, cache)

    def read_submission(self) -> dict | None:
        origin = self.headers.get("Origin")
        if (
            self.headers.get("Sec-Fetch-Site") == "cross-site"
            or (PUBLIC_ORIGIN and origin and origin != PUBLIC_ORIGIN)
            or self.headers.get("Content-Type", "").partition(";")[0].strip().lower() != "application/json"
            or self.headers.get("Transfer-Encoding")
        ):
            return None
        try:
            length = int(self.headers.get("Content-Length", "-1"))
            if not 0 < length <= 2000:
                raise ValueError("invalid length")
            payload = json.loads(self.rfile.read(length))
        except (ValueError, RecursionError):
            return None
        if not isinstance(payload, dict):
            return None
        record_id = payload.get("id")
        if not isinstance(record_id, str) or not UUID.fullmatch(record_id):
            return None
        return payload

    def do_PATCH(self) -> None:
        if urlsplit(self.path).path != "/api/organizer":
            return self.json_response(404, {"error": "not_found"})
        if not self.organizer_authorized():
            return self.json_response(401, {"error": "unauthorized"})
        payload = self.read_submission()
        if payload is None:
            return self.json_response(400, {"error": "invalid_request"})

        kind = payload.get("kind")
        name = clean_name(payload.get("name"))
        if name and not 2 <= len(name) <= 80:
            return self.json_response(400, {"error": "invalid_name"})

        with closing(db()) as connection, connection:
            if kind == "reply":
                attendance = payload.get("attendance")
                children = payload.get("children")
                updated = payload.get("previousUpdatedAt")
                if attendance not in ("yes", "no") or not isinstance(updated, str):
                    return self.json_response(400, {"error": "invalid_response"})
                if attendance == "yes" and not name:
                    return self.json_response(400, {"error": "invalid_name"})
                if children is not None and (type(children) is not int or not 0 <= children <= 100):
                    return self.json_response(400, {"error": "invalid_children"})
                if attendance == "no":
                    children = 0
                row = connection.execute(
                    "UPDATE replies SET name=?, attendance=?, children=?, updated_at=? WHERE id=? AND updated_at=?",
                    (name, attendance, -1 if children is None else children, timestamp(), payload["id"], updated),
                )
            elif kind == "callback":
                phone = clean_phone(payload.get("phone"))
                previous_name = payload.get("previousName")
                previous_phone = payload.get("previousPhone")
                if not name:
                    return self.json_response(400, {"error": "invalid_name"})
                if not phone or not isinstance(previous_name, str) or not isinstance(previous_phone, str):
                    return self.json_response(400, {"error": "invalid_phone"})
                row = connection.execute(
                    "UPDATE callback_requests SET name=?, phone=? WHERE id=? AND name=? AND phone=?",
                    (name, phone, payload["id"], previous_name, previous_phone),
                )
            else:
                return self.json_response(400, {"error": "invalid_request"})
            if row.rowcount == 0:
                return self.json_response(409, {"error": "stale_record"})
        self.send_dashboard()

    def do_POST(self) -> None:
        path = urlsplit(self.path).path
        if path not in ("/api/rsvp", "/api/visit", "/api/callback"):
            return self.json_response(404, {"error": "not_found"})
        payload = self.read_submission()
        if payload is None:
            return self.json_response(400, {"error": "invalid_request"})
        record_id = payload["id"]
        if path == "/api/visit":
            with closing(db()) as connection, connection:
                connection.execute("INSERT OR IGNORE INTO visits (id) VALUES (?)", (record_id,))
                stats = counts(connection)
            return self.json_response(200, {"stats": stats})
        if path == "/api/callback":
            name = clean_name(payload.get("name"))
            phone = clean_phone(payload.get("phone"))
            if not 2 <= len(name) <= 80 or not phone:
                return self.json_response(400, {"error": "invalid_contact"})
            with closing(db()) as connection, connection:
                connection.execute(
                    "INSERT OR IGNORE INTO callback_requests (id, name, phone, created_at) VALUES (?, ?, ?, ?)",
                    (record_id, name, phone, timestamp()),
                )
            if MAX_CONFIGURED:
                MAX_WAKE.set()
            return self.json_response(200, {"saved": True, "maxConfigured": MAX_CONFIGURED})

        attendance = payload.get("attendance")
        children = payload.get("children")
        if attendance == "no":
            name, children = "", 0
        elif attendance == "yes":
            name = clean_name(payload.get("name"))
            if not 2 <= len(name) <= 80 or children is not None and (type(children) is not int or not 0 <= children <= 100):
                return self.json_response(400, {"error": "invalid_response"})
            children = -1 if children is None else children  # Existing databases require a non-null integer.
        else:
            return self.json_response(400, {"error": "invalid_response"})
        with closing(db()) as connection, connection:
            connection.execute("INSERT OR IGNORE INTO visits (id) VALUES (?)", (record_id,))
            connection.execute(
                "INSERT INTO replies (id, name, attendance, children, updated_at) VALUES (?, ?, ?, ?, ?) "
                "ON CONFLICT(id) DO UPDATE SET name=excluded.name, attendance=excluded.attendance, "
                "children=excluded.children, updated_at=excluded.updated_at",
                (record_id, name, attendance, children, timestamp()),
            )
            stats = counts(connection)
        self.json_response(200, {"saved": True, "stats": stats})


if __name__ == "__main__":
    if not ORGANIZER_KEY:
        raise SystemExit("RSVP_ORGANIZER_KEY is required")
    os.umask(0o077)
    init_db()
    if MAX_CONFIGURED:
        Thread(target=deliver_callbacks, name="max-notifications", daemon=True).start()
    port = int(os.environ.get("CHRISTMAS_PORT", "8125"))
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"Christmas invitation listening on 127.0.0.1:{port}", flush=True)
    server.serve_forever()
