import { motion } from 'framer-motion'
import { MOCK_DB } from '../data/mock-db'
import { formatInr } from '../lib/utils'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar } from 'recharts'
import { IndianRupee, TrendingUp, Clock, BatteryCharging, Building2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function ROIBenchmark() {
  const { proposals } = MOCK_DB
  const { user, role, managedStations } = useAuth()
  const isManager = role === 'station_manager'

  const targetProposals = isManager
    ? proposals.filter(p => managedStations.some(s => s.pincodeId === p.pincodeId))
    : proposals

  const activeProposals = targetProposals.length > 0 ? targetProposals : proposals

  const avgPayback = Math.round(activeProposals.reduce((s, p) => s + p.paybackMonths, 0) / activeProposals.length)
  const totalRevYr1 = activeProposals.reduce((s, p) => s + p.estimatedRevenueInrPerMonth * 12, 0)
  const totalV2G = activeProposals.reduce((s, p) => s + p.annualV2gRevenueInr, 0)
  const totalProfit5Yr = activeProposals.reduce((s, p) => s + p.fiveYearProfitInr, 0)

  // 5-year cumulative projection
  const projectionData = Array.from({ length: 60 }, (_, month) => {
    let cumRevenue = 0
    let cumCost = 0
    activeProposals.forEach(p => {
      cumRevenue += p.estimatedRevenueInrPerMonth + (p.annualV2gRevenueInr / 12)
      cumCost += month === 0 ? (p.fiveYearProfitInr / 60 + p.estimatedRevenueInrPerMonth) * 0.3 : 0
    })
    return {
      month: month + 1,
      revenue: Math.round(cumRevenue * (month + 1) / 10000000 * 100) / 100,
      cost: Math.round((totalRevYr1 * 1.2 / 12 * Math.min(month + 1, avgPayback)) / 10000000 * 100) / 100,
    }
  }).filter((_, i) => i % 6 === 0 || i === 59)

  // Per-proposal ROI bar chart
  const proposalROI = activeProposals.slice(0, 10).map(p => ({
    name: p.pincode.area.substring(0, 12),
    payback: Math.round(p.paybackMonths),
    monthlyRev: Math.round(p.estimatedRevenueInrPerMonth / 1000),
    v2g: Math.round(p.annualV2gRevenueInr / 12000),
  }))

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }
  const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 bg-white text-slate-900 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <motion.div variants={item}>
          <div className="flex items-center gap-2 mb-2">
            {isManager ? (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold flex items-center gap-1">
                <Building2 size={13} /> Scoped strictly to your {managedStations.length} owned charging stations
              </span>
            ) : (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                MPPKVVCL Infrastructure Economics
              </span>
            )}
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-space">
            {isManager ? 'Owned Station ROI & V2G Revenue Benchmarking' : 'ROI & V2G Revenue Benchmarking'}
          </h1>
          <p className="text-slate-600 text-sm mt-1 max-w-2xl">
            {isManager 
              ? `5-year financial projections and V2G arbitrage profits for ${managedStations.map(s => s.name).join(', ')}.`
              : '5-year financial projections and V2G revenue estimates per site across Indore.'}
          </p>
        </motion.div>
      </div>

      <motion.div variants={container} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Avg Payback Period', value: `${avgPayback} months`, icon: Clock, color: 'text-emerald-700', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
          { label: 'Revenue Year 1', value: formatInr(totalRevYr1), icon: IndianRupee, color: 'text-blue-700', bg: 'bg-blue-50 text-blue-700 border-blue-200' },
          { label: 'Annual V2G Revenue', value: formatInr(totalV2G), icon: BatteryCharging, color: 'text-purple-700', bg: 'bg-purple-50 text-purple-700 border-purple-200' },
          { label: '5-Year Net Profit', value: formatInr(totalProfit5Yr), icon: TrendingUp, color: 'text-teal-700', bg: 'bg-teal-50 text-teal-700 border-teal-200' },
        ].map(m => (
          <motion.div key={m.label} variants={item} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className={`p-2.5 rounded-xl border ${m.bg}`}><m.icon size={20} /></div>
              <div className="text-xs text-slate-500 font-bold">{m.label}</div>
            </div>
            <div className={`text-2xl font-extrabold ${m.color} font-space`}>{m.value}</div>
          </motion.div>
        ))}
      </motion.div>

      <motion.div variants={item} className="rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 shadow-sm">
        <h2 className="font-bold text-slate-900 text-base mb-1">
          {isManager ? 'Cumulative Portfolio Revenue Projection (5 Years)' : 'Cumulative Revenue Projection (5 Years)'}
        </h2>
        <p className="text-xs text-slate-500 mb-6">Breakeven point at ~{avgPayback} months. Revenue includes charging tariff + V2G feed-in credits.</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={projectionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} label={{ value: 'Month', position: 'insideBottom', offset: -5, fill: '#64748b', fontSize: 11 }} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `₹${v} Cr`} />
              <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '0.5rem', fontSize: '11px' }} formatter={(v: number) => `₹${v.toFixed(2)} Cr`} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="revenue" stroke="#059669" strokeWidth={2.5} name="Cumulative Revenue" dot={false} />
              <Line type="monotone" dataKey="cost" stroke="#ef4444" strokeWidth={2} name="CapEx Recovery Target" strokeDasharray="5 5" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div variants={item} className="rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 shadow-sm">
        <h2 className="font-bold text-slate-900 text-base mb-1">
          {isManager ? 'Per-Station Financial Performance' : 'Top 10 Proposals — Monthly Revenue vs V2G (₹k)'}
        </h2>
        <p className="text-xs text-slate-500 mb-6">Regular EV charging revenue vs V2G ancillary grid services compensation</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={proposalROI}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} tickFormatter={v => `₹${v}k`} />
              <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '0.5rem', fontSize: '11px' }} formatter={(v: number) => `₹${v}k/mo`} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="monthlyRev" fill="#059669" name="EV Charging Revenue" radius={[4, 4, 0, 0]} />
              <Bar dataKey="v2g" fill="#7c3aed" name="V2G Grid Services" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </motion.div>
  )
}
