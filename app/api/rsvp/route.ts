import { getDb } from "../../../db";
import { replies } from "../../../db/schema";

const uuid = /^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i;

export async function POST(request: Request) {
  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    !request.headers.get("content-type")?.toLowerCase().startsWith("application/json")
  ) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  let payload: unknown;
  try {
    const body = await request.text();
    if (body.length > 2000) return Response.json({ error: "invalid_request" }, { status: 400 });
    payload = JSON.parse(body);
  } catch {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  if (!payload || typeof payload !== "object") {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  const { id, name, attendance, children } = payload as Record<string, unknown>;
  const cleanName = typeof name === "string" ? name.trim().replace(/\s+/g, " ") : "";

  if (
    typeof id !== "string" || !uuid.test(id) ||
    cleanName.length < 2 || cleanName.length > 80 ||
    (attendance !== "yes" && attendance !== "no") ||
    typeof children !== "number" || !Number.isInteger(children) || children < 0 || children > 100 ||
    (attendance === "no" && children !== 0)
  ) {
    return Response.json({ error: "invalid_response" }, { status: 400 });
  }

  const response = { name: cleanName, attendance, children, updatedAt: new Date().toISOString() } as const;
  await getDb().insert(replies).values({ id, ...response }).onConflictDoUpdate({ target: replies.id, set: response });
  return Response.json({ saved: true }, { headers: { "Cache-Control": "no-store" } });
}
