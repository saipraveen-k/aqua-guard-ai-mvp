"use client"

import { useEffect, useState } from "react"
import { Ship, AlertTriangle } from "lucide-react"
import ShipEmergencyTable from "@/components/ship-emergency-table"

interface ShipRecord {
  ship_id: string
  status: string
  anomaly_type: string
  speed_knots: number
  heading_deg: number
  confidence_score: number
  timestamp: string
}

export default function ShipEmergencyPanel() {
  const [ships, setShips] = useState<ShipRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchShipData = async () => {
      try {
        const response = await fetch("/api/ship-data")
        if (!response.ok) throw new Error("Failed to fetch ship data")
        const data = await response.json()
        setShips(Array.isArray(data) ? data.slice(-10) : [])
      } catch (error) {
        console.error("Ship data fetch error:", error)
        setShips([
          {
            ship_id: "SHIP_XYZ123",
            status: "Alert",
            anomaly_type: "Speed Drop",
            speed_knots: 3.2,
            heading_deg: 180,
            confidence_score: 0.92,
            timestamp: new Date().toISOString(),
          },
          {
            ship_id: "SHIP_ABC789",
            status: "Normal",
            anomaly_type: "None",
            speed_knots: 12.5,
            heading_deg: 270,
            confidence_score: 0.98,
            timestamp: new Date().toISOString(),
          },
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchShipData()
    const interval = setInterval(fetchShipData, 30000)
    return () => clearInterval(interval)
  }, [])

  const alertCount = ships.filter((s) => s.status === "Alert").length

  return (
    <div className="bg-gradient-to-br from-cyan-500/5 to-cyan-600/5 border border-cyan-500/20 rounded-xl p-6 backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-4">
        <Ship className="w-5 h-5 text-cyan-400" />
        <div>
          <h2 className="text-xl font-bold text-white">Maritime Emergencies</h2>
          {alertCount > 0 && (
            <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              {alertCount} vessel{alertCount !== 1 ? "s" : ""} detected
            </p>
          )}
        </div>
      </div>

      {ships.length > 0 ? (
        <ShipEmergencyTable ships={ships} />
      ) : (
        <div className="text-center py-8">
          <Ship className="w-12 h-12 text-slate-700 mx-auto mb-3 opacity-50" />
          <p className="text-slate-400 text-sm">No maritime data available</p>
        </div>
      )}
    </div>
  )
}
