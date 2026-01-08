interface ShipRecord {
  ship_id: string
  status: string
  anomaly_type: string
  speed_knots: number
  heading_deg: number
  confidence_score: number
  timestamp: string
}

interface Props {
  ships: ShipRecord[]
}

export default function ShipEmergencyTable({ ships }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-cyan-500/10">
            <th className="text-left py-2 px-2 text-slate-400 font-semibold">Vessel</th>
            <th className="text-left py-2 px-2 text-slate-400 font-semibold">Status</th>
            <th className="text-left py-2 px-2 text-slate-400 font-semibold">Speed</th>
            <th className="text-left py-2 px-2 text-slate-400 font-semibold">Conf.</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-cyan-500/5">
          {ships.map((ship) => (
            <tr key={ship.ship_id} className="hover:bg-cyan-500/5 transition-colors">
              <td className="py-3 px-2">
                <span className="text-slate-300 font-mono text-xs">{ship.ship_id}</span>
              </td>
              <td className="py-3 px-2">
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${
                    ship.status === "Alert" ? "bg-red-500/20 text-red-300" : "bg-green-500/20 text-green-300"
                  }`}
                >
                  {ship.status}
                </span>
              </td>
              <td className="py-3 px-2 text-slate-300">{ship.speed_knots.toFixed(1)} kn</td>
              <td className="py-3 px-2 text-slate-400">{Math.round(ship.confidence_score * 100)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
