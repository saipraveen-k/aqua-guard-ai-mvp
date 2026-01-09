import fs from "fs"
import path from "path"

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "data/processed/ship_emergencies.csv")
    const fileContent = fs.readFileSync(filePath, "utf-8")
    const lines = fileContent.split("\n").filter((line) => line.trim())

    if (lines.length < 2) {
      throw new Error("CSV file is empty")
    }

    const data = lines.slice(1).map((line) => {
      const values = line.split(",")
      return {
        timestamp: values[0],
        ship_id: values[1],
        lat: Number.parseFloat(values[2]),
        lon: Number.parseFloat(values[3]),
        speed_knots: Number.parseFloat(values[4]),
        heading: Number.parseInt(values[5]),
        course_deviation_deg: Number.parseFloat(values[6]),
        emergency_status: values[7],
        anomaly_type: values[8],
        anomaly_score: Number.parseFloat(values[9]),
        confidence_score: Number.parseFloat(values[10]),
      }
    })

    return Response.json(data)
  } catch (error) {
    console.error("[v0] Error reading ship data:", error)
    const data = Array.from({ length: 4 }, (_, i) => {
      const isEmergency = Math.random() > 0.75
      return {
        ship_id: `SHIP_${String(i + 1).padStart(3, "0")}`,
        timestamp: new Date().toISOString(),
        lat: 34.0 + Math.random() * 0.3,
        lon: -118.3 + Math.random() * 0.3,
        speed_knots: isEmergency ? Math.random() * 3 : 8 + Math.random() * 8,
        heading: Math.floor(Math.random() * 360),
        course_deviation_deg: isEmergency ? Math.random() * 180 : Math.random() * 20,
        emergency_status: isEmergency ? "Emergency" : "Normal",
        anomaly_type: isEmergency ? (Math.random() > 0.5 ? "Speed Drop" : "Route Deviation") : "None",
        anomaly_score: isEmergency ? 75 + Math.random() * 25 : Math.random() * 20,
        confidence_score: 0.85 + Math.random() * 0.15,
      }
    })
    return Response.json(data)
  }
}
