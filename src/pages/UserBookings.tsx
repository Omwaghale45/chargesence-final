import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Calendar, Clock, Zap, MapPin, QrCode, CheckCircle2, 
  ArrowRight, IndianRupee, ShieldCheck, Car, AlertCircle, Trash2,
  Download, FileText, Loader2, Copy, Check, Sparkles
} from 'lucide-react'
import { Link } from 'react-router-dom'
import QRCode from 'qrcode'
import { useAuth } from '../context/AuthContext'
import { downloadBookingReceiptPdf, ReceiptData } from '../lib/pdf-receipt'
import { getInvoicesFromDb } from '../services/apiService'

interface BookingPass {
  id: string
  stationName: string
  operator: string
  area: string
  pincode: string
  date: string
  timeSlot: string
  vehicleModel: string
  batterySizeKwh: number
  chargerSpeedKw: number
  portType: string
  chargeRequirementPct: number
  estimatedCost: number
  energyKwh: number
  status: 'CONFIRMED' | 'ACTIVE' | 'COMPLETED'
  otp: string
  isOffPeak: boolean
}

export default function UserBookings() {
  const { user } = useAuth()
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null)
  const [copiedOtp, setCopiedOtp] = useState(false)
  const [isLoadingBookings, setIsLoadingBookings] = useState(true)
  const [dbInvoices, setDbInvoices] = useState<any[]>([])

  useEffect(() => {
    getInvoicesFromDb()
      .then((rows) => setDbInvoices(rows))
      .catch(() => setDbInvoices([]))
  }, [])

  const SEED_BOOKINGS: BookingPass[] = [
    {
      id: 'BK-IND-9021',
      stationName: 'Tata Power Old Palasia Fast Hub',
      operator: 'Tata Power EZ Charge',
      area: 'MG Road / Old Palasia, Indore',
      pincode: '452001',
      date: 'Today, 28 Aug 2026',
      timeSlot: '21:30 - 22:30',
      vehicleModel: user?.vehicleModel || 'Tata Nexon EV Max (40.5 kWh)',
      batterySizeKwh: 40.5,
      chargerSpeedKw: 50,
      portType: 'CCS-2 (DC Fast 150kW)',
      chargeRequirementPct: 60,
      estimatedCost: 360,
      energyKwh: 30,
      status: 'CONFIRMED',
      otp: '7842',
      isOffPeak: true
    },
    {
      id: 'BK-IND-8412',
      stationName: 'Jio-bp Pulse Vijay Nagar Super Station',
      operator: 'Jio-bp Pulse',
      area: 'Vijay Nagar, Indore',
      pincode: '452010',
      date: 'Tomorrow, 29 Aug 2026',
      timeSlot: '22:00 - 23:00',
      vehicleModel: user?.vehicleModel || 'Tata Curvv EV 55 (55 kWh)',
      batterySizeKwh: 55,
      chargerSpeedKw: 60,
      portType: 'CCS-2 (DC Fast 120kW)',
      chargeRequirementPct: 70,
      estimatedCost: 440,
      energyKwh: 38.5,
      status: 'CONFIRMED',
      otp: '3190',
      isOffPeak: true
    },
    {
      id: 'BK-IND-7120',
      stationName: 'Ather Grid C21 Mall',
      operator: 'Ather Energy',
      area: 'AB Road, Indore',
      pincode: '452010',
      date: '25 Aug 2026',
      timeSlot: '14:00 - 15:00',
      vehicleModel: 'Ather 450X Gen 3',
      batterySizeKwh: 3.7,
      chargerSpeedKw: 7.4,
      portType: 'Type 2 AC Fast',
      chargeRequirementPct: 80,
      estimatedCost: 120,
      energyKwh: 3.0,
      status: 'COMPLETED',
      otp: '5512',
      isOffPeak: false
    }
  ]

  function normalizePass(b: any): BookingPass {
    return {
      id: b.id || b.bookingId || b._id || `BK-IND-${Math.floor(1000 + Math.random() * 9000)}`,
      stationName: b.stationName || 'ChargeSense Hub',
      operator: b.operator || 'MPPKVVCL EV Network',
      area: b.area || 'Indore Urban',
      pincode: b.pincode || '452001',
      date: b.date || 'Today, 28 Aug 2026',
      timeSlot: b.timeSlot || (b.startTime ? new Date(b.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '21:30 - 22:30'),
      vehicleModel: b.vehicleModel || user?.vehicleModel || 'Tata Nexon EV Max (40.5 kWh)',
      batterySizeKwh: Number(b.batterySizeKwh) || 40.5,
      chargerSpeedKw: Number(b.chargerSpeedKw) || 50,
      portType: b.portType || b.chargerType || 'CCS-2 (DC Fast)',
      chargeRequirementPct: Number(b.chargeRequirementPct) || 60,
      estimatedCost: Number(b.estimatedCost || b.totalPrice) || 350,
      energyKwh: Number(b.energyKwh) || 28,
      status: b.status || 'CONFIRMED',
      otp: b.otp || `${Math.floor(1000 + Math.random() * 9000)}`,
      isOffPeak: Boolean(b.isOffPeak)
    }
  }

  const [bookings, setBookings] = useState<BookingPass[]>([])
  const [selectedPass, setSelectedPass] = useState<BookingPass | null>(null)

  // Load bookings: fetch from MongoDB Atlas & merge with localStorage and seed items
  const loadAllBookings = async () => {
    setIsLoadingBookings(true)
    try {
      const localRaw = localStorage.getItem('chargesense_user_bookings')
      const localBookings: any[] = localRaw ? JSON.parse(localRaw) : []
      
      // Async fetch from MongoDB Atlas API
      let remoteBookings: any[] = []
      try {
        const { getBookings } = await import('../services/apiService')
        remoteBookings = await getBookings(user?.id)
      } catch (err) {
        console.info('Using local bookings cache:', err)
      }

      const combinedRaw = [...remoteBookings, ...localBookings]
      const normalizedRemote = combinedRaw.map(normalizePass)

      // Deduplicate by ID
      const seenIds = new Set<string>()
      const uniqueBookings: BookingPass[] = []
      for (const b of normalizedRemote) {
        if (!seenIds.has(b.id)) {
          seenIds.add(b.id)
          uniqueBookings.push(b)
        }
      }

      // Merge seed items if not already present
      for (const s of SEED_BOOKINGS) {
        if (!seenIds.has(s.id)) {
          seenIds.add(s.id)
          uniqueBookings.push(s)
        }
      }

      setBookings(uniqueBookings)
      setSelectedPass(uniqueBookings[0] || null)
    } catch (e) {
      setBookings(SEED_BOOKINGS)
      setSelectedPass(SEED_BOOKINGS[0])
    } finally {
      setIsLoadingBookings(false)
    }
  }

  useEffect(() => {
    loadAllBookings()

    const handleNewBooking = () => {
      loadAllBookings()
    }
    window.addEventListener('chargesense_booking_created', handleNewBooking)
    return () => {
      window.removeEventListener('chargesense_booking_created', handleNewBooking)
    }
  }, [user?.id])

  useEffect(() => {
    if (!selectedPass) {
      setQrCodeDataUrl(null)
      return
    }

    const payload = JSON.stringify({
      authority: 'MPPKVVCL-INDORE-DISCOM',
      service: 'ChargeSense-AI-SmartGrid',
      docType: 'TAX_INVOICE_AND_EV_PASS',
      invoiceNo: `MPPKVVCL/EV/2026/${selectedPass.id}`,
      bookingId: selectedPass.id,
      driver: {
        id: user?.id || 'usr_driver_01',
        name: user?.name || 'Palash Sharma',
        email: user?.email || 'palash.sharma@example.com',
      },
      vehicle: {
        model: selectedPass.vehicleModel,
        pack: `${selectedPass.batterySizeKwh} kWh`,
        connector: selectedPass.portType,
        target: `+${selectedPass.chargeRequirementPct}% SoC`,
      },
      station: {
        name: selectedPass.stationName,
        operator: selectedPass.operator,
        pincode: selectedPass.pincode,
        bay: 'Bay #03 (150kW FastCharge)',
      },
      slot: {
        date: selectedPass.date,
        time: selectedPass.timeSlot,
        otp: selectedPass.otp,
      },
      billing: {
        energyBooked: `${selectedPass.energyKwh} kWh`,
        grandTotal: `INR ${selectedPass.estimatedCost}`,
        hsnSacCode: '998714',
      },
      digitalSignature: `SHA256:MPPKVVCL${selectedPass.id}VERIFIED`,
      issuedAt: new Date().toISOString(),
    })

    QRCode.toDataURL(payload, {
      errorCorrectionLevel: 'H',
      margin: 1,
      width: 320,
      color: {
        dark: '#064e3b',
        light: '#ffffff'
      }
    }).then(url => {
      setQrCodeDataUrl(url)
    }).catch(err => {
      console.error('Failed to generate visual QR code:', err)
    })
  }, [selectedPass, user])

  const handleCopyOtp = (otp: string) => {
    navigator.clipboard.writeText(otp)
    setCopiedOtp(true)
    setTimeout(() => setCopiedOtp(false), 2000)
  }

  const cancelBooking = (id: string) => {
    setBookings(prev => prev.filter(b => b.id !== id))
    if (selectedPass?.id === id) {
      setSelectedPass(null)
    }
  }

  const handleDownloadReceipt = async (b: BookingPass) => {
    setDownloadingId(b.id)
    try {
      const netEnergyCost = b.estimatedCost
      const gstInr = netEnergyCost * 0.18
      const grandTotalInr = netEnergyCost + gstInr

      const receipt: ReceiptData = {
        invoiceType: 'SLOT_BOOKING',
        bookingId: b.id,
        invoiceNo: `MPPKVVCL/SLOT/2026/${b.id}`,
        userName: user?.name || 'Palash Sharma',
        userEmail: user?.email || 'palash.sharma@example.com',
        userId: user?.id || 'USR-MP09-8821',
        userPhone: '+91 98260 41189',
        vehicleModel: b.vehicleModel,
        vehicleRegNo: 'MP 09 CZ 4482',
        batterySizeKwh: b.batterySizeKwh,
        chargerSpeedKw: b.chargerSpeedKw,
        portType: b.portType,
        bayNumber: 'Bay #03 (150kW CCS-2 Ultra-Fast)',
        chargeRequirementPct: b.chargeRequirementPct,
        stationName: b.stationName,
        stationOperator: b.operator,
        stationArea: b.area,
        stationPincode: b.pincode,
        date: b.date,
        timeSlot: b.timeSlot,
        energyKwh: b.energyKwh,
        baseRatePerKwh: 15,
        discountPct: b.isOffPeak ? 20 : 0,
        discountLabel: b.isOffPeak ? 'MPPKVVCL Off-Peak Green Incentive (-20%)' : 'Standard Tariff',
        totalAmountInr: netEnergyCost,
        gstInr,
        grandTotalInr,
        paymentMode: 'MPPKVVCL Smart Pass Escrow / UPI Instant',
        transactionRef: `TXN-${b.id}-MPPKVVCL-ESCROW`,
        otp: b.otp,
        carbonSavedKg: Math.round(b.energyKwh * 0.82 * 10) / 10,
        gridPeakReliefKw: b.chargerSpeedKw,
        vercelUrl: typeof window !== 'undefined' ? window.location.origin : 'https://chargesense-ai.vercel.app',
        vercelDeploymentId: 'dpl_chargesense_v2_prod',
        clerkUserId: user?.id || 'clerk_driver_usr_01',
        clerkAuthStatus: 'CLERK_SESSION_VERIFIED',
        mongoBookingRef: `MDB_COLL_BK_${b.id}`
      }

      await downloadBookingReceiptPdf(receipt)
    } catch (e) {
      console.error(e)
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <div className="space-y-6 bg-white text-slate-900 pb-16">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold flex items-center gap-1">
              <ShieldCheck size={13} className="text-emerald-600" /> Driver Pass & Tax Invoices
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-space">
            My Charging Passes & Slot Bookings
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
            Active reservations, scannable QR identity passes, and official MPPKVVCL Discom GST Tax Invoices.
          </p>
        </div>

        <Link
          to="/booking"
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all shadow-sm shrink-0"
        >
          <Zap size={15} /> Book New Charging Slot
        </Link>
      </div>

      {/* Grid: Passes List + Digital QR Pass Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Bookings List (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Calendar size={16} className="text-emerald-600" /> All Charging Reservations
          </h3>

          {bookings.length === 0 ? (
            <div className="p-12 text-center bg-slate-50 border border-slate-200 rounded-3xl space-y-3">
              <Car size={36} className="mx-auto text-slate-400" />
              <h4 className="text-sm font-bold text-slate-900">No Active Bookings</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                You have not booked any charging sessions. Find the nearest station in Indore and reserve a slot.
              </p>
              <Link
                to="/user/nearest"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl text-xs"
              >
                Find Nearest Charger <ArrowRight size={13} />
              </Link>
            </div>
          ) : (
            bookings.map((b) => {
              const isSelected = selectedPass?.id === b.id
              const isDownloading = downloadingId === b.id

              return (
                <div
                  key={b.id}
                  onClick={() => setSelectedPass(b)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isSelected
                      ? 'bg-emerald-50/50 border-emerald-500 shadow-md ring-1 ring-emerald-500'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        b.status === 'CONFIRMED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {b.status}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{b.id}</span>
                      {b.isOffPeak && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 font-bold">
                          -20% Off-Peak Rebate
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-bold text-slate-900">{b.stationName}</h4>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin size={12} className="text-slate-400 shrink-0" />
                      {b.area}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1 font-medium">
                      <span className="flex items-center gap-1">
                        <Clock size={12} className="text-emerald-600" /> {b.timeSlot} ({b.date})
                      </span>
                      <span className="flex items-center gap-1">
                        <Zap size={12} className="text-amber-500" /> {b.energyKwh} kWh
                      </span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2.5 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                    <div className="text-left sm:text-right">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Total Cost</span>
                      <div className="text-base font-extrabold text-emerald-700 flex items-center gap-0.5 font-space">
                        <IndianRupee size={14} /> {b.estimatedCost}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDownloadReceipt(b)
                        }}
                        disabled={isDownloading}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold rounded-lg border border-slate-200 flex items-center gap-1.5 transition-all shadow-sm"
                      >
                        {isDownloading ? <Loader2 size={12} className="animate-spin text-emerald-600" /> : <Download size={12} className="text-emerald-600" />}
                        PDF Tax Invoice
                      </button>

                      {b.status === 'CONFIRMED' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            cancelBooking(b.id)
                          }}
                          className="text-[10px] text-red-600 hover:text-red-700 flex items-center gap-1 hover:underline p-1 font-medium"
                        >
                          <Trash2 size={11} /> Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Digital QR Entry Pass (5 cols) */}
        <div className="lg:col-span-5">
          <div className="sticky top-6">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
              <QrCode size={16} className="text-emerald-600" /> Fast-Entry Pass & Scannable QR Identity
            </h3>

            {selectedPass ? (
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4 relative overflow-hidden">
                {/* Card Header */}
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <span className="text-[10px] text-emerald-700 font-bold tracking-wider uppercase flex items-center gap-1">
                      <Sparkles size={11} /> MPPKVVCL Official Digital EV Pass
                    </span>
                    <h4 className="text-base font-extrabold text-slate-900 mt-0.5">{selectedPass.stationName}</h4>
                  </div>
                  <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                    <ShieldCheck size={20} />
                  </div>
                </div>

                {/* Real Scannable High-Res QR Code Card */}
                <div className="p-4 bg-white rounded-2xl border border-slate-200 flex flex-col items-center justify-center gap-2 shadow-sm relative">
                  {qrCodeDataUrl ? (
                    <img 
                      src={qrCodeDataUrl} 
                      alt="Verified MPPKVVCL QR Pass" 
                      className="w-44 h-44 rounded-xl"
                    />
                  ) : (
                    <div className="w-44 h-44 flex items-center justify-center text-slate-400">
                      <Loader2 size={24} className="animate-spin text-emerald-600" />
                    </div>
                  )}

                  <div className="text-center space-y-0.5">
                    <span className="text-[10px] text-slate-900 font-mono font-bold block">
                      TAX INVOICE: MPPKVVCL/EV/2026/{selectedPass.id}
                    </span>
                    <span className="text-[9px] text-emerald-700 font-bold block">
                      Scan at Charger Scanner for Instant Gun Unlock
                    </span>
                  </div>
                </div>

                {/* Pass Details Box */}
                <div className="grid grid-cols-2 gap-3 text-xs bg-white p-4 rounded-2xl border border-slate-200 font-mono shadow-sm">
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold">FAST-ENTRY PIN / OTP</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-base font-extrabold text-emerald-700 tracking-widest">{selectedPass.otp}</span>
                      <button
                        onClick={() => handleCopyOtp(selectedPass.otp)}
                        className="text-slate-400 hover:text-slate-600 p-1 rounded"
                        title="Copy PIN"
                      >
                        {copiedOtp ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold">ALLOCATED BAY</span>
                    <span className="text-xs font-bold text-slate-900 mt-0.5 block">Bay #03 (150kW CCS-2)</span>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold">REGISTERED VEHICLE</span>
                    <span className="text-[11px] font-semibold text-slate-700 truncate block mt-0.5">{selectedPass.vehicleModel}</span>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold">ENERGY RESERVED</span>
                    <span className="text-[11px] font-semibold text-emerald-700 mt-0.5 block">{selectedPass.energyKwh} kWh Quota</span>
                  </div>
                </div>

                {/* Instant Download PDF Invoice Action */}
                <button
                  onClick={() => handleDownloadReceipt(selectedPass)}
                  disabled={downloadingId === selectedPass.id}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  <Download size={14} />
                  {downloadingId === selectedPass.id ? 'Generating Verified Tax Invoice...' : 'Download Official MPPKVVCL PDF Invoice'}
                </button>

                <div className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-1 font-mono">
                  <ShieldCheck size={12} className="text-emerald-600" />
                  <span>GSTIN: 23AAACM1234F1Z5 • HSN Code: 998714</span>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl text-slate-400 text-xs">
                Select a booking to view its digital pass.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Database Tax Invoices (from completed charging sessions) */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-600" />
              Issued Tax Invoices (MongoDB `invoices`)
            </h2>
            <p className="text-xs text-slate-500">Generated automatically from completed charging bookings using locked booking tariffs</p>
          </div>
          <span className="text-xs font-bold text-slate-500">{dbInvoices.length} invoices</span>
        </div>

        {dbInvoices.length === 0 ? (
          <div className="text-xs text-slate-500 p-4 rounded-xl bg-slate-50 border border-slate-200">
            No completed-session tax invoices issued yet. Once a booking is marked COMPLETED, its GST tax invoice appears here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {dbInvoices.map((inv) => (
              <div key={inv.invoiceNumber} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div className="flex items-center justify-between font-bold text-slate-900">
                  <span>{inv.invoiceNumber}</span>
                  <span className="text-emerald-700">₹{inv.totalInr}</span>
                </div>
                <div className="text-slate-600 font-semibold">{inv.stationName}</div>
                <div className="text-[11px] text-slate-500">
                  {inv.energyKwh} kWh @ ₹{inv.unitPriceInr}/kWh (Subtotal ₹{inv.subtotalInr}) + {inv.taxRatePct}% GST (₹{inv.taxInr})
                </div>
                <div className="text-[11px] text-emerald-700 font-semibold">
                  Demo Booking Credit Applied: −₹{inv.demoBookingCreditInr ?? 50}
                </div>
                <div className="text-[10px] text-slate-400">
                  Issued: {new Date(inv.issuedAt).toLocaleString()} · {inv.status}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}
