import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, Zap, Car, Building2, ChevronRight, ArrowRight, ShieldCheck
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginModal() {
  const { isLoginModalOpen, closeLoginModal, quickLogin, user: currentUser } = useAuth()
  const navigate = useNavigate()

  if (!isLoginModalOpen) return null

  const handleSelectRole = (role: 'user' | 'station_manager') => {
    if (role === 'user') {
      quickLogin('user_driver')
      closeLoginModal()
      navigate('/user/nearest')
    } else {
      quickLogin('manager_vijay')
      closeLoginModal()
      navigate('/dashboard')
    }
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeLoginModal}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ type: 'spring', duration: 0.35, bounce: 0.15 }}
          className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col"
        >
          {/* Modal Header */}
          <div className="p-6 pb-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 shadow-sm">
                <Zap size={22} className="text-emerald-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  ChargeSense Access Portal
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                    Quick Role Selector
                  </span>
                </h3>
                <p className="text-xs text-slate-500">Select your role to access features instantly</p>
              </div>
            </div>

            <button
              onClick={closeLoginModal}
              className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors"
              title="Close modal"
            >
              <X size={18} />
            </button>
          </div>

          {/* Modal Body - Quick Role Selector ONLY */}
          <div className="p-6 space-y-3.5">
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
              Choose your portal:
            </p>

            {/* 1. EV DRIVER PORTAL */}
            <div
              onClick={() => handleSelectRole('user')}
              className="group relative p-4.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 transition-all duration-200 cursor-pointer hover:shadow-lg hover:shadow-emerald-500/5 flex items-center justify-between"
            >
              <div className="flex items-center gap-3.5">
                <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 group-hover:scale-105 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                  <Car size={24} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors">
                      EV Driver Portal
                    </h4>
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                      Retail User
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    Indore chargers, slot booking, Ecopass card, tax invoices &amp; MP route planner
                  </p>
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-emerald-50 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0 ml-2">
                <ChevronRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>

            {/* 2. STATION MANAGER HUB */}
            <div
              onClick={() => handleSelectRole('station_manager')}
              className="group relative p-4.5 rounded-2xl bg-white border border-slate-200 hover:border-purple-500 transition-all duration-200 cursor-pointer hover:shadow-lg hover:shadow-purple-500/5 flex items-center justify-between"
            >
              <div className="flex items-center gap-3.5">
                <div className="p-3 rounded-2xl bg-purple-50 text-purple-600 border border-purple-200 group-hover:scale-105 group-hover:bg-purple-600 group-hover:text-white transition-all">
                  <Building2 size={24} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-900 text-sm group-hover:text-purple-700 transition-colors">
                      Station Manager Hub
                    </h4>
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold">
                      CPO Operations
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    Live telemetry, Ecocharger ROI, 24h feeder forecasts, grid alerts &amp; expansion
                  </p>
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-purple-50 text-slate-400 group-hover:text-purple-600 transition-colors shrink-0 ml-2">
                <ChevronRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-medium">Active: {currentUser?.name || 'EV Driver'} ({currentUser?.role === 'station_manager' ? 'Station Manager' : 'EV Driver'})</span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">MPPKVVCL · Indore</span>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  )
}
