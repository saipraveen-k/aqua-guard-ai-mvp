"use client"

import { useEffect, useState } from "react"
import { MapPin } from "lucide-react"

interface MapData {
  stations: Array<{ id: string; lat: number; lon: number; status: string }>
  ships: Array<{ id: string; lat: number; lon: number; status: string }>
  spills: Array<{ lat: number; lon: number; severity: string }>
}

export default function MapSection() {
  const [mapData, setMapData] = useState<MapData | null>(null)

  useEffect(() => {
    const fetchMapData = async () => {
      try {
        const response = await fetch("/api/map-data")
        if (!response.ok) throw new Error("Failed to fetch map data")
        const data = await response.json()
        setMapData(data)
      } catch (error) {
        console.error("Map data fetch error:", error)
        setMapData({
          stations: [
            { id: "STATION_01", lat: 40.7128, lon: -74.006, status: "Active" },
            { id: "STATION_02", lat: 40.7589, lon: -73.9851, status: "Active" },
          ],
          ships: [
            { id: "SHIP_001", lat: 40.6892, lon: -74.0445, status: "Normal" },
            { id: "SHIP_002", lat: 40.7549, lon: -73.984, status: "Alert" },
          ],
          spills: [],
        })
      }
    }

    fetchMapData()
  }, [])

  if (!mapData) return null

  return (
    <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50 rounded-xl p-6 backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-4">
        <MapPin className="w-5 h-5 text-slate-400" />
        <h2 className="text-xl font-bold text-white">Digital Twin - Risk Visualization</h2>
      </div>

      {/* Map Container - Using Placeholder with Data Overlay */}
      <div className="relative w-full h-80 bg-slate-950 border border-slate-700 rounded-lg overflow-hidden">
        {/* Base Map */}
        <svg className="w-full h-full" viewBox="0 0 1000 600">
          {/* Background */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(71, 85, 105, 0.1)" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="1000" height="600" fill="#0f172a" />
          <rect width="1000" height="600" fill="url(#grid)" />

          {/* Monitoring Stations */}
          {mapData.stations.map((station) => {
            const x = ((station.lon + 74.5) / 2) * 1000
            const y = (40.8 - station.lat) * 200
            return (
              <g key={station.id}>
                <circle cx={x} cy={y} r="8" fill="#10b981" opacity="0.3" />
                <circle cx={x} cy={y} r="4" fill="#10b981" />
                <text x={x + 15} y={y + 4} fill="#d1d5db" fontSize="12">
                  {station.id}
                </text>
              </g>
            )
          })}

          {/* Ships */}
          {mapData.ships.map((ship) => {
            const x = ((ship.lon + 74.5) / 2) * 1000
            const y = (40.8 - ship.lat) * 200
            const color = ship.status === "Alert" ? "#ef4444" : "#3b82f6"
            return (
              <g key={ship.id}>
                <circle cx={x} cy={y} r="10" fill={color} opacity="0.2" />
                <polygon points={`${x},${y - 6} ${x + 4},${y + 4} ${x - 4},${y + 4}`} fill={color} />
                <text x={x + 15} y={y + 4} fill="#e2e8f0" fontSize="12" fontWeight="bold">
                  {ship.id}
                </text>
              </g>
            )
          })}

          {/* Spill Locations */}
          {mapData.spills.map((spill, idx) => {
            const x = ((spill.lon + 74.5) / 2) * 1000
            const y = (40.8 - spill.lat) * 200
            return (
              <g key={idx}>
                <circle cx={x} cy={y} r="12" fill="#f97316" opacity="0.3" />
                <circle cx={x} cy={y} r="6" fill="#f97316" />
              </g>
            )
          })}
        </svg>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-slate-950/80 border border-slate-700 rounded-lg p-3 backdrop-blur-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-xs text-slate-300">Monitoring Stations</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500" style={{ clipPath: "polygon(50% 0%, 100% 100%, 0% 100%)" }}></div>
              <span className="text-xs text-slate-300">Ships (Normal)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500" style={{ clipPath: "polygon(50% 0%, 100% 100%, 0% 100%)" }}></div>
              <span className="text-xs text-slate-300">Emergency Alert</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-orange-500"></div>
              <span className="text-xs text-slate-300">Spill Location</span>
            </div>
          </div>
        </div>
      </div>

      <p className="text-slate-400 text-xs mt-3">
        <strong>Data Sources:</strong> {mapData.stations.length} monitoring stations • {mapData.ships.length} tracked
        vessels • {mapData.spills.length} active spills
      </p>
    </div>
  )
}
