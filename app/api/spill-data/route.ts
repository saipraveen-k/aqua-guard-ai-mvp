export async function GET() {
  const hasSpill = Math.random() > 0.7

  const data = {
    image_id: "satellite_001.jpg",
    timestamp: new Date(Date.now() - 2000000).toISOString(),
    lat: 33.67,
    lon: -117.12,
    spill_detected: hasSpill,
    severity: hasSpill ? (Math.random() > 0.5 ? "High" : "Medium") : "None",
    area_km2: hasSpill ? 5 + Math.random() * 15 : 0,
    confidence: hasSpill ? 0.92 + Math.random() * 0.08 : 0.98,
    spill_type: hasSpill ? "Crude Oil" : "None",
  }

  return Response.json(data)
}
