import { useState } from 'react'
import { 
  CreditCard, Zap, ShieldCheck, QrCode, ArrowRight, CheckCircle2, 
  Sparkles, IndianRupee, MapPin, Radio, Mail, Truck, ChevronDown, 
  ChevronUp, Lock, BatteryCharging, Clock, Award, WifiOff, Smartphone,
  Layers, Check, HelpCircle, ExternalLink, ArrowDown, X
} from 'lucide-react'
import { Link } from 'react-router-dom'

export function ChargeSensePass() {
  const [selectedCardType, setSelectedCardType] = useState<'physical' | 'digital'>('physical')
  const [orderModalOpen, setOrderModalOpen] = useState(false)
  const [orderSuccess, setOrderSuccess] = useState(false)
  const [activeFaq, setActiveFaq] = useState<number | null>(0)

  // Order card form state
  const [orderForm, setOrderForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: 'Indore',
    pincode: '452001',
    vehicleModel: 'Tata Nexon EV / Curvv EV',
    cardType: 'Ecopass Classic RFID (₹199)'
  })
  const [trackingId, setTrackingId] = useState('CS-ECO-884921-IN')
  const [emailSentTime, setEmailSentTime] = useState('')

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const generatedTracking = `CS-ECO-${Math.floor(100000 + Math.random() * 900000)}-IN`
    setTrackingId(generatedTracking)
    setEmailSentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    setOrderSuccess(true)
  }

  const ECOPASS_FEATURES = [
    {
      title: 'One Card for 900+ Chargers',
      desc: 'No more juggling 12 different CPO apps. Tap to initiate charging at MPPKVVCL, Tata Power, Jio-bp, Fortum, and Statiq stations.',
      icon: Layers,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200'
    },
    {
      title: 'Works With Zero Mobile Signal',
      desc: 'Built-in encrypted cryptographic chip authenticates instantly in basement parking lots and remote highway cellular dead zones.',
      icon: WifiOff,
      color: 'text-blue-600 bg-blue-50 border-blue-200'
    },
    {
      title: '15% Solar Hour Green Discount',
      desc: 'Charge during daytime solar surplus hours (11 AM - 3 PM) and receive automated real-time tariff subsidies credited instantly.',
      icon: Zap,
      color: 'text-amber-600 bg-amber-50 border-amber-200'
    },
    {
      title: 'Unified GST Invoicing',
      desc: 'Every charging swipe generates a compliant digital GST tax invoice automatically emailed to you for fleet accounting and tax credits.',
      icon: ShieldCheck,
      color: 'text-purple-600 bg-purple-50 border-purple-200'
    }
  ]

  const CARD_SPECS = [
    { label: 'Technology', value: 'High-Frequency 13.56 MHz RFID + NFC Type 2' },
    { label: 'Form Factor', value: 'ISO/IEC 7810 CR80 (Matte Polycarbonate)' },
    { label: 'Protocol Support', value: 'OCPP 1.6J, OCPP 2.0.1 & OCPI 2.2 Roaming' },
    { label: 'Durability', value: 'IP68 Waterproof, Scratch & UV Resistant' },
    { label: 'Hardware Security', value: 'AES-128 Cryptographic Key Derivation' },
    { label: 'Response Time', value: '< 250ms Instant Tap-to-Charge Handshake' }
  ]

  const EDITIONS = [
    {
      name: 'Ecopass Digital',
      badge: 'Free Forever',
      price: '₹0',
      period: 'lifetime free',
      desc: 'Instant virtual charging pass activated right on your smartphone inside the Driver Portal.',
      features: [
        'Instant smartphone QR tap-to-charge',
        'Access to 900+ verified EV charging stations',
        'Real-time slot reservation & live queue status',
        'UPI & NetBanking automated billing',
        'Basic email customer support'
      ],
      cta: 'View Role Portals',
      action: () => { window.location.href = '/#portals' },
      popular: false
    },
    {
      name: 'Ecopass Classic RFID',
      badge: 'Most Popular',
      price: '₹199',
      period: 'all-inclusive doorstep delivery',
      desc: 'Laser-engraved physical RFID smart card for instant 1-tap charging without needing your mobile phone.',
      features: [
        'Includes ₹100 preloaded charging credit',
        'Free doorstep delivery anywhere across India',
        'Works offline in low-network basements & highways',
        'Weatherproof IP68 matte finish durability',
        '15% daytime solar off-peak green discounts',
        '1-Year complimentary card hardware warranty'
      ],
      cta: 'Order Physical Card',
      action: () => setOrderModalOpen(true),
      popular: true
    },
    {
      name: 'Ecopass Fleet Pro',
      badge: 'For Commercial Fleets',
      price: '₹499',
      period: 'per vehicle / year',
      desc: 'Heavy-duty ruggedized RFID smart card + keyfob designed for commercial taxi fleets and logistics vans.',
      features: [
        'Dual RFID Smart Card + NFC Keyfob combo',
        'Consolidated monthly business GST tax filing',
        'Driver spend limits & geofenced charging',
        'Priority charging slot allocation at MPPKVVCL hubs',
        'Dedicated 24x7 fleet manager support hotline'
      ],
      cta: 'Order Fleet Edition',
      action: () => setOrderModalOpen(true),
      popular: false
    }
  ]

  const ECOPASS_FAQS = [
    {
      q: 'What is ChargeSense Pass (Ecopass)?',
      a: 'ChargeSense Pass (Ecopass) is India’s unified RFID & NFC smart charging card for electric vehicle owners. Built in partnership with MPPKVVCL and conforming to national smart grid standards, it enables seamless one-tap authentication and payment at over 900+ EV charging stations across Madhya Pradesh and India without needing dozens of different CPO mobile apps.'
    },
    {
      q: 'How do I apply for a ChargeSense Pass card?',
      a: 'You can order your physical RFID card directly on this page for ₹199 (which includes doorstep delivery and ₹100 preloaded charging balance). Once ordered, your card is dispatched within 24 hours and delivered across India within 3-5 business days. Your digital pass is available immediately in your Driver Portal.'
    },
    {
      q: 'What is the cost of electric car charging in India per kWh?',
      a: 'In Madhya Pradesh and across Indian states, public EV charging tariffs range between ₹4 - ₹7/kWh for subsidized off-peak green hours, and ₹12 - ₹18/kWh for peak DC fast-charging. ChargeSense Pass holders automatically receive a 15% green discount during daytime solar generation hours (11 AM to 3 PM).'
    },
    {
      q: 'What happens if the charging station has no cellular network?',
      a: 'This is the biggest advantage of Ecopass! While mobile apps fail in basement parking or highway dead zones, the physical Ecopass card uses an on-card cryptographically signed offline token that authenticates directly with the charger’s RFID reader in under 250 milliseconds.'
    },
    {
      q: 'What if my charging card is lost or stolen?',
      a: 'You can instantly freeze your card with one tap in your Driver Portal, or email support@chargesense.ai. We immediately blacklist the RFID chip identifier across all network chargers and dispatch a replacement card within 24 hours.'
    },
    {
      q: 'Which vehicles and charging networks are compatible?',
      a: 'Ecopass works with all electric four-wheelers and two-wheelers sold in India (Tata Curvv/Nexon EV, Mahindra BE 6e/XEV 9e, MG Windsor/ZS EV, BYD, Hyundai, Ather, Ola, TVS). It is compatible with chargers from MPPKVVCL, Tata Power EZ Charge, Jio-bp pulse, Fortum, Statiq, Zeon, and Ather Grid.'
    },
    {
      q: 'How long does it take to charge my EV with the pass?',
      a: 'With DC fast chargers (50kW to 150kW) supported by ChargeSense Pass, a typical EV battery charges from 10% to 80% in 25 to 45 minutes. For AC public destination wallboxes (7.4kW to 22kW), a typical top-up takes 3 to 6 hours.'
    }
  ]

  const PARTNER_NETWORKS = [
    { name: 'MPPKVVCL Smart Grid', desc: 'Indore & MP State Utility Plazas' },
    { name: 'Tata Power EZ Charge', desc: 'National Highway Super Plazas' },
    { name: 'Jio-bp Pulse', desc: 'High-Speed Fuel Outlet Hubs' },
    { name: 'Fortum Charge & Drive', desc: 'City Center Destination Plazas' },
    { name: 'Statiq Intercity Grid', desc: 'Cross-State Corridor Plazas' },
    { name: 'Ather Grid', desc: 'Two-Wheeler Fast Plazas' }
  ]

  return (
    <div className="min-h-screen bg-white text-slate-900 pb-24 font-sans">
      
      {/* ── 1. ECOPASS HERO SECTION ── */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/50 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Hero Column */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                Ecopass • Electric Vehicle Charge Card India
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight font-space">
                One Card. <span className="text-emerald-600">Every EV Station.</span> Zero Friction.
              </h1>

              <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl">
                Access India’s best electric vehicle fast-charging points with the <strong>ChargeSense Ecopass</strong>. 
                Tap and charge your EV instantly without downloading dozens of apps or worrying about spotty highway mobile connectivity.
              </p>

              {/* Key Bullet Points */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {[
                  'Access to 900+ EV charging stations in India',
                  'Instant RFID tap & charge in offline spots',
                  'Compatible with Tata, Mahindra, MG & 2-Wheelers',
                  'Automatic 15% green off-peak solar savings',
                  'Consolidated monthly GST tax invoices',
                  'Doorstep delivery anywhere across India'
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-4">
                <button
                  onClick={() => setOrderModalOpen(true)}
                  className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/30 transition-all flex items-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Order RFID Card (₹199)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#pricing"
                  className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm border border-slate-300 transition-all flex items-center gap-2"
                >
                  <span>Compare Card Editions</span>
                  <ArrowDown className="w-4 h-4 text-slate-500" />
                </a>
              </div>

              <div className="text-xs text-slate-500 font-medium flex items-center gap-2">
                <Truck className="w-4 h-4 text-emerald-600" />
                <span>Delivered to your doorstep across India in 3-5 business days • Free digital pass included</span>
              </div>
            </div>

            {/* Right: Holographic RFID Card Showcase */}
            <div className="lg:col-span-5 space-y-4">
              
              {/* Type Switcher */}
              <div className="flex items-center justify-center p-1 bg-slate-100 rounded-2xl border border-slate-200">
                <button
                  onClick={() => setSelectedCardType('physical')}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    selectedCardType === 'physical'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Physical RFID Card</span>
                </button>
                <button
                  onClick={() => setSelectedCardType('digital')}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    selectedCardType === 'digital'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5 text-purple-600" />
                  <span>Digital App Pass</span>
                </button>
              </div>

              {/* Visual Card Display */}
              {selectedCardType === 'physical' ? (
                <div className="relative h-64 sm:h-72 w-full rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 border border-emerald-400/40 shadow-2xl flex flex-col justify-between overflow-hidden text-white group">
                  <div className="absolute -right-16 -top-16 w-60 h-60 rounded-full bg-emerald-400/20 blur-3xl pointer-events-none group-hover:scale-125 transition-transform duration-500" />
                  <div className="absolute -left-16 -bottom-16 w-60 h-60 rounded-full bg-cyan-400/20 blur-3xl pointer-events-none" />

                  {/* Top Row */}
                  <div className="relative z-10 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center font-extrabold text-white">
                        <Zap className="w-5 h-5 fill-white" />
                      </div>
                      <div>
                        <div className="font-extrabold text-white tracking-wider text-base font-space">ChargeSense PASS</div>
                        <div className="text-[10px] text-emerald-200 uppercase tracking-widest font-bold">Universal EV Charge Card</div>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-black/40 text-emerald-300 border border-emerald-400/30 text-xs font-mono font-bold flex items-center gap-1.5 backdrop-blur">
                      <Sparkles className="w-3.5 h-3.5" />
                      ECOPASS CLASSIC
                    </span>
                  </div>

                  {/* Metallic Chip & Tap Sensor */}
                  <div className="relative z-10 flex items-center gap-4">
                    <div className="w-12 h-9 rounded-lg bg-gradient-to-br from-amber-200 via-amber-300 to-amber-500 border border-amber-600/60 shadow-inner flex items-center justify-center">
                      <div className="w-8 h-5 border border-amber-800/40 rounded-[3px] grid grid-cols-3 gap-0.5 p-0.5 opacity-80">
                        <div className="border border-amber-800/30 rounded-xs" />
                        <div className="border border-amber-800/30 rounded-xs" />
                        <div className="border border-amber-800/30 rounded-xs" />
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-emerald-200 font-mono text-xs font-bold tracking-wider">
                      <Radio className="w-4 h-4 animate-pulse text-emerald-300" />
                      <span>13.56 MHz RFID / NFC TAP-TO-CHARGE</span>
                    </div>
                  </div>

                  {/* Bottom Row */}
                  <div className="relative z-10 flex items-end justify-between">
                    <div>
                      <div className="text-[10px] text-emerald-200 uppercase tracking-wider font-bold">Card Standard</div>
                      <div className="text-sm font-mono font-bold text-white tracking-widest">
                        ISO/IEC 14443 Type A
                      </div>
                      <div className="text-[11px] text-emerald-100/90 mt-0.5 font-semibold">TATA • JIO-BP • MPPKVVCL COMPATIBLE</div>
                    </div>

                    <div className="text-right">
                      <div className="text-[10px] text-emerald-200 uppercase font-bold tracking-wider">Hardware Tech</div>
                      <div className="text-xs sm:text-sm font-extrabold text-white font-mono bg-black/30 px-2.5 py-1 rounded-lg border border-white/10">
                        AES-128 ENCRYPTED
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-64 sm:h-72 w-full rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-purple-700 via-indigo-800 to-slate-900 border border-purple-400/40 shadow-2xl flex flex-col justify-between text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-6 h-6 text-purple-300" />
                      <span className="font-bold text-base font-space">Digital In-App Pass</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-500/30 border border-purple-400/40 text-xs font-mono font-bold">
                      INSTANT ACTIVE
                    </span>
                  </div>

                  <div className="flex items-center justify-center py-2">
                    <div className="w-28 h-28 bg-white rounded-2xl p-2 flex items-center justify-center shadow-lg">
                      <QrCode className="w-24 h-24 text-slate-900" />
                    </div>
                  </div>

                  <div className="text-center space-y-1">
                    <div className="text-xs font-mono text-purple-200">Dynamic Rotating Token Protocol</div>
                    <div className="text-[11px] text-purple-300/80">Available automatically inside your EV Driver Portal</div>
                  </div>
                </div>
              )}

              {/* Hardware Highlights Strip */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm grid grid-cols-3 gap-2 text-center text-xs">
                <div className="border-r border-slate-100 pr-2">
                  <div className="font-extrabold text-slate-900 font-mono">100% Offline</div>
                  <div className="text-[10px] text-slate-500">Zero phone signal needed</div>
                </div>
                <div className="border-r border-slate-100 pr-2">
                  <div className="font-extrabold text-emerald-600 font-mono">IP68 Rated</div>
                  <div className="text-[10px] text-slate-500">Waterproof & rugged</div>
                </div>
                <div>
                  <div className="font-extrabold text-purple-600 font-mono">₹100 Preloaded</div>
                  <div className="text-[10px] text-slate-500">Included on delivery</div>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* ── 2. CARD SPECIFICATIONS & TECHNOLOGY ── */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider">
            Technical Architecture
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-space">
            Engineered for Reliability Across India
          </h2>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
            Standardized across Indian Ministry of Power and CEA charging protocols to guarantee compatibility at public and private hubs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CARD_SPECS.map((spec, idx) => (
            <div key={idx} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-emerald-400 transition-all space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{spec.label}</span>
              <h4 className="text-base font-bold text-slate-900 font-space">{spec.value}</h4>
            </div>
          ))}
        </div>
      </section>

      {/* ── 3. FOUR-STEP WORKFLOW (ECOGEARS EXACT) ── */}
      <section className="bg-slate-50/80 border-y border-slate-200 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-3 mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider">
              Step-by-Step Experience
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-space">
              How Ecopass Works ?
            </h2>
            <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
              Effortless EV charging in 4 simple steps at all supported Indian highway and city charging plazas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Scan & Locate',
                desc: 'Locate nearby chargers with live stall availability using the interactive map or scanning the back of your card.',
                icon: QrCode,
                color: 'text-blue-600 bg-blue-50 border-blue-200'
              },
              {
                step: '02',
                title: 'Plug In Cable',
                desc: 'Plug the charging gun (CCS2, Type 2, or GB/T) securely into your electric vehicle charging port.',
                icon: BatteryCharging,
                color: 'text-emerald-600 bg-emerald-50 border-emerald-200'
              },
              {
                step: '03',
                title: 'Tap & Charge',
                desc: 'Tap your ChargeSense Pass on the charger’s RFID reader. Charging begins in under 250ms and the gun locks safely.',
                icon: CreditCard,
                color: 'text-purple-600 bg-purple-50 border-purple-200'
              },
              {
                step: '04',
                title: 'Tap to Finish',
                desc: 'Tap again to stop session, release cable, and receive an automated GST tax invoice with solar discounts applied.',
                icon: CheckCircle2,
                color: 'text-amber-600 bg-amber-50 border-amber-200'
              }
            ].map((item, idx) => (
              <div key={idx} className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow space-y-4">
                <div className="flex items-center justify-between">
                  <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${item.color}`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <span className="text-3xl font-extrabold text-slate-200 font-mono">{item.step}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-space">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. WHY EV OWNERS NEED ECOPASS ── */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
            Key Advantages
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-space">
            Why Every EV Driver in India Needs Ecopass
          </h2>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
            Built to solve real daily frustrations experienced by Indian electric car and scooter drivers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ECOPASS_FEATURES.map((feat, idx) => (
            <div key={idx} className="p-7 rounded-3xl bg-white border border-slate-200 shadow-sm flex items-start gap-4">
              <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center flex-shrink-0 ${feat.color}`}>
                <feat.icon className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-slate-900 font-space">{feat.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── 5. CARD EDITIONS & PRICING TABLE ── */}
      <section id="pricing" className="bg-slate-50 border-y border-slate-200 py-16 px-4 sm:px-6 lg:px-8 scroll-mt-16">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-3 mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider">
              Card Editions & Pricing
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-space">
              Choose the Right Pass for Your Needs
            </h2>
            <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
              Transparent pricing with no recurring monthly memberships or hidden processing surcharges.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {EDITIONS.map((plan, idx) => (
              <div
                key={idx}
                className={`rounded-3xl p-8 flex flex-col justify-between transition-all relative ${
                  plan.popular
                    ? 'bg-white border-2 border-emerald-500 shadow-xl shadow-emerald-500/10'
                    : 'bg-white border border-slate-200 shadow-sm hover:shadow-md'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-emerald-600 text-white text-xs font-extrabold uppercase tracking-wider shadow-sm">
                    {plan.badge}
                  </div>
                )}

                <div className="space-y-4">
                  {!plan.popular && (
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{plan.badge}</span>
                  )}
                  <h3 className="text-xl font-bold text-slate-900 font-space">{plan.name}</h3>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold text-slate-900 font-mono">{plan.price}</span>
                    <span className="text-xs text-slate-500">{plan.period}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{plan.desc}</p>

                  <ul className="space-y-2.5 pt-4 border-t border-slate-100 text-xs text-slate-700">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={plan.action}
                  className={`mt-8 w-full py-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                    plan.popular
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                  }`}
                >
                  <span>{plan.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 6. CHARGING COST & TARIFF GUIDE IN INDIA ── */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
              Transparent Utility Tariffs
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-space">
              Electric Car Charging Cost in India
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Charging costs at public EV plazas depend on charging speed (AC vs DC fast) and grid time-of-day. 
              Through open protocol integration, ChargeSense Pass passes wholesale MPPKVVCL green grid tariffs directly to EV owners without convenience markups.
            </p>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Subsidized Daytime Green Solar (11 AM - 3 PM):</span>
                <span className="text-sm font-extrabold text-emerald-600 font-mono">₹4.50 - ₹6.00 / kWh</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Standard Public AC Slow Charging:</span>
                <span className="text-sm font-extrabold text-blue-600 font-mono">₹10.00 - ₹12.50 / kWh</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Highway High-Power DC (60kW - 150kW):</span>
                <span className="text-sm font-extrabold text-purple-600 font-mono">₹16.00 - ₹21.00 / kWh</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Zero hidden platform surcharges • 100% transparent kWh metering</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-bold text-slate-900 font-space">Supported Charging Networks</h3>
                <p className="text-xs text-slate-500">Universal roaming enabled across national and regional operators</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PARTNER_NETWORKS.map((partner, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-slate-900">{partner.name}</div>
                      <div className="text-[11px] text-slate-500">{partner.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Supports CCS-2, Type 2 AC, CHAdeMO & Bharat AC001 connectors.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 7. ORDER CTA STRIP ── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-8 sm:p-12 shadow-xl relative overflow-hidden">
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8 space-y-3">
              <span className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider backdrop-blur">
                Doorstep Delivery Across India
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-space">
                Order Your ChargeSense Pass Today
              </h2>
              <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed max-w-xl">
                Get your laser-engraved RFID Smart Pass delivered to your address in 3-5 days. Comes with ₹100 preloaded charging balance and zero annual fee.
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-emerald-200 font-semibold pt-1">
                <span className="flex items-center gap-1.5"><Truck className="w-4 h-4" /> Free Shipping</span>
                <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4" /> 1-Year Hardware Warranty</span>
                <span className="flex items-center gap-1.5"><Zap className="w-4 h-4" /> Instant Digital Pass</span>
              </div>
            </div>

            <div className="md:col-span-4 text-center md:text-right space-y-3">
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-white">₹199</div>
              <div className="text-xs text-emerald-200">All-Inclusive (Taxes & Shipping)</div>
              <button
                onClick={() => setOrderModalOpen(true)}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-xs sm:text-sm shadow-lg transition-all"
              >
                Order Card Now &gt;
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── 8. FREQUENTLY ASKED QUESTIONS (ECOGEARS EXACT) ── */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center space-y-3 mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider">
            Got Questions?
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-space">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm">
            Everything you need to know about India’s unified electric vehicle charging card.
          </p>
        </div>

        <div className="space-y-3.5">
          {ECOPASS_FAQS.map((faq, idx) => {
            const isOpen = activeFaq === idx
            return (
              <div
                key={idx}
                className="border border-slate-200 rounded-2xl bg-white overflow-hidden shadow-xs transition-all"
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-5 text-left text-sm sm:text-base font-bold text-slate-900 hover:text-emerald-600 transition-colors"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    {faq.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Support Callout */}
        <div className="mt-12 p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
          <div className="text-sm font-bold text-slate-900">Need fleet passes or host an Ecocharger charging station?</div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600 font-semibold">
            <span className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-emerald-600" /> support@chargesense.ai</span>
            <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-emerald-600" /> MPPKVVCL Smart Grid Command, Indore</span>
            <Link to="/partner" className="text-emerald-700 hover:underline font-bold">Install EV Charger &gt;</Link>
          </div>
        </div>
      </section>

      {/* ── 9. ORDER MODAL ── */}
      {orderModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => { setOrderModalOpen(false); setOrderSuccess(false) }}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>

            {orderSuccess ? (
              <div className="py-3 space-y-4 text-left">
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 font-space">
                    Thanks for Trusting on Us!
                  </h3>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                    <Mail className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Official Dispatch Email Sent to {orderForm.email}</span>
                  </div>
                </div>

                {/* Simulated Official Gmail Envelope */}
                <div className="rounded-2xl bg-slate-900 text-white p-5 border border-slate-800 space-y-3 shadow-lg">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 text-xs text-slate-400">
                    <div>
                      <span className="font-bold text-slate-300">From:</span> dispatch@chargesense.mp.gov.in
                    </div>
                    <span className="text-[11px] font-mono">{emailSentTime || 'Just now'}</span>
                  </div>
                  <div className="text-xs">
                    <span className="font-bold text-slate-300">To:</span> <span className="text-emerald-400 font-semibold">{orderForm.email}</span>
                  </div>
                  <div className="text-xs font-bold text-white">
                    Subject: Welcome to ChargeSense EcoPass — RFID Smart Card Dispatched &amp; Perks Overview
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-[11px] space-y-3 leading-relaxed text-slate-300">
                    <p>
                      Dear <strong className="text-white">{orderForm.name || 'EV Driver'}</strong>,
                    </p>
                    <p>
                      <strong>Thanks for trusting on us!</strong> Welcome to the ChargeSense AI &amp; MPPKVVCL Smart Mobility Network. Your order for the <strong>Ecopass Classic RFID Smart Card</strong> has been received and processed for immediate dispatch.
                    </p>

                    <div className="space-y-1.5 pt-1 border-t border-slate-700/60">
                      <div className="font-bold text-emerald-400 text-xs flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" /> Exclusive Card Perks &amp; Privileges:
                      </div>
                      <ul className="space-y-1 pl-1 text-[10.5px]">
                        <li>• <strong className="text-white">15% Green Solar Discount:</strong> Automatic ToD tariff rebates when you plug in between 11:00 AM – 03:00 PM.</li>
                        <li>• <strong className="text-white">Offline Tap-and-Charge:</strong> High-security encrypted RFID chip authenticates in &lt;250ms without cellular signal.</li>
                        <li>• <strong className="text-white">900+ Station Interoperability:</strong> Single card works seamlessly at MPPKVVCL, Tata Power, Jio-bp, Fortum, Statiq, and Ather.</li>
                        <li>• <strong className="text-white">₹100 Preloaded Balance:</strong> Arrives ready-to-use with instant wallet credit.</li>
                        <li>• <strong className="text-white">Automated GST Invoices:</strong> Monthly computer-generated tax receipts sent automatically.</li>
                      </ul>
                    </div>

                    <div className="space-y-1.5 pt-1 border-t border-slate-700/60">
                      <div className="font-bold text-cyan-400 text-xs flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5" /> Doorstep Delivery &amp; Tracking:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10.5px]">
                        <div>Courier: <strong className="text-white">Blue Dart Express</strong></div>
                        <div>AWB Tracking: <strong className="text-emerald-400 font-mono">{trackingId}</strong></div>
                        <div className="sm:col-span-2">Address: <strong className="text-white">{orderForm.address}, {orderForm.city} ({orderForm.pincode})</strong></div>
                        <div className="sm:col-span-2">Estimated Delivery: <strong className="text-white">3 to 5 Business Days</strong></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Email Client Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <a
                    href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(orderForm.email)}&su=${encodeURIComponent('Welcome to ChargeSense EcoPass — RFID Card Dispatched & Perks')}&body=${encodeURIComponent(`Dear ${orderForm.name},\n\nThanks for trusting on us! Your ChargeSense EcoPass RFID Card has been dispatched.\n\nTracking ID: ${trackingId}\nCourier: Blue Dart Express\nEstimated Delivery: 3-5 business days\nDelivery Address: ${orderForm.address}, ${orderForm.city} (${orderForm.pincode})\n\nCard Perks:\n- 15% Daytime Green Solar Discount\n- Offline RFID Tap-and-Charge (<250ms)\n- 900+ Multi-network interoperability\n- Preloaded ₹100 charging balance\n- Automated GST Tax Invoices\n\nChargeSense AI & MPPKVVCL Team`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <Mail className="w-4 h-4 text-emerald-400" />
                    <span>Open in Gmail</span>
                  </a>
                  <button
                    onClick={() => { setOrderModalOpen(false); setOrderSuccess(false) }}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all text-center"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 font-space">Order ChargeSense Pass</h3>
                </div>
                <p className="text-xs text-slate-500 mb-6">
                  Doorstep RFID card delivery + Instant digital pass activation (₹199 all-inclusive).
                </p>

                <form onSubmit={handleOrderSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Full Name</label>
                      <input
                        required
                        type="text"
                        value={orderForm.name}
                        onChange={(e) => setOrderForm({ ...orderForm, name: e.target.value })}
                        placeholder="e.g. Rahul Verma"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Mobile Number</label>
                      <input
                        required
                        type="tel"
                        value={orderForm.phone}
                        onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })}
                        placeholder="e.g. 9876543210"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Email Address</label>
                    <input
                      required
                      type="email"
                      value={orderForm.email}
                      onChange={(e) => setOrderForm({ ...orderForm, email: e.target.value })}
                      placeholder="e.g. rahul@example.com"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Delivery Address</label>
                    <input
                      required
                      type="text"
                      value={orderForm.address}
                      onChange={(e) => setOrderForm({ ...orderForm, address: e.target.value })}
                      placeholder="Street address, Apartment / House No."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">City</label>
                      <input
                        required
                        type="text"
                        value={orderForm.city}
                        onChange={(e) => setOrderForm({ ...orderForm, city: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Pincode</label>
                      <input
                        required
                        type="text"
                        value={orderForm.pincode}
                        onChange={(e) => setOrderForm({ ...orderForm, pincode: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">EV Make & Model</label>
                    <select
                      value={orderForm.vehicleModel}
                      onChange={(e) => setOrderForm({ ...orderForm, vehicleModel: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500 bg-white"
                    >
                      <option>Tata Nexon EV / Curvv EV</option>
                      <option>Mahindra BE 6e / XEV 9e</option>
                      <option>MG Windsor EV / ZS EV</option>
                      <option>BYD Seal / Atto 3</option>
                      <option>Ather 450X / Apex / Rizta</option>
                      <option>Ola S1 Pro / Air</option>
                      <option>TVS iQube / Ultraviolette F77</option>
                      <option>Other Indian EV</option>
                    </select>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">Total Payable Amount:</span>
                    <span className="text-base font-extrabold text-slate-900 font-mono">₹199</span>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-md"
                  >
                    Confirm & Pay ₹199 via UPI / Card
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  )
}
