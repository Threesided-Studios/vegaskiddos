import { NextResponse } from "next/server";
import { refreshEventSnapshot } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

// Re-import the public event snapshot on demand, for edits made straight in
// Airtable (an Airtable automation calls this when an event is approved or
// edited). Approvals made in /admin already refresh the snapshot themselves.
// Guarded by a shared secret (REFRESH_TOKEN Worker secret) sent as
// `x-refresh-token`; with no secret configured the endpoint is closed.
function sameToken(a: string, b: string): boolean {
  if (!a || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function POST(req: Request) {
  const secret = process.env.REFRESH_TOKEN || "";
  const given = req.headers.get("x-refresh-token") || "";
  if (!secret || !sameToken(given, secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await refreshEventSnapshot("airtable:webhook");
  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}
