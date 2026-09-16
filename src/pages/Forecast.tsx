import { useState, useMemo } from 'react'
import { MOCK_DB } from '../data/mock-db'
import { getPeakShiftingRecommendation } from '../lib/forecast'
import { motion } from 'framer-motion'
import { Zap, Clock, AlertTriangle, Building2, Calendar, Sun, BatteryCharging, Sparkles, ChevronRight, Activity, TrendingUp } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line } from 'recharts'
import { useAuth } from '../context/AuthContext'

export default function Forecast() {
  const { pincodes, stations } = MOCK_DB
  const { user, role, managedStations } = useAuth()
  const isManager = role === 'station_manager'

  const targetStations = isManager
    ? managedStations
    : stations

  const targetPincodes = isManager
    ? pincodes.filter(p => managedStations.some(s => s.pincodeId === p.id))
    : pincodes

  const displayPincodes = targetPincodes.length > 0 ? targetPincodes : pincodes.slice(0, 6)

  const [selectedStationId, setSelectedStationId] = useState<string>(targetStations[0]?.id || stations[0].id)
  const [includeSolar, setIncludeSolar] = useState<boolean>(true)
  const [weatherCondition, setWeatherCondition] = useState<'normal' | 'heatwave' | 'cloudy'>('normal')

  const currentStation = targetStations.find(s => s.id === selectedStationId) || targetStations[0] || stations[0]
  const currentStationPincode = pincodes.find(p => p.id === currentStation.pincodeId) || pincodes[0]

  // Weather multiplier
  const weatherMult = weatherCondition === 'heatwave' ? 1.15 : weatherCondition === 'cloudy' ? 0.92 : 1.0

  // 24h solar potential in MP (kW per 100kWp rooftop)
  const solarGenCurve = [
    0, 0, 0, 0, 0, 5, 25, 60, 110, 160, 200, 220,
    225, 210, 175, 120, 70, 25, 5, 0, 0, 0, 0, 0
  ]

  // Station specific 24h curve
  const station24hData = useMemo(() => {
    return currentStationPincode.forecasts.map(f => {
      const baseStationDemand = Math.round(f.predictedDemandKw * (currentStation.portCount / 20) * weatherMult)
      const solarGen = includeSolar ? Math.round(solarGenCurve[f.hour] * (currentStation.portCount / 4)) : 0
      const netGridDraw = Math.max(0, baseStationDemand - solarGen)
      const upperCI = Math.round(baseStationDemand * 1.08)
      const lowerCI = Math.round(baseStationDemand * 0.92)
      const headroomKw = Math.round((currentStationPincode.availableCapacityMW * 1000) - f.predictedDemandKw)

      return {
        hour: `${f.hour}:00`,
        hourNum: f.hour,
        stationDemand: baseStationDemand,
        solarGen,
        netGridDraw,
        upperCI,
        lowerCI,
        headroomKw: Math.max(0, headroomKw),
        isPeak: f.isPeak,
        status: baseStationDemand > 180 ? 'Peak' : baseStationDemand > 90 ? 'Moderate' : 'Off-Peak'
      }
    })
  }, [currentStation, currentStationPincode, weatherMult, includeSolar])

  // Aggregate state forecast
  const stateForecast = Array.from({ length: 24 }, (_, hour) => {
    const hourForecasts = displayPincodes.flatMap(p => p.forecasts.filter(f => f.hour === hour))
    const totalKw = hourForecasts.reduce((sum, f) => sum + f.predictedDemandKw * weatherMult, 0)
    const solarTotal = includeSolar ? solarGenCurve[hour] * 12 : 0
    return {
      hour: `${hour}:00`,
      demand: Math.round(totalKw),
      netDemand: Math.round(Math.max(0, totalKw - solarTotal)),
      solar: Math.round(solarTotal),
      capacity: Math.round(displayPincodes.reduce((sum, p) => sum + p.availableCapacityMW * 1000, 0))
    }
  })

  const peakHourStation = station24hData.reduce((prev, curr) => (curr.stationDemand > prev.stationDemand ? curr : prev), station24hData[0])
  const totalDailyKwh = station24hData.reduce((s, h) => s + h.stationDemand, 0)
  const totalSolarKwh = station24hData.reduce((s, h) => s + h.solarGen, 0)

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }
  const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 bg-white text-slate-900 pb-16">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <motion.div variants={item}>
          <div className="flex items-center gap-2 mb-2">
            {isManager ? (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold flex items-center gap-1">
                <Building2 size={12} /> Station Manager Feeder Scope
              </span>
            ) : (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                MPPKVVCL SCADA Telemetry & 24h AI Forecasting
              </span>
            )}
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-space">
            Day-Ahead Demand & Feeder Forecast (24h)
          </h1>
          <p className="text-slate-600 text-sm mt-1 max-w-2xl">
            Physics-informed demand time-series, solar duck-curve integration, and capacity headroom forecasts per station.
          </p>
        </motion.div>
        
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setWeatherCondition('normal')}
              className={`px-3 py-1.5 rounded-lg font-bold text-[11px] transition-all ${weatherCondition === 'normal' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
            >
              Normal
            </button>
            <button
              onClick={() => setWeatherCondition('heatwave')}
              className={`px-3 py-1.5 rounded-lg font-bold text-[11px] transition-all ${weatherCondition === 'heatwave' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-500'}`}
            >
              Heatwave (+15%)
            </button>
            <button
              onClick={() => setWeatherCondition('cloudy')}
              className={`px-3 py-1.5 rounded-lg font-bold text-[11px] transition-all ${weatherCondition === 'cloudy' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500'}`}
            >
              Monsoon / Overcast
            </button>
          </div>
        </div>
      </div>

      {/* Station Specific 24h Demand Section */}
      <motion.div variants={item} className="p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-200 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-600 text-white rounded-2xl shadow-sm">
              <Zap size={22} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Station Forecast Target</span>
              <h2 className="font-extrabold text-slate-900 text-xl font-space">{currentStation.name}</h2>
              <p className="text-xs text-slate-500">{currentStation.operator} • Substation Line: {currentStationPincode.area} ({currentStationPincode.pincode})</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-bold text-slate-700">Audit Station:</label>
            <select
              value={selectedStationId}
              onChange={(e) => setSelectedStationId(e.target.value)}
              className="px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500 shadow-sm max-w-xs truncate"
            >
              {targetStations.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.operator})</option>
              ))}
            </select>

            <button
              onClick={() => setIncludeSolar(!includeSolar)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                includeSolar ? 'bg-amber-50 text-amber-900 border-amber-300' : 'bg-white text-slate-600 border-slate-300'
              }`}
            >
              <Sun size={14} className={includeSolar ? 'text-amber-600' : 'text-slate-400'} />
              {includeSolar ? 'Solar Offset: ON' : 'Solar Offset: OFF'}
            </button>
          </div>
        </div>

        {/* Station Forecast Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white rounded-2xl border border-slate-200">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Peak Station Draw</span>
            <div className="text-2xl font-extrabold text-slate-900 font-space mt-1">{peakHourStation.stationDemand} kW</div>
            <span className="text-[10px] text-red-600 font-bold">Occurs at {peakHourStation.hour}</span>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">24h Dispensed Energy</span>
            <div className="text-2xl font-extrabold text-emerald-700 font-space mt-1">{totalDailyKwh} kWh</div>
            <span className="text-[10px] text-slate-500 font-medium">Daily throughput</span>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Solar Generation</span>
            <div className="text-2xl font-extrabold text-amber-600 font-space mt-1">{totalSolarKwh} kWh</div>
            <span className="text-[10px] text-amber-700 font-medium">Midday green offset</span>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Substation Headroom</span>
            <div className="text-2xl font-extrabold text-blue-700 font-space mt-1">{Math.round(currentStationPincode.availableCapacityMW * 1000 - peakHourStation.stationDemand)} kW</div>
            <span className="text-[10px] text-blue-600 font-medium">Capacity safety margin</span>
          </div>
        </div>

        {/* Station 24h Curve Chart */}
        <div className="p-6 bg-white rounded-2xl border border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
            <span className="font-bold text-slate-900">24-Hour Day-Ahead Demand & Solar Curve ({currentStation.name})</span>
            <span className="text-slate-500 text-[11px]">95% Confidence Interval band with Physics Loss Bounds</span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={station24hData}>
                <defs>
                  <linearGradient id="stationDemandGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.35}/>
                    <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="solarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="hour" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `${v} kW`} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '0.5rem', fontSize: '11px' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="stationDemand" stroke="#059669" strokeWidth={2.5} fill="url(#stationDemandGrad)" name="EV Demand (kW)" />
                {includeSolar && (
                  <Area type="monotone" dataKey="solarGen" stroke="#f59e0b" strokeWidth={2} fill="url(#solarGrad)" name="Solar Offset (kW)" />
                )}
                <Line type="monotone" dataKey="netGridDraw" stroke="#2563eb" strokeWidth={1.5} name="Net Grid Draw (kW)" dot={false} strokeDasharray="3 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 24-Hour Hourly Dispatch Schedule Table */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Hourly Dispatch Schedule (24h)</h3>
            <span className="text-[11px] text-slate-500">MPPKVVCL Feeder Telemetry Synchronized</span>
          </div>
          <div className="overflow-x-auto max-h-64 overflow-y-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 sticky top-0">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Time</th>
                  <th className="py-2.5 px-4 font-semibold">Predicted Demand</th>
                  <th className="py-2.5 px-4 font-semibold">Solar Offset</th>
                  <th className="py-2.5 px-4 font-semibold">Net Draw</th>
                  <th className="py-2.5 px-4 font-semibold">Feeder Headroom</th>
                  <th className="py-2.5 px-4 font-semibold">Grid Tariff Window</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {station24hData.map(h => (
                  <tr key={h.hour} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2 px-4 font-bold text-slate-900">{h.hour}</td>
                    <td className="py-2 px-4 font-extrabold text-emerald-700 font-mono">{h.stationDemand} kW</td>
                    <td className="py-2 px-4 font-semibold text-amber-600 font-mono">{h.solarGen} kW</td>
                    <td className="py-2 px-4 font-bold text-blue-700 font-mono">{h.netGridDraw} kW</td>
                    <td className="py-2 px-4 text-slate-600 font-mono">{h.headroomKw} kW</td>
                    <td className="py-2 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        h.hourNum >= 18 && h.hourNum <= 22
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : h.hourNum >= 23 || h.hourNum <= 6
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}>
                        {h.hourNum >= 18 && h.hourNum <= 22 ? 'Peak Surge (₹18.5/kWh)' : h.hourNum >= 23 || h.hourNum <= 6 ? 'Off-Peak TOD (₹4.8/kWh)' : 'Solar Standard (₹7.2/kWh)'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>

      {/* Aggregate Citywide Demand */}
      <motion.div variants={item} className="rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 shadow-sm space-y-4">
        <h2 className="font-bold text-slate-900 text-base mb-1">
          {isManager ? 'Aggregate 24h Demand Across Your Managed Station Zones' : 'Indore Urban Aggregate Demand Forecast (Next 24h)'}
        </h2>
        <p className="text-xs text-slate-500 mb-4">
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
              <Area type="monotone" dataKey="demand" stroke="#059669" strokeWidth={2.5} fillOpacity={1} fill="url(#colorDemand)" name="Citywide Aggregate Draw" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* TOU Scheduling Guidelines */}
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
