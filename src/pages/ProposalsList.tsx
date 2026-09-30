import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MOCK_DB } from '../data/mock-db'
import { categoryLabel, formatInr, statusColor } from '../lib/utils'
import { 
  CheckCircle2, XCircle, Search, Sparkles, FileText, Copy, Check, 
  X, Loader2, Plus, Building2, Send, Zap
} from 'lucide-react'
import { askGemini } from '../lib/gemini'
import { useAuth } from '../context/AuthContext'

export default function ProposalsList() {
  const { proposals } = MOCK_DB
  const { user, role, managedStations, logAuditEvent } = useAuth()
  const isManager = role === 'station_manager'

  const [searchTerm, setSearchTerm] = useState('')
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false)
  
  // Submit proposal form states
  const [selectedStationId, setSelectedStationId] = useState(managedStations[0]?.id || '')
  const [requestedPorts, setRequestedPorts] = useState(4)
  const [selectedCategory, setSelectedCategory] = useState('HIGHWAY_EXIT')
  const [proposalRationale, setProposalRationale] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  // Feature 2: Smart Proposal Rationale States
  const [explainingId, setExplainingId] = useState<string | null>(null)
  const [rationales, setRationales] = useState<Record<string, string>>({})
  const [loadingRationale, setLoadingRationale] = useState<Record<string, boolean>>({})

  // Feature 5: Policy Brief Generator States
  const [activeBriefId, setActiveBriefId] = useState<string | null>(null)
  const [briefs, setBriefs] = useState<Record<string, string>>({})
  const [loadingBrief, setLoadingBrief] = useState<Record<string, boolean>>({})
  const [copied, setCopied] = useState(false)

  // Filter proposals if manager
  const displayProposals = isManager
    ? proposals.filter(p => managedStations.some(s => s.pincodeId === p.pincodeId))
    : proposals

  const filteredProposals = (displayProposals.length > 0 ? displayProposals : proposals).filter(p => 
    p.pincode.area.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.pincode.pincode.includes(searchTerm) ||
    p.status.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => b.siteScore - a.siteScore)

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } }
  const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }

  async function handleAIExplain(proposal: any) {
    if (explainingId === proposal.id) {
      setExplainingId(null)
      return
    }
    setExplainingId(proposal.id)
    if (rationales[proposal.id]) return

    setLoadingRationale(prev => ({ ...prev, [proposal.id]: true }))
    try {
      const prompt = `Write a professional, concise 2-paragraph rationale explaining why the EV charging station site at ${proposal.pincode.area} (pincode: ${proposal.pincode.pincode}) was selected. Mention its site score of ${(proposal.siteScore*100).toFixed(0)}%, charger category ${categoryLabel(proposal.category)}, payback period of ${proposal.paybackMonths} months, estimated revenue of ${formatInr(proposal.estimatedRevenueInrPerMonth)}/month, and V2G capacity score of ${(proposal.v2gPotentialScore*100).toFixed(0)}%. Focus on its impact on the grid and proximity to transit.`
      const explanation = await askGemini(prompt)
      setRationales(prev => ({ ...prev, [proposal.id]: explanation }))
    } catch (error) {
      console.error(error)
      setRationales(prev => ({ ...prev, [proposal.id]: 'Failed to generate AI Rationale.' }))
    } finally {
      setLoadingRationale(prev => ({ ...prev, [proposal.id]: false }))
    }
  }

  async function handlePolicyBrief(proposal: any) {
    setActiveBriefId(proposal.id)
    if (briefs[proposal.id]) return

    setLoadingBrief(prev => ({ ...prev, [proposal.id]: true }))
    try {
      const prompt = `Generate a formal MPPKVVCL (Madhya Pradesh Paschim Kshetra Vidyut Vitaran Co. Ltd. / Indore West Discom) Policy Brief & Infrastructure Proposal for the recommended EV charging hub at ${proposal.pincode.area} (pincode: ${proposal.pincode.pincode}), Indore.
Include sections:
1. Executive Summary
2. Infrastructure Details (Ports: ${proposal.recommendedPorts}, Types: ${proposal.recommendedTypes}, Category: ${categoryLabel(proposal.category)})
3. Financial and Payback Projections (Payback: ${proposal.paybackMonths} months, monthly revenue: ${formatInr(proposal.estimatedRevenueInrPerMonth)})
4. Grid Impact & V2G Potential (${proposal.v2gPotentialScore} V2G score)
Format it with professional markdown headings, bullet points, and tables.`
      const brief = await askGemini(prompt)
      setBriefs(prev => ({ ...prev, [proposal.id]: brief }))
    } catch (error) {
      console.error(error)
      setBriefs(prev => ({ ...prev, [proposal.id]: 'Failed to generate Policy Brief.' }))
    } finally {
      setLoadingBrief(prev => ({ ...prev, [proposal.id]: false }))
    }
  }

  function handleCopy(text: string) {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleManagerSubmitProposal = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    setTimeout(() => {
      const targetStn = managedStations.find(s => s.id === selectedStationId) || managedStations[0]
      const pinObj = MOCK_DB.pincodes.find(p => p.id === targetStn?.pincodeId) || MOCK_DB.pincodes[0]

      const newProp = {
        id: `prop-mgr-${Date.now()}`,
        pincodeId: pinObj.id,
        category: selectedCategory,
        recommendedPorts: requestedPorts,
        recommendedTypes: JSON.stringify(['CCS-2 (150kW DC)', 'Type-2 (22kW AC)']),
        siteScore: 0.88,
        demandScore: 0.85,
        capacityScore: 0.82,
        accessibilityScore: 0.90,
        competitionScore: 0.75,
        v2gPotentialScore: 0.70,
        feederImpactPct: 22,
        feederCode: 'FDR-452-MGR',
        estimatedDailyKwh: 340,
        estimatedRevenueInrPerMonth: 125000,
        annualV2gRevenueInr: 32000,
        paybackMonths: 14,
        fiveYearProfitInr: 2800000,
        rationale: proposalRationale || `Expansion proposal submitted by station manager ${user?.name} for adding ${requestedPorts} ports at ${targetStn?.name}.`,
        status: 'PROPOSED',
        createdAt: new Date(),
        pincode: pinObj
      }

      proposals.unshift(newProp as any)
      logAuditEvent('MANAGER_PROPOSAL_SUBMITTED', `Station Manager ${user?.name} submitted expansion proposal for ${targetStn?.name}.`, 'SUCCESS')
      
      // Save directly to MongoDB Atlas
      import('../services/apiService').then(({ createProposalInDb }) => {
        createProposalInDb({
          proposalId: newProp.id,
          title: `Expansion: ${targetStn?.name}`,
          pincodeId: pinObj.id,
          substationNode: targetStn?.name || 'Indore Smart Grid Node',
          targetArea: pinObj.area || 'Indore Urban',
          proposedCapacityKw: requestedPorts * 50,
          chargerCount: requestedPorts,
          estimatedCostInr: requestedPorts * 450000,
          estimatedRevenueInrPerMonth: 125000,
          annualV2gRevenueInr: 32000,
          paybackMonths: 14,
          fiveYearProfitInr: 2800000,
          status: 'PENDING',
          proposerName: user?.name || 'Station Manager',
          rationale: newProp.rationale
        });
      });

      setIsSubmitting(false)
      setSubmitSuccess(true)
      setTimeout(() => {
        setSubmitSuccess(false)
        setIsSubmitModalOpen(false)
      }, 2000)
    }, 600)
  }

  const selectedBriefProposal = proposals.find(p => p.id === activeBriefId)

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6 bg-white text-slate-900 pb-16">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <motion.div variants={item}>
          <div className="flex items-center gap-2 mb-2">
            {isManager ? (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold">
                Station Manager Proposals
              </span>
            ) : (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                Discom Infrastructure Queue
              </span>
            )}
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-space">
            {isManager ? 'My Station Expansion Proposals' : 'All Charging Proposals'}
          </h1>
          <p className="text-slate-600 text-sm mt-1 max-w-2xl">
            {isManager
              ? 'Submit, track, and generate AI policy briefs for expansion proposals on your charging hubs.'
              : 'Review, approve, or reject generated charging sites with AI Rationales & Policy Briefs across Indore.'}
          </p>
        </motion.div>

        <div className="flex items-center gap-3">
          {isManager && (
            <button
              onClick={() => setIsSubmitModalOpen(true)}
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm shrink-0"
            >
              <Plus size={15} /> Submit Proposal
            </button>
          )}

          <div className="relative w-56 sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search area or pincode..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-semibold shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Proposals Grid */}
      <motion.div variants={item} className="grid grid-cols-1 gap-4">
        {filteredProposals.map(p => (
          <div key={p.id} className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all group flex flex-col gap-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-extrabold text-base text-slate-900 group-hover:text-emerald-700 transition-colors">
                    {p.pincode.area}
                  </h3>
                  <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200 font-mono font-semibold">
                    {p.pincode.pincode}
                  </span>
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                    p.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 
                    p.status === 'REJECTED' ? 'bg-red-50 text-red-700 border border-red-200' :
                    'bg-blue-50 text-blue-700 border border-blue-200'
                  }`}>
                    {p.status}
                  </span>
                </div>
                
                <p className="text-xs text-slate-600 mb-3 line-clamp-2 leading-relaxed">
                  {p.rationale}
                </p>
                
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                    {categoryLabel(p.category)}
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                    {p.recommendedPorts} Ports
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    V2G: {formatInr(p.annualV2gRevenueInr)}/yr
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 md:border-l md:border-slate-200 md:pl-6">
                <div className="text-right">
                  <div className="text-[10px] text-slate-400 font-bold uppercase mb-0.5">Composite Score</div>
                  <div className="font-extrabold text-xl text-emerald-700 font-space">{(p.siteScore * 100).toFixed(0)}%</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-slate-400 font-bold uppercase mb-0.5">Payback</div>
                  <div className="font-bold text-sm text-slate-900 font-space">{p.paybackMonths}mo</div>
                </div>
              </div>
            </div>

            {/* Actions for Gemini Features */}
            <div className="flex gap-2.5 border-t border-slate-100 pt-3">
              <button 
                onClick={() => handleAIExplain(p)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200 transition-all shadow-sm"
              >
                <Sparkles size={13} className="text-emerald-600" />
                {explainingId === p.id ? 'Hide AI Rationale' : 'AI Explain'}
              </button>
              
              <button 
                onClick={() => handlePolicyBrief(p)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-bold rounded-xl border border-purple-200 transition-all shadow-sm"
              >
                <FileText size={13} className="text-purple-600" />
                Generate Policy Brief
              </button>
            </div>

            {/* Smart Proposal Rationale Expander (Feature 2) */}
            <AnimatePresence>
              {explainingId === p.id && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl mt-2 text-xs text-slate-800 leading-relaxed">
                    {loadingRationale[p.id] ? (
                      <div className="flex items-center gap-2 text-emerald-700 font-medium">
                        <Loader2 size={14} className="animate-spin text-emerald-600" />
                        Generating Smart Site Rationale via Gemini AI...
                      </div>
                    ) : (
                      <p className="whitespace-pre-line text-slate-700">{rationales[p.id]}</p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </motion.div>

      {/* Station Manager: Submit Proposal Modal */}
      <AnimatePresence>
        {isSubmitModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xl p-6 sm:p-8 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 bg-purple-100 text-purple-700 rounded-2xl">
                    <Building2 size={20} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">Submit Expansion Proposal</h3>
                    <p className="text-xs text-slate-500">Send formal station upgrade request to MPPKVVCL Discom</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsSubmitModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 p-1"
                >
                  <X size={18} />
                </button>
              </div>

              {submitSuccess ? (
                <div className="py-10 text-center space-y-2">
                  <CheckCircle2 size={40} className="mx-auto text-emerald-600" />
                  <h4 className="text-base font-extrabold text-slate-900">Proposal Successfully Submitted!</h4>
                  <p className="text-xs text-slate-500">Discom engineers will review your feeder capacity request.</p>
                </div>
              ) : (
                <form onSubmit={handleManagerSubmitProposal} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Target Station</label>
                    <select
                      value={selectedStationId}
                      onChange={e => setSelectedStationId(e.target.value)}
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 font-semibold focus:outline-none focus:border-emerald-500 shadow-sm"
                    >
                      {managedStations.map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({s.portCount} Ports)</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Category</label>
                    <select
                      value={selectedCategory}
                      onChange={e => setSelectedCategory(e.target.value)}
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 font-semibold focus:outline-none focus:border-emerald-500 shadow-sm"
                    >
                      <option value="HIGHWAY_EXIT">Highway Corridor / Ring Road</option>
                      <option value="TRANSIT_HUB">Transit Hub / Metro Station</option>
                      <option value="COMMERCIAL">Commercial Mall & Market</option>
                      <option value="RESIDENTIAL_CLUSTER">Residential Township</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Additional Ports: {requestedPorts}</label>
                    <input
                      type="range"
                      min={2}
                      max={12}
                      step={2}
                      value={requestedPorts}
                      onChange={e => setRequestedPorts(Number(e.target.value))}
                      className="w-full accent-purple-600 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Expansion Rationale & Load Justification</label>
                    <textarea
                      rows={3}
                      value={proposalRationale}
                      onChange={e => setProposalRationale(e.target.value)}
                      placeholder="Explain expected queue times, driver demand, and commercial feasibility..."
                      className="w-full p-3 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:outline-none focus:border-emerald-500 shadow-sm"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsSubmitModalOpen(false)}
                      className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit to Discom Queue'} <Send size={13} />
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Policy Brief Modal (Feature 5) */}
      <AnimatePresence>
        {activeBriefId && selectedBriefProposal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
            >
              <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                <div className="flex items-center gap-2.5">
                  <FileText className="text-purple-600" size={22} />
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">MPPKVVCL Infrastructure Policy Brief</h3>
                    <p className="text-xs text-slate-500">{selectedBriefProposal.pincode.area} ({selectedBriefProposal.pincode.pincode})</p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveBriefId(null)}
                  className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs text-slate-800 leading-relaxed font-sans">
                {loadingBrief[activeBriefId] ? (
                  <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-500">
                    <Loader2 size={32} className="animate-spin text-purple-600" />
                    <p className="text-xs font-semibold">Drafting formal MPPKVVCL infrastructure proposal via Gemini AI...</p>
                  </div>
                ) : (
                  <div className="prose max-w-none text-xs whitespace-pre-wrap font-mono bg-slate-50 p-4 border border-slate-200 rounded-2xl shadow-sm text-slate-800">
                    {briefs[activeBriefId]}
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
                {!loadingBrief[activeBriefId] && briefs[activeBriefId] && (
                  <button 
                    onClick={() => handleCopy(briefs[activeBriefId])}
                    className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 transition-all shadow-sm"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Copied Brief!' : 'Copy to Clipboard'}
                  </button>
                )}
                <button 
                  onClick={() => setActiveBriefId(null)}
                  className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl transition-all shadow-sm"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
