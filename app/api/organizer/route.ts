import { env } from "cloudflare:workers";
import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "../../../db";
import { callbackRequests, replies } from "../../../db/schema";
import { cleanName, cleanPhone, counts, readSubmission } from "../submissions";

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

function matchesKey(supplied: string, expected: string) {
  if (supplied.length !== expected.length) return false;
  let different = 0;
  for (let i = 0; i < expected.length; i += 1) {
    different |= supplied.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return different === 0;
}

function authorized(request: Request) {
  const key = env.RSVP_ORGANIZER_KEY;
  const auth = request.headers.get("authorization") ?? "";
  return !!key && auth.startsWith("Bearer ") && matchesKey(auth.slice(7), key);
}

function error(code: string, status = 400) {
  return Response.json({ error: code }, { status, headers });
}

async function dashboard() {
  const db = getDb();
  const [rows, callbacks, stats] = await Promise.all([
    db.select({
      id: replies.id,
      name: replies.name,
      attendance: replies.attendance,
      children: sql<number | null>`nullif(${replies.children}, -1)`,
      updatedAt: replies.updatedAt,
    }).from(replies).orderBy(desc(replies.updatedAt)),
    db.select({
      id: callbackRequests.id,
      name: callbackRequests.name,
      phone: callbackRequests.phone,
      createdAt: callbackRequests.createdAt,
      maxSentAt: callbackRequests.maxSentAt,
    }).from(callbackRequests).orderBy(desc(callbackRequests.createdAt)),
    counts(),
  ]);

  return Response.json({ rows, callbacks, stats, maxConfigured: false }, { headers });
}

export async function GET(request: Request) {
  return authorized(request) ? dashboard() : error("unauthorized", 401);
}

export async function PATCH(request: Request) {
  if (!authorized(request)) return error("unauthorized", 401);
  const payload = await readSubmission(request);
  if (!payload) return error("invalid_request");
  const { id, kind } = payload;
  const name = cleanName(payload.name);
  if (name && (name.length < 2 || name.length > 80)) return error("invalid_name");

  const db = getDb();
  let changed;
  if (kind === "reply") {
    const { attendance, children, previousUpdatedAt } = payload;
    if ((attendance !== "yes" && attendance !== "no") || typeof previousUpdatedAt !== "string") {
      return error("invalid_response");
    }
    if (attendance === "yes" && !name) return error("invalid_name");
    if (children != null && (typeof children !== "number" || !Number.isInteger(children) || children < 0 || children > 100)) {
      return error("invalid_children");
    }
    changed = await db.update(replies).set({
      name, attendance, children: attendance === "no" ? 0 : children ?? -1, updatedAt: new Date().toISOString(),
    }).where(and(eq(replies.id, id), eq(replies.updatedAt, previousUpdatedAt))).returning({ id: replies.id });
  } else if (kind === "callback") {
    if (!name) return error("invalid_name");
    const phone = cleanPhone(payload.phone);
    const { previousName, previousPhone } = payload;
    if (!phone || typeof previousName !== "string" || typeof previousPhone !== "string") return error("invalid_phone");
    changed = await db.update(callbackRequests).set({ name, phone }).where(and(
      eq(callbackRequests.id, id), eq(callbackRequests.name, previousName), eq(callbackRequests.phone, previousPhone),
    )).returning({ id: callbackRequests.id });
  } else {
    return error("invalid_request");
  }
  return changed.length ? dashboard() : error("stale_record", 409);
}
