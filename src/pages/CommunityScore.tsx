import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MOCK_DB } from '../data/mock-db'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Users, Shield, MapPin, Search, Sparkles, Loader2, Info, Sliders, CheckCircle, Building2 } from 'lucide-react'
import { askGemini } from '../lib/gemini'
import { useAuth } from '../context/AuthContext'

function getGrade(score: number) {
  if (score >= 80) return { grade: 'A', color: '#059669', label: 'EV-Ready' }
  if (score >= 60) return { grade: 'B', color: '#2563eb', label: 'Developing' }
  if (score >= 40) return { grade: 'C', color: '#d97706', label: 'Needs Investment' }
  return { grade: 'D', color: '#dc2626', label: 'Underserved' }
}

export default function CommunityScore() {
  const { pincodes, stations } = MOCK_DB
  const { user, role, managedStations } = useAuth()
  const isManager = role === 'station_manager'

  // Filter strictly for station manager
  const targetPincodes = isManager
    ? pincodes.filter(p => managedStations.some(s => s.pincodeId === p.id))
    : pincodes

  const targetStations = isManager
    ? managedStations
    : stations

  const displayPincodes = targetPincodes.length > 0 ? targetPincodes : pincodes

  const [search, setSearch] = useState('')
  const [selectedStation, setSelectedStation] = useState<string>(targetStations[0]?.id || stations[0].id)

  // Sliders for dynamic weights
  const [wDensity, setWDensity] = useState<number>(40)
  const [wHeadroom, setWHeadroom] = useState<number>(30)
  const [wTransit, setWTransit] = useState<number>(20)
  const [wIncome, setWIncome] = useState<number>(10)

  // CCS Advisor States
  const [activeZoneId, setActiveZoneId] = useState<string | null>(null)
  const [recs, setRecs] = useState<Record<string, string>>({})
  const [loadingRecs, setLoadingRecs] = useState<Record<string, boolean>>({})

  // Compute CCS score dynamically for a zone
  const getDeterministicTransit = (areaName: string) => {
    let sum = 0
    for (let i = 0; i < areaName.length; i++) {
      sum += areaName.charCodeAt(i)
    }
    return 35 + (sum % 56)
  }

  const computeCCS = (pincode: any) => {
    const nearbyChargers = targetStations.filter(s => s.pincodeId === pincode.id).length
    const chargerDensityIndex = Math.min((nearbyChargers / 2) * 100, 100)
    const gridHeadroom = ((pincode.availableCapacityMW * 1000 - pincode.peakDemandMW * 1000) / (pincode.availableCapacityMW * 1000)) * 100
    const transitProximity = getDeterministicTransit(pincode.area)
    const incomeProxy = 30 + pincode.evAdoptionIndex * 70

    const totalWeight = wDensity + wHeadroom + wTransit + wIncome
    if (totalWeight === 0) return 0

    const score = (
      wDensity * chargerDensityIndex + 
      wHeadroom * Math.max(gridHeadroom, 0) + 
      wTransit * transitProximity + 
      wIncome * incomeProxy
    ) / totalWeight
    
    return Math.round(score)
  }

  const zoneScores = displayPincodes.map(p => {
    const ccs = computeCCS(p)
    const g = getGrade(ccs)
    return { ...p, ccs, ...g }
  }).sort((a, b) => b.ccs - a.ccs)

  const filtered = zoneScores.filter(z => z.area.toLowerCase().includes(search.toLowerCase()) || z.pincode.includes(search))

  const gradeCounts = { A: 0, B: 0, C: 0, D: 0 }
  zoneScores.forEach(z => gradeCounts[z.grade as keyof typeof gradeCounts]++)
  
  const gradeData = [
    { grade: 'A — EV-Ready', count: gradeCounts.A, fill: '#059669' },
    { grade: 'B — Developing', count: gradeCounts.B, fill: '#2563eb' },
    { grade: 'C — Needs Investment', count: gradeCounts.C, fill: '#d97706' },
    { grade: 'D — Underserved', count: gradeCounts.D, fill: '#dc2626' },
  ]

  const avgCCS = zoneScores.length 
    ? Math.round(zoneScores.reduce((s, z) => s + z.ccs, 0) / zoneScores.length) 
    : 0

  const sumWeights = wDensity + wHeadroom + wTransit + wIncome
  const densityPercent = sumWeights > 0 ? Math.round((wDensity / sumWeights) * 100) : 0
  const headroomPercent = sumWeights > 0 ? Math.round((wHeadroom / sumWeights) * 100) : 0
  const transitPercent = sumWeights > 0 ? Math.round((wTransit / sumWeights) * 100) : 0
  const incomePercent = sumWeights > 0 ? Math.round((wIncome / sumWeights) * 100) : 0

  async function handleAIRecommendations(zone: any) {
    if (activeZoneId === zone.id) {
      setActiveZoneId(null)
      return
    }
    setActiveZoneId(zone.id)
    if (recs[zone.id]) return

    setLoadingRecs(prev => ({ ...prev, [zone.id]: true }))
    try {
      const prompt = `Give specific advisory recommendations for improving the Community Charging Score (CCS) for the area: ${zone.area} (Pincode: ${zone.pincode}, District: ${zone.district}), Indore.
The current metrics are:
- Current CCS: ${zone.ccs}
- Grade: ${zone.grade} (${zone.label})
- Peak Demand: ${zone.peakDemandMW} MW
- Available capacity: ${zone.availableCapacityMW} MW
- Current Equation weight allocation: Charger Density: ${densityPercent}%, Grid Headroom: ${headroomPercent}%, Transit Proximity: ${transitPercent}%, Income index: ${incomePercent}%.
Provide 3 tailored action steps (under 100 words total) focused on charger density, solar integration, and grid reinforcement.`
      const advice = await askGemini(prompt)
      setRecs(prev => ({ ...prev, [zone.id]: advice }))
    } catch (e) {
      setRecs(prev => ({ ...prev, [zone.id]: 'Failed to generate recommendations.' }))
    } finally {
      setLoadingRecs(prev => ({ ...prev, [zone.id]: false }))
    }
  }

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } }
  const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 bg-white text-slate-900 pb-16">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <motion.div variants={item}>
          <div className="flex items-center gap-2 mb-2">
            {isManager ? (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold flex items-center gap-1">
                <Building2 size={13} /> Scoped strictly to your {managedStations.length} owned charging hubs
              </span>
            ) : (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                MP Smart Cities Mission Index
              </span>
            )}
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-space">
            {isManager ? 'Owned Station Community Charging Score (CCS)' : 'Community Charging Score (CCS)'}
          </h1>
          <p className="text-slate-600 text-sm mt-1 max-w-2xl">
            {isManager
              ? `EV-readiness rating and citizen access index for your station zones (${displayPincodes.map(p => p.area.split('/')[0]).join(', ')}).`
              : 'Public-facing EV-readiness metric per zone across Indore — empowering citizens, RWAs, and planners.'}
          </p>
        </motion.div>
      </div>

      {/* Dynamic Equation and Weights Sandbox */}
      <motion.div variants={item} className="rounded-3xl p-6 sm:p-8 bg-slate-50 border border-slate-200 shadow-sm space-y-4">
        <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <Sliders size={18} className="text-emerald-600" /> CCS Weights Customization Sandbox
        </h2>
        <p className="text-xs text-slate-500 mb-6">
          Adjust priority weights below. The overall scores, grades, chart distribution, and AI recommendations update in real-time.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-700">Charger Density</span>
              <span className="text-emerald-700">{densityPercent}%</span>
            </div>
            <input 
              type="range" min="0" max="100" value={wDensity} 
              onChange={e => setWDensity(Number(e.target.value))} 
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500 block">Existing plugs in station zone</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-700">Grid Headroom</span>
              <span className="text-blue-700">{headroomPercent}%</span>
            </div>
            <input 
              type="range" min="0" max="100" value={wHeadroom} 
              onChange={e => setWHeadroom(Number(e.target.value))} 
              className="w-full accent-blue-600 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500 block">Available transformer capacity</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-700">Transit Proximity</span>
              <span className="text-purple-700">{transitPercent}%</span>
            </div>
            <input 
              type="range" min="0" max="100" value={wTransit} 
              onChange={e => setWTransit(Number(e.target.value))} 
              className="w-full accent-purple-600 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500 block">Distance to metro & BRTS</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-700">Income & Adoption</span>
              <span className="text-amber-700">{incomePercent}%</span>
            </div>
            <input 
              type="range" min="0" max="100" value={wIncome} 
              onChange={e => setWIncome(Number(e.target.value))} 
              className="w-full accent-amber-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500 block">Demographic adoption potential</span>
          </div>
        </div>
      </motion.div>

      {/* Grade Breakdown & Average Score */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={item} className="rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm mb-1">Average Readiness Score</h3>
          <p className="text-slate-500 text-xs mb-4">
            {isManager ? 'Across your managed station zones' : 'Across all monitored Indore zones'}
          </p>
          <div className="flex items-center justify-center p-6 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="text-center">
              <span className="text-5xl font-extrabold text-emerald-700 font-space">{avgCCS}</span>
              <span className="text-slate-500 text-xs block mt-1">out of 100</span>
              <div className="mt-2 text-xs font-bold text-slate-800">
                Grade: {getGrade(avgCCS).grade} ({getGrade(avgCCS).label})
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div variants={item} className="lg:col-span-2 rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm mb-1">Grade Distribution</h3>
          <p className="text-slate-500 text-xs mb-4">
            {isManager ? 'Zone readiness breakdown for your hub territories' : 'EV-readiness classification across Indore'}
          </p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gradeData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="grade" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '0.5rem', fontSize: '11px' }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={36}>
                  {gradeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Station Specific Community Score Audit */}
      {(() => {
        const [selectedStationId, setSelectedStationId] = [selectedStation, setSelectedStation]
        const currStation = targetStations.find(s => s.id === selectedStationId) || targetStations[0] || stations[0]
        const currPin = pincodes.find(p => p.id === currStation.pincodeId) || pincodes[0]
        const stationScore = computeCCS(currPin)
        const stationGrade = getGrade(stationScore)

        return (
          <motion.div variants={item} className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-600 text-white rounded-2xl shadow-sm">
                  <Users size={22} />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Station Community Equity Target</span>
                  <h3 className="font-extrabold text-slate-900 text-lg">{currStation.name}</h3>
                  <p className="text-xs text-slate-500">{currStation.operator} • Catchment Area: {currPin.area} ({currPin.pincode})</p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <label className="text-xs font-bold text-slate-700 whitespace-nowrap">Audit Station:</label>
                <select
                  value={selectedStation}
                  onChange={(e) => setSelectedStation(e.target.value)}
                  className="px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500 shadow-sm max-w-xs truncate"
                >
                  {targetStations.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.operator})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Station Community Score</span>
                <div className="text-2xl font-extrabold text-emerald-700 font-space mt-0.5">{stationScore} / 100</div>
                <span className="text-[10px] text-emerald-600 font-medium">Grade {stationGrade.grade} ({stationGrade.label})</span>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Catchment Population</span>
                <div className="text-2xl font-extrabold text-slate-900 font-space mt-0.5">{(currPin.population / 1000).toFixed(0)}k</div>
                <span className="text-[10px] text-slate-500">Residential & Commercial</span>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">EV Adoption Rate</span>
                <div className="text-2xl font-extrabold text-blue-700 font-space mt-0.5">{(currPin.evAdoptionIndex * 100).toFixed(1)}%</div>
                <span className="text-[10px] text-blue-600 font-medium">Fleet Penetration Index</span>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Feeder Grid Headroom</span>
                <div className="text-2xl font-extrabold text-purple-700 font-space mt-0.5">{Math.round((currPin.availableCapacityMW - currPin.peakDemandMW) * 1000)} kW</div>
                <span className="text-[10px] text-purple-600 font-medium">Safe for Additional Chargers</span>
              </div>
            </div>
          </motion.div>
        )
      })()}

      {/* Zone Scores Table with AI Advisor */}
      <motion.div variants={item} className="rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              {isManager ? 'Owned Station Zone Readiness Index' : 'Indore Area Readiness Index'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Click ✨ AI Advice for personalized remediation steps</p>
          </div>
          <div className="relative w-56 sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search area or pincode..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 shadow-sm font-semibold"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">Zone / Pincode</th>
                <th className="py-3 px-3">CCS Score</th>
                <th className="py-3 px-3">Grade</th>
                <th className="py-3 px-3">Peak Demand</th>
                <th className="py-3 px-3">Available Cap</th>
                <th className="py-3 px-3 text-right">AI Advisor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(zone => (
                <tr key={zone.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-3 font-bold text-slate-900">
                    {zone.area} <span className="text-slate-400 font-mono text-[11px]">({zone.pincode})</span>
                  </td>
                  <td className="py-3.5 px-3 font-extrabold text-emerald-700 font-space text-sm">{zone.ccs} / 100</td>
                  <td className="py-3.5 px-3">
                    <span 
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-bold" 
                      style={{ backgroundColor: `${zone.color}15`, color: zone.color, border: `1px solid ${zone.color}30` }}
                    >
                      Grade {zone.grade} · {zone.label}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-slate-600 font-mono">{zone.peakDemandMW.toFixed(1)} MW</td>
                  <td className="py-3.5 px-3 text-slate-600 font-mono">{zone.availableCapacityMW.toFixed(1)} MW</td>
                  <td className="py-3.5 px-3 text-right">
                    <button
                      onClick={() => handleAIRecommendations(zone)}
                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold rounded-xl border border-emerald-200 transition-all shadow-sm"
                    >
                      {activeZoneId === zone.id ? 'Hide Advice' : '✨ AI Advice'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* AI Recommendations Expander */}
        <AnimatePresence>
          {activeZoneId && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="p-5 bg-emerald-50/60 border border-emerald-200 rounded-2xl mt-3 text-xs text-slate-800 leading-relaxed">
                {loadingRecs[activeZoneId] ? (
                  <div className="flex items-center gap-2 text-emerald-700 font-medium">
                    <Loader2 size={14} className="animate-spin text-emerald-600" />
                    Generating tailored remediation recommendations via Gemini AI...
                  </div>
                ) : (
                  <div className="space-y-1">
                    <h4 className="font-bold text-xs flex items-center gap-1.5 text-emerald-800">
                      <Sparkles size={14} className="text-emerald-600" /> Tailored EV Readiness Improvement Plan
                    </h4>
                    <p className="whitespace-pre-line text-slate-700">{recs[activeZoneId]}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}
