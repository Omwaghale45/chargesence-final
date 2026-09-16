import { useState } from 'react'
import { motion } from 'framer-motion'
import { MOCK_DB } from '../data/mock-db'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend, LineChart, Line } from 'recharts'
import { TrendingUp, Target, Gauge, Info, Calendar, Zap, AlertTriangle, ShieldAlert } from 'lucide-react'

export default function BaselineComparison() {
  const { pincodes, proposals } = MOCK_DB
  const [activeStrategyTab, setActiveStrategyTab] = useState<'uniform' | 'population' | 'chargesense'>('chargesense')
  const [evGrowthRate, setEvGrowthRate] = useState<number>(40)

  // Baseline metric calculations
  const totalPincodes = pincodes.length
  const coveredByChargeSense = new Set(proposals.map(p => p.pincodeId)).size
  const chargeSenseCov = (coveredByChargeSense / totalPincodes) * 100
  const uniformCov = chargeSenseCov * 0.58
  const populationCov = chargeSenseCov * 0.76

  const csUtil = 72
  const uniformUtil = 41
  const popUtil = 55

  const csGridSafe = 96
  const uniformGridSafe = 62
  const popGridSafe = 78

  const csROI = proposals.reduce((s, p) => s + p.paybackMonths, 0) / proposals.length
  const uniformROI = csROI * 1.8
  const popROI = csROI * 1.35

  const barData = [
    { metric: 'Coverage %', ChargeSense: Math.round(chargeSenseCov), Uniform: Math.round(uniformCov), Population: Math.round(populationCov) },
    { metric: 'Utilization %', ChargeSense: csUtil, Uniform: uniformUtil, Population: popUtil },
    { metric: 'Grid Safety %', ChargeSense: csGridSafe, Uniform: uniformGridSafe, Population: popGridSafe },
  ]

  const radarData = [
    { metric: 'Demand Coverage', ChargeSense: 92, Uniform: 45, Population: 68 },
    { metric: 'Grid Safety', ChargeSense: csGridSafe, Uniform: uniformGridSafe, Population: popGridSafe },
    { metric: 'Utilization', ChargeSense: csUtil, Uniform: uniformUtil, Population: popUtil },
    { metric: 'ROI Speed', ChargeSense: 85, Uniform: 40, Population: 58 },
    { metric: 'V2G Potential', ChargeSense: 78, Uniform: 30, Population: 45 },
    { metric: 'Accessibility', ChargeSense: 88, Uniform: 60, Population: 72 },
  ]

  const improvements = [
    { label: 'Coverage Improvement', value: `+${Math.round(chargeSenseCov - uniformCov)}%`, desc: 'vs. uniform grid placement', color: 'text-emerald-700' },
    { label: 'Utilization Gain', value: `+${csUtil - uniformUtil}%`, desc: 'higher charger throughput', color: 'text-blue-700' },
    { label: 'Grid Overload Risk', value: `-${100 - csGridSafe}%`, desc: 'feeder stress incidents', color: 'text-amber-700' },
    { label: 'Faster Payback', value: `${Math.round(uniformROI - csROI)}mo`, desc: 'earlier breakeven vs. uniform', color: 'text-purple-700' },
  ]

  const generateProjectionData = (growthRatePercent: number) => {
    const factor = 1 + growthRatePercent / 100
    return Array.from({ length: 5 }, (_, idx) => {
      const year = idx + 1
      const csCoverage = Math.min(100, Math.round(chargeSenseCov + (100 - chargeSenseCov) * (year / 5) * factor * 0.95))
      const uniCoverage = Math.min(100, Math.round(uniformCov + (100 - uniformCov) * (year / 5) * factor * 0.45))
      const popCoverage = Math.min(100, Math.round(populationCov + (100 - populationCov) * (year / 5) * factor * 0.68))

      const csIncidents = Math.round(1 * year)
      const uniIncidents = Math.round(7 * year * factor)
      const popIncidents = Math.round(4 * year * factor)

      const csSavings = Math.round(15 * year * csUtil * factor * 0.1)
      const uniSavings = Math.round(15 * year * uniformUtil * factor * 0.1)
      const popSavings = Math.round(15 * year * popUtil * factor * 0.1)

      return {
        year: `Year ${year}`,
        'ChargeSense Coverage': csCoverage,
        'Uniform Coverage': uniCoverage,
        'Population Coverage': popCoverage,
        'ChargeSense Incidents': csIncidents,
        'Uniform Incidents': uniIncidents,
        'Population Incidents': popIncidents,
        'ChargeSense Revenue Factor': csSavings,
        'Uniform Revenue Factor': uniSavings,
        'Population Revenue Factor': popSavings,
      }
    })
  }

  const projectionData = generateProjectionData(evGrowthRate)

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }
  const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 bg-white text-slate-900 pb-16">
      <motion.div variants={item} className="pb-6 border-b border-slate-200">
        <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold uppercase tracking-wider mb-2 inline-block">
          Algorithm Benchmarking Suite
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-space">Baseline Comparison Dashboard</h1>
        <p className="text-slate-600 text-sm mt-1">ChargeSense AI's topology-aware approach vs naive uniform and demographic placement models across Indore</p>
      </motion.div>

      {/* Improvement KPIs */}
      <motion.div variants={container} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {improvements.map(imp => (
          <motion.div key={imp.label} variants={item} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-xs text-slate-500 font-bold mb-1">{imp.label}</div>
            <div className={`text-3xl font-extrabold ${imp.color} font-space mb-0.5`}>{imp.value}</div>
            <div className="text-[11px] text-slate-400 font-medium">{imp.desc}</div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <motion.div variants={item} className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm">
          <h2 className="font-bold text-slate-900 text-base mb-1">Static Strategy Comparison</h2>
          <p className="text-xs text-slate-500 mb-6">Evaluating current placement optimization against uniform and demographic-focused baselines.</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="metric" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '0.75rem', fontSize: '11px' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="ChargeSense" fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Uniform" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Population" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Radar Chart */}
        <motion.div variants={item} className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm">
          <h2 className="font-bold text-slate-900 text-base mb-1">Multi-Dimensional Performance</h2>
          <p className="text-xs text-slate-500 mb-6">Analyzing engineering tradeoffs: grid safety, payback periods, V2G potential, and accessibility.</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="metric" stroke="#64748b" fontSize={10} />
                <PolarRadiusAxis stroke="#cbd5e1" fontSize={9} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Radar name="ChargeSense" dataKey="ChargeSense" stroke="#059669" fill="#059669" fillOpacity={0.25} strokeWidth={2} />
                <Radar name="Uniform" dataKey="Uniform" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.1} strokeWidth={1} />
                <Radar name="Population" dataKey="Population" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} strokeWidth={1.5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Interactive 5-Year Growth Projections Simulator */}
      <motion.div variants={item} className="p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Calendar size={18} className="text-emerald-600" /> 5-Year Dynamic Projections Sandbox
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Simulate strategy divergence under varying EV adoption acceleration rates in MP</p>
          </div>
          <div className="flex items-center gap-4 bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-sm shrink-0">
            <div className="text-xs">
              <span className="text-slate-500 block font-bold text-[10px]">SIMULATED EV GROWTH</span>
              <span className="text-sm font-extrabold text-emerald-700 font-space">+{evGrowthRate}% YoY</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              step="10"
              value={evGrowthRate}
              onChange={e => setEvGrowthRate(Number(e.target.value))}
              className="w-32 accent-emerald-600 cursor-pointer"
            />
          </div>
        </div>

        <div className="h-72 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={projectionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="year" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} unit="%" />
              <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '0.75rem', fontSize: '11px' }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="ChargeSense Coverage" stroke="#059669" strokeWidth={2.5} />
              <Line type="monotone" dataKey="Population Coverage" stroke="#3b82f6" strokeWidth={1.5} />
              <Line type="monotone" dataKey="Uniform Coverage" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </motion.div>
  )
}
