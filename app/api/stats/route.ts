import { counts, json } from "../submissions";

export async function GET() {
  return json({ stats: await counts() });
}
