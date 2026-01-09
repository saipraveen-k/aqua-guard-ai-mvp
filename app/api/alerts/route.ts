import fs from "fs"
import path from "path"

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "data/processed/alerts.csv")
    const fileContent = fs.readFileSync(filePath, "utf-8")
    const lines = fileContent.split("\n").filter((line) => line.trim())

    if (lines.length < 2) {
      throw new Error("CSV file is empty")
    }

    const data = lines.slice(1).map((line) => {
      const values = line.split(",")
      return {
        id: values[0],
        timestamp: values[1],
        type: values[2] as "FLOOD" | "SHIP" | "SPILL",
        severity: values[3],
        location: values[4],
        message: values[5],
        status: values[6] as "ACTIVE" | "RESOLVED",
        ml_confidence: Number.parseFloat(values[7]),
        action_recommended: values[8],
      }
    })

    return Response.json(data)
  } catch (error) {
    console.error("[v0] Error reading alerts:", error)
    return Response.json([
      {
        id: "ALT_001",
        timestamp: new Date(Date.now() - 300000).toISOString(),
        type: "FLOOD",
        severity: "High",
        location: "RIVER_002",
        message: "Elevated flood risk detected",
        status: "ACTIVE",
        ml_confidence: 0.94,
        action_recommended: "Notify authorities",
      },
    ])
  }
}
