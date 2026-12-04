import { sql } from "drizzle-orm";
import { getDb } from "../../db";
import { replies, visits } from "../../db/schema";

const uuid = /^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i;

export function json(payload: object, status = 200) {
  return Response.json(payload, { status, headers: { "Cache-Control": "no-store" } });
}

export async function readSubmission(request: Request): Promise<({ id: string } & Record<string, unknown>) | null> {
  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json"
  ) return null;

  try {
    const text = await request.text();
    if (text.length > 2000) return null;
    const payload = JSON.parse(text) as Record<string, unknown> | null;
    if (typeof payload?.id !== "string" || !uuid.test(payload.id)) return null;
    return { ...payload, id: payload.id };
  } catch {
    return null;
  }
}

export function cleanName(value: unknown) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

export function cleanPhone(value: unknown) {
  if (typeof value !== "string" || !/^\+?[0-9 ().-]{10,30}$/.test(value)) return "";
  let digits = value.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return "";
  if (!value.startsWith("+") && /^8\d{10}$/.test(digits)) digits = "7" + digits.slice(1);
  return value.startsWith("+") || /^7\d{10}$/.test(digits) ? "+" + digits : digits;
}

export async function counts() {
  const [stats] = await getDb().select({
    visitors: sql<number>`(SELECT count(*) FROM ${visits})`,
    yes: sql<number>`count(CASE WHEN ${replies.attendance} = 'yes' THEN 1 END)`,
    no: sql<number>`count(CASE WHEN ${replies.attendance} = 'no' THEN 1 END)`,
  }).from(replies);
  return stats;
}
