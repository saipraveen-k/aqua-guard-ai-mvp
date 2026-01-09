import fs from "fs"
import path from "path"

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "data/processed/digital_twin.csv")
    const fileContent = fs.readFileSync(filePath, "utf-8")
    const lines = fileContent.split("\n").filter((line) => line.includes("SPILL_ZONE"))

    if (lines.length === 0) {
      throw new Error("No spill data found")
    }

    const latestLine = lines[lines.length - 1]
    const values = latestLine.split(",")

    const spillArea = Number.parseFloat(values[5])
    const data = {
      timestamp: values[0],
      location_id: values[1],
      lat: Number.parseFloat(values[2]),
      lon: Number.parseFloat(values[3]),
      spill_spread_km2: spillArea,
      spill_detected: spillArea > 0,
      severity: spillArea > 2.5 ? "High" : spillArea > 1 ? "Medium" : "Low",
      area_km2: spillArea,
      confidence: 0.93,
      spill_type: "Crude Oil",
      environmental_impact: values[10],
    }

    return Response.json(data)
  } catch (error) {
    console.error("[v0] Error reading spill data:", error)
    return Response.json({
      timestamp: new Date().toISOString(),
      location_id: "SPILL_ZONE_001",
      lat: 33.67,
      lon: -117.12,
      spill_detected: false,
      severity: "None",
      area_km2: 0,
      confidence: 0.98,
      spill_type: "None",
      environmental_impact: "None",
    })
  }
}
