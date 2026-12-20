import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { calculateReport } from "@/lib/cost-engine";
import { workloadLineSchema } from "@/lib/schema";
import ReportClient from "./ReportClient";

type ReportPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ w?: string }>;
};

export async function generateMetadata({ params, searchParams }: ReportPageProps): Promise<Metadata> {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  let savings = 0;
  if (query.w && query.w.length <= 8_000) {
    try {
      const lines = JSON.parse(Buffer.from(query.w, "base64url").toString("utf8"));
      if (Array.isArray(lines) && lines.length > 0 && lines.length <= 10) {
        const parsed = lines.map((line) => workloadLineSchema.safeParse(line));
        if (parsed.every((result) => result.success)) {
          savings = calculateReport(parsed.map((result) => result.data)).monthlySavings;
        }
      }
    } catch {
      savings = 0;
    }
  }
  const image = `/api/og?savings=${Math.round(savings)}`;
  return {
    title: `LLM Cost Report ${id.slice(0, 8)} | Meterline`,
    description: `Review your estimated LLM cost savings: ${Math.round(savings).toLocaleString("en-US")} dollars per month.`,
    openGraph: {
      title: "Your LLM cost optimization report",
      description: `Estimated savings: $${Math.round(savings).toLocaleString("en-US")} per month.`,
      images: [{ url: image, width: 1200, height: 630, alt: "Meterline monthly cost savings report" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Your LLM cost optimization report",
      description: `Estimated savings: $${Math.round(savings).toLocaleString("en-US")} per month.`,
      images: [image],
    },
  };
}

async function DynamicReport({ id }: { id: string }) {
  await connection();
  return <ReportClient id={id} />;
}

export default function ReportPage({ params }: ReportPageProps) {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-[#09111f] text-white">Loading report…</main>}>
      <ReportParams params={params} />
    </Suspense>
  );
}

async function ReportParams({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DynamicReport id={id} />;
}
