export async function GET() {
  const alertTypes = ["FLOOD", "SHIP", "SPILL"]
  const severities = ["High", "Medium", "Low"]
  const statuses = ["ACTIVE", "RESOLVED"]

  const data = Array.from({ length: 8 }, (_, i) => ({
    id: `ALT_${String(i + 1).padStart(3, "0")}`,
    timestamp: new Date(Date.now() - i * 600000).toISOString(),
    type: alertTypes[Math.floor(Math.random() * alertTypes.length)],
    severity: severities[Math.floor(Math.random() * severities.length)],
    message: [
      "Elevated flood risk detected at RIVER_001",
      "Ship anomaly: sudden speed drop near coordinates",
      "Oil spill detected in satellite imagery",
    ][Math.floor(Math.random() * 3)],
    location: ["RIVER_001", "34.05°N, 118.25°W", "33.67°N, 117.12°W"][Math.floor(Math.random() * 3)],
    status: i < 3 ? "ACTIVE" : "RESOLVED",
  }))

  return Response.json(data)
}
