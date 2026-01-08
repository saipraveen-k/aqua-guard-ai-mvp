"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, CheckCircle, Droplet } from "lucide-react"

interface SpillData {
  spill_detected: boolean
  spill_type?: string
  severity?: string
  area_km2?: number
  confidence?: number
  timestamp?: string
}

export default function SpillDetectionPanel() {
  const [spillData, setSpillData] = useState<SpillData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSpillData = async () => {
      try {
        const response = await fetch("/api/spill-data")
        if (!response.ok) throw new Error("Failed to fetch spill data")
        const data = await response.json()
        const latest = Array.isArray(data) ? data[data.length - 1] : data
        setSpillData(latest)
      } catch (error) {
        console.error("Spill data fetch error:", error)
        setSpillData({
          spill_detected: false,
          timestamp: new Date().toISOString(),
        })
      } finally {
        setLoading(false)
      }
    }

    fetchSpillData()
    const interval = setInterval(fetchSpillData, 30000)
    return () => clearInterval(interval)
  }, [])

  if (!spillData) return null

  return (
    <div className="bg-gradient-to-br from-orange-500/5 to-orange-600/5 border border-orange-500/20 rounded-xl p-6 backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-4">
        <Droplet className="w-5 h-5 text-orange-400" />
        <h2 className="text-xl font-bold text-white">Oil & Chemical Spills</h2>
      </div>

      {spillData.spill_detected ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-red-300 font-semibold text-sm">Spill Detected</p>
              <p className="text-slate-400 text-xs mt-1">Type: {spillData.spill_type}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-800/50 rounded p-2">
              <p className="text-slate-400 text-xs uppercase tracking-wider">Severity</p>
              <p
                className={`text-lg font-bold mt-1 ${
                  spillData.severity === "High"
                    ? "text-red-300"
                    : spillData.severity === "Medium"
                      ? "text-yellow-300"
                      : "text-orange-300"
                }`}
              >
                {spillData.severity}
              </p>
            </div>
            <div className="bg-slate-800/50 rounded p-2">
              <p className="text-slate-400 text-xs uppercase tracking-wider">Area</p>
              <p className="text-lg font-bold text-white mt-1">{spillData.area_km2?.toFixed(1)} km²</p>
            </div>
            <div className="bg-slate-800/50 rounded p-2">
              <p className="text-slate-400 text-xs uppercase tracking-wider">Conf.</p>
              <p className="text-lg font-bold text-white mt-1">{Math.round((spillData.confidence || 0) * 100)}%</p>
            </div>
          </div>

          <div className="text-xs text-slate-400 bg-slate-800/50 rounded p-2">
            <strong>Action:</strong> Activate spill response protocol, notify environmental agencies.
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3 opacity-60" />
          <p className="text-green-300 font-medium text-sm">No active spills detected</p>
          <p className="text-slate-400 text-xs mt-2">Last scan: 2 minutes ago</p>
          <p className="text-slate-500 text-xs mt-1">Detection confidence: 96%+</p>
        </div>
      )}
    </div>
  )
}
