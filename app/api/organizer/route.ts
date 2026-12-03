import { env } from "cloudflare:workers";
import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "../../../db";
import { callbackRequests, replies } from "../../../db/schema";
import { counts } from "../submissions";

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

function matchesKey(supplied: string, expected: string) {
  if (supplied.length !== expected.length) return false;
  let different = 0;
  for (let i = 0; i < expected.length; i += 1) {
    different |= supplied.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return different === 0;
}

export async function GET(request: Request) {
  const key = env.RSVP_ORGANIZER_KEY;
  const auth = request.headers.get("authorization") ?? "";
  if (!key || !auth.startsWith("Bearer ") || !matchesKey(auth.slice(7), key)) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers });
  }

  const db = getDb();
  const [rows, callbacks, stats] = await Promise.all([
    db.select({
      name: replies.name,
      attendance: replies.attendance,
      children: sql<number | null>`nullif(${replies.children}, -1)`,
      updatedAt: replies.updatedAt,
    }).from(replies).where(eq(replies.attendance, "yes")).orderBy(desc(replies.updatedAt)),
    db.select({
      name: callbackRequests.name,
      phone: callbackRequests.phone,
      createdAt: callbackRequests.createdAt,
      maxSentAt: callbackRequests.maxSentAt,
    }).from(callbackRequests).orderBy(desc(callbackRequests.createdAt)),
    counts(),
  ]);

  return Response.json({ rows, callbacks, stats, maxConfigured: false }, { headers });
}
