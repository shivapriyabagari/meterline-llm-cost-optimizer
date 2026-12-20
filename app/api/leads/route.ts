import { NextResponse } from "next/server";
import { z } from "zod";

const leadSchema = z.object({
  reportId: z.string().uuid(),
  email: z.string().email().max(254),
  company: z.string().max(120).optional(),
  role: z.string().max(120).optional(),
  spendBand: z.string().max(80).optional(),
});
const buckets = new Map<string, { count: number; date: string }>();

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const date = new Date().toISOString().slice(0, 10);
  const bucket = buckets.get(ip);
  if (!bucket || bucket.date !== date) buckets.set(ip, { count: 1, date });
  else {
    bucket.count += 1;
    if (bucket.count > 10) return NextResponse.json({ error: "Too many submissions" }, { status: 429 });
  }
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid lead" }, { status: 400 });

  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: "Lead storage is not configured. Copy and save the public report link instead." }, { status: 503 });
  }
  const storageResponse = await fetch(`${process.env.SUPABASE_URL}/rest/v1/leads`, {
    method: "POST",
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({ ...parsed.data, created_at: new Date().toISOString() }),
  });
  if (!storageResponse.ok) {
    return NextResponse.json({ error: "We couldn't save your email. Please try again later." }, { status: 502 });
  }
  let emailSent = false;
  if (process.env.RESEND_API_KEY) {
    if (!process.env.RESEND_FROM || !process.env.NEXT_PUBLIC_APP_URL) {
      return NextResponse.json({ error: "Lead saved, but email delivery is not fully configured. Use the public report link." }, { status: 503 });
    }
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM,
        to: [parsed.data.email],
        subject: "Your Meterline LLM cost report",
        html: `<p>Your report is ready:</p><p><a href="${process.env.NEXT_PUBLIC_APP_URL}/reports/${parsed.data.reportId}">Open report</a></p>`,
      }),
    });
    if (!emailResponse.ok) {
      return NextResponse.json({ error: "Lead saved, but we couldn't send the report email. Copy the public report link instead." }, { status: 502 });
    }
    emailSent = true;
  }
  return NextResponse.json({ ok: true, emailSent });
}
