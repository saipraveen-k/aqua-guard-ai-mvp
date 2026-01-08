import type { LucideIcon } from "lucide-react"

interface KPICardProps {
  title: string
  value: string
  level: string
  confidence: number
  icon: LucideIcon
  bgGradient: string
  borderColor: string
}

export default function KPICard({
  title,
  value,
  level,
  confidence,
  icon: Icon,
  bgGradient,
  borderColor,
}: KPICardProps) {
  // Determine color based on level
  let levelColor = "text-slate-400"
  let levelBg = "bg-slate-500/20"
  if (level === "High" || level === "Alert" || level === "Active" || level === "Emergency") {
    levelColor = "text-red-300"
    levelBg = "bg-red-500/20"
  } else if (level === "Medium" || level === "Review") {
    levelColor = "text-yellow-300"
    levelBg = "bg-yellow-500/20"
  } else if (level === "Low" || level === "Safe" || level === "Clear") {
    levelColor = "text-green-300"
    levelBg = "bg-green-500/20"
  }

  return (
    <div
      className={`bg-gradient-to-br ${bgGradient} border ${borderColor} rounded-xl p-4 backdrop-blur-sm hover:border-opacity-50 transition-all`}
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-slate-300 text-xs font-semibold uppercase tracking-wider">{title}</h3>
        <Icon className="w-4 h-4 text-slate-400" />
      </div>

      <div className="mb-3">
        <p className="text-2xl font-bold text-white">{value}</p>
      </div>

      <div className="flex items-center justify-between">
        <span className={`${levelColor} ${levelBg} text-xs font-medium px-2 py-1 rounded`}>{level}</span>
        <span className="text-slate-400 text-xs">{Math.round(confidence * 100)}% conf.</span>
      </div>
    </div>
  )
}
