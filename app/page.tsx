"use client"

import { useEffect, useState } from "react"

interface FloodData {
  location_id: string
  flood_risk_pct: number
  time_to_flood_hr: number
  rainfall_mm: number
  river_level_m: number
  confidence_score: number
  risk_level: string
  top_factors: Array<{ factor: string; impact: number }>
}

interface ShipData {
  ship_id: string
  lat: number
  lon: number
  speed_knots: number
  heading: number
  emergency_status: string
  anomaly_score: number
  anomaly_type: string
  confidence_score: number
}

interface SpillData {
  spill_detected: boolean
  severity: string
  area_km2: number
  confidence: number
  spill_type: string
  environmental_impact?: string
  timestamp?: string
}

interface Alert {
  id: string
  timestamp: string
  type: "FLOOD" | "SHIP" | "SPILL"
  message: string
  status: "ACTIVE" | "RESOLVED"
  severity: string
  location: string
  ml_confidence: number
  action_recommended: string
}

export default function Dashboard() {
  const [floodData, setFloodData] = useState<FloodData[]>([])
  const [shipData, setShipData] = useState<ShipData[]>([])
  const [spillData, setSpillData] = useState<SpillData | null>(null)
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [lastUpdate, setLastUpdate] = useState(new Date())

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [flood, ship, spill, alertsRes] = await Promise.all([
          fetch("/api/flood-data").then((r) => r.json()),
          fetch("/api/ship-data").then((r) => r.json()),
          fetch("/api/spill-data").then((r) => r.json()),
          fetch("/api/alerts").then((r) => r.json()),
        ])

        setFloodData(flood)
        setShipData(ship)
        setSpillData(spill)
        setAlerts(alertsRes)
        setLastUpdate(new Date())
      } catch (error) {
        console.error("[v0] Failed to fetch data:", error)
      }
    }

    fetchData()
    const interval = setInterval(fetchData, 30000)
    return () => clearInterval(interval)
  }, [])

  const activeAlerts = alerts.filter((a) => a.status === "ACTIVE").length
  const maxFloodRisk = Math.max(...(floodData.map((d) => d.flood_risk_pct) || [0]))
  const emergencies = shipData.filter((s) => s.emergency_status === "Emergency").length

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-4 md:p-8">
      <div className="border-b-2 border-blue-200 pb-6 mb-8">
        <h1 className="text-4xl font-bold mb-2 text-blue-900">AquaGuard AI</h1>
        <p className="text-slate-600">Unified Flood, Ocean & Maritime Emergency Intelligence System</p>
        <p className="text-sm text-slate-500 mt-4">Last updated: {lastUpdate.toLocaleTimeString()}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <KPICard
          title="Flood Risk"
          value={`${maxFloodRisk.toFixed(0)}%`}
          status={maxFloodRisk > 70 ? "critical" : maxFloodRisk > 40 ? "warning" : "safe"}
          icon="🌊"
        />
        <KPICard
          title="Ship Emergencies"
          value={emergencies.toString()}
          status={emergencies > 0 ? "critical" : "safe"}
          icon="🚢"
        />
        <KPICard
          title="Oil Spills"
          value={spillData?.spill_detected ? "Detected" : "Clear"}
          status={spillData?.spill_detected ? "critical" : "safe"}
          icon="⚠️"
        />
        <KPICard
          title="Active Alerts"
          value={activeAlerts.toString()}
          status={activeAlerts > 0 ? "critical" : "safe"}
          icon="🔔"
        />
        <KPICard title="System Status" value="Online" status="safe" icon="✓" />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Flood Analysis */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-blue-100 rounded-lg p-6 shadow-sm">
            <h2 className="text-xl font-bold mb-4 text-blue-900">Flood Risk Analysis</h2>
            <div className="space-y-4">
              {floodData.length > 0 ? (
                floodData.map((flood) => (
                  <div key={flood.location_id} className="bg-blue-50 p-4 rounded border border-blue-100">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold text-blue-900">{flood.location_id}</p>
                        <p className="text-sm text-slate-600">
                          Risk Level: {flood.time_to_flood_hr.toFixed(1)}h to flood
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-blue-600">{flood.flood_risk_pct.toFixed(0)}%</p>
                        <p className="text-xs text-slate-500">
                          Confidence: {(flood.confidence_score * 100).toFixed(0)}%
                        </p>
                      </div>
                    </div>
                    <div className="w-full bg-slate-200 rounded h-2 mb-3">
                      <div
                        className={`h-2 rounded ${
                          flood.flood_risk_pct > 70
                            ? "bg-red-600"
                            : flood.flood_risk_pct > 40
                              ? "bg-amber-500"
                              : "bg-green-600"
                        }`}
                        style={{ width: `${flood.flood_risk_pct}%` }}
                      />
                    </div>
                    <div className="bg-white rounded p-2 text-sm">
                      <p className="font-semibold text-slate-700 mb-2">Top Contributing Factors:</p>
                      <div className="space-y-1">
                        {flood.top_factors.map((factor, idx) => (
                          <div key={idx} className="flex justify-between text-xs text-slate-600">
                            <span>{factor.factor}</span>
                            <span className="font-semibold">{(factor.impact * 100).toFixed(0)}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                      Rainfall: {flood.rainfall_mm.toFixed(1)}mm | River Level: {flood.river_level_m.toFixed(1)}m
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-slate-600 p-4 bg-slate-100 rounded">
                  <p className="font-semibold">No flood data available</p>
                  <p className="text-sm">System is monitoring river stations for changes</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-blue-100 rounded-lg p-6 shadow-sm">
            <h2 className="text-xl font-bold mb-4 text-blue-900">Digital Twin Simulation - Azure Maps Integration</h2>
            <div className="w-full aspect-video bg-gradient-to-br from-slate-100 via-blue-50 to-teal-50 rounded border border-blue-200 flex items-center justify-center relative overflow-hidden">
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 600 400"
                className="max-w-4xl"
                style={{ backgroundColor: "rgba(240, 248, 255, 0.3)" }}
              >
                <defs>
                  <linearGradient id="waterGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#dbeafe" />
                    <stop offset="100%" stopColor="#bfdbfe" />
                  </linearGradient>
                  <radialGradient id="floodRiskHigh" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#dc2626" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="floodRiskMed" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#d97706" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="spillGradient" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                  </radialGradient>
                  <pattern id="gridPattern" patternUnits="userSpaceOnUse" width="40" height="40">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#d1d5db" strokeWidth="0.5" opacity="0.3" />
                  </pattern>
                </defs>

                {/* Background */}
                <rect width="600" height="400" fill="url(#waterGradient)" />
                <rect width="600" height="400" fill="url(#gridPattern)" />

                {/* Land regions */}
                <rect x="10" y="10" width="580" height="70" fill="#f5f5dc" rx="4" opacity="0.7" />
                <text x="30" y="45" fontSize="12" fontWeight="bold" fill="#0c4a6e">
                  COASTAL REGION
                </text>

                <rect x="10" y="320" width="580" height="70" fill="#f5f5dc" rx="4" opacity="0.7" />
                <text x="30" y="355" fontSize="12" fontWeight="bold" fill="#0c4a6e">
                  RIVER BASIN
                </text>

                {/* Flood prediction zones */}
                {floodData.map((flood, idx) => {
                  const x = 100 + idx * 120
                  const radius = 45
                  const riskLevel = flood.flood_risk_pct
                  const gradient = riskLevel > 70 ? "url(#floodRiskHigh)" : "url(#floodRiskMed)"
                  const strokeColor = riskLevel > 70 ? "#dc2626" : riskLevel > 40 ? "#d97706" : "#16a34a"

                  return (
                    <g key={idx}>
                      {/* Outer glow */}
                      <circle cx={x} cy={180} r={radius} fill={gradient} />
                      {/* Risk zone border */}
                      <circle
                        cx={x}
                        cy={180}
                        r={radius}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="2.5"
                        strokeDasharray="5,5"
                      />
                      {/* Inner circle */}
                      <circle
                        cx={x}
                        cy={180}
                        r={radius - 10}
                        fill="white"
                        opacity="0.8"
                        stroke={strokeColor}
                        strokeWidth="1"
                      />
                      {/* Risk percentage */}
                      <text x={x} y={170} textAnchor="middle" fontSize="18" fontWeight="bold" fill={strokeColor}>
                        {riskLevel.toFixed(0)}%
                      </text>
                      {/* Location label */}
                      <text x={x} y={195} textAnchor="middle" fontSize="11" fontWeight="500" fill="#0c4a6e">
                        {flood.location_id}
                      </text>
                      {/* Time to flood */}
                      <text x={x} y={210} textAnchor="middle" fontSize="9" fill="#475569">
                        {flood.time_to_flood_hr.toFixed(1)}h
                      </text>
                    </g>
                  )
                })}

                {/* River flow simulation */}
                <path d="M 120 90 Q 180 140 160 300" stroke="#0284c7" strokeWidth="16" fill="none" opacity="0.25" />
                <path
                  d="M 130 85 Q 190 140 170 305"
                  stroke="#0ea5e9"
                  strokeWidth="3"
                  fill="none"
                  opacity="0.9"
                  strokeLinecap="round"
                />
                {/* Flow arrows */}
                <defs>
                  <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                    <polygon points="0 0, 10 3, 0 6" fill="#0284c7" opacity="0.7" />
                  </marker>
                </defs>
                <path d="M 130 100 Q 190 140 170 280" stroke="none" fill="none" markerEnd="url(#arrowhead)" />

                {/* Ship emergency zones */}
                {shipData.slice(0, 5).map((ship, idx) => {
                  const x = 100 + idx * 100
                  const y = 360
                  const isEmergency = ship.emergency_status === "Emergency"

                  return (
                    <g key={idx}>
                      {isEmergency && (
                        <>
                          {/* Emergency pulse */}
                          <circle cx={x} cy={y} r="20" fill="#dc2626" opacity="0.15" />
                          <circle
                            cx={x}
                            cy={y}
                            r="18"
                            fill="none"
                            stroke="#dc2626"
                            strokeWidth="1.5"
                            strokeDasharray="3,2"
                            opacity="0.6"
                          />
                        </>
                      )}
                      {/* Ship marker */}
                      <g>
                        <circle
                          cx={x}
                          cy={y}
                          r="10"
                          fill={isEmergency ? "#dc2626" : "#0284c7"}
                          stroke="white"
                          strokeWidth="2"
                        />
                        <path
                          d={
                            isEmergency
                              ? "M " +
                                x +
                                " " +
                                y +
                                " L " +
                                (x - 2) +
                                " " +
                                (y + 4) +
                                " L " +
                                (x + 2) +
                                " " +
                                (y + 4) +
                                " Z"
                              : ""
                          }
                          fill="#dc2626"
                        />
                        <text x={x} y={y + 18} textAnchor="middle" fontSize="9" fontWeight="600" fill="#0c4a6e">
                          {ship.ship_id.slice(0, 5)}
                        </text>
                      </g>
                    </g>
                  )
                })}

                {/* Oil spill zone (if detected) */}
                {spillData?.spill_detected && (
                  <g>
                    <circle cx={450} cy={200} r="35" fill="url(#spillGradient)" />
                    <circle
                      cx={450}
                      cy={200}
                      r="35"
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="2"
                      strokeDasharray="4,3"
                    />
                    <text x={450} y={195} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#92400e">
                      OIL SPILL
                    </text>
                    <text x={450} y={210} textAnchor="middle" fontSize="10" fill="#b45309">
                      {spillData.area_km2.toFixed(1)} km²
                    </text>
                  </g>
                )}

                {/* Legend */}
                <g>
                  <rect
                    x="15"
                    y="345"
                    width="570"
                    height="50"
                    fill="white"
                    opacity="0.92"
                    rx="4"
                    stroke="#d1d5db"
                    strokeWidth="1"
                  />
                  {/* Legend items */}
                  <g>
                    <circle cx="35" cy="360" r="4" fill="#dc2626" />
                    <text x="45" y="364" fontSize="10" fontWeight="500" fill="#0c4a6e">
                      High Risk (&gt;70%)
                    </text>
                  </g>
                  <g>
                    <circle cx="180" cy="360" r="4" fill="#d97706" />
                    <text x="190" y="364" fontSize="10" fontWeight="500" fill="#0c4a6e">
                      Medium Risk (40-70%)
                    </text>
                  </g>
                  <g>
                    <circle cx="380" cy="360" r="4" fill="#16a34a" />
                    <text x="390" y="364" fontSize="10" fontWeight="500" fill="#0c4a6e">
                      Low Risk (&lt;40%)
                    </text>
                  </g>
                  <g>
                    <circle cx="500" cy="360" r="4" fill="#0284c7" />
                    <text x="510" y="364" fontSize="10" fontWeight="500" fill="#0c4a6e">
                      Normal | Red: Emergency
                    </text>
                  </g>

                  {/* Data source */}
                  <text x="15" y="385" fontSize="9" fill="#6b7280" fontStyle="italic">
                    Azure Maps Integration | Digital Twin Simulation with Predictive Modeling
                  </text>
                </g>
              </svg>
            </div>
          </div>
        </div>

        {/* Right: Emergencies */}
        <div className="space-y-6">
          {/* Ship Emergencies */}
          <div className="bg-white border border-blue-100 rounded-lg p-6 shadow-sm">
            <h2 className="text-xl font-bold mb-4 text-blue-900">Maritime Emergencies</h2>
            {shipData.length > 0 ? (
              <div className="space-y-3">
                {shipData.slice(0, 5).map((ship) => (
                  <div
                    key={ship.ship_id}
                    className={`p-3 rounded border transition-colors ${
                      ship.emergency_status === "Emergency"
                        ? "bg-red-50 border-red-200 shadow-sm"
                        : "bg-green-50 border-green-200"
                    }`}
                  >
                    <p
                      className={`font-semibold text-sm ${ship.emergency_status === "Emergency" ? "text-red-900" : "text-green-900"}`}
                    >
                      {ship.ship_id}
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      {ship.speed_knots} knots | {ship.heading}°
                    </p>
                    {ship.emergency_status === "Emergency" && (
                      <div className="mt-2 text-xs bg-red-100 p-2 rounded">
                        <p className="font-semibold text-red-700">Anomaly: {ship.anomaly_type}</p>
                        <p className="text-red-600">
                          Score: {ship.anomaly_score.toFixed(0)}% | Confidence:{" "}
                          {(ship.confidence_score * 100).toFixed(0)}%
                        </p>
                      </div>
                    )}
                    <p
                      className={`text-xs mt-1 font-bold ${
                        ship.emergency_status === "Emergency" ? "text-red-700" : "text-green-700"
                      }`}
                    >
                      {ship.emergency_status}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-slate-600 p-4 bg-slate-100 rounded">
                <p className="font-semibold">No maritime data</p>
                <p className="text-sm">Monitoring AIS transponder signals</p>
              </div>
            )}
          </div>

          {/* Oil Spill Status */}
          <div
            className={`bg-white border rounded-lg p-6 shadow-sm transition-colors ${
              spillData?.spill_detected ? "border-red-200 bg-red-50" : "border-green-200 bg-green-50"
            }`}
          >
            <h2 className="text-xl font-bold mb-4 text-blue-900">Oil & Chemical Spill Status</h2>
            {spillData ? (
              <div>
                <div
                  className={`text-2xl font-bold mb-3 ${spillData.spill_detected ? "text-red-700" : "text-green-700"}`}
                >
                  {spillData.spill_detected ? "SPILL DETECTED" : "NO SPILL DETECTED"}
                </div>
                {spillData.spill_detected ? (
                  <div className="space-y-2 text-sm text-slate-700">
                    <p>
                      Type: <span className="font-bold">{spillData.spill_type}</span>
                    </p>
                    <p>
                      Severity: <span className="font-bold text-red-600">{spillData.severity}</span>
                    </p>
                    <p>
                      Area: <span className="font-bold">{spillData.area_km2.toFixed(1)} km²</span>
                    </p>
                    <p>
                      Confidence: <span className="font-bold">{(spillData.confidence * 100).toFixed(0)}%</span>
                    </p>
                    {spillData.environmental_impact && (
                      <p>
                        Impact: <span className="font-bold">{spillData.environmental_impact}</span>
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="text-sm text-slate-600">
                    <p className="font-semibold text-green-700 mb-2">✓ All clear</p>
                    <p className="text-xs">
                      No active oil or chemical spills detected
                      <br />
                      Last scan: {spillData.timestamp ? new Date(spillData.timestamp).toLocaleTimeString() : "recent"}
                      <br />
                      Detection confidence: {(spillData.confidence * 100).toFixed(0)}%
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-slate-600 p-4 bg-green-50 rounded border border-green-200">
                <p className="font-semibold">Initializing spill detection</p>
                <p className="text-sm">Azure AI Vision monitoring satellite imagery</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Alerts */}
      <div className="bg-white border border-blue-100 rounded-lg p-6 shadow-sm mt-8">
        <h2 className="text-xl font-bold mb-4 text-blue-900">Alert Command Center</h2>
        {alerts.length > 0 ? (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {alerts.slice(0, 10).map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded border text-sm transition-colors ${
                  alert.status === "ACTIVE"
                    ? alert.type === "FLOOD"
                      ? "bg-blue-50 border-blue-200"
                      : alert.type === "SHIP"
                        ? "bg-red-50 border-red-200"
                        : "bg-orange-50 border-orange-200"
                    : "bg-slate-100 border-slate-200 opacity-60"
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-slate-900">
                        {alert.type} ALERT
                        <span
                          className={`ml-2 px-2 py-0.5 rounded text-xs font-bold ${
                            alert.severity === "Critical"
                              ? "bg-red-600 text-white"
                              : alert.severity === "High"
                                ? "bg-orange-600 text-white"
                                : "bg-amber-600 text-white"
                          }`}
                        >
                          {alert.severity}
                        </span>
                      </p>
                    </div>
                    <p className="text-xs text-slate-700 mt-1">{alert.message}</p>
                    <div className="mt-2 flex gap-2 text-xs">
                      <span className="text-slate-600">
                        ML Confidence: <strong>{(alert.ml_confidence * 100).toFixed(0)}%</strong>
                      </span>
                      <span className="text-slate-600">
                        • Location: <strong>{alert.location}</strong>
                      </span>
                    </div>
                    <p className="text-xs text-green-700 mt-1 font-semibold">→ {alert.action_recommended}</p>
                  </div>
                  <p className="text-xs text-slate-600">{new Date(alert.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-slate-600 p-4 bg-green-50 rounded border border-green-200">
            <p className="font-semibold text-green-700">✓ No active alerts</p>
            <p className="text-sm">All systems nominal</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-blue-200 mt-8 pt-6 text-sm text-slate-600">
        <p className="font-semibold text-blue-900 mb-2">
          AquaGuard AI - Powered by Azure ML, Computer Vision, Maps & OpenAI
        </p>
        <p>Data sources: Azure IoT Hub | Processing: Azure ML | Visualization: Real-time Analytics</p>
      </div>
    </main>
  )
}

interface KPICardProps {
  title: string
  value: string
  status: "safe" | "warning" | "critical"
  icon: string
}

function KPICard({ title, value, status, icon }: KPICardProps) {
  const statusColor = {
    safe: "border-green-200 bg-green-50 text-green-900",
    warning: "border-amber-200 bg-amber-50 text-amber-900",
    critical: "border-red-200 bg-red-50 text-red-900",
  }

  const borderClass = {
    safe: "border-l-4 border-l-green-600",
    warning: "border-l-4 border-l-amber-600",
    critical: "border-l-4 border-l-red-600",
  }

  return (
    <div className={`border rounded-lg p-4 shadow-sm transition-all ${statusColor[status]} ${borderClass[status]}`}>
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-semibold">{title}</p>
        <span className="text-2xl">{icon}</span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  )
}
