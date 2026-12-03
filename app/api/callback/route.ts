import { getDb } from "../../../db";
import { callbackRequests } from "../../../db/schema";
import { cleanName, json, readSubmission } from "../submissions";

export async function POST(request: Request) {
  const payload = await readSubmission(request);
  if (!payload) return json({ error: "invalid_request" }, 400);
  const name = cleanName(payload.name);
  const supplied = payload.phone;
  if (name.length < 2 || name.length > 80 || typeof supplied !== "string" || !/^\+?[0-9 ().-]{10,30}$/.test(supplied)) {
    return json({ error: "invalid_contact" }, 400);
  }
  let digits = supplied.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return json({ error: "invalid_contact" }, 400);
  if (!supplied.startsWith("+") && /^8\d{10}$/.test(digits)) digits = "7" + digits.slice(1);
  const phone = supplied.startsWith("+") || /^7\d{10}$/.test(digits) ? "+" + digits : digits;
  await getDb().insert(callbackRequests).values({
    id: payload.id, name, phone, createdAt: new Date().toISOString(),
  }).onConflictDoNothing();
  return json({ saved: true, maxConfigured: false });
}
