import { getDb } from "../../../db";
import { visits } from "../../../db/schema";
import { counts, json, readSubmission } from "../submissions";

export async function POST(request: Request) {
  const payload = await readSubmission(request);
  if (!payload) return json({ error: "invalid_request" }, 400);
  await getDb().insert(visits).values({ id: payload.id }).onConflictDoNothing();
  return json({ stats: await counts() });
}
