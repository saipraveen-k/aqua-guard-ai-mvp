export async function GET() {
  const data = Array.from({ length: 8 }, (_, i) => {
    const isEmergency = Math.random() > 0.75
    return {
      ship_id: `SHIP_${String(i + 1).padStart(3, "0")}`,
      timestamp: new Date(Date.now() - i * 300000).toISOString(),
      lat: 34.0 + Math.random() * 2,
      lon: -118.2 + Math.random() * 2,
      speed_knots: isEmergency ? Math.random() * 3 : 8 + Math.random() * 10,
      heading: Math.floor(Math.random() * 360),
      emergency_status: isEmergency ? "Emergency" : "Normal",
      anomaly_score: isEmergency ? 75 + Math.random() * 25 : Math.random() * 30,
      anomaly_type: isEmergency ? (Math.random() > 0.5 ? "Speed Drop" : "Route Deviation") : "None",
      confidence_score: 0.85 + Math.random() * 0.15,
    }
  })

  return Response.json(data)
}
