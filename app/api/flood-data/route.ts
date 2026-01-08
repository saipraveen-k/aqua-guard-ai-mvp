export async function GET() {
  const now = Date.now()
  const locations = ["RIVER_001", "RIVER_002", "RIVER_003"]

  const data = locations.map((location_id) => ({
    location_id,
    timestamp: new Date(now).toISOString(),
    rainfall_mm: 25 + Math.random() * 60,
    river_level_m: 2.5 + Math.random() * 2.5,
    soil_moisture_pct: 60 + Math.random() * 40,
    flood_risk_pct: 30 + Math.random() * 60,
    time_to_flood_hr: 2 + Math.random() * 8,
    risk_level: Math.random() > 0.6 ? "High" : Math.random() > 0.3 ? "Medium" : "Low",
    confidence_score: 0.85 + Math.random() * 0.15,
    top_factors: [
      { factor: "Rainfall (24h)", impact: 0.45 },
      { factor: "Soil Moisture", impact: 0.32 },
      { factor: "River Level", impact: 0.23 },
    ],
  }))

  return Response.json(data)
}
