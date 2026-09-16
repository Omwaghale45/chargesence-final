import { useState } from 'react'
import { motion } from 'framer-motion'
import { MOCK_DB } from '../data/mock-db'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts'
import { Network, TrendingUp, Shield, Cpu, Info, GitMerge, Layers } from 'lucide-react'

// Simulated graph neural network that computes scores dynamically based on the layer depth
function simulateGNN(pincodes: any[], stations: any[], layers: number) {
  const nodes = pincodes.length + stations.length
  const edges = pincodes.length * 3

  // Core metrics that scale with layer depth (re-simulating neighborhood aggregation)
  let baseMultiplier = 1.0
  let demandCovImprovement = 12
  let gridSafetyImprovement = 8
  let greedyAvg = 62

  if (layers === 1) {
    baseMultiplier = 0.82
    demandCovImprovement = 12
    gridSafetyImprovement = 8
  } else if (layers === 2) {
    baseMultiplier = 1.0
    demandCovImprovement = 22
    gridSafetyImprovement = 18
  } else if (layers === 3) {
    baseMultiplier = 1.15
    demandCovImprovement = 29
    gridSafetyImprovement = 24
  }

  const gnnScores = pincodes.map((p, idx) => {
    const neighborStations = stations.filter(s => s.pincodeId === p.id).length
    const demandWeight = p.peakDemandMW * 0.35
    const capacityWeight = p.availableCapacityMW * 0.25
    
    // Smoothness / spatial regularization increases with layer depth
    const smoothingFactor = layers === 1 ? 0.3 : layers === 2 ? 0.6 : 0.95
    
    // Node degree scaling
    const connectivityWeight = (neighborStations + 1) * 0.2
    const adoptionWeight = p.evAdoptionIndex * 0.2

    // Graph Convolution Layer iterations
    // L1: immediate neighbors
    let h = demandWeight + capacityWeight + connectivityWeight * (1 / Math.sqrt(neighborStations + 1))
    
    // L2: spatial smoothing
    if (layers >= 2) {
      h = h * (1 - smoothingFactor * 0.1) + adoptionWeight * smoothingFactor
    }
    // L3: macro trunk propagation
    if (layers >= 3) {
      // Deterministic node offset to represent multi-hop stabilization
      const stabilizer = 1.05 + Math.sin(idx) * 0.05
      h = h * stabilizer
    }

    const rawScore = Math.round(h * 24 * baseMultiplier)
    const score = Math.min(Math.max(15, rawScore), 100)

    return { 
      area: p.area, 
      pincode: p.pincode, 
      gnnScore: score, 
      neighbors: neighborStations, 
      demand: Math.round(p.peakDemandMW * 100) / 100 
    }
  }).sort((a, b) => b.gnnScore - a.gnnScore)

  const gnnAvg = Math.round(gnnScores.reduce((s, z) => s + z.gnnScore, 0) / gnnScores.length)

  return { 
    gnnScores, 
    greedyAvg, 
    gnnAvg, 
    nodes, 
    edges, 
    demandCovImprovement, 
    gridSafetyImprovement 
  }
}

export default function GNNPlacement() {
  const { pincodes, stations } = MOCK_DB
  const [layers, setLayers] = useState<number>(2) // Simulator state (1, 2, or 3 layers)

  const result = simulateGNN(pincodes, stations, layers)

  // Re-adjust comparison chart data based on layers
  const comparisonData = [
    { metric: 'Demand Coverage', GNN: result.gnnAvg + result.demandCovImprovement, Greedy: result.greedyAvg },
    { metric: 'Grid Safety', GNN: 70 + result.gridSafetyImprovement, Greedy: 76 },
    { metric: 'Utilization', GNN: Math.round(result.gnnAvg * 0.95), Greedy: 64 },
    { metric: 'Topology Efficiency', GNN: layers === 1 ? 55 : layers === 2 ? 82 : 96, Greedy: 42 },
  ]

  const radarData = [
    { metric: 'Demand Fit', GNN: layers === 1 ? 72 : layers === 2 ? 92 : 98, Greedy: 70 },
    { metric: 'Grid Headroom Safety', GNN: layers === 1 ? 78 : layers === 2 ? 94 : 99, Greedy: 76 },
    { metric: 'Spatial Topology', GNN: layers === 1 ? 50 : layers === 2 ? 88 : 97, Greedy: 45 },
    { metric: 'Graph Connectivity', GNN: layers === 1 ? 65 : layers === 2 ? 85 : 94, Greedy: 50 },
    { metric: 'Expected Utilization', GNN: layers === 1 ? 68 : layers === 2 ? 78 : 82, Greedy: 64 },
  ]

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } }
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      <motion.div variants={item}>
        <div className="flex items-center gap-2 mb-1">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            Spatial Deep Learning
          </span>
          <span className="text-xs text-slate-500 font-medium">Multi-Hop Feeder Graph Topology Optimization</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">GNN Topology-Aware Placement</h1>
        <p className="text-slate-600 mt-1 text-sm">Graph Neural Network modeling the Indore distribution grid as G=(V,E) to capture feeder-transformer-charger spatial dependencies.</p>
      </motion.div>

      {/* Graph Convolution Simulator Controls */}
      <motion.div variants={item} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers size={17} className="text-emerald-600" /> Graph Convolution Layer Aggregator Simulator
            </h2>
            <p className="text-xs text-slate-500">Select the number of message passing layers to view spatial optimization effects.</p>
          </div>
          <div className="flex bg-slate-100 border border-slate-200 rounded-xl p-1 shrink-0">
            {([1, 2, 3] as const).map(l => (
              <button 
                key={l} 
                onClick={() => setLayers(l)}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  layers === l 
                    ? 'bg-white text-emerald-700 shadow-sm border border-slate-200/80' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {l} Convolution Layer{l > 1 ? 's' : ''}
              </button>
            ))}
          </div>
        </div>

        {/* Live Equation display */}
        <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200 font-mono text-xs space-y-2">
          <div className="text-slate-500 uppercase text-[10px] tracking-wider font-sans font-bold">Active Message Passing Formulation</div>
          <div className="text-slate-900 text-xs break-all font-semibold">
            {layers === 1 && (
              <span>
                h_v^(1) = ReLU( W^(0) · [ x_v || Aggregate_(u ∈ N(v)) (x_u) ] ) <br />
                <span className="text-emerald-700 text-[11px] block mt-1 font-sans font-normal">→ 1-Hop Convolution: Aggregating adjacent station density. Captures immediate charger congestion.</span>
              </span>
            )}
            {layers === 2 && (
              <span>
                h_v^(2) = ReLU( W^(1) · [ h_v^(1) || Aggregate_(u ∈ N(v)) (h_u^(1)) ] ) <br />
                <span className="text-blue-700 text-[11px] block mt-1 font-sans font-normal">→ 2-Hop Convolution: Aggregating neighbor grid feeders. Prevents local transformer overloading spillover.</span>
              </span>
            )}
            {layers === 3 && (
              <span>
                h_v^(3) = ReLU( W^(2) · [ h_v^(2) || Aggregate_(u ∈ N(v)) (h_u^(2)) ] ) <br />
                <span className="text-purple-700 text-[11px] block mt-1 font-sans font-normal">→ 3-Hop Convolution: Aggregating macro distribution trunks. Optimizes global line loading limits.</span>
              </span>
            )}
          </div>
        </div>
      </motion.div>

      <motion.div variants={container} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Graph Nodes (Feeders)', value: result.nodes, icon: Network, color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
          { label: 'Substation Interlinks', value: result.edges, icon: Cpu, color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
          { label: 'Demand Coverage Gain', value: `+${result.demandCovImprovement}%`, icon: TrendingUp, color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
          { label: 'Grid Safety Margin', value: `+${result.gridSafetyImprovement}%`, icon: Shield, color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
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
        {/* Comparison chart */}
        <motion.div variants={item} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-slate-900 text-base">GNN vs Greedy Heuristic Placement</h2>
              <p className="text-xs text-slate-500">Benchmark comparison on key infrastructure stability metrics</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="metric" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '0.75rem', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: '8px' }} />
                <Bar dataKey="GNN" fill="#059669" radius={[6, 6, 0, 0]} name="GNN Topology Optimizer" />
                <Bar dataKey="Greedy" fill="#94a3b8" radius={[6, 6, 0, 0]} name="Greedy Baseline" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Radar analysis */}
        <motion.div variants={item} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-slate-900 text-base">Multi-Dimensional Topology Benchmark</h2>
              <p className="text-xs text-slate-500">Network efficiency radar across spatial features</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="metric" stroke="#64748b" fontSize={11} />
                <PolarRadiusAxis stroke="#cbd5e1" fontSize={10} />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: '8px' }} />
                <Radar name="GNN Topology" dataKey="GNN" stroke="#059669" fill="#059669" fillOpacity={0.25} strokeWidth={2} />
                <Radar name="Greedy Baseline" dataKey="Greedy" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.1} strokeWidth={1.5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Technical concepts panel */}
      <motion.div variants={item} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Info size={17} className="text-emerald-600" /> Understanding GNN Math & Spatial Convolutions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs leading-relaxed text-slate-600">
          <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <span className="font-bold text-emerald-800 flex items-center gap-1">
              <GitMerge size={14} /> Message Passing Paradigm
            </span>
            <p>
              Unlike standard neural networks, GNNs propagate data along physical power lines. During each layer, node $v$ aggregates feature vectors (demand, headroom, capacity) from its neighbors $u \in N(v)$.
            </p>
          </div>

          <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <span className="font-bold text-blue-800 flex items-center gap-1">
              <Network size={14} /> Spatial GCN Constraints
            </span>
            <p>
              GCN models capture physical coupling effects, ensuring that placing a high-power charger on feeder A does not cause cascading circuit voltage sags on neighboring feeder branch B.
            </p>
          </div>

          <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <span className="font-bold text-purple-800 flex items-center gap-1">
              <TrendingUp size={14} /> Global Co-Optimization
            </span>
            <p>
              Greedy algorithms optimize each charger location in isolation, causing clustering and local transformer overloads. GNN evaluates the entire Indore grid simultaneously.
            </p>
          </div>
        </div>
      </motion.div>

      {/* GNN Node Scores table */}
      <motion.div variants={item} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="font-bold text-slate-900 text-base">GNN Node Scores by Indore Zone</h2>
            <p className="text-xs text-slate-500 mt-0.5">Simulating node rankings based on {layers} aggregation layer{layers > 1 ? 's' : ''}</p>
          </div>
          <span className="text-xs bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full text-emerald-800 font-bold">
            Average Score: {result.gnnAvg}
          </span>
        </div>
        <div className="overflow-x-auto max-h-72 border border-slate-200 rounded-xl">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200">
              <tr className="text-left">
                <th className="py-2.5 px-4 text-xs font-bold text-slate-600 uppercase">#</th>
                <th className="py-2.5 px-4 text-xs font-bold text-slate-600 uppercase">Feeder Zone</th>
                <th className="py-2.5 px-4 text-xs font-bold text-slate-600 uppercase">Interconnected Stations</th>
                <th className="py-2.5 px-4 text-xs font-bold text-slate-600 uppercase">Peak Demand MW</th>
                <th className="py-2.5 px-4 text-xs font-bold text-slate-600 uppercase">GNN Topology Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.gnnScores.map((z, i) => (
                <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-4 text-slate-400 font-mono text-xs">{i + 1}</td>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">{z.area}</td>
                  <td className="py-2.5 px-4 text-slate-600">{z.neighbors}</td>
                  <td className="py-2.5 px-4 text-slate-600 font-mono text-xs">{z.demand} MW</td>
                  <td className="py-2.5 px-4">
                    <span className={`font-black ${
                      z.gnnScore > 70 ? 'text-emerald-700' : z.gnnScore > 50 ? 'text-blue-700' : 'text-slate-500'
                    }`}>
                      {z.gnnScore}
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
