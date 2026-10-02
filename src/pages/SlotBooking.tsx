import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MOCK_DB } from '../data/mock-db'
import { 
  Calendar, Clock, IndianRupee, Zap, Info, Sparkles, AlertCircle, 
  Award, CheckCircle, Download, Car, QrCode, FileText, X, ShieldCheck,
  CheckCircle2, ArrowRight, Sun, Moon, AlertTriangle
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import QRCode from 'qrcode'
import { downloadBookingReceiptPdf, ReceiptData } from '../lib/pdf-receipt'
import { Link } from 'react-router-dom'
import { createBooking } from '../services/apiService'

const HOURS = Array.from({ length: 24 }, (_, i) => i)
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// Preset vehicle models
const POPULAR_VEHICLES = [
  { name: 'Tata Nexon EV Max', battery: 40.5, port: 'CCS-2 (DC Fast)', maxKw: 50 },
  { name: 'Tata Curvv EV 55', battery: 55.0, port: 'CCS-2 (DC Fast)', maxKw: 70 },
  { name: 'Mahindra XEV 9e', battery: 79.0, port: 'CCS-2 (DC Ultra)', maxKw: 150 },
  { name: 'MG Windsor EV', battery: 38.0, port: 'CCS-2 (DC Fast)', maxKw: 45 },
  { name: 'Hyundai Ioniq 5', battery: 72.6, port: 'CCS-2 (Ultra 350kW)', maxKw: 150 },
  { name: 'Ather 450 Apex', battery: 3.7, port: 'Ather Grid Port', maxKw: 7.4 },
  { name: 'Ola S1 Pro Gen 3', battery: 4.0, port: 'Hypercharger Port', maxKw: 7.4 }
]

function getSlotStatus(hour: number, dayIdx: number) {
  const isSolarSurplus = hour >= 11 && hour <= 15
  const isPeak = hour >= 18 && hour <= 22 && dayIdx < 5
  const isNight = (hour >= 0 && hour <= 6) || hour === 23
  
  if (isSolarSurplus) {
    return { 
      status: 'solar' as const, 
      price: 5.80, 
      color: '#f59e0b', 
      label: 'Solar Super Saver (₹5.80/kWh)', 
      discount: 47.3,
      desc: 'Rooftop PV surplus 11:00 AM–3:00 PM. Maximum green discount window.' 
    }
  }
  if (isPeak) {
    return { 
      status: 'premium' as const, 
      price: 17.80, 
      color: '#ef4444', 
      label: 'Critical Peak Surge (₹17.80/kWh)', 
      discount: -61.8,
      desc: 'High domestic peak load (18:00–22:00). Discouraged peak charging window.' 
    }
  }
  if (isNight) {
    return { 
      status: 'discount' as const, 
      price: 8.20, 
      color: '#059669', 
      label: 'Off-Peak Saver (₹8.20/kWh)', 
      discount: 25.5,
      desc: 'Off-peak grid baseline window. Highly encouraged overnight charging.' 
    }
  }
  return { 
    status: 'normal' as const, 
    price: 11.00, 
    color: '#2563eb', 
    label: 'Standard Baseline (₹11.00/kWh)', 
    discount: 0,
    desc: 'Normal grid load baseline tariff.' 
  }
}

export default function SlotBooking() {
  const { stations, pincodes } = MOCK_DB
  const { user } = useAuth()
  
  const [selectedStation, setSelectedStation] = useState(stations[0])
  const [selectedVehicle, setSelectedVehicle] = useState(POPULAR_VEHICLES[0])
  const [batterySize, setBatterySize] = useState(selectedVehicle.battery)
  const [chargeAmount, setChargeAmount] = useState(60)
  const [chargerPower, setChargerPower] = useState(50)
  const [booked, setBooked] = useState<Set<string>>(new Set(['4-12', '4-13']))
  
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false)
  const [activeReceiptData, setActiveReceiptData] = useState<ReceiptData | null>(null)
  const [modalQrDataUrl, setModalQrDataUrl] = useState<string | null>(null)
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false)

  // Battery config: energy needed for the session (for planning display only)
  const energyRequiredKwh = (batterySize * chargeAmount) / 100
  const estimatedHours = Number((energyRequiredKwh / (chargerPower || 50)).toFixed(1))
  // Single-session rate estimates (for the planning readout panel)
  const estimatedCostNormal = energyRequiredKwh * 11.00
  const estimatedCostOffPeak = energyRequiredKwh * 5.80
  const estimatedCostPeak = energyRequiredKwh * 17.80
  const maxSavings = Math.max(0, estimatedCostPeak - estimatedCostOffPeak)
  const peakGridReliefKw = chargerPower
  const sessionCarbonSavedKg = energyRequiredKwh * 0.37

  function toggleBook(key: string) {
    setBooked(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const bookedSlots = Array.from(booked)

  // Each booked slot = chargerPower kW × 1 hour × that slot's tariff rate (₹/kWh)
  // This is the correct model: booking a slot reserves 1 hour of charging at chargerPower kW
  const slotEnergyCostDetails = bookedSlots.map(key => {
    const [d, h] = key.split('-').map(Number)
    const slotInfo = getSlotStatus(h, d)
    const energyKwh = chargerPower * 1 // 1 hour slot
    const cost = energyKwh * (slotInfo?.price || 11.00)
    return { key, h, d, energyKwh, tariff: slotInfo?.price || 11.00, cost, status: slotInfo?.status }
  })

  const totalSlotEnergyKwh = slotEnergyCostDetails.reduce((s, d) => s + d.energyKwh, 0)
  const totalCost = slotEnergyCostDetails.reduce((s, d) => s + d.cost, 0)
  const baseCost = bookedSlots.length * chargerPower * 11.00 // baseline at standard tariff
  const totalSavings = baseCost - totalCost

  const offPeakSlotsBookedCount = slotEnergyCostDetails.filter(
    d => d.status === 'solar' || d.status === 'discount'
  ).length

  const handleVehicleSelect = (v: typeof POPULAR_VEHICLES[0]) => {
    setSelectedVehicle(v)
    setBatterySize(v.battery)
    setChargerPower(v.maxKw >= 50 ? 50 : 7.4)
  }

  const handleConfirmAndGenerateReceipt = () => {
    const pinObj = pincodes.find(p => p.id === selectedStation.pincodeId)
    const bookingId = `BK-IND-${Math.floor(1000 + Math.random() * 9000)}`
    const otp = `${Math.floor(1000 + Math.random() * 9000)}`

    const isOffPeak = offPeakSlotsBookedCount > 0
    // Each booked slot is chargerPower kW × 1 hour
    // totalCost already accumulates each slot's energy cost correctly
    const actualEnergyKwh = bookedSlots.length > 0 ? totalSlotEnergyKwh : energyRequiredKwh
    const netEnergyCost = bookedSlots.length > 0 ? totalCost : energyRequiredKwh * 11.00
    const avgTariff = actualEnergyKwh > 0 ? netEnergyCost / actualEnergyKwh : 11.00
    const discountPct = avgTariff < 11.00 ? Math.round((1 - avgTariff / 11.00) * 100 * 10) / 10 : 0
    const baseRate = 11.00
    const gstInr = netEnergyCost * 0.18
    const grandTotalInr = netEnergyCost + gstInr

    const receipt: ReceiptData = {
      invoiceType: 'SLOT_BOOKING',
      bookingId,
      invoiceNo: `MPPKVVCL/SLOT/2026/${bookingId}`,
      userName: user?.name || 'Palash Sharma',
      userEmail: user?.email || 'palash.sharma@example.com',
      userId: user?.id || 'USR-MP09-8821',
      userPhone: '+91 98260 41189',
      vehicleModel: selectedVehicle.name,
      vehicleRegNo: 'MP 09 CZ 4482',
      batterySizeKwh: batterySize,
      chargerSpeedKw: chargerPower,
      portType: selectedVehicle.port,
      bayNumber: 'Bay #03 (150kW Ultra-Fast CCS-2)',
      chargeRequirementPct: chargeAmount,
      stationName: selectedStation.name,
      stationOperator: selectedStation.operator,
      stationArea: pinObj?.area || 'Indore Urban',
      stationPincode: pinObj?.pincode || '452001',
      date: 'Today, 28 Aug 2026',
      timeSlot: bookedSlots.length > 0 ? `${bookedSlots.map(s => `${s.split('-')[1]}:00`).join(', ')}` : '21:30 - 22:30 (Off-Peak)',
      energyKwh: actualEnergyKwh,
      baseRatePerKwh: baseRate,
      discountPct,
      discountLabel: discountPct > 0 ? `Off-Peak Smart Tariff (−${discountPct}%)` : 'Standard Feeder Tariff',
      totalAmountInr: netEnergyCost,
      gstInr,
      grandTotalInr,
      paymentMode: 'ChargeSense FastPay / Instant UPI Escrow',
      transactionRef: `RES-${bookingId}-MPPKVVCL-GATEWAY`,
      otp,
      carbonSavedKg: sessionCarbonSavedKg,
      gridPeakReliefKw: peakGridReliefKw,
      vercelUrl: typeof window !== 'undefined' ? window.location.origin : 'https://chargesense-ai.vercel.app',
      vercelDeploymentId: 'dpl_chargesense_v2_prod',
      clerkUserId: user?.id || 'clerk_driver_usr_01',
      clerkAuthStatus: 'CLERK_SESSION_VERIFIED',
      mongoBookingRef: `MDB_COLL_BK_${bookingId}`
    }

    // Persist to MongoDB via Vercel Serverless Function & Local Storage
    const timeSlotStr = bookedSlots.length > 0 ? `${bookedSlots.map(s => `${s.split('-')[1]}:00`).join(', ')}` : '21:30 - 22:30'
    createBooking({
      id: bookingId,
      bookingId,
      userId: user?.id || 'usr_driver_01',
      stationId: selectedStation.id,
      stationName: selectedStation.name,
      operator: selectedStation.operator,
      area: pinObj?.area || 'Indore Urban',
      pincode: pinObj?.pincode || '452001',
      chargerType: selectedVehicle.port,
      portType: selectedVehicle.port,
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 3600000).toISOString(),
      timeSlot: timeSlotStr,
      date: 'Today, 28 Aug 2026',
      totalPrice: grandTotalInr,
      estimatedCost: grandTotalInr,
      energyKwh: actualEnergyKwh,
      vehicleModel: selectedVehicle.name,
      batterySizeKwh: batterySize,
      chargerSpeedKw: chargerPower,
      chargeRequirementPct: chargeAmount,
      otp,
      isOffPeak,
      status: 'CONFIRMED'
    })

    setActiveReceiptData(receipt)
    setIsReceiptModalOpen(true)

    const qrPayload = JSON.stringify({
      authority: 'MPPKVVCL-INDORE-DISCOM',
      service: 'ChargeSense-AI-SmartGrid',
      docType: 'TAX_INVOICE_AND_EV_PASS',
      invoiceNo: `MPPKVVCL/EV/2026/${bookingId}`,
      bookingId,
      driver: { id: user?.id || 'usr_driver_01', name: user?.name || 'Palash Sharma', email: user?.email || 'palash.sharma@example.com' },
      vehicle: { model: selectedVehicle.name, pack: `${batterySize} kWh`, connector: selectedVehicle.port, target: `+${chargeAmount}% SoC` },
      station: { name: selectedStation.name, operator: selectedStation.operator, pincode: pinObj?.pincode || '452001', bay: 'Bay #03 (150kW FastCharge)' },
      slot: { date: 'Today, 28 Aug 2026', time: bookedSlots.length > 0 ? `${bookedSlots.map(s => `${s.split('-')[1]}:00`).join(', ')}` : '21:30 - 22:30 (Off-Peak)', otp },
      billing: { grandTotal: `INR ${grandTotalInr.toFixed(2)}`, hsnSacCode: '998714' },
      digitalSignature: `SHA256:MPPKVVCL${bookingId}VERIFIED`,
      issuedAt: new Date().toISOString(),
    })

    QRCode.toDataURL(qrPayload, {
      errorCorrectionLevel: 'H',
      margin: 1,
      width: 280,
      color: { dark: '#064e3b', light: '#ffffff' }
    }).then(url => setModalQrDataUrl(url)).catch(err => console.error(err))
  }

  const handleDownloadPdf = async () => {
    if (!activeReceiptData) return
    setIsDownloadingPdf(true)
    try {
      await downloadBookingReceiptPdf(activeReceiptData)
    } catch (e) {
      console.error(e)
    } finally {
      setIsDownloadingPdf(false)
    }
  }

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } }
  const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 bg-white text-slate-900 pb-16">
      
      {/* Header */}
      <motion.div variants={item} className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold uppercase tracking-wider">
              MPPKVVCL Green Demand Response
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-space flex items-center gap-2">
            <Calendar className="text-emerald-600" /> Smart Slot Booking & Tax Invoices
          </h1>
          <p className="text-slate-600 text-sm mt-1 max-w-2xl">
            Configure vehicle battery specifications, reserve guaranteed charging slots in Indore, and generate downloadable official PDF receipts with digital QR passes.
          </p>
        </div>
        
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 max-w-sm flex gap-2.5 shadow-sm">
          <AlertCircle className="shrink-0 text-amber-600 mt-0.5" size={16} />
          <span>
            <strong>MPPKVVCL Dynamic RL Protocol:</strong> Peak surge (₹17.80/kWh) active 6:00 PM – 10:00 PM. Solar surplus window (11:00 AM – 3:00 PM) gives <strong>47.3% discount (₹5.80/kWh)</strong>.
          </span>
        </div>
      </motion.div>

      {/* Vehicle Configuration Selector Card */}
      <motion.div variants={item} className="rounded-3xl p-6 sm:p-8 bg-slate-50 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-2xl">
              <Car size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Vehicle Configuration & Battery Specs</h3>
              <p className="text-xs text-slate-500">Select your EV to automatically configure battery capacity and connector compatibility</p>
            </div>
          </div>
          <span className="text-xs font-mono text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm">
            Selected: <strong className="text-emerald-700 font-bold">{selectedVehicle.name}</strong>
          </span>
        </div>

        {/* Vehicle Preset Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 pt-2">
          {POPULAR_VEHICLES.map(v => {
            const isSel = selectedVehicle.name === v.name
            return (
              <button
                key={v.name}
                type="button"
                onClick={() => handleVehicleSelect(v)}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  isSel 
                    ? 'bg-emerald-50 border-emerald-500 text-slate-900 shadow-sm ring-1 ring-emerald-500' 
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-100/50 shadow-sm'
                }`}
              >
                <div className="text-xs font-bold truncate">{v.name}</div>
                <div className="text-[11px] text-slate-500 font-medium mt-0.5">{v.battery} kWh</div>
              </button>
            )
          })}
        </div>
      </motion.div>

      {/* Overview Cards */}
      <motion.div variants={container} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Selected Station Hub', value: selectedStation.name.substring(0, 18), color: 'text-emerald-700', desc: `${selectedStation.portCount} Active Ports` },
          { label: 'Booked Time Slots', value: `${booked.size} slots`, color: 'text-blue-600', desc: `${(booked.size * 0.5).toFixed(1)} hrs charging duration` },
          { label: 'Estimated Total Cost', value: `₹${totalCost.toFixed(2)}`, color: 'text-slate-900', desc: `Standard Cost: ₹${baseCost.toFixed(2)}` },
          { label: 'Off-Peak Rebates Saved', value: totalSavings >= 0 ? `₹${totalSavings.toFixed(2)}` : `−₹${Math.abs(totalSavings).toFixed(2)}`, color: totalSavings >= 0 ? 'text-emerald-700' : 'text-red-600', desc: 'Saves money & shifts grid load' },
        ].map(m => (
          <motion.div key={m.label} variants={item} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-xs font-bold text-slate-500 mb-1">{m.label}</div>
            <div className={`text-2xl font-extrabold ${m.color} mb-1 font-space`}>{m.value}</div>
            <div className="text-[11px] text-slate-500 font-medium">{m.desc}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Main Grid: Left Interactive Calendar + Right Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Slot Grid (2 cols) */}
        <motion.div variants={item} className="lg:col-span-2 rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-slate-900 text-base">Weekly 24h Time-of-Use Booking Matrix</h2>
              <p className="text-slate-500 text-xs mt-0.5">Click cells to reserve charging slots across Indore stations</p>
            </div>
            
            <select
              value={selectedStation.id}
              onChange={e => setSelectedStation(stations.find(s => s.id === e.target.value) || stations[0])}
              className="px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500 font-bold shadow-sm"
            >
              {stations.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.portCount} Ports)</option>
              ))}
            </select>
          </div>

          {/* Color Legend */}
          <div className="flex flex-wrap gap-3 text-xs p-3.5 bg-slate-50 rounded-2xl border border-slate-200 font-medium">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Solar Super Saver ₹5.80/kWh (11am–3pm)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Off-Peak ₹8.20/kWh (midnight–6am)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Standard Baseline ₹11.00/kWh</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-600" /> Peak Stress ₹17.80/kWh (6pm–10pm)</span>
          </div>

          {/* Interactive Slot Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-center border-collapse">
              <thead>
                <tr>
                  <th className="py-2 px-2 text-slate-500 text-[10px] text-left">Day</th>
                  {HOURS.map(h => (
                    <th key={h} className="py-2 px-1 text-slate-400 text-[9px] font-mono">{h}:00</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DAYS.map((d, dIdx) => (
                  <tr key={d}>
                    <td className="py-2 px-2 text-left font-bold text-slate-700 text-xs">{d}</td>
                    {HOURS.map(h => {
                      const key = `${dIdx}-${h}`
                      const status = getSlotStatus(h, dIdx)
                      const isBooked = booked.has(key)

                      return (
                        <td key={h} className="p-0.5">
                          <button
                            onClick={() => toggleBook(key)}
                            title={`${d} ${h}:00 - ${status.label} (₹${status.price}/kWh)`}
                            className={`w-full h-7 rounded transition-all text-[9px] font-mono font-bold flex items-center justify-center ${
                              isBooked 
                                ? 'bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-700' 
                                : status.status === 'solar'
                                ? 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
                                : status.status === 'discount' 
                                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' 
                                : status.status === 'premium' 
                                ? 'bg-red-50 text-red-700 hover:bg-red-100' 
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {isBooked ? '✓' : `₹${status.price}`}
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
            <div className="text-xs text-slate-600 space-y-1">
              <div>
                Selected: <strong className="text-slate-900">{booked.size} slots</strong>
                {booked.size > 0 && (
                  <span className="ml-1 text-slate-500">({totalSlotEnergyKwh.toFixed(1)} kWh @ {chargerPower} kW × {booked.size}h)</span>
                )}
              </div>
              {booked.size > 0 && (
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-900">
                    Subtotal: ₹{totalCost.toFixed(2)}
                  </span>
                  {totalSavings > 0 && (
                    <span className="text-emerald-700 font-semibold">
                      + saving ₹{totalSavings.toFixed(2)} vs all-peak
                    </span>
                  )}
                  <span className="text-slate-400">+18% GST → <strong className="text-slate-800">₹{(totalCost * 1.18).toFixed(2)}</strong> Grand Total</span>
                </div>
              )}
            </div>
            
            <button
              onClick={handleConfirmAndGenerateReceipt}
              disabled={booked.size === 0}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all shadow-sm flex items-center gap-2 disabled:opacity-50"
            >
              <FileText size={15} /> Confirm & Generate PDF Receipt
            </button>
          </div>
        </motion.div>

        {/* Right Hand: Session Calculator & Optimizer */}
        <motion.div variants={item} className="rounded-3xl p-6 sm:p-8 bg-slate-50 border border-slate-200 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h2 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                <Sparkles size={18} className="text-emerald-600" /> Session Cost Optimizer
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">Calculate costs based on vehicle and speed constraints</p>
            </div>

            {/* Inputs */}
            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-center mb-1 text-xs font-bold">
                  <label className="text-slate-700 uppercase tracking-wider text-[10px]">Battery Size (kWh)</label>
                  <span className="text-emerald-700">{batterySize} kWh</span>
                </div>
                <input 
                  type="range" min={15} max={100} step={5} value={batterySize} 
                  onChange={e => setBatterySize(Number(e.target.value))} 
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1 text-xs font-bold">
                  <label className="text-slate-700 uppercase tracking-wider text-[10px]">Charging Target (%)</label>
                  <span className="text-emerald-700">+{chargeAmount}% (SoC)</span>
                </div>
                <input 
                  type="range" min={20} max={90} step={5} value={chargeAmount} 
                  onChange={e => setChargeAmount(Number(e.target.value))} 
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">Charger Speed</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'AC (7.4 kW)', value: 7.4 },
                    { label: 'DC (25 kW)', value: 25.0 },
                    { label: 'DC (50 kW)', value: 50.0 }
                  ].map(c => (
                    <button
                      key={c.label}
                      type="button"
                      onClick={() => setChargerPower(c.value)}
                      className={`p-2 rounded-xl border text-center transition-all text-xs font-bold ${
                        chargerPower === c.value 
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-700 shadow-sm' 
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Readout */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5 text-xs shadow-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Total Energy Needed:</span>
                <span className="font-bold text-slate-900">{energyRequiredKwh.toFixed(1)} kWh</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Est. Charging Time:</span>
                <span className="font-bold text-slate-900 flex items-center gap-1"><Clock size={12} /> {estimatedHours} hours</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">CO₂ Mitigated:</span>
                <span className="font-bold text-emerald-700 flex items-center gap-1">{sessionCarbonSavedKg.toFixed(2)} kg</span>
              </div>
              
              <div className="border-t border-slate-100 pt-2 space-y-1">
                <div className="flex justify-between text-red-600 font-semibold">
                  <span>Peak Tariff:</span>
                  <span>₹{estimatedCostPeak.toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-extrabold">
                  <span>Off-Peak Tariff (−20%):</span>
                  <span>₹{estimatedCostOffPeak.toFixed(0)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-1 text-xs">
            <h4 className="font-bold text-emerald-800 flex items-center gap-1">
              <Award size={14} /> Optimization Benefit
            </h4>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Shifting to Off-Peak saves <strong>₹{maxSavings.toFixed(0)}</strong> and relieves <strong>{peakGridReliefKw} kW</strong> off evening grid peaks.
            </p>
          </div>
        </motion.div>

      </div>

      {/* Solar ToD Dynamic Pricing Explainer */}
      <motion.div variants={item} className="rounded-3xl overflow-hidden border border-slate-200 shadow-sm">
        <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-emerald-50 border-b border-slate-200 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center shadow-md shadow-amber-200">
              <Sun className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <h2 className="font-bold text-slate-900 text-base">Solar-Synergy Dynamic Tariff Engine</h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 font-bold uppercase">MPPKVVCL Live</span>
              </div>
              <p className="text-xs text-slate-500">Real-time Time-of-Day pricing tied to rooftop solar surplus — zero equivalent on CharjKaro or ChargeRadar</p>
            </div>
          </div>
          <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl font-bold flex items-center gap-2">
            <Zap size={13} className="text-emerald-600" />
            Save up to ₹{(energyRequiredKwh * (17.80 - 5.80)).toFixed(0)} on this session
          </div>
        </div>

        <div className="p-6 bg-white grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              window: '11:00 AM – 3:00 PM',
              label: 'Solar Super Saver Hours',
              rate: '₹5.80/kWh',
              badge: 'Green Discount −47.3%',
              badgeColor: 'bg-amber-50 text-amber-800 border-amber-300',
              cardColor: 'border-amber-200 bg-amber-50/30',
              icon: Sun,
              iconColor: 'text-amber-600',
              desc: 'Rooftop PV generation peaks (77 kW). MPPKVVCL passes clean solar surplus directly to EV drivers.',
              savings: `Save ₹${(energyRequiredKwh * (11.00 - 5.80)).toFixed(0)} vs standard`,
            },
            {
              window: '11:00 PM – 6:00 AM',
              label: 'Off-Peak Night Window',
              rate: '₹8.20/kWh',
              badge: 'Off-Peak Rebate −25.5%',
              badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-300',
              cardColor: 'border-emerald-200 bg-emerald-50/30',
              icon: Moon,
              iconColor: 'text-emerald-600',
              desc: 'Low baseload grid buffer. Optimal for overnight slow and fleet charging.',
              savings: `Save ₹${(energyRequiredKwh * (11.00 - 8.20)).toFixed(0)} vs standard`,
            },
            {
              window: '6:00 PM – 10:00 PM',
              label: 'Grid Stress Peak Hours',
              rate: '₹17.80/kWh',
              badge: 'Peak Surge +61.8%',
              badgeColor: 'bg-red-50 text-red-800 border-red-300',
              cardColor: 'border-red-200 bg-red-50/20',
              icon: Zap,
              iconColor: 'text-red-600',
              desc: 'High domestic + industrial load. Peak shedding tariff protects transformer from thermal tripping.',
              savings: `Extra cost: ₹${(energyRequiredKwh * (17.80 - 11.00)).toFixed(0)} vs standard`,
            },
          ].map((t) => (
            <div key={t.window} className={`rounded-2xl border p-5 space-y-3 ${t.cardColor}`}>
              <div className="w-8 h-8 rounded-lg bg-white/80 border border-slate-200 flex items-center justify-center">
                <t.icon className={`w-5 h-5 ${t.iconColor}`} />
              </div>
              <div>
                <div className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold mb-2 ${t.badgeColor}`}>{t.badge}</div>
                <div className="text-sm font-bold text-slate-900">{t.label}</div>
                <div className="text-[11px] text-slate-500 font-mono mt-0.5">{t.window}</div>
              </div>
              <div className="text-xl font-extrabold text-slate-900 font-space">{t.rate}</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">{t.desc}</p>
              <div className="text-[10px] font-bold text-slate-500 border-t border-slate-200 pt-2">{t.savings}</div>
            </div>
          ))}
        </div>

        <div className="px-6 pb-6 bg-white">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-600 space-y-1">
              <div className="font-bold text-slate-900 text-sm">ChargeSense AI Recommendation for Your Session</div>
              <div>Battery: <strong>{batterySize} kWh</strong> × <strong>+{chargeAmount}%</strong> = <strong>{energyRequiredKwh.toFixed(1)} kWh</strong> needed</div>
              <div>Best window: <strong className="text-amber-700">11 AM–3 PM Solar</strong> → Total: <strong className="text-emerald-700">₹{(energyRequiredKwh * 10).toFixed(0)}</strong> (saves ₹{(energyRequiredKwh * 8).toFixed(0)} vs peak hours)</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-500 font-medium">CO₂ Offset</div>
              <div className="text-2xl font-extrabold text-emerald-600 font-space">{sessionCarbonSavedKg.toFixed(1)} kg</div>
              <div className="text-[10px] text-slate-400">equivalent CO₂ avoided</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Official Booking Receipt & Tax Invoice Modal */}
      <AnimatePresence>
        {isReceiptModalOpen && activeReceiptData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="w-full max-w-2xl bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-2xl">
                    <CheckCircle2 size={22} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                      Official Booking Receipt & Tax Invoice
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold">
                        VERIFIED
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500">Issued by MPPKVVCL Smart EV Infrastructure Hub, Indore</p>
                  </div>
                </div>
                
                <button
                  onClick={() => setIsReceiptModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-5 text-xs">
                
                {/* Booking ID & Fast-Entry Banner with QR Pass */}
                <div className="p-5 bg-emerald-50/60 rounded-3xl border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1.5 text-left w-full sm:w-auto">
                    <span className="text-[10px] text-emerald-700 uppercase font-bold tracking-wider flex items-center gap-1">
                      <Sparkles size={11} /> MPPKVVCL Verified Booking
                    </span>
                    <div className="text-xl font-extrabold text-slate-900 font-mono">{activeReceiptData.bookingId}</div>
                    <div className="text-slate-600 text-xs">{activeReceiptData.stationName}</div>
                    <div className="text-emerald-700 font-bold text-xs">{activeReceiptData.timeSlot} • {activeReceiptData.date}</div>
                  </div>

                  {modalQrDataUrl && (
                    <div className="p-3 bg-white rounded-2xl flex flex-col items-center justify-center gap-1.5 shadow-md border border-slate-200 shrink-0">
                      <img 
                        src={modalQrDataUrl} 
                        alt="Scannable QR Pass" 
                        className="w-28 h-28 rounded-lg"
                      />
                      <span className="text-[10px] text-slate-900 font-bold font-mono">OTP: {activeReceiptData.otp}</span>
                    </div>
                  )}
                </div>

                {/* Identity & Vehicle Config Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Driver Identity */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                      Driver Identity Details
                    </span>
                    <div className="space-y-1 text-slate-700">
                      <div>Name: <strong className="text-slate-900">{activeReceiptData.userName}</strong></div>
                      <div>Email: <span className="text-slate-500">{activeReceiptData.userEmail}</span></div>
                      <div>Driver ID: <span className="text-slate-500 font-mono">{activeReceiptData.userId}</span></div>
                    </div>
                  </div>

                  {/* Vehicle Configuration */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                      Vehicle & Charger Specs
                    </span>
                    <div className="space-y-1 text-slate-700">
                      <div>Model: <strong className="text-slate-900">{activeReceiptData.vehicleModel}</strong></div>
                      <div>Battery: <span className="text-slate-500">{activeReceiptData.batterySizeKwh} kWh</span></div>
                      <div>Connector: <span className="text-emerald-700 font-bold">{activeReceiptData.portType}</span></div>
                    </div>
                  </div>
                </div>

                {/* Station & Billing Details */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                    Station Location & Financial Invoice
                  </span>
                  
                  <div className="grid grid-cols-2 gap-2 text-slate-700 pb-3 border-b border-slate-200 font-mono text-[11px]">
                    <div>Station: <strong className="text-slate-900 block">{activeReceiptData.stationName}</strong></div>
                    <div>Area / Pincode: <span className="text-slate-500 block">{activeReceiptData.stationArea} ({activeReceiptData.stationPincode})</span></div>
                    <div>Date: <span className="text-slate-500 block">{activeReceiptData.date}</span></div>
                    <div>Allocated Bay: <span className="text-emerald-700 block font-bold">Bay #03 (150kW FastCharge)</span></div>
                  </div>

                  <div className="space-y-1.5 pt-1 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Energy Quota ({activeReceiptData.energyKwh.toFixed(1)} kWh):</span>
                      <span className="text-slate-900 font-mono font-bold">₹{activeReceiptData.totalAmountInr.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-700">
                      <span>MPPKVVCL TOU Rebate Discount:</span>
                      <span className="font-bold font-mono">−20% Applied</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">GST (18%):</span>
                      <span className="text-slate-900 font-mono font-bold">₹{activeReceiptData.gstInr.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold pt-2 border-t border-slate-200">
                      <span className="text-slate-900">Total Amount Paid:</span>
                      <span className="text-emerald-700 font-mono font-extrabold text-base">₹{activeReceiptData.grandTotalInr.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Modal Footer Actions */}
              <div className="p-5 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
                <Link
                  to="/user/bookings"
                  onClick={() => setIsReceiptModalOpen(false)}
                  className="text-xs text-emerald-700 hover:underline flex items-center gap-1 font-bold"
                >
                  View My Passes & Bookings <ArrowRight size={13} />
                </Link>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => setIsReceiptModalOpen(false)}
                    className="px-4 py-2.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-bold"
                  >
                    Close
                  </button>

                  <button
                    onClick={handleDownloadPdf}
                    disabled={isDownloadingPdf}
                    className="flex-1 sm:flex-none px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all shadow-sm flex items-center justify-center gap-2"
                  >
                    <Download size={15} />
                    {isDownloadingPdf ? 'Generating PDF Receipt...' : 'Download Official PDF Receipt'}
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  )
}
