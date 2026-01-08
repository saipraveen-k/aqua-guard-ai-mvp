"use client"

import { useEffect, useState } from "react"
import KPICard from "@/components/kpi-card"
import { Cloud, Ship, Droplet, AlertCircle, Clock } from "lucide-react"

interface KPISummary {
  flood_risk_pct: number
  flood_risk_level: string
  flood_confidence: number
  ship_alerts_count: number
  spill_active_count: number
  total_alerts: number
  last_updated: string
}

export default function KPISection() {
  const [kpiData, setKpiData] = useState<KPISummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchKPI = async () => {
      try {
        const response = await fetch("/api/kpi-summary")
        if (!response.ok) throw new Error("Failed to fetch KPI")
        const data = await response.json()
        setKpiData(data)
      } catch (error) {
        console.error("KPI fetch error:", error)
        // Fallback data
        setKpiData({
          flood_risk_pct: 68,
          flood_risk_level: "Medium",
          flood_confidence: 0.94,
          ship_alerts_count: 2,
          spill_active_count: 0,
          total_alerts: 5,
          last_updated: new Date().toISOString(),
        })
      } finally {
        setLoading(false)
      }
    }

    fetchKPI()
    const interval = setInterval(fetchKPI, 30000) // Refresh every 30s
    return () => clearInterval(interval)
  }, [])

  if (!kpiData) return null

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      <KPICard
        title="Flood Risk"
        value={`${kpiData.flood_risk_pct}%`}
        level={kpiData.flood_risk_level}
        confidence={kpiData.flood_confidence}
        icon={Cloud}
        bgGradient="from-blue-500/10 to-blue-600/10"
        borderColor="border-blue-500/30"
      />
      <KPICard
        title="Ship Alerts"
        value={kpiData.ship_alerts_count.toString()}
        level={kpiData.ship_alerts_count > 0 ? "Active" : "Safe"}
        confidence={0.96}
        icon={Ship}
        bgGradient="from-cyan-500/10 to-cyan-600/10"
        borderColor="border-cyan-500/30"
      />
      <KPICard
        title="Active Spills"
        value={kpiData.spill_active_count.toString()}
        level={kpiData.spill_active_count > 0 ? "Alert" : "Clear"}
        confidence={0.98}
        icon={Droplet}
        bgGradient="from-orange-500/10 to-orange-600/10"
        borderColor="border-orange-500/30"
      />
      <KPICard
        title="Active Alerts"
        value={kpiData.total_alerts.toString()}
        level={kpiData.total_alerts > 0 ? "Review" : "None"}
        confidence={0.92}
        icon={AlertCircle}
        bgGradient="from-red-500/10 to-red-600/10"
        borderColor="border-red-500/30"
      />
      <KPICard
        title="Last Updated"
        value={new Date(kpiData.last_updated).toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        })}
        level="Live"
        confidence={1.0}
        icon={Clock}
        bgGradient="from-slate-500/10 to-slate-600/10"
        borderColor="border-slate-500/30"
      />
    </div>
  )
}
