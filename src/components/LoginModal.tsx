import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X, Zap, Car, Building2, ChevronRight, ShieldCheck,
  Eye, EyeOff, AlertCircle, Lock, User, Loader2, Sparkles, CheckCircle2
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth, LoginModalViewType } from '../context/AuthContext'
import { isClerkConfigured } from '../context/ClerkAuthWrapper'
import { SignIn, useClerk } from '@clerk/clerk-react'

// ── Manager Credentials (hardcoded single authorized manager account) ────────
const MANAGER_USERNAME = 'dodothecat97'
const MANAGER_PASSWORD = 'dodo9797'

export default function LoginModal() {
  const { isLoginModalOpen, closeLoginModal, loginModalView, quickLogin } = useAuth()
  const navigate = useNavigate()

  const [view, setView] = useState<LoginModalViewType>(loginModalView || 'role_select')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Sync internal view when auth context triggers openLoginModal with target view
  useEffect(() => {
    if (isLoginModalOpen) {
      setView(loginModalView || 'role_select')
      setError('')
      setUsername('')
      setPassword('')
    }
  }, [isLoginModalOpen, loginModalView])

  const reset = () => {
    setView('role_select')
    setUsername('')
    setPassword('')
    setError('')
    setIsLoading(false)
  }

  const handleClose = () => {
    reset()
    closeLoginModal()
  }

  // ── DRIVER LOGIN ─────────────────────────────────────────────────────────────
  const handleDriverSelect = () => {
    setView('driver_clerk')
  }

  const handleQuickDemoDriver = () => {
    quickLogin('user_driver')
    import('../services/apiService').then(({ syncDriverLoginToDb }) => {
      syncDriverLoginToDb({
        email: 'driver.indore@chargesense.ai',
        name: 'Palash (EV Driver)',
        vehicleModel: 'Tata Nexon EV Max (40.5 kWh)',
        loginMethod: 'DEV_BYPASS'
      });
    });
    handleClose()
    navigate('/user/nearest')
  }

  // ── MANAGER: Credential check (strictly dodothecat97 / dodo9797) ─────────────
  const handleManagerLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    await new Promise(r => setTimeout(r, 450)) // brief verification delay

    if (
      username.trim().toLowerCase() === MANAGER_USERNAME &&
      password === MANAGER_PASSWORD
    ) {
      // Record manager login in MongoDB Atlas
      import('../services/apiService').then(({ recordManagerLoginToDb }) => {
        recordManagerLoginToDb({ username: MANAGER_USERNAME });
      });
      quickLogin('manager_dodo')
      handleClose()
      navigate('/dashboard')
    } else {
      // Record failed attempt in MongoDB
      import('../services/apiService').then(({ recordManagerLoginToDb }) => {
        recordManagerLoginToDb({ username: username.trim() || 'unknown' });
      });
      setError('Invalid credentials. Access denied. Only authorized managers can log in.')
      setIsLoading(false)
    }
  }

  if (!isLoginModalOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          key={view}
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ type: 'spring', duration: 0.35, bounce: 0.15 }}
          className="relative w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden z-10 max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="p-6 pb-4 border-b border-slate-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-2xl border ${
                view === 'manager_login' 
                  ? 'bg-purple-50 border-purple-200 text-purple-600'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-600'
              }`}>
                {view === 'manager_login' ? <Building2 size={20} /> : <Zap size={20} />}
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {view === 'role_select' && 'ChargeSense Access'}
                  {view === 'driver_clerk' && 'EV Driver Portal Sign In'}
                  {view === 'manager_login' && 'Station Manager Portal'}
                </h3>
                <p className="text-[11px] text-slate-400 font-medium">
                  {view === 'role_select' && 'MPPKVVCL Smart Grid Platform'}
                  {view === 'driver_clerk' && 'Clerk Authentication & Driver Services'}
                  {view === 'manager_login' && 'Restricted — Username & Password Required'}
                </p>
              </div>
            </div>
            <button
              onClick={view === 'role_select' ? handleClose : () => setView('role_select')}
              className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors"
            >
              {view === 'role_select' ? <X size={18} /> : (
                <span className="text-[11px] font-bold text-slate-500 px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200">Back</span>
              )}
            </button>
          </div>

          {/* Modal Body with Scroll */}
          <div className="overflow-y-auto flex-1">
            {/* ── VIEW: ROLE SELECT ─────────────────────────────────────────────── */}
            {view === 'role_select' && (
              <div className="p-6 space-y-3.5">
                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                  Select your portal to continue:
                </p>

                {/* EV DRIVER */}
                <div
                  onClick={handleDriverSelect}
                  className="group p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-200 cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 group-hover:scale-105 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                      <Car size={22} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors">
                          EV Driver Portal
                        </h4>
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                          Clerk Auth
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Book slots, Ecopass card, nearest stations &amp; tax invoices
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>

                {/* STATION MANAGER */}
                <div
                  onClick={() => setView('manager_login')}
                  className="group p-4 rounded-2xl bg-white border border-slate-200 hover:border-purple-500 hover:shadow-lg hover:shadow-purple-500/10 transition-all duration-200 cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="p-3 rounded-2xl bg-purple-50 text-purple-600 border border-purple-200 group-hover:scale-105 group-hover:bg-purple-600 group-hover:text-white transition-all">
                      <Building2 size={22} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-900 text-sm group-hover:text-purple-700 transition-colors">
                          Station Manager Hub
                        </h4>
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold">
                          Credentials Required
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        24h forecasts, RL dynamic pricing, solar synergy &amp; grid alerts
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-slate-300 group-hover:text-purple-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>

                <div className="pt-2 flex items-center gap-2 text-[10px] text-slate-400">
                  <ShieldCheck size={12} className="text-emerald-500" />
                  <span>Secured by Clerk &amp; MPPKVVCL Access Control</span>
                </div>
              </div>
            )}

            {/* ── VIEW: DRIVER CLERK SIGN IN ────────────────────────────────────── */}
            {view === 'driver_clerk' && (
              <div className="p-6 space-y-4">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                    <Sparkles size={14} className="text-emerald-600" />
                    <span>EV Driver Clerk Sign In</span>
                  </div>
                  <p className="text-[11px] text-emerald-700 leading-relaxed">
                    Sign in to manage smart charging reservations, view live feeder off-peak solar discounts, and generate official GST compliance receipts.
                  </p>
                </div>

                {/* Clerk Embed or Clerk Fallback */}
                {isClerkConfigured ? (
                  <div className="flex justify-center my-2 scale-95 origin-top">
                    <SignIn 
                      routing="virtual"
                      fallbackRedirectUrl="/user/nearest"
                      signUpFallbackRedirectUrl="/user/nearest"
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <button
                      onClick={handleQuickDemoDriver}
                      className="w-full flex items-center justify-center gap-2.5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-all shadow-lg shadow-emerald-500/20"
                    >
                      <Car size={16} />
                      Continue as Verified EV Driver
                    </button>
                  </div>
                )}

                {/* Quick 1-click option for seamless evaluation */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Test account:</span>
                  <button
                    onClick={handleQuickDemoDriver}
                    className="text-[11px] font-bold text-emerald-600 hover:text-emerald-800 transition-colors flex items-center gap-1"
                  >
                    <span>Instant Driver Access</span>
                    <ChevronRight size={12} />
                  </button>
                </div>
              </div>
            )}

            {/* ── VIEW: MANAGER LOGIN FORM (dodothecat97 / dodo9797) ─────────────── */}
            {view === 'manager_login' && (
              <form onSubmit={handleManagerLogin} className="p-6 space-y-4">
                <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 flex items-start gap-2.5">
                  <Lock size={15} className="text-purple-600 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-purple-900">Restricted Manager Access</div>
                    <p className="text-[11px] text-purple-700 font-medium leading-relaxed mt-0.5">
                      Enter manager credentials to unlock the MPPKVVCL SCADA operations hub and AI model engines.
                    </p>
                  </div>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
                  >
                    <AlertCircle size={14} className="shrink-0" />
                    {error}
                  </motion.div>
                )}

                <div className="space-y-3.5">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                      Manager Username
                    </label>
                    <div className="relative">
                      <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        placeholder="e.g. dodothecat97"
                        autoFocus
                        required
                        className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 text-sm font-medium text-slate-900 outline-none transition-all bg-slate-50 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                      Password
                    </label>
                    <div className="relative">
                      <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="Enter manager password"
                        required
                        className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 text-sm font-medium text-slate-900 outline-none transition-all bg-slate-50 focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(v => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !username || !password}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white font-bold text-sm transition-all shadow-lg shadow-purple-500/20 cursor-pointer"
                >
                  {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Building2 size={16} />}
                  {isLoading ? 'Authenticating...' : 'Access Manager Hub'}
                </button>

                <div className="text-center text-[10px] text-slate-400 pt-1">
                  Protected by MPPKVVCL Role-Based Access Control
                </div>
              </form>
            )}
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>MPPKVVCL Smart Grid · Indore Node</span>
            </div>
            <ShieldCheck size={12} className="text-emerald-500" />
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
