import { MOCK_DB } from '../data/mock-db'
import { getPeakShiftingRecommendation } from '../lib/forecast'
import { motion } from 'framer-motion'
import { Zap, Clock, AlertTriangle, Building2, Calendar } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useAuth } from '../context/AuthContext'

export default function Forecast() {
  const { pincodes } = MOCK_DB
  const { user, role, managedStations } = useAuth()
  const isManager = role === 'station_manager'

  // Filter pincodes for manager if applicable
  const targetPincodes = isManager
    ? pincodes.filter(p => managedStations.some(s => s.pincodeId === p.id))
    : pincodes

  const displayPincodes = targetPincodes.length > 0 ? targetPincodes : pincodes.slice(0, 4)

  // Aggregate forecast
  const stateForecast = Array.from({ length: 24 }, (_, hour) => {
    const hourForecasts = displayPincodes.flatMap(p => p.forecasts.filter(f => f.hour === hour))
    const totalKw = hourForecasts.reduce((sum, f) => sum + f.predictedDemandKw, 0)
    return {
      hour: `${hour}:00`,
      demand: Math.round(totalKw),
      capacity: Math.round(displayPincodes.reduce((sum, p) => sum + p.availableCapacityMW * 1000, 0))
    }
  })

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }
  const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 bg-white text-slate-900 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <motion.div variants={item}>
          <div className="flex items-center gap-2 mb-2">
            {isManager ? (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold flex items-center gap-1">
                <Building2 size={12} /> Station Manager Feeder Scope
              </span>
            ) : (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                MPPKVVCL SCADA Telemetry
              </span>
            )}
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-space">
            Day-Ahead Demand Forecasting
          </h1>
          <p className="text-slate-600 text-sm mt-1 max-w-2xl">
            {isManager
              ? `Day-ahead demand curves and feeder capacity headroom scoped to your ${managedStations.length} station feeder lines.`
              : 'Part A — Time-series grid load prediction (Day-Ahead) for Indore feeders and sub-stations'}
          </p>
        </motion.div>
        <motion.div variants={item} className="px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full flex items-center gap-2 self-start sm:self-auto">
          <Clock size={14} className="text-emerald-600" />
          <span className="text-xs font-bold text-emerald-700">Live Telemetry (MPPKVVCL SCADA)</span>
        </motion.div>
      </div>

      <motion.div variants={item} className="rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 shadow-sm">
        <h2 className="font-bold text-slate-900 text-base mb-1">
          {isManager ? 'Aggregate 24h Demand Across Your Managed Station Zones' : 'Indore Urban Aggregate Demand Forecast (Next 24h)'}
        </h2>
        <p className="text-xs text-slate-500 mb-6">
          Hourly load curves and transformer headroom across {displayPincodes.length} connected zones
        </p>
        
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stateForecast} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="hour" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value} kW`} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '0.75rem', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                itemStyle={{ color: '#059669', fontWeight: 'bold' }}
              />
              <Area type="monotone" dataKey="demand" stroke="#059669" strokeWidth={2.5} fillOpacity={1} fill="url(#colorDemand)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div variants={container} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {displayPincodes.slice(0, 4).map(p => {
          const peakForecast = p.forecasts.reduce((prev, current) => 
            (prev.predictedDemandKw > current.predictedDemandKw) ? prev : current
          )
          const recommendation = getPeakShiftingRecommendation(
            peakForecast.hour, 
            peakForecast.predictedDemandKw, 
            p.availableCapacityMW * 1000
          )
          
          const isCritical = recommendation?.includes('CRITICAL')

          return (
            <motion.div key={p.id} variants={item} className="rounded-3xl p-5 bg-white border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 text-sm">{p.area} ({p.pincode})</h3>
                <div className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${isCritical ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                  Peak Load: {peakForecast.hour}:00
                </div>
              </div>
              
              <div className="h-32 w-full mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={p.forecasts.map(f => ({ hour: `${f.hour}:00`, demand: f.predictedDemandKw }))}>
                    <defs>
                      <linearGradient id={`colorDemand-${p.id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '0.75rem' }}
                      itemStyle={{ color: '#059669', fontWeight: 'bold' }}
                    />
                    <Area type="monotone" dataKey="demand" stroke="#059669" strokeWidth={2} fillOpacity={1} fill={`url(#colorDemand-${p.id})`} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {recommendation && (
                <div className={`p-3 rounded-2xl flex gap-3 text-xs ${isCritical ? 'bg-red-50 text-red-800 border border-red-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
                  <AlertTriangle size={16} className={`shrink-0 mt-0.5 ${isCritical ? 'text-red-600' : 'text-amber-600'}`} />
                  <p className="leading-relaxed text-[11px] font-medium">{recommendation}</p>
                </div>
              )}
            </motion.div>
          )
        })}
      </motion.div>

      <motion.div variants={item} className="rounded-3xl p-6 sm:p-8 bg-slate-50 border border-slate-200 shadow-sm space-y-5">
        <div>
          <h3 className="font-bold text-slate-900 text-base">Smart TOU Scheduling Recommendations</h3>
          <p className="text-xs text-slate-500 mt-0.5">Optimized charging windows for Indore fleet operators and consumers</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 bg-white border border-emerald-300 rounded-2xl shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3"><Zap size={18} className="text-emerald-500/30" /></div>
            <div className="font-extrabold text-slate-900 text-base mb-1 font-space">11 PM – 06 AM</div>
            <div className="text-[10px] text-emerald-700 font-bold mb-1 tracking-wider uppercase">OPTIMAL OFF-PEAK WINDOW</div>
            <div className="text-xs text-slate-600 leading-relaxed">Lowest grid stress. 20% MPPKVVCL Time-of-Use green rebate applies.</div>
          </div>
          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm">
            <div className="font-extrabold text-slate-900 text-base mb-1 font-space">06 AM – 06 PM</div>
            <div className="text-[10px] text-blue-700 font-bold mb-1 tracking-wider uppercase">SOLAR DAYTIME WINDOW</div>
            <div className="text-xs text-slate-600 leading-relaxed">High solar generation across Malwa plateau. Normal standard tariffs.</div>
          </div>
          <div className="p-5 bg-white border border-red-200 rounded-2xl shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3"><AlertTriangle size={18} className="text-red-500/30" /></div>
            <div className="font-extrabold text-slate-900 text-base mb-1 font-space">06 PM – 11 PM</div>
            <div className="text-[10px] text-red-700 font-bold mb-1 tracking-wider uppercase">PEAK SURGE WINDOW</div>
            <div className="text-xs text-slate-600 leading-relaxed">Peak domestic demand. Managed load shedding throttles active.</div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
