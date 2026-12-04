import { getDb } from "../../../db";
import { callbackRequests } from "../../../db/schema";
import { cleanName, cleanPhone, json, readSubmission } from "../submissions";

export async function POST(request: Request) {
  const payload = await readSubmission(request);
  if (!payload) return json({ error: "invalid_request" }, 400);
  const name = cleanName(payload.name);
  const phone = cleanPhone(payload.phone);
  if (name.length < 2 || name.length > 80 || !phone) {
    return json({ error: "invalid_contact" }, 400);
  }
  await getDb().insert(callbackRequests).values({
    id: payload.id, name, phone, createdAt: new Date().toISOString(),
  }).onConflictDoNothing();
  return json({ saved: true, maxConfigured: false });
}
