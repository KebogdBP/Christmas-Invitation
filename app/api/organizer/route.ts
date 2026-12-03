import { env } from "cloudflare:workers";
import { desc } from "drizzle-orm";
import { getDb } from "../../../db";
import { replies } from "../../../db/schema";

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

  const rows = await getDb().select({
    name: replies.name,
    attendance: replies.attendance,
    children: replies.children,
    updatedAt: replies.updatedAt,
  }).from(replies).orderBy(desc(replies.updatedAt));

  return Response.json({ rows }, { headers });
}
