export async function GET() {
  return Response.json({
    stations: [
      { id: "STATION_01", lat: 40.7128, lon: -74.006, status: "Active" },
      { id: "STATION_02", lat: 40.7589, lon: -73.9851, status: "Active" },
      { id: "STATION_03", lat: 40.6892, lon: -74.0445, status: "Active" },
    ],
    ships: [
      { id: "SHIP_001", lat: 40.6892, lon: -74.0445, status: "Normal" },
      { id: "SHIP_002", lat: 40.7549, lon: -73.984, status: "Alert" },
    ],
    spills: Math.random() > 0.7 ? [{ lat: 40.71, lon: -73.95, severity: "High" }] : [],
  })
}
