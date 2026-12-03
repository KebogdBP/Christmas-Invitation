import { getDb } from "../../../db";
import { replies, visits } from "../../../db/schema";
import { cleanName, counts, json, readSubmission } from "../submissions";

export async function POST(request: Request) {
  const payload = await readSubmission(request);
  if (!payload) return json({ error: "invalid_request" }, 400);
  const { id, attendance } = payload;
  if (attendance !== "yes" && attendance !== "no") return json({ error: "invalid_response" }, 400);

  const name = attendance === "yes" ? cleanName(payload.name) : "";
  const children = attendance === "yes" ? payload.children : 0;
  if (attendance === "yes" && (name.length < 2 || name.length > 80)) {
    return json({ error: "invalid_response" }, 400);
  }
  if (children != null && (typeof children !== "number" || !Number.isInteger(children) || children < 0 || children > 100)) {
    return json({ error: "invalid_response" }, 400);
  }

  const response = { name, attendance, children: children ?? -1, updatedAt: new Date().toISOString() } as const;
  const db = getDb();
  await db.batch([
    db.insert(visits).values({ id }).onConflictDoNothing(),
    db.insert(replies).values({ id, ...response }).onConflictDoUpdate({ target: replies.id, set: response }),
  ]);
  return json({ saved: true, stats: await counts() });
}
