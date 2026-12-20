import { ImageResponse } from "next/og";

export async function GET(request: Request) {
  const rawSavings = Number(new URL(request.url).searchParams.get("savings"));
  const savings = Number.isFinite(rawSavings) ? Math.max(0, Math.round(rawSavings)) : 0;

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#09111f", color: "white", padding: 70 }}>
      <div style={{ fontSize: 28, color: "#6ee7b7", letterSpacing: 4 }}>METERLINE</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 68, fontWeight: 800 }}>Your LLM cost, optimized.</div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 46, color: "#6ee7b7" }}>${savings.toLocaleString("en-US")} / month potential savings</div>
      </div>
      <div style={{ fontSize: 24, color: "#94a3b8" }}>A workload-specific estimate · meterline</div>
    </div>,
    { width: 1200, height: 630 }
  );
}
