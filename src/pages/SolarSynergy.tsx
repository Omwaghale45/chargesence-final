import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { MOCK_DB } from '../data/mock-db'
import solarSynergyData from '../data/solar_synergy_training_summary.json'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend
} from 'recharts'
import { Sun, Leaf, Zap, Building2, Sliders, ArrowRight, ShieldCheck, CheckCircle2, TrendingUp, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function SolarSynergy() {
  const { role, managedStations } = useAuth()
  const isManager = role === 'station_manager'

  // Dynamic weight sliders for AHP multi-criteria sensitivity
  const [wGhi, setWGhi] = useState<number>(35)
  const [wRooftop, setWRooftop] = useState<number>(25)
  const [wOverlap, setWOverlap] = useState<number>(25)
  const [wGrid, setWGrid] = useState<number>(15)

  // Recalculate SSI based on slider weights & real trained dataset
  const computedZones = useMemo(() => {
    const totalW = wGhi + wRooftop + wOverlap + wGrid
    if (totalW === 0) return []

    return solarSynergyData.leaderboard.map(z => {
      const ghiScore = Math.min(100, (z.daily_ghi_kwh / 6.0) * 100)
      const ssi = Math.round(
        ((wGhi * ghiScore) +
         (wRooftop * z.rooftop_potential_score) +
         (wOverlap * z.ev_demand_overlap_score) +
         (wGrid * z.grid_dependency_reduction_pct)) / totalW * 10
      ) / 10

      const isSolarFirst = ssi >= 75

      return {
        ...z,
        computedSSI: ssi,
        isSolarFirst,
        ghiScore: Math.round(ghiScore)
      }
    }).sort((a, b) => b.computedSSI - a.computedSSI)
  }, [wGhi, wRooftop, wOverlap, wGrid])

  const solarFirstCount = computedZones.filter(z => z.isSolarFirst).length
  const avgIrradiance = (solarSynergyData.leaderboard.reduce((s, z) => s + z.daily_ghi_kwh, 0) / solarSynergyData.leaderboard.length).toFixed(2)
  const avgScore = computedZones.length ? Math.round(computedZones.reduce((s, z) => s + z.computedSSI, 0) / computedZones.length) : 0

  const barData = computedZones.map(z => ({
    name: z.area_name.split('/')[0].trim(),
    score: z.computedSSI,
    pincode: z.pincode,
    isSolarFirst: z.isSolarFirst
  }))

  const radarData = computedZones.slice(0, 5).map(z => ({
    zone: z.area_name.split('/')[0].trim().substring(0, 10),
    Solar: z.ghiScore,
    Rooftop: z.rooftop_potential_score,
    EVDemand: z.ev_demand_overlap_score,
    GridSaving: z.grid_dependency_reduction_pct,
  }))

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } }
  const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 bg-white text-slate-900 pb-16">
      
      {/* Header Banner */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
              <Sun size={12} className="text-amber-600" /> Malwa Solar Synergy Optimizer v2.4
            </span>
            <span className="text-xs text-slate-500 font-medium">MPPKVVCL &amp; Indore Smart City</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Solar Synergy Index &amp; Feeder Co-Optimization</h1>
          <p className="text-slate-600 mt-1 text-sm">AHP multi-criteria spatial model ranking municipal zones for solar rooftop generation and EV charging load co-location.</p>
        </div>

        {isManager && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-700 text-xs font-bold shrink-0">
            <Building2 size={14} />
            <span>Manager Feeder View Active</span>
          </div>
        )}
      </motion.div>

      {/* Model KPI Stats */}
      <motion.div variants={container} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Avg Solar Irradiance', value: `${avgIrradiance} kWh/m²`, icon: Sun, color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
          { label: 'Avg Synergy Score', value: avgScore, icon: Leaf, color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
          { label: 'Solar-First Sites', value: `${solarFirstCount} / ${computedZones.length}`, icon: Zap, color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
          { label: 'Annual CO₂ Abated', value: `${solarSynergyData.annual_co2_abatement_tons} Tons`, icon: Sparkles, color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
        ].map(m => (
          <motion.div key={m.label} variants={item} className={`bg-white rounded-2xl p-5 border ${m.bg} shadow-sm`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-2 rounded-xl bg-white border ${m.bg} ${m.color}`}><m.icon size={18} /></div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{m.label}</span>
            </div>
            <div className="text-2xl font-black text-slate-900">{m.value}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Interactive AHP Sensitivity Sliders */}
      <motion.div variants={item} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Sliders size={16} className="text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">AHP Model Multi-Criteria Weights Tuning</h3>
          </div>
          <button
            onClick={() => { setWGhi(35); setWRooftop(25); setWOverlap(25); setWGrid(15); }}
            className="text-xs text-emerald-600 hover:text-emerald-800 font-bold transition-colors cursor-pointer"
          >
            Reset Default Weights
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-600">Solar Irradiance (GHI)</span>
              <span className="text-amber-600">{wGhi}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="60"
              value={wGhi}
              onChange={e => setWGhi(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-600">Rooftop Area Potential</span>
              <span className="text-emerald-600">{wRooftop}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="60"
              value={wRooftop}
              onChange={e => setWRooftop(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-600">EV Demand Overlap</span>
              <span className="text-blue-600">{wOverlap}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="60"
              value={wOverlap}
              onChange={e => setWOverlap(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-600">Grid Dependency Cut</span>
              <span className="text-purple-600">{wGrid}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="60"
              value={wGrid}
              onChange={e => setWGrid(Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
          </div>
        </div>
      </motion.div>

      {/* Visual Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ranked Bar Chart */}
        <motion.div variants={item} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-slate-900 text-base">Solar Synergy Index by Zone</h2>
              <p className="text-xs text-slate-500">Live computed score across Indore municipal feeders</p>
            </div>
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
              Solar-First Threshold: ≥75
            </span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} angle={-20} textAnchor="end" height={45} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '0.75rem' }} />
                <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                  {barData.map((e, i) => (
                    <Cell key={i} fill={e.isSolarFirst ? '#f59e0b' : '#94a3b8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Multi-Dimensional Radar */}
        <motion.div variants={item} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-slate-900 text-base">Top 5 Zones Multi-Dimensional Radar</h2>
              <p className="text-xs text-slate-500">Solar vs Rooftop vs EV Overlap vs Grid Cut</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="zone" tick={{ fill: '#475569', fontSize: 10 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 9 }} />
                <Radar name="Solar GHI" dataKey="Solar" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.25} />
                <Radar name="Rooftop" dataKey="Rooftop" stroke="#10b981" fill="#10b981" fillOpacity={0.25} />
                <Radar name="EV Overlap" dataKey="EVDemand" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.25} />
                <Radar name="Grid Saving" dataKey="GridSaving" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.25} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '0.75rem' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Complete Leaderboard Table */}
      <motion.div variants={item} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Indore Municipal Feeder Solar Ranking Leaderboard</h2>
            <p className="text-xs text-slate-500">Directly backed by Malwa irradiance telemetry &amp; spatial overlap metrics</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Municipal Zone</th>
                <th className="py-3 px-4">Pincode</th>
                <th className="py-3 px-4">Daily GHI</th>
                <th className="py-3 px-4">Rooftop Index</th>
                <th className="py-3 px-4">EV Overlap</th>
                <th className="py-3 px-4">Grid Offset</th>
                <th className="py-3 px-4">Computed SSI</th>
                <th className="py-3 px-4 text-right">Policy Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {computedZones.map((z, idx) => (
                <tr key={z.pincode} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">#{idx + 1}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center gap-2">
                    <Building2 size={14} className="text-slate-400" />
                    <span>{z.area_name}</span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-500">{z.pincode}</td>
                  <td className="py-3.5 px-4 text-amber-600 font-bold">{z.daily_ghi_kwh} kWh/m²</td>
                  <td className="py-3.5 px-4">{z.rooftop_potential_score} / 100</td>
                  <td className="py-3.5 px-4">{z.ev_demand_overlap_score} / 100</td>
                  <td className="py-3.5 px-4 text-emerald-600 font-bold">-{z.grid_dependency_reduction_pct}%</td>
                  <td className="py-3.5 px-4">
                    <span className="font-extrabold text-sm text-slate-900">{z.computedSSI}</span>
                    <span className="text-[10px] text-slate-400 ml-0.5">/100</span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                      z.isSolarFirst
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}>
                      {z.isSolarFirst ? 'Solar-First Co-Location' : 'Standard Grid Feeder'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  )
}
