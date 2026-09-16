import { motion } from 'framer-motion'
import { MOCK_DB } from '../data/mock-db'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend } from 'recharts'
import { Sun, Leaf, Zap, Building } from 'lucide-react'

function computeSolarIndex(pincode: any) {
  const solarIrradiance = 4.8 + Math.random() * 1.6 // kWh/m²/day for Indore (Malwa Plateau)
  const rooftopPotential = 30 + pincode.population / 10000 * 15 + Math.random() * 20
  const evDemandOverlap = pincode.evAdoptionIndex * 80 + 10
  const gridDependencyReduction = Math.min(solarIrradiance / 6 * 100, 100)
  const score = Math.round(0.35 * Math.min(solarIrradiance / 6 * 100, 100) + 0.25 * Math.min(rooftopPotential, 100) + 0.25 * evDemandOverlap + 0.15 * gridDependencyReduction)
  return { score, solarIrradiance: +solarIrradiance.toFixed(2), rooftopPotential: Math.round(rooftopPotential), evDemandOverlap: Math.round(evDemandOverlap), gridReduction: Math.round(gridDependencyReduction) }
}

export default function SolarSynergy() {
  const { pincodes } = MOCK_DB
  const zones = pincodes.map(p => {
    const solar = computeSolarIndex(p)
    return { ...p, ...solar, recommended: solar.score >= 70 }
  }).sort((a, b) => b.score - a.score)

  const solarFirstCount = zones.filter(z => z.recommended).length
  const avgIrradiance = (zones.reduce((s, z) => s + z.solarIrradiance, 0) / zones.length).toFixed(2)
  const avgScore = Math.round(zones.reduce((s, z) => s + z.score, 0) / zones.length)

  const barData = zones.slice(0, 12).map(z => ({ name: z.area.substring(0, 12), score: z.score, fill: z.recommended ? '#f59e0b' : '#6b7280' }))

  const radarData = zones.slice(0, 5).map(z => ({
    zone: z.area.substring(0, 10),
    Solar: Math.round(z.solarIrradiance / 6 * 100),
    Rooftop: z.rooftopPotential,
    EVDemand: z.evDemandOverlap,
    GridSaving: z.gridReduction,
  }))

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } }
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      <motion.div variants={item}>
        <div className="flex items-center gap-2 mb-1">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            Malwa Plateau Solar Integration
          </span>
          <span className="text-xs text-slate-500 font-medium">Madhya Pradesh Renewable Energy Policy 2024</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Solar Synergy Index</h1>
        <p className="text-slate-600 mt-1 text-sm">Evaluating rooftop PV potential, solar irradiance, and EV charging load synergy across Indore municipal zones.</p>
      </motion.div>

      <motion.div variants={item} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
        <p className="text-xs text-slate-600 font-mono bg-slate-50 p-2.5 rounded-lg border border-slate-200">
          SSI Formula: 0.35 × Solar_Irradiance + 0.25 × Rooftop_Potential + 0.25 × EV_Demand_Overlap + 0.15 × Grid_Dependency_Reduction
        </p>
      </motion.div>

      <motion.div variants={container} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Avg Solar Irradiance', value: `${avgIrradiance} kWh/m²`, icon: Sun, color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
          { label: 'Avg Synergy Score', value: avgScore, icon: Leaf, color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
          { label: 'Solar-First Sites', value: solarFirstCount, icon: Zap, color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
          { label: 'Zones Analyzed', value: zones.length, icon: Building, color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={item} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-slate-900 text-base">Solar Synergy Scores by Zone</h2>
              <p className="text-xs text-slate-500">Ranked by overall solar + EV synergy index</p>
            </div>
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
              Threshold: ≥70
            </span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} angle={-25} textAnchor="end" height={50} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '0.75rem', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                  {barData.map((e, i) => <Cell key={i} fill={e.score >= 70 ? '#f59e0b' : '#94a3b8'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-slate-900 text-base">Top 5 Zones — Multi-Factor Radar</h2>
              <p className="text-xs text-slate-500">Cross-factor balance across solar, rooftop & demand</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="zone" stroke="#64748b" fontSize={11} />
                <PolarRadiusAxis stroke="#cbd5e1" fontSize={10} />
                <Radar name="Solar Irradiance" dataKey="Solar" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.25} />
                <Radar name="Rooftop Potential" dataKey="Rooftop" stroke="#10b981" fill="#10b981" fillOpacity={0.15} />
                <Radar name="EV Demand Overlap" dataKey="EVDemand" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: '10px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <motion.div variants={item} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <h2 className="font-bold text-slate-900 text-base mb-1">Solar-First Recommended Sites & Priority Zones</h2>
        <p className="text-xs text-slate-500 mb-4">Prioritized sites for direct PV canopy charging deployment under Indore Smart City Mission</p>
        <div className="overflow-x-auto max-h-72 border border-slate-200 rounded-xl">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200">
              <tr className="text-left">
                <th className="py-2.5 px-4 text-xs font-bold text-slate-600 uppercase">Indore Feeder Zone</th>
                <th className="py-2.5 px-4 text-xs font-bold text-slate-600 uppercase">Irradiance</th>
                <th className="py-2.5 px-4 text-xs font-bold text-slate-600 uppercase">Rooftop Potential</th>
                <th className="py-2.5 px-4 text-xs font-bold text-slate-600 uppercase">EV Demand Overlap</th>
                <th className="py-2.5 px-4 text-xs font-bold text-slate-600 uppercase">Synergy Score</th>
                <th className="py-2.5 px-4 text-xs font-bold text-slate-600 uppercase">Policy Recommendation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {zones.map(z => (
                <tr key={z.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-4 font-semibold text-slate-900">{z.area}</td>
                  <td className="py-2.5 px-4 text-amber-700 font-semibold">{z.solarIrradiance} kWh/m²</td>
                  <td className="py-2.5 px-4 text-slate-600">{z.rooftopPotential}%</td>
                  <td className="py-2.5 px-4 text-slate-600">{z.evDemandOverlap}%</td>
                  <td className="py-2.5 px-4 font-black" style={{ color: z.recommended ? '#d97706' : '#64748b' }}>{z.score}</td>
                  <td className="py-2.5 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      z.recommended ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {z.recommended ? '☀️ Solar-First Priority' : 'Standard Grid Feed'}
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
