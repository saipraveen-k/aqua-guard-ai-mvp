export async function GET() {
  return Response.json({
    flood_risk_pct: Math.round(45 + Math.random() * 40),
    flood_risk_level: ["Low", "Medium", "High"][Math.floor(Math.random() * 3)],
    flood_confidence: 0.92 + Math.random() * 0.08,
    ship_alerts_count: Math.floor(Math.random() * 3),
    spill_active_count: Math.random() > 0.8 ? 1 : 0,
    total_alerts: Math.floor(Math.random() * 8),
    last_updated: new Date().toISOString(),
  })
}
