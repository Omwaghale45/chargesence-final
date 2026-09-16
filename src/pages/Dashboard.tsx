import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MOCK_DB } from '../data/mock-db'
import { 
  MapPin, Plug, Zap, TrendingUp, Building2, BatteryCharging, 
  Activity, Shield, CheckCircle2, ArrowRight, ToggleLeft, ToggleRight,
  Sliders, Calendar, Sparkles
} from 'lucide-react'
import { motion } from 'framer-motion'
import { formatInr } from '../lib/utils'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user, role, managedStations } = useAuth()
  const { pincodes, stations, proposals } = MOCK_DB

  // Filter proposals and data if manager
  const isManager = role === 'station_manager'
  const activeStations = isManager ? managedStations : stations

  const activeProposals = isManager
    ? proposals.filter(p => activeStations.some(s => s.pincodeId === p.pincodeId))
    : proposals

  const topProposals = (activeProposals.length > 0 ? activeProposals : proposals)
    .sort((a, b) => b.siteScore - a.siteScore)
    .slice(0, 6)

  const totalRevenueYr1 = activeProposals.reduce((sum, p) => sum + p.estimatedRevenueInrPerMonth * 12, 0)
  
  // Daily manager energy & utilization
  const totalDailyKwh = activeStations.reduce((sum, s) => sum + s.dailyEnergyKwh, 0)
  const totalPorts = activeStations.reduce((sum, s) => sum + s.portCount, 0)
  const avgUtilization = activeStations.length 
    ? (activeStations.reduce((sum, s) => sum + s.dailyUtilization, 0) / activeStations.length) * 100 
    : 0

  const statusCounts: Record<string, number> = {}
  for (const p of activeProposals) statusCounts[p.status] = (statusCounts[p.status] ?? 0) + 1

  // Station online status mock state
  const [stationOnlineStatus, setStationOnlineStatus] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {}
    activeStations.forEach(s => { map[s.id] = true })
    return map
  })

  const toggleStation = (id: string) => {
    setStationOnlineStatus(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const metrics = isManager ? [
    { label: 'My Managed Stations', value: activeStations.length, icon: Building2, color: 'text-purple-600', bg: 'bg-purple-50 border-purple-200' },
    { label: 'Active Charge Ports', value: `${totalPorts} Ports`, icon: Plug, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
    { label: 'Daily Energy Dispensed', value: `${Math.round(totalDailyKwh)} kWh`, icon: BatteryCharging, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' },
    { label: 'Avg Hub Utilization', value: `${avgUtilization.toFixed(0)}%`, icon: Activity, color: 'text-teal-600', bg: 'bg-teal-50 border-teal-200' },
  ] : [
    { label: 'Pincodes Analyzed', value: pincodes.length, icon: MapPin, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' },
    { label: 'Indore Active Chargers', value: stations.length, icon: Plug, color: 'text-purple-600', bg: 'bg-purple-50 border-purple-200' },
    { label: 'Citywide Proposals', value: proposals.length, icon: Zap, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
    { label: 'Year 1 Projected Revenue', value: formatInr(totalRevenueYr1), icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
  ]

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.06 } }
  }

  const item = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 bg-white text-slate-900 pb-12">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <motion.div variants={item}>
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-xs px-2.5 py-0.5 rounded-full border font-bold uppercase tracking-wider ${
              isManager 
                ? 'bg-purple-50 text-purple-700 border-purple-200' 
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}>
              {isManager ? '⚡ Station Manager Operations Hub' : '🛡️ Discom Master Grid Dashboard'}
            </span>
            <span className="text-xs text-slate-500 font-medium">Logged in as {user?.name}</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-space">
            {isManager ? `${user?.organization || 'Station Manager'} Operations Hub` : 'Operational Grid Dashboard'}
          </h1>
          <p className="text-slate-600 text-sm mt-1 max-w-2xl">
            {isManager 
              ? `Real-time telemetry, hardware connectivity, and feeder load status for your ${activeStations.length} owned Indore charging hub(s).`
              : 'MPPKVVCL EV charging infrastructure planning and substation health (Indore)'}
          </p>
        </motion.div>

        <motion.div variants={item} className="flex items-center gap-2">
          {isManager ? (
            <Link
              to="/proposals"
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm"
            >
              <Zap size={15} /> Submit Station Proposal
            </Link>
          ) : (
            <Link
              to="/plan"
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm"
            >
              <Zap size={15} /> Generate Plan
            </Link>
          )}
        </motion.div>
      </div>

      {/* KPI Cards */}
      <motion.div variants={container} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <motion.div key={m.label} variants={item} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center gap-3.5">
              <div className={`p-3 rounded-xl border ${m.bg} ${m.color}`}>
                <m.icon size={20} />
              </div>
              <div>
                <div className="text-xs text-slate-500 font-bold mb-0.5">{m.label}</div>
                <div className="text-2xl font-extrabold text-slate-900 font-space">{m.value}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Station Manager Specific: Managed Charging Hubs Controller */}
      {isManager && (
        <motion.div variants={item} className="rounded-3xl p-6 sm:p-8 border border-slate-200 bg-slate-50 space-y-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Building2 size={18} className="text-purple-600" /> My Assigned Indore Charging Hubs
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">Live hardware connectivity and feeder capacity monitoring</p>
            </div>
            <span className="text-xs text-purple-700 font-bold px-3 py-1 bg-purple-50 rounded-full border border-purple-200">
              {activeStations.length} Active Locations
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeStations.map(st => {
              const isOnline = stationOnlineStatus[st.id] ?? true
              return (
                <div key={st.id} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 hover:border-purple-300 transition-all">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{st.name}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">Operator: {st.operator}</p>
                    </div>
                    <button
                      onClick={() => toggleStation(st.id)}
                      className={`text-[11px] px-2.5 py-1 rounded-full font-bold transition-all ${
                        isOnline 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {isOnline ? '🟢 Live Online' : '🔴 Maintenance'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100 font-mono">
                    <div>
                      <span className="text-slate-500 block text-[10px] font-bold">PORTS</span>
                      <span className="font-extrabold text-slate-900">{st.portCount} Active</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] font-bold">DAILY ENERGY</span>
                      <span className="font-extrabold text-emerald-700">{st.dailyEnergyKwh} kWh</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] font-bold">UTILIZATION</span>
                      <span className="font-extrabold text-purple-700">{(st.dailyUtilization * 100).toFixed(0)}%</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] font-bold">CATEGORY</span>
                      <span className="font-semibold text-slate-700">{st.category}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>
      )}

      {/* Main Grid: Proposals Table & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Proposals List (2 cols) */}
        <motion.div variants={item} className="lg:col-span-2 rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900 text-base">
                {isManager ? 'Proposals for Your Feeder Zones' : 'Top Indore Proposals by Site Score'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Evaluated by multi-objective grid optimizer</p>
            </div>
            <Link to="/proposals" className="text-xs font-bold text-emerald-700 hover:text-emerald-800 transition-colors">
              View all ({activeProposals.length}) →
            </Link>
          </div>

          <div className="space-y-2.5">
            {topProposals.map(p => (
              <Link
                key={p.id}
                to="/proposals"
                className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-emerald-300 transition-all group"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm text-slate-900 truncate group-hover:text-emerald-700 transition-colors">
                    {p.pincode.area} ({p.pincode.pincode})
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {p.category.replace(/_/g, ' ')} · {p.recommendedPorts} ports · {formatInr(p.estimatedRevenueInrPerMonth)}/mo
                  </div>
                </div>
                <div className="flex items-center gap-6 ml-4">
                  <div className="text-right">
                    <div className="text-[10px] text-slate-500 uppercase font-bold">Site Score</div>
                    <div className="font-extrabold text-base text-emerald-600 font-space">{(p.siteScore * 100).toFixed(0)}%</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-500 uppercase font-bold">Payback</div>
                    <div className="font-bold text-xs text-slate-700">{p.paybackMonths}mo</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Status Distribution */}
        <motion.div variants={item} className="rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 shadow-sm space-y-5">
          <div>
            <h2 className="font-bold text-slate-900 text-base">Pipeline Status</h2>
            <p className="text-xs text-slate-500 mt-0.5">Proposal progression distribution across Indore</p>
          </div>

          <div className="space-y-4">
            {['PROPOSED', 'SHORTLISTED', 'APPROVED', 'DEPLOYED', 'REJECTED'].map(s => {
              const count = statusCounts[s] ?? 0
              const pct = activeProposals.length ? (count / activeProposals.length) * 100 : 0
              return (
                <div key={s}>
                  <div className="flex items-center justify-between mb-1.5 text-xs">
                    <span className="font-bold text-slate-700">{s}</span>
                    <span className="text-slate-500 font-mono font-semibold">{count} ({pct.toFixed(0)}%)</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, delay: 0.2 }}
                      className={`h-full ${s === 'REJECTED' ? 'bg-red-500' : s === 'DEPLOYED' ? 'bg-emerald-500' : 'bg-blue-500'}`} 
                    />
                  </div>
                </div>
              )
            })}
          </div>

          {/* Quick link to other tools */}
          <div className="pt-3 border-t border-slate-200">
            <Link
              to="/forecast"
              className="w-full py-2.5 px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 hover:text-emerald-700 rounded-xl text-xs font-bold flex items-center justify-between transition-all"
            >
              <span>View 24h Feeder Forecast</span>
              <ArrowRight size={13} className="text-emerald-600" />
            </Link>
          </div>
        </motion.div>

      </div>
    </motion.div>
  )
}
