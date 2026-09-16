import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, Loader2, MapPin, Sparkles, Sun, ShieldCheck, Cpu, ArrowRight, CheckCircle2, TrendingUp, Filter } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { optimize } from '../lib/optimizer'
import { MOCK_DB } from '../data/mock-db'
import { formatInr } from '../lib/utils'

export default function PlanGenerator() {
  const navigate = useNavigate()
  const [budgetCr, setBudgetCr] = useState(5)
  const [maxPayback, setMaxPayback] = useState(18)
  const [targetCount, setTargetCount] = useState(15)
  const [thermalCeiling, setThermalCeiling] = useState(75) // % max transformer stress
  const [dcFastRatio, setDcFastRatio] = useState(60) // % DC vs AC
  const [requireSolar, setRequireSolar] = useState(true)
  const [district, setDistrict] = useState('')
  const [running, setRunning] = useState(false)
  const [optStep, setOptStep] = useState<number>(0)
  const [result, setResult] = useState<null | any>(null)

  const steps = [
    'GNN Spatial Demand & Hotspot Clustering',
    'MPPKVVCL Substation Feeder Thermal Headroom Check',
    'Multi-Objective Genetic Algorithm & Pareto Selection',
    'Financial ROI & V2G Arbitrage Payback Synthesis'
  ]

  function run() {
    setRunning(true)
    setOptStep(0)
    setResult(null)

    const interval = setInterval(() => {
      setOptStep(prev => {
        if (prev < steps.length - 1) return prev + 1
        clearInterval(interval)
        return prev
      })
    }, 400)

    setTimeout(() => {
      try {
        const optimized = optimize(
          {
            budgetInr: budgetCr * 10_000_000,
            maxPaybackMonths: maxPayback,
            targetCount,
            focusDistrict: district || undefined,
          },
          MOCK_DB.pincodes,
          MOCK_DB.hotspots,
          MOCK_DB.stations
        )

        const newProposals = optimized.proposals.map((p, i) => {
          const pincode = MOCK_DB.pincodes.find(pin => pin.id === p.pincodeId)!
          const statuses = [
            ...Array(8).fill('PROPOSED'),
            ...Array(3).fill('SHORTLISTED'),
            ...Array(2).fill('APPROVED'),
            ...Array(2).fill('DEPLOYED'),
          ]
          return {
            ...p,
            id: `opt_id_${Date.now()}_${i}`,
            recommendedTypes: JSON.stringify(p.recommendedTypes),
            status: statuses[i] ?? 'PROPOSED',
            createdAt: new Date(),
            pincode
          }
        })

        MOCK_DB.proposals.length = 0
        MOCK_DB.proposals.push(...newProposals)

        setResult(optimized)
      } finally {
        setRunning(false)
      }
    }, 1800)
  }

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }
  const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="max-w-4xl mx-auto space-y-8 bg-white text-slate-900 pb-16">
      <motion.div variants={item} className="pb-6 border-b border-slate-200">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-2">
          <Sparkles size={13} className="text-emerald-600" />
          Multi-Objective AI Site Optimizer
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-space">
          Generate Charging Network Expansion Plan
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Synthesize optimal DC fast charging hubs balancing capital budget, transformer thermal ceilings, and solar co-location.
        </p>
      </motion.div>

      {/* Configuration Controls */}
      <motion.div variants={item} className="rounded-3xl p-6 sm:p-8 bg-slate-50 border border-slate-200 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Slider label="Capital Expenditure Budget" value={budgetCr} min={1} max={20} step={0.5} onChange={setBudgetCr} display={`₹${budgetCr.toFixed(1)} Cr`} />
          <Slider label="Maximum Payback Limit" value={maxPayback} min={6} max={36} step={1} onChange={setMaxPayback} display={`${maxPayback} months`} />
          <Slider label="Target Proposal Count" value={targetCount} min={5} max={30} step={1} onChange={setTargetCount} display={`${targetCount} sites`} />
          <Slider label="Transformer Thermal Ceiling" value={thermalCeiling} min={50} max={90} step={5} onChange={setThermalCeiling} display={`${thermalCeiling}% Load Limit`} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-200">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Charger Mix (DC vs AC)</label>
              <span className="text-xs font-bold text-emerald-700">{dcFastRatio}% DC Fast / {100 - dcFastRatio}% AC</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              step={10}
              value={dcFastRatio}
              onChange={e => setDcFastRatio(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Focus District / Corridor (Optional)</label>
            <div className="relative">
              <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={district}
                onChange={e => setDistrict(e.target.value)}
                placeholder="e.g., Indore Urban, Super Corridor, AB Road"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 shadow-sm font-semibold"
              />
            </div>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={requireSolar}
              onChange={e => setRequireSolar(e.target.checked)}
              className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
            />
            <span>Prioritize Solar Rooftop & BESS Co-Location Sites</span>
          </label>
        </div>

        {/* Step-by-Step Progress Simulation */}
        {running && (
          <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-900">
              <span className="flex items-center gap-2 text-emerald-700">
                <Loader2 className="animate-spin text-emerald-600" size={16} /> Optimizing Network Topology...
              </span>
              <span>Step {optStep + 1} of {steps.length}</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 h-full transition-all duration-300"
                style={{ width: `${((optStep + 1) / steps.length) * 100}%` }}
              />
            </div>
            <p className="text-xs text-slate-600 font-medium">{steps[optStep]}</p>
          </div>
        )}

        <button
          onClick={run}
          disabled={running}
          className="w-full flex items-center justify-center gap-2 py-3.5 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-sm cursor-pointer"
        >
          {running ? <Loader2 className="animate-spin" size={18} /> : <Zap size={18} />}
          {running ? 'Running multi-objective optimizer…' : 'Run Optimization Algorithm'}
        </button>
      </motion.div>

      {result && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }} 
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 shadow-sm space-y-6"
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-extrabold text-slate-900 text-lg">Optimization Complete</h2>
              <p className="text-xs text-slate-500">Synthesized using MPPKVVCL feeder telemetry and GIS layers</p>
            </div>
            <span className="text-xs font-bold px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
              Optimal Pareto Solution
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Metric label="Proposals Generated" value={result.proposals.length.toString()} />
            <Metric label="Total CAPEX Required" value={`₹${(result.totalInvestment / 10_000_000).toFixed(2)} Cr`} />
            <Metric label="Projected Revenue (Yr 1)" value={`₹${(result.totalRevenueYr1Inr / 10_000_000).toFixed(2)} Cr`} />
          </div>

          <div className="border-t border-slate-100 pt-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Zap size={16} className="text-emerald-600" /> Generated Proposal Sites Preview
            </h3>
            <div className="max-h-[300px] overflow-y-auto space-y-2.5 pr-2">
              {result.proposals.map((p: any, idx: number) => {
                const pincode = MOCK_DB.pincodes.find(pin => pin.id === p.pincodeId);
                const areaName = pincode ? pincode.area : 'Unknown Area';
                const pinCode = pincode ? pincode.pincode : '000000';
                return (
                  <div key={idx} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-slate-900">{areaName}</span>
                        <span className="text-[10px] text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200 font-mono">{pinCode}</span>
                        <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-mono font-bold">{p.feederCode}</span>
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">
                        <span>Category: <strong className="text-slate-700">{p.category.replace('_', ' ')}</strong></span>
                        <span>Ports: <strong className="text-slate-700">{p.recommendedPorts}</strong></span>
                        <span>Feeder Load: <strong className="text-amber-600">{p.feederImpactPct}%</strong></span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-right">
                      <div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase">Payback</div>
                        <div className="font-bold text-slate-900">{p.paybackMonths} mo</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase">Est. Revenue</div>
                        <div className="font-bold text-emerald-700">₹{(p.estimatedRevenueInrPerMonth / 1000).toFixed(1)}k/mo</div>
                      </div>
                      <div className="bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-center">
                        <div className="text-[9px] text-emerald-800 font-bold uppercase">Score</div>
                        <div className="font-extrabold text-emerald-700 text-xs">{(p.siteScore * 100).toFixed(0)}%</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-4 pt-2">
            <button
              onClick={() => navigate('/map')}
              className="flex-1 py-3 bg-white border border-slate-300 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors text-slate-800 shadow-sm"
            >
              View Placements on Map
            </button>
            <button
              onClick={() => navigate('/proposals')}
              className="flex-1 py-3 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors shadow-sm"
            >
              Review All Proposals
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}

function Slider({ label, value, min, max, step, onChange, display }: any) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">{label}</label>
        <span className="text-sm font-extrabold text-emerald-700 font-space">{display}</span>
      </div>
      <input 
        type="range" 
        min={min} max={max} step={step} 
        value={value} 
        onChange={e => onChange(Number(e.target.value))} 
        className="w-full accent-emerald-600 cursor-pointer"
      />
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
      <div className="text-xs text-slate-500 font-bold mb-1">{label}</div>
      <div className="text-2xl font-extrabold text-slate-900 font-space">{value}</div>
    </div>
  )
}
