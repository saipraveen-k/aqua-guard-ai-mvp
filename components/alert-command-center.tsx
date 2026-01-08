"use client"

import { useEffect, useState } from "react"
import { AlertCircle, Bell, Send } from "lucide-react"

interface Alert {
  id: string
  type: string
  severity: string
  title: string
  location: string
  description: string
  timestamp: string
  action?: string
}

export default function AlertCommandCenter() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [actionState, setActionState] = useState<Record<string, boolean>>({})

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const response = await fetch("/api/alerts")
        if (!response.ok) throw new Error("Failed to fetch alerts")
        const data = await response.json()
        setAlerts(Array.isArray(data) ? data.slice(-6) : [])
      } catch (error) {
        console.error("Alerts fetch error:", error)
        setAlerts([
          {
            id: "ALT_001",
            type: "FLOOD_ALERT",
            severity: "High",
            title: "Elevated Flood Risk",
            location: "River Station 3",
            description: "Rainfall + soil moisture has elevated risk to High. River level rising 0.5-1.2m expected.",
            timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
          },
          {
            id: "ALT_002",
            type: "SHIP_EMERGENCY",
            severity: "High",
            title: "Ship Anomaly Detected",
            location: "Coordinates: 40.71°N 74.01°W",
            description: "Vessel SHIP_XYZ123 experiencing unexpected speed drop (50% reduction in 5 min).",
            timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
          },
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchAlerts()
    const interval = setInterval(fetchAlerts, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleAction = (alertId: string, action: string) => {
    setActionState((prev) => ({ ...prev, [alertId]: true }))
    setTimeout(() => {
      setActionState((prev) => ({ ...prev, [alertId]: false }))
    }, 2000)
  }

  return (
    <div className="bg-gradient-to-br from-red-500/5 to-red-600/5 border border-red-500/20 rounded-xl p-6 backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-6">
        <Bell className="w-5 h-5 text-red-400" />
        <h2 className="text-xl font-bold text-white">Alert Command Center</h2>
        {alerts.length > 0 && (
          <span className="ml-auto bg-red-500/20 text-red-300 text-xs font-medium px-3 py-1 rounded-full">
            {alerts.length} active
          </span>
        )}
      </div>

      {alerts.length > 0 ? (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {alerts.map((alert) => {
            const severityColor =
              alert.severity === "High" ? "border-red-500/30 bg-red-500/5" : "border-yellow-500/30 bg-yellow-500/5"
            const severityBg =
              alert.severity === "High" ? "bg-red-500/20 text-red-300" : "bg-yellow-500/20 text-yellow-300"
            return (
              <div
                key={alert.id}
                className={`border ${severityColor} rounded-lg p-4 hover:border-opacity-100 transition-all`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-start gap-3 flex-1">
                    <AlertCircle
                      className={`w-4 h-4 mt-1 flex-shrink-0 ${
                        alert.severity === "High" ? "text-red-400" : "text-yellow-400"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-white font-semibold text-sm">{alert.title}</h3>
                      <p className="text-slate-400 text-xs mt-1">{alert.location}</p>
                    </div>
                  </div>
                  <span className={`${severityBg} text-xs font-medium px-2 py-1 rounded whitespace-nowrap ml-2`}>
                    {alert.severity}
                  </span>
                </div>

                <p className="text-slate-300 text-xs mb-3 leading-relaxed">{alert.description}</p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleAction(alert.id, "notify")}
                    className="flex items-center gap-1 px-3 py-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded text-xs font-medium transition-all"
                  >
                    <Send className="w-3 h-3" />
                    {actionState[`${alert.id}-notify`] ? "Sent" : "Notify"}
                  </button>
                  <button
                    onClick={() => handleAction(alert.id, "track")}
                    className="px-3 py-1 bg-slate-700/50 hover:bg-slate-700 text-slate-300 rounded text-xs font-medium transition-all"
                  >
                    Track Live
                  </button>
                  <span className="text-slate-500 text-xs ml-auto">
                    {Math.floor((Date.now() - new Date(alert.timestamp).getTime()) / 60000)}m ago
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-slate-700 mx-auto mb-3 opacity-40" />
          <p className="text-slate-400 text-sm">No active alerts</p>
          <p className="text-slate-500 text-xs mt-2">System monitoring all data sources</p>
        </div>
      )}
    </div>
  )
}
