import { NextResponse } from "next/server";
import { calculateReport } from "@/lib/cost-engine";
import { workloadLineSchema } from "@/lib/schema";
import { z } from "zod";

const publicReports = new Map<string, unknown>();
const leadBuckets = new Map<string, { count: number; date: string }>();

const reportSchema = z.object({ lines: z.array(workloadLineSchema).min(1).max(10) });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const date = new Date().toISOString().slice(0, 10);
  const bucket = leadBuckets.get(ip);
  if (!bucket || bucket.date !== date) leadBuckets.set(ip, { count: 1, date });
  else {
    bucket.count += 1;
    if (bucket.count > 30) return NextResponse.json({ error: "Too many reports created" }, { status: 429 });
  }
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid workload", issues: parsed.error.issues }, { status: 400 });
  const id = globalThis.crypto.randomUUID();
  const report = calculateReport(parsed.data.lines);
  const publicReport = { id, createdAt: new Date().toISOString(), ...report };
  publicReports.set(id, publicReport);
  const workloadToken = Buffer.from(JSON.stringify(parsed.data.lines)).toString("base64url");

  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const storageResponse = await fetch(`${process.env.SUPABASE_URL}/rest/v1/reports`, {
      method: "POST",
      headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ id, public_report: publicReport }),
    });
    if (!storageResponse.ok) {
      return NextResponse.json({ error: "Could not save your public report. Check the report storage configuration and retry." }, { status: 502 });
    }
  }
  return NextResponse.json({ id, url: `/reports/${id}?w=${workloadToken}` });
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  const workloadToken = new URL(request.url).searchParams.get("w");
  if (!id) return NextResponse.json({ error: "Report ID is required" }, { status: 400 });
  const report = publicReports.get(id);
  if (report) return NextResponse.json(report);
  if (workloadToken && workloadToken.length <= 8_000) {
    try {
      const lines = JSON.parse(Buffer.from(workloadToken, "base64url").toString("utf8"));
      const parsed = reportSchema.safeParse({ lines });
      if (parsed.success) return NextResponse.json({ id, createdAt: null, ...calculateReport(parsed.data.lines) });
    } catch {
      return NextResponse.json({ error: "Invalid shared report data" }, { status: 400 });
    }
    return NextResponse.json({ error: "Invalid shared report data" }, { status: 400 });
  }
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/reports?id=eq.${encodeURIComponent(id)}&select=public_report`, {
      headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      },
    });
    if (response.ok) {
      const rows = await response.json();
      if (rows[0]?.public_report) return NextResponse.json(rows[0].public_report);
    }
  }
  return NextResponse.json({ error: "Report not found" }, { status: 404 });
}
