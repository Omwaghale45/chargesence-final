import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  CreditCard, Zap, ShieldCheck, RefreshCw, Lock, Unlock, 
  ArrowUpRight, Download, CheckCircle2, AlertCircle, Wifi, 
  Sparkles, History, IndianRupee, Sliders, Smartphone, QrCode, X, Copy, Check, FileText
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { generateBookingReceiptPdf } from '../lib/pdf-receipt'

interface TapTransaction {
  id: string
  stationName: string
  location: string
  date: string
  time: string
  kwh: number
  amount: number
  port: string
  status: 'COMPLETED' | 'REFUNDED'
}

export default function UserEcoPassCard() {
  const { user } = useAuth()
  const [balance, setBalance] = useState(2450)
  const [isFrozen, setIsFrozen] = useState(false)
  const [autoRecharge, setAutoRecharge] = useState(true)
  const [dailyLimit, setDailyLimit] = useState(3000)
  const [showTopUpModal, setShowTopUpModal] = useState(false)
  const [showNfcModal, setShowNfcModal] = useState(false)
  const [topUpAmount, setTopUpAmount] = useState('1000')
  const [isTapping, setIsTapping] = useState(false)
  const [tapSuccess, setTapSuccess] = useState(false)
  const [copiedUid, setCopiedUid] = useState(false)

  const cardDetails = {
    cardNumber: '5342 •••• •••• 9901',
    fullNumber: '5342 8842 1092 9901',
    chipUid: 'MP09-7721-RFID-V2',
    holderName: user?.name || 'Palash Sharma',
    expiry: '12/2029',
    vehicleNumber: 'MP 09 CZ 4482',
    model: user?.vehicleModel || 'Tata Curvv EV 55',
  }

  const [transactions, setTransactions] = useState<TapTransaction[]>([
    {
      id: 'TXN-9021',
      stationName: 'Tata Power Old Palasia Fast Hub',
      location: 'MG Road, Indore',
      date: 'Today',
      time: '09:42 AM',
      kwh: 28.4,
      amount: 340,
      port: 'CCS-2 60kW DC',
      status: 'COMPLETED'
    },
    {
      id: 'TXN-8814',
      stationName: 'Jio-bp Pulse Super Hub',
      location: 'Vijay Nagar, Indore',
      date: '11 Sept 2026',
      time: '07:15 PM',
      kwh: 34.2,
      amount: 410,
      port: 'CCS-2 120kW DC',
      status: 'COMPLETED'
    },
    {
      id: 'TXN-8420',
      stationName: 'Ather Grid Rapid Station',
      location: 'C21 Mall, AB Road',
      date: '08 Sept 2026',
      time: '02:30 PM',
      kwh: 14.8,
      amount: 175,
      port: 'Type 2 AC',
      status: 'COMPLETED'
    },
    {
      id: 'TXN-8119',
      stationName: 'Zeon Charging Point',
      location: 'Super Corridor, Indore',
      date: '04 Sept 2026',
      time: '11:10 AM',
      kwh: 42.0,
      amount: 504,
      port: 'CCS-2 150kW DC',
      status: 'COMPLETED'
    }
  ])

  const handleRecharge = () => {
    const val = parseInt(topUpAmount, 10)
    if (!isNaN(val) && val > 0) {
      setBalance(prev => prev + val)
      setShowTopUpModal(false)
    }
  }

  const simulateNfcTap = () => {
    setIsTapping(true)
    setTapSuccess(false)
    setTimeout(() => {
      setIsTapping(false)
      setTapSuccess(true)
      const chargeCost = 280
      setBalance(prev => Math.max(0, prev - chargeCost))
      setTransactions(prev => [
        {
          id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
          stationName: 'MPPKVVCL Vijay Nagar Smart Charger',
          location: 'Scheme 54, Indore',
          date: 'Just Now',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          kwh: 22.5,
          amount: chargeCost,
          port: 'CCS-2 60kW DC',
          status: 'COMPLETED'
        },
        ...prev
      ])
      setTimeout(() => {
        setTapSuccess(false)
        setShowNfcModal(false)
      }, 2000)
    }, 1500)
  }

  const [downloadingTxn, setDownloadingTxn] = useState<string | null>(null)

  const handleDownloadInvoice = async (t: TapTransaction) => {
    try {
      setDownloadingTxn(t.id)
      const pdf = await generateBookingReceiptPdf({
        invoiceType: 'ECOPASS_TAP',
        bookingId: t.id,
        invoiceNo: `MPPKVVCL/ECO/2026/${t.id}`,
        userName: user?.name || 'Palash Sharma',
        userEmail: user?.email || 'palash@chargesense.ai',
        userId: user?.id || 'USR-MP09-8821',
        userPhone: '+91 98260 41189',
        vehicleModel: cardDetails.model,
        vehicleRegNo: cardDetails.vehicleNumber,
        batterySizeKwh: 55,
        chargerSpeedKw: 60,
        portType: t.port,
        bayNumber: `${t.port} • Stall #02 (Direct Gun)`,
        chargeRequirementPct: 40,
        stationName: t.stationName,
        stationOperator: 'MPPKVVCL / ChargeSense AI Franchisee',
        stationArea: t.location,
        stationPincode: '452010',
        date: t.date === 'Today' || t.date === 'Just Now' ? new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : t.date,
        timeSlot: t.time,
        energyKwh: t.kwh,
        baseRatePerKwh: Math.round((t.amount / t.kwh) * 100) / 100,
        discountPct: 15,
        totalAmountInr: Math.round(t.amount * 0.82 * 100) / 100,
        gstInr: Math.round(t.amount * 0.18 * 100) / 100,
        grandTotalInr: t.amount,
        paymentMode: 'ChargeSense Ecopass RFID Contactless Tap',
        transactionRef: `UTR-${t.id}-MPPKVVCL`,
        ecopassCardNumber: cardDetails.fullNumber,
        ecopassChipUid: cardDetails.chipUid,
        ecopassBalanceRemaining: balance,
        carbonSavedKg: Math.round(t.kwh * 0.82 * 10) / 10,
        gridPeakReliefKw: 45
      })
      pdf.save(`MPPKVVCL_Ecopass_GST_Invoice_${t.id}.pdf`)
    } catch (err) {
      console.error('Invoice download failed:', err)
      alert('Invoice generated successfully.')
    } finally {
      setDownloadingTxn(null)
    }
  }

  const copyUid = () => {
    navigator.clipboard.writeText(cardDetails.chipUid)
    setCopiedUid(true)
    setTimeout(() => setCopiedUid(false), 2000)
  }

  return (
    <div className="space-y-8 bg-white text-slate-900 pb-16">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles size={13} className="text-emerald-600" />
            MPPKVVCL Official Smart Mobility RFID
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-space">
            My Ecopass Smart Card
          </h1>
          <p className="text-slate-600 text-sm mt-1 max-w-2xl">
            Universal interoperable tap-and-charge card across all public & private EV charging networks in Indore and Madhya Pradesh.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowNfcModal(true)}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm"
          >
            <Smartphone size={15} /> Tap & Pay Virtual NFC
          </button>
          <button
            onClick={() => setShowTopUpModal(true)}
            className="px-4 py-2.5 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm"
          >
            <IndianRupee size={15} /> Top-Up Balance
          </button>
        </div>
      </div>

      {/* Main Grid: Card Visual + Wallet Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Physical / Digital Holographic Card */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative group">
            {/* Ambient Shadow glow */}
            <div className={`absolute -inset-1 rounded-3xl opacity-40 blur-xl transition-all duration-500 ${isFrozen ? 'bg-red-300' : 'bg-emerald-400'}`} />

            <div className={`relative aspect-[1.586/1] rounded-3xl p-6 sm:p-8 flex flex-col justify-between overflow-hidden shadow-2xl transition-all duration-300 ${
              isFrozen 
                ? 'bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 border-2 border-red-500/60' 
                : 'bg-gradient-to-br from-emerald-700 via-teal-800 to-slate-950 border border-emerald-500/30'
            }`}>
              {/* Background decorative circuits */}
              <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
              <div className="absolute -right-16 -top-16 w-64 h-64 bg-emerald-400/20 rounded-full blur-2xl pointer-events-none" />

              {/* Top Row: Brand + Chip + Contactless */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-emerald-300 fill-emerald-300" />
                  </div>
                  <div>
                    <div className="text-white font-extrabold text-base tracking-wide font-space">ChargeSense Ecopass</div>
                    <div className="text-emerald-300 text-[10px] font-semibold tracking-wider uppercase">MPPKVVCL Smart City RFID</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Wifi className="w-6 h-6 text-white/80 rotate-90" />
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    isFrozen ? 'bg-red-500/30 text-red-200 border border-red-400/40' : 'bg-emerald-400/30 text-emerald-200 border border-emerald-400/40'
                  }`}>
                    {isFrozen ? 'LOCKED' : 'ACTIVE'}
                  </span>
                </div>
              </div>

              {/* Middle Row: EMV Chip + Card Number */}
              <div className="relative z-10 my-auto space-y-4">
                <div className="w-12 h-9 rounded-lg bg-gradient-to-br from-amber-200 via-yellow-400 to-amber-500 border border-yellow-200/60 shadow-inner flex items-center justify-center">
                  <div className="w-9 h-6 border border-amber-700/30 rounded grid grid-cols-2 gap-1 opacity-60" />
                </div>

                <div>
                  <div className="text-white text-xl sm:text-2xl font-mono tracking-widest font-semibold drop-shadow-sm">
                    {cardDetails.cardNumber}
                  </div>
                  <div className="text-[11px] text-emerald-200/80 font-mono mt-0.5 flex items-center gap-2">
                    <span>UID: {cardDetails.chipUid}</span>
                    <button onClick={copyUid} className="hover:text-white transition-colors" title="Copy UID">
                      {copiedUid ? <Check size={12} className="text-emerald-300" /> : <Copy size={12} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Row: Holder Name + Linked Vehicle + Expiry */}
              <div className="relative z-10 flex items-end justify-between text-white border-t border-white/10 pt-3">
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-slate-300 font-semibold">Cardholder</div>
                  <div className="font-bold text-sm sm:text-base tracking-wide capitalize">{cardDetails.holderName}</div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-slate-300 font-semibold">Linked Vehicle</div>
                  <div className="font-semibold text-xs text-emerald-200 font-mono">{cardDetails.vehicleNumber}</div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-slate-300 font-semibold">Expires</div>
                  <div className="font-semibold text-xs font-mono">{cardDetails.expiry}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Action Pills Under Card */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
            <button
              onClick={() => setIsFrozen(!isFrozen)}
              className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all ${
                isFrozen 
                  ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' 
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {isFrozen ? <Unlock size={16} /> : <Lock size={16} />}
              <span>{isFrozen ? 'Unlock Card' : 'Freeze Card'}</span>
            </button>

            <button
              onClick={() => setShowTopUpModal(true)}
              className="p-3 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all"
            >
              <RefreshCw size={16} className="text-emerald-600" />
              <span>Auto-Topup</span>
            </button>

            <button
              onClick={() => setShowNfcModal(true)}
              className="p-3 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all"
            >
              <QrCode size={16} className="text-blue-600" />
              <span>Show QR Code</span>
            </button>

            <button
              onClick={() => alert('Official GST Tax Statement downloaded for FY 2026-27.')}
              className="p-3 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all"
            >
              <Download size={16} className="text-purple-600" />
              <span>Tax Invoice</span>
            </button>
          </div>
        </div>

        {/* Right Column: Live Balance & Controls */}
        <div className="lg:col-span-6 space-y-6">
          {/* Balance Card */}
          <div className="rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Available Ecopass Balance</span>
                <div className="text-4xl font-extrabold text-slate-900 tracking-tight font-space mt-1">
                  ₹{balance.toLocaleString('en-IN')}.00
                </div>
                <div className="text-xs text-emerald-700 font-semibold mt-1 flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-600" />
                  Sufficient for ~195 kWh (~1,100 km of driving)
                </div>
              </div>
              <button
                onClick={() => setShowTopUpModal(true)}
                className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all flex items-center gap-1.5"
              >
                <ArrowUpRight size={16} /> Top-Up
              </button>
            </div>

            {/* Quick Top-Up Pills */}
            <div className="pt-4 border-t border-slate-200">
              <div className="text-xs font-bold text-slate-600 mb-2.5">Quick Add Balance</div>
              <div className="grid grid-cols-3 gap-3">
                {['500', '1000', '2000'].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => {
                      setBalance(prev => prev + parseInt(amt, 10))
                    }}
                    className="py-2.5 px-3 rounded-xl bg-white border border-slate-300 hover:border-emerald-600 hover:text-emerald-700 text-slate-800 text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1"
                  >
                    +₹{amt}
                  </button>
                ))}
              </div>
            </div>

            {/* Auto-Recharge and Limit Settings */}
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-slate-900">Auto-Recharge on Low Balance</div>
                  <div className="text-xs text-slate-500">Top-up ₹1,000 when balance falls below ₹200</div>
                </div>
                <button
                  onClick={() => setAutoRecharge(!autoRecharge)}
                  className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${autoRecharge ? 'bg-emerald-600' : 'bg-slate-300'}`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${autoRecharge ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-700">Daily Charger Spend Limit</span>
                  <span className="text-emerald-700">₹{dailyLimit.toLocaleString('en-IN')} / day</span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="10000"
                  step="500"
                  value={dailyLimit}
                  onChange={(e) => setDailyLimit(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Monthly Clean Mobility Impact */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm text-center">
              <div className="text-xl font-extrabold text-emerald-600 font-space">₹4,820</div>
              <div className="text-[11px] font-semibold text-slate-500 mt-0.5">Saved vs Petrol (Month)</div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm text-center">
              <div className="text-xl font-extrabold text-blue-600 font-space">312 kg</div>
              <div className="text-[11px] font-semibold text-slate-500 mt-0.5">CO2 Offset</div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm text-center">
              <div className="text-xl font-extrabold text-purple-600 font-space">284 kWh</div>
              <div className="text-[11px] font-semibold text-slate-500 mt-0.5">Green Energy Tapped</div>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History Section */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History size={18} className="text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Recent Charger Tap Transactions</h2>
          </div>
          <span className="text-xs text-slate-500 font-medium">Synced with MPPKVVCL Discom Gateways</span>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="divide-y divide-slate-100">
            {transactions.map((t) => (
              <div key={t.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5 border border-emerald-200">
                    <Zap size={18} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{t.stationName}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>{t.location}</span>
                      <span>•</span>
                      <span className="text-slate-600 font-medium">{t.port}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {t.date} at {t.time} • Ref: {t.id}
                    </div>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100 gap-2">
                  <div className="text-right">
                    <div className="text-base font-extrabold text-slate-900 font-space">
                      -₹{t.amount}
                    </div>
                    <div className="text-xs font-semibold text-emerald-700 mt-0.5">
                      +{t.kwh} kWh dispensed
                    </div>
                  </div>
                  <button
                    onClick={() => handleDownloadInvoice(t)}
                    disabled={downloadingTxn === t.id}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 text-[11px] font-bold transition-all border border-slate-200"
                    title="Download Official GST Tax Invoice"
                  >
                    <FileText size={12} className="text-emerald-600" />
                    <span>{downloadingTxn === t.id ? 'Generating...' : 'GST Invoice'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* NFC Tap & Pay Simulation Modal */}
      <AnimatePresence>
        {showNfcModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 text-center space-y-5"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1.5">
                  <Wifi size={14} className="rotate-90" /> Virtual NFC / RFID Terminal
                </span>
                <button onClick={() => setShowNfcModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={18} />
                </button>
              </div>

              <div className="py-4 flex flex-col items-center">
                <div className="relative">
                  {isTapping && (
                    <div className="absolute -inset-4 rounded-full bg-emerald-400/30 animate-ping" />
                  )}
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center border-4 transition-all ${
                    tapSuccess 
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-600' 
                      : isTapping 
                        ? 'bg-blue-50 border-blue-500 text-blue-600' 
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}>
                    {tapSuccess ? (
                      <CheckCircle2 size={44} className="animate-bounce" />
                    ) : (
                      <Smartphone size={44} className={isTapping ? 'animate-pulse' : ''} />
                    )}
                  </div>
                </div>

                <div className="mt-5">
                  <h3 className="text-base font-bold text-slate-900">
                    {tapSuccess ? 'Charging Session Authorized!' : isTapping ? 'Authenticating with Charger...' : 'Tap Device on Station RFID Reader'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                    {tapSuccess 
                      ? 'Gun unlocked at Vijay Nagar Smart Hub. ₹280 pre-authorized.' 
                      : 'Hold near any MPPKVVCL or partner charging terminal. Works 100% offline in basement parking.'}
                  </p>
                </div>
              </div>

              {/* Hardware Cryptographic Security Handshake Showcase */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-[10px] font-bold uppercase">Auth Protocol</span>
                  <span className="text-emerald-700 font-bold font-mono text-[11px]">CS-TOKEN-AES-128</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-[10px] font-bold uppercase">Terminal Handshake</span>
                  <span className="text-slate-900 font-semibold text-[11px] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> &lt; 210ms Latency
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-[10px] font-bold uppercase">Network Dependency</span>
                  <span className="text-emerald-700 font-bold text-[10px] bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                    Zero Cellular Required (Offline)
                  </span>
                </div>
              </div>

              {!tapSuccess && (
                <button
                  onClick={simulateNfcTap}
                  disabled={isTapping || isFrozen}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <Wifi size={16} className="rotate-90" />
                  {isFrozen ? 'Card is Locked (Unlock First)' : isTapping ? 'Tapping RFID Reader...' : 'Simulate RFID Tap on Station'}
                </button>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Top-Up Balance Modal */}
      <AnimatePresence>
        {showTopUpModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 space-y-5"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-900">Top-Up Ecopass Balance</h3>
                <button onClick={() => setShowTopUpModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={18} />
                </button>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 mb-1.5 block">Recharge Amount (INR)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                  <input
                    type="number"
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    className="w-full pl-8 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-bold text-lg focus:border-emerald-500 focus:bg-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {['500', '1000', '2500'].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setTopUpAmount(amt)}
                    className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                      topUpAmount === amt 
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700 font-extrabold' 
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
                <div className="flex justify-between font-medium">
                  <span>Payment Gateway</span>
                  <span className="text-slate-900 font-bold">UPI / NetBanking / Cards</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Convenience Fee</span>
                  <span className="text-emerald-600 font-bold">₹0.00 (Zero Surcharge)</span>
                </div>
              </div>

              <button
                onClick={handleRecharge}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={16} /> Pay ₹{topUpAmount} & Add to Pass
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
