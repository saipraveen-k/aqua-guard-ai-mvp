"use client"

import { useEffect, useState } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface ChartData {
  timestamp: string
  risk: number
}

export default function FloodChart() {
  const [data, setData] = useState<ChartData[]>([])

  useEffect(() => {
    // Generate realistic historical data with trend
    const now = Date.now()
    const chartData = Array.from({ length: 24 }, (_, i) => {
      const time = new Date(now - (23 - i) * 3600000)
      const trend = i * 2.5 // Upward trend
      const noise = Math.random() * 10 - 5
      const risk = Math.max(0, Math.min(100, 45 + trend + noise))
      return {
        timestamp: time.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        risk: Math.round(risk),
      }
    })
    setData(chartData)
  }, [])

  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(71, 85, 105, 0.2)" />
        <XAxis dataKey="timestamp" tick={{ fill: "#94a3b8", fontSize: 12 }} stroke="rgba(71, 85, 105, 0.3)" />
        <YAxis domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 12 }} stroke="rgba(71, 85, 105, 0.3)" />
        <Tooltip
          contentStyle={{
            backgroundColor: "#1e293b",
            border: "1px solid rgba(59, 130, 246, 0.3)",
            borderRadius: "8px",
            color: "#e2e8f0",
          }}
          formatter={(value) => [`${value}%`, "Flood Risk"]}
        />
        <Line
          type="monotone"
          dataKey="risk"
          stroke="url(#colorGradient)"
          dot={false}
          strokeWidth={2}
          isAnimationActive={true}
        />
        <defs>
          <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8} />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.3} />
          </linearGradient>
        </defs>
      </LineChart>
    </ResponsiveContainer>
  )
}
