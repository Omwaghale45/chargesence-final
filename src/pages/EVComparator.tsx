import React, { useState, useMemo } from 'react'
import {
  Zap, ArrowLeftRight, Trophy, X, Plus, Check, IndianRupee, 
  Battery, Clock, Sparkles, ShieldCheck, Gauge, CheckCircle2, 
  Search, ArrowRight, Star, SunDim, Wind, Mountain, Snowflake, Navigation, AlertTriangle
} from 'lucide-react'
import { Link } from 'react-router-dom'

interface EV {
  id: string
  brand: string
  model: string
  type: 'Car' | 'Scooter' | 'Bike'
  image: string
  priceMin: number
  priceMax: number
  range: number // km
  battery: number // kWh
  chemistry: 'LFP (Lithium Iron Phosphate)' | 'LFP Blade Battery' | 'NMC (Nickel Manganese)' | 'Solid-State Ready'
  chargeTime: { ac: string; dc: string }
  dcMaxKw: number
  connector: string[]
  motor: number // kW
  topSpeed: number // km/h
  acceleration: string // 0-100 or 0-40 km/h
  bootSpace?: number // Liters
  runningCostPer100Km: number // ₹
  warranty: string
  rating: number
  color: string
  highlights: string[]
}

const evList: EV[] = [
  {
    id: 'tata-curvv-ev',
    brand: 'Tata Motors',
    model: 'Curvv EV 55',
    type: 'Car',
    image: '/images/ev/curvv-ev.png',
    priceMin: 17.49,
    priceMax: 21.99,
    range: 502,
    battery: 55,
    chemistry: 'LFP (Lithium Iron Phosphate)',
    chargeTime: { ac: '7.5h (7.2kW)', dc: '40 min (10-80%)' },
    dcMaxKw: 70,
    connector: ['CCS2', 'Type-2'],
    motor: 123,
    topSpeed: 160,
    acceleration: '8.6s (0-100 km/h)',
    bootSpace: 500,
    runningCostPer100Km: 120,
    warranty: '8 yr / 1,60,000 km',
    rating: 4.9,
    color: '#059669',
    highlights: ['Acti.ev Platform', 'V2L & V2V bidirectional charging', 'Dual 12.3" Cinematic Screens', 'Paddle Shifters Regen']
  },
  {
    id: 'tata-punch-ev',
    brand: 'Tata Motors',
    model: 'Punch EV Long Range',
    type: 'Car',
    image: '/images/ev/punch-ev.png',
    priceMin: 10.99,
    priceMax: 15.49,
    range: 421,
    battery: 35,
    chemistry: 'LFP (Lithium Iron Phosphate)',
    chargeTime: { ac: '5h (7.2kW)', dc: '56 min (10-80%)' },
    dcMaxKw: 50,
    connector: ['CCS2', 'Type-2'],
    motor: 90,
    topSpeed: 140,
    acceleration: '9.5s (0-100 km/h)',
    bootSpace: 366,
    runningCostPer100Km: 115,
    warranty: '8 yr / 1,60,000 km',
    rating: 4.8,
    color: '#0891B2',
    highlights: ['Acti.ev Sub-compact Architecture', 'Electronic Parking Brake + Auto Hold', '10.25" Arcade.ev Display', 'Frunk + 360° Camera']
  },
  {
    id: 'tata-nexon-ev',
    brand: 'Tata Motors',
    model: 'Nexon EV Long Range',
    type: 'Car',
    image: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=600&auto=format&fit=crop&q=80',
    priceMin: 14.49,
    priceMax: 19.49,
    range: 465,
    battery: 45,
    chemistry: 'LFP (Lithium Iron Phosphate)',
    chargeTime: { ac: '6h (7.2kW)', dc: '45 min (10-80%)' },
    dcMaxKw: 50,
    connector: ['CCS2', 'Type-2'],
    motor: 106,
    topSpeed: 150,
    acceleration: '8.9s (0-100 km/h)',
    bootSpace: 350,
    runningCostPer100Km: 125,
    warranty: '8 yr / 1,60,000 km',
    rating: 4.7,
    color: '#0891B2',
    highlights: ['Arcade.ev App Store', 'JBL 9-Speaker Audio', 'Auto-dimming IRVM', 'Smart Digital Shifter']
  },
  {
    id: 'mg-windsor-ev',
    brand: 'MG Motor',
    model: 'Windsor EV (BaaS)',
    type: 'Car',
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&auto=format&fit=crop&q=80',
    priceMin: 9.99,
    priceMax: 15.49,
    range: 331,
    battery: 38,
    chemistry: 'LFP (Lithium Iron Phosphate)',
    chargeTime: { ac: '6.5h (3.3kW)', dc: '40 min (10-80%)' },
    dcMaxKw: 50,
    connector: ['CCS2', 'Type-2'],
    motor: 100,
    topSpeed: 140,
    acceleration: '9.4s (0-100 km/h)',
    bootSpace: 604,
    runningCostPer100Km: 110,
    warranty: 'Lifetime Battery Warranty (1st Owner)',
    rating: 4.6,
    color: '#7C3AED',
    highlights: ['135° Aero Lounge Seats', '15.6" GrandView Display', 'Battery-as-a-Service (₹3.5/km)', 'Glass Rooftop']
  },
  {
    id: 'mahindra-be6e',
    brand: 'Mahindra',
    model: 'BE 6e Electric SUV',
    type: 'Car',
    image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=600&auto=format&fit=crop&q=80',
    priceMin: 18.90,
    priceMax: 26.90,
    range: 550,
    battery: 59,
    chemistry: 'LFP Blade Battery',
    chargeTime: { ac: '6.5h (11kW)', dc: '20 min (10-80%)' },
    dcMaxKw: 175,
    connector: ['CCS2', 'Type-2'],
    motor: 170,
    topSpeed: 180,
    acceleration: '6.7s (0-100 km/h)',
    bootSpace: 455,
    runningCostPer100Km: 130,
    warranty: '8 yr / 1,60,000 km',
    rating: 4.8,
    color: '#2563EB',
    highlights: ['INGLO Platform', '175 kW Ultra-Fast DC', 'Level 2+ ADAS', 'Semi-Active Suspension']
  },
  {
    id: 'mahindra-xev9e',
    brand: 'Mahindra',
    model: 'XEV 9e Flagship Coupe',
    type: 'Car',
    image: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=600&auto=format&fit=crop&q=80',
    priceMin: 21.90,
    priceMax: 29.50,
    range: 650,
    battery: 79,
    chemistry: 'LFP Blade Battery',
    chargeTime: { ac: '8h (11kW)', dc: '20 min (10-80%)' },
    dcMaxKw: 175,
    connector: ['CCS2', 'Type-2'],
    motor: 210,
    topSpeed: 200,
    acceleration: '6.5s (0-100 km/h)',
    bootSpace: 663,
    runningCostPer100Km: 140,
    warranty: '8 yr / 2,00,000 km',
    rating: 4.9,
    color: '#DC2626',
    highlights: ['Triple Screen Panoramic Cockpit', '16 Harman Kardon Speakers', '175 kW Ultra Fast Charging', 'Matrix LED']
  },
  {
    id: 'byd-seal',
    brand: 'BYD',
    model: 'Seal Performance AWD',
    type: 'Car',
    image: 'https://images.unsplash.com/photo-1617531653332-bd46c16f4d68?w=600&auto=format&fit=crop&q=80',
    priceMin: 41.00,
    priceMax: 53.00,
    range: 650,
    battery: 82.5,
    chemistry: 'LFP Blade Battery',
    chargeTime: { ac: '8h (11kW)', dc: '37 min (10-80%)' },
    dcMaxKw: 150,
    connector: ['CCS2', 'Type-2'],
    motor: 390,
    topSpeed: 180,
    acceleration: '3.8s (0-100 km/h)',
    bootSpace: 400,
    runningCostPer100Km: 145,
    warranty: '8 yr / 1,60,000 km',
    rating: 4.9,
    color: '#0284C7',
    highlights: ['Cell-to-Body (CTB) Tech', 'Rotating 15.6" Infotainment', 'iTAC Torque Control', 'Head-Up Display']
  },
  {
    id: 'ather-450-apex',
    brand: 'Ather Energy',
    model: '450 Apex Flagship',
    type: 'Scooter',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&auto=format&fit=crop&q=80',
    priceMin: 1.89,
    priceMax: 1.89,
    range: 157,
    battery: 3.7,
    chemistry: 'NMC (Nickel Manganese)',
    chargeTime: { ac: '5.5h (Home)', dc: '1.5 km/min (Grid)' },
    dcMaxKw: 7.4,
    connector: ['Ather Grid Port'],
    motor: 7.0,
    topSpeed: 100,
    acceleration: '2.9s (0-40 km/h)',
    bootSpace: 22,
    runningCostPer100Km: 28,
    warranty: '5 yr / 60,000 km',
    rating: 4.8,
    color: '#059669',
    highlights: ['Warp+ Mode', 'Magic Twist Regen Throttle', 'Indium Blue Transparent Body', 'Google Maps Dash']
  },
  {
    id: 'ola-s1-pro',
    brand: 'Ola Electric',
    model: 'S1 Pro Gen 3',
    type: 'Scooter',
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=600&auto=format&fit=crop&q=80',
    priceMin: 1.34,
    priceMax: 1.54,
    range: 250,
    battery: 4.2,
    chemistry: 'NMC (Nickel Manganese)',
    chargeTime: { ac: '6.5h (Home)', dc: '75 km in 15 min' },
    dcMaxKw: 7.4,
    connector: ['Ola Hypercharger'],
    motor: 11.0,
    topSpeed: 120,
    acceleration: '2.1s (0-40 km/h)',
    bootSpace: 34,
    runningCostPer100Km: 25,
    warranty: '8 yr / 80,000 km',
    rating: 4.5,
    color: '#D97706',
    highlights: ['MoveOS 6.0 AI', 'Party Mode & Speakers', 'Cruise Control', 'Proximity Lock/Unlock']
  }
]

type Slot = EV | null

const specs = [
  { key: 'priceMin', label: 'Starting Price', unit: '₹ Lakh', higher: false },
  { key: 'range', label: 'Certified Range', unit: 'km', higher: true },
  { key: 'battery', label: 'Battery Capacity', unit: 'kWh', higher: true },
  { key: 'dcMaxKw', label: 'Max DC Charge Speed', unit: 'kW', higher: true },
  { key: 'motor', label: 'Peak Motor Output', unit: 'kW', higher: true },
  { key: 'topSpeed', label: 'Top Speed', unit: 'km/h', higher: true },
  { key: 'runningCostPer100Km', label: 'Running Cost / 100km', unit: '₹', higher: false },
  { key: 'rating', label: 'User Rating', unit: '/5', higher: true },
]

export default function EVComparator() {
  const [slots, setSlots] = useState<[Slot, Slot, Slot]>([evList[0], evList[1], evList[2]])
  const [picking, setPicking] = useState<0 | 1 | 2 | null>(null)
  const [search, setSearch] = useState('')
  const [selectedType, setSelectedType] = useState<'All' | 'Car' | 'Scooter'>('All')

  // Real-World Indian Road Conditions Simulation State
  const [ambientTemp, setAmbientTemp] = useState<25 | 35 | 42>(42) // 42°C MP summer peak
  const [speedStyle, setSpeedStyle] = useState<'city' | 'highway' | 'express'>('highway')
  const [acMode, setAcMode] = useState<'off' | 'eco' | 'chill'>('eco')
  const [terrain, setTerrain] = useState<'plains' | 'rolling' | 'ghat'>('rolling')

  const calculateRealWorld = (ev: EV) => {
    // Temperature Factor (Battery Thermal Management + AC load)
    const tempFactor = ambientTemp === 25 ? 1.0 : ambientTemp === 35 ? 0.93 : 0.86
    // Speed / Aero Drag Factor
    const speedFactor = speedStyle === 'city' ? 1.05 : speedStyle === 'highway' ? 0.84 : 0.74
    // AC Cabin Climate Factor
    const acFactor = acMode === 'off' ? 1.0 : acMode === 'eco' ? 0.94 : 0.88
    // Terrain / Elevation Factor
    const terrainFactor = terrain === 'plains' ? 1.0 : terrain === 'rolling' ? 0.94 : 0.87

    const totalMultiplier = tempFactor * speedFactor * acFactor * terrainFactor
    const realRange = Math.round(ev.range * totalMultiplier)
    const penaltyPercent = Math.round((1 - realRange / ev.range) * 100)
    const realWhPerKm = Math.round((ev.battery * 1000) / realRange)
    const costPerKm = ((realWhPerKm / 1000) * 6.5).toFixed(2)

    return { realRange, penaltyPercent, realWhPerKm, costPerKm }
  }

  const addEV = (ev: EV, slotIdx: 0 | 1 | 2) => {
    const next: [Slot, Slot, Slot] = [...slots] as [Slot, Slot, Slot]
    next[slotIdx] = ev
    setSlots(next)
    setPicking(null)
    setSearch('')
  }

  const removeEV = (idx: 0 | 1 | 2) => {
    const next: [Slot, Slot, Slot] = [...slots] as [Slot, Slot, Slot]
    next[idx] = null
    setSlots(next)
  }

  const getWinner = (specKey: string) => {
    const vals = slots.map(s => s ? (s as any)[specKey] as number : null)
    const spec = specs.find(s => s.key === specKey)!
    const validVals = vals.filter(v => v !== null) as number[]
    if (validVals.length < 2) return -1
    const best = spec.higher ? Math.max(...validVals) : Math.min(...validVals)
    return vals.indexOf(best)
  }

  const available = evList.filter(ev =>
    !slots.some(s => s?.id === ev.id) &&
    (selectedType === 'All' || ev.type === selectedType) &&
    `${ev.brand} ${ev.model}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-white text-slate-900 pb-24 font-sans">
      
      {/* ── 1. HEADER BANNER ── */}
      <div className="border-b border-slate-200 bg-slate-50/70 py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-4">
            <ArrowLeftRight className="w-4 h-4 text-emerald-600" />
            ChargeSense EV Comparator • All-India Electric Vehicle Benchmark
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight font-space">
            Side-by-Side <span className="text-emerald-600">EV Spec Comparator</span>
          </h1>

          <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-3xl mt-3">
            Compare up to 3 Indian electric cars or two-wheelers simultaneously. Evaluate real-world range, LFP battery chemistry, peak DC charging rates, and running economics.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-12">
        
        {/* ── 2. COMPARISON SLOTS ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {([0, 1, 2] as const).map(idx => {
            const ev = slots[idx]
            return (
              <div
                key={idx}
                className={`rounded-3xl border-2 transition-all duration-300 min-h-[300px] flex flex-col justify-between ${
                  ev
                    ? 'border-slate-200 bg-white p-6 shadow-sm hover:shadow-md'
                    : 'border-dashed border-slate-300 bg-slate-50 hover:border-emerald-500 hover:bg-emerald-50/30 p-6 cursor-pointer text-center justify-center items-center'
                }`}
                onClick={() => !ev && setPicking(idx)}
              >
                {ev ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                        Slot #{idx + 1} • {ev.type}
                      </span>
                      <button
                        onClick={(e) => { e.stopPropagation(); removeEV(idx) }}
                        className="p-1.5 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Remove vehicle"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div className="h-36 rounded-2xl overflow-hidden relative bg-slate-50 border border-slate-100">
                      <img 
                        src={ev.image} 
                        alt={ev.model} 
                        className="w-full h-full object-cover" 
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=600&auto=format&fit=crop&q=80'
                        }}
                      />
                      <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur text-white text-[10px] font-bold">
                        {ev.brand}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-900 font-space">{ev.model}</h3>
                      <div className="text-sm font-extrabold text-emerald-600 font-mono mt-0.5">
                        ₹{ev.priceMin}L - ₹{ev.priceMax}L (Ex-Showroom)
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Chemistry:</span>
                      <span className="font-bold text-slate-800">{ev.chemistry.split(' ')[0]}</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 py-8">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
                      <Plus size={26} />
                    </div>
                    <div className="text-sm font-bold text-slate-700">Add Vehicle to Slot #{idx + 1}</div>
                    <p className="text-xs text-slate-400 max-w-[200px] mx-auto">Click to select from Curvv, Nexon, Windsor, BE 6e, Seal & more</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* ── 2.5 REAL-WORLD INDIAN ROAD PHYSICS ENGINE (VS ARAI CLAIMS) ── */}
        <div className="rounded-3xl bg-white border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                ChargeSense AI Physics Engine
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-space">
                Real-World Indian Driving vs. Laboratory ARAI Claims
              </h3>
              <p className="text-slate-500 text-xs sm:text-sm mt-1 max-w-2xl">
                Existing aggregators rely blindly on theoretical lab numbers. Adjust temperature, highway speed drag, and AC load to reveal the true range in Madhya Pradesh conditions.
              </p>
            </div>

            <Link
              to="/route-planner"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm self-start lg:self-center"
            >
              <Navigation className="w-4 h-4" />
              <span>Simulate in Planner &gt;</span>
            </Link>
          </div>

          {/* Environmental Controls Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {/* 1. Ambient Temperature */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between text-slate-700 font-bold">
                <span className="flex items-center gap-1.5"><SunDim className="w-4 h-4 text-amber-500" /> Ambient Heat</span>
                <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 font-mono font-bold text-[11px]">{ambientTemp}°C</span>
              </div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/60 rounded-xl">
                {[
                  { label: '25°C Ideal', val: 25 },
                  { label: '35°C Mild', val: 35 },
                  { label: '42°C MP Peak', val: 42 }
                ].map(item => (
                  <button
                    key={item.val}
                    onClick={() => setAmbientTemp(item.val as any)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${ambientTemp === item.val ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Speed & Drag */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between text-slate-700 font-bold">
                <span className="flex items-center gap-1.5"><Wind className="w-4 h-4 text-cyan-600" /> Cruising Speed</span>
                <span className="text-cyan-800 bg-cyan-50 px-2 py-0.5 rounded-md border border-cyan-200 font-mono font-bold text-[11px]">{speedStyle === 'city' ? '40 km/h' : speedStyle === 'highway' ? '90 km/h' : '110 km/h'}</span>
              </div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/60 rounded-xl">
                {[
                  { label: 'City (40)', val: 'city' },
                  { label: 'Highway (90)', val: 'highway' },
                  { label: 'Express (110)', val: 'express' }
                ].map(item => (
                  <button
                    key={item.val}
                    onClick={() => setSpeedStyle(item.val as any)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${speedStyle === item.val ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Cabin AC Load */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between text-slate-700 font-bold">
                <span className="flex items-center gap-1.5"><Snowflake className="w-4 h-4 text-blue-500" /> Climate / AC</span>
                <span className="text-blue-800 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200 font-mono font-bold text-[11px]">{acMode === 'off' ? 'Off' : acMode === 'eco' ? 'Eco 24°C' : 'Chill 18°C'}</span>
              </div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/60 rounded-xl">
                {[
                  { label: 'AC Off', val: 'off' },
                  { label: 'Eco 24°C', val: 'eco' },
                  { label: 'Chill 18°C', val: 'chill' }
                ].map(item => (
                  <button
                    key={item.val}
                    onClick={() => setAcMode(item.val as any)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${acMode === item.val ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Terrain & Elevation */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between text-slate-700 font-bold">
                <span className="flex items-center gap-1.5"><Mountain className="w-4 h-4 text-purple-600" /> Terrain Grade</span>
                <span className="text-purple-800 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200 font-mono font-bold text-[11px]">{terrain === 'plains' ? 'Plains' : terrain === 'rolling' ? 'SH-18 Rolling' : 'Simrol Ghats'}</span>
              </div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/60 rounded-xl">
                {[
                  { label: 'Plains', val: 'plains' },
                  { label: 'Rolling', val: 'rolling' },
                  { label: 'Ghat Climb', val: 'ghat' }
                ].map(item => (
                  <button
                    key={item.val}
                    onClick={() => setTerrain(item.val as any)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${terrain === item.val ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Real-World Outputs for Selected Slots */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {([0, 1, 2] as const).map(idx => {
              const ev = slots[idx]
              if (!ev) {
                return (
                  <div key={idx} className="p-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 text-center text-slate-400 text-xs flex items-center justify-center min-h-[140px] font-medium">
                    Select vehicle in Slot #{idx + 1} to simulate
                  </div>
                )
              }
              const stats = calculateRealWorld(ev)
              return (
                <div key={idx} className="p-5 rounded-2xl bg-gradient-to-b from-white to-slate-50/80 border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 truncate max-w-[150px]">{ev.model}</span>
                    <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold">
                      -{stats.penaltyPercent}% Range Penalty
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                    <div>
                      <div className="text-[10px] text-slate-400 font-semibold uppercase">ARAI Lab Range</div>
                      <div className="text-base font-bold text-slate-400 line-through font-mono">{ev.range} km</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-emerald-800 font-bold uppercase">Real MP Range</div>
                      <div className="text-xl font-extrabold text-emerald-600 font-mono">{stats.realRange} km</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                    <div>
                      <span className="text-slate-500 font-medium">True Efficiency:</span>
                      <div className="font-bold text-slate-900 font-mono">{stats.realWhPerKm} Wh/km</div>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium">MP Running Cost:</span>
                      <div className="font-bold text-emerald-700 font-mono">₹{stats.costPerKm} / km</div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── 3. DETAILED SPEC COMPARISON TABLE (Website Emerald Theme) ── */}
        <div className="rounded-3xl bg-white border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-emerald-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold uppercase tracking-wider mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                Comparative Spec Matrix
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 font-space flex items-center gap-2">
                <Gauge className="w-5 h-5 text-emerald-600" />
                <span>Head-to-Head Technical Specifications</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Direct comparative benchmark of battery chemistry, DC charge curves, motor output, and pricing</p>
            </div>
            <span className="text-xs text-emerald-800 font-extrabold bg-emerald-50 px-3.5 py-1.5 rounded-xl border border-emerald-200/80 shadow-xs flex items-center gap-1.5 self-start sm:self-center">
              <span>(Best)</span> Best In Class Highlighted
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-900 text-white text-xs font-bold">
                  <th className="p-4 w-1/4 uppercase tracking-wider text-slate-300 text-[11px]">Specification</th>
                  {([0, 1, 2] as const).map(idx => {
                    const ev = slots[idx]
                    return (
                      <th key={idx} className="p-4 w-1/4 text-center">
                        {ev ? (
                          <div className="space-y-1">
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                              {ev.brand}
                            </span>
                            <div className="font-extrabold text-sm text-white font-space truncate">{ev.model}</div>
                            <div className="text-emerald-400 text-xs font-mono font-bold">₹{ev.priceMin}L+</div>
                          </div>
                        ) : (
                          <span className="text-slate-500 text-xs">Slot #{idx + 1} Empty</span>
                        )}
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                
                {/* Section Header: Pricing & Running Cost */}
                <tr className="bg-slate-50/90 border-t border-b border-slate-200/80">
                  <td colSpan={4} className="py-2.5 px-4 font-bold text-xs uppercase tracking-wider text-emerald-900 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                    Pricing & Economics
                  </td>
                </tr>

                {[
                  specs.find(s => s.key === 'priceMin'),
                  specs.find(s => s.key === 'runningCostPer100Km'),
                ].filter(Boolean).map(spec => {
                  if (!spec) return null
                  const winnerIdx = getWinner(spec.key)
                  return (
                    <tr key={spec.key} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4 font-bold text-slate-700">{spec.label}</td>
                      {([0, 1, 2] as const).map(idx => {
                        const ev = slots[idx]
                        if (!ev) return <td key={idx} className="p-4 text-center text-slate-300">-</td>
                        const val = (ev as any)[spec.key]
                        const isWinner = winnerIdx === idx
                        return (
                          <td key={idx} className={`p-4 text-center font-mono ${
                            isWinner ? 'bg-emerald-50/80 text-emerald-900 font-black border-x border-emerald-100/70' : 'text-slate-800 font-semibold'
                          }`}>
                            {val} {spec.unit}
                            {isWinner && <span className="ml-1.5 inline-block text-[10px] text-emerald-800 font-bold uppercase">(Best)</span>}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}

                {/* Section Header: Range & Battery */}
                <tr className="bg-slate-50/90 border-t border-b border-slate-200/80">
                  <td colSpan={4} className="py-2.5 px-4 font-bold text-xs uppercase tracking-wider text-emerald-900 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                    Battery, Range & Fast-Charging
                  </td>
                </tr>

                {[
                  specs.find(s => s.key === 'range'),
                  specs.find(s => s.key === 'battery'),
                  specs.find(s => s.key === 'dcMaxKw'),
                ].filter(Boolean).map(spec => {
                  if (!spec) return null
                  const winnerIdx = getWinner(spec.key)
                  return (
                    <tr key={spec.key} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4 font-bold text-slate-700">{spec.label}</td>
                      {([0, 1, 2] as const).map(idx => {
                        const ev = slots[idx]
                        if (!ev) return <td key={idx} className="p-4 text-center text-slate-300">-</td>
                        const val = (ev as any)[spec.key]
                        const isWinner = winnerIdx === idx
                        return (
                          <td key={idx} className={`p-4 text-center font-mono ${
                            isWinner ? 'bg-emerald-50/80 text-emerald-900 font-black border-x border-emerald-100/70' : 'text-slate-800 font-semibold'
                          }`}>
                            {val} {spec.unit}
                            {isWinner && <span className="ml-1.5 inline-block text-[10px] text-emerald-800 font-bold uppercase">(Best)</span>}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}

                {/* Battery Chemistry */}
                <tr className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-4 font-bold text-slate-700">Battery Chemistry</td>
                  {([0, 1, 2] as const).map(idx => {
                    const ev = slots[idx]
                    if (!ev) return <td key={idx} className="p-4 text-center text-slate-300">-</td>
                    return (
                      <td key={idx} className="p-4 text-center">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold border border-slate-200">
                          {ev.chemistry}
                        </span>
                      </td>
                    )
                  })}
                </tr>

                {/* DC Fast Charge Time */}
                <tr className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-4 font-bold text-slate-700">10-80% DC Fast Charge Time</td>
                  {([0, 1, 2] as const).map(idx => {
                    const ev = slots[idx]
                    if (!ev) return <td key={idx} className="p-4 text-center text-slate-300">-</td>
                    return <td key={idx} className="p-4 text-center font-bold text-emerald-700 font-mono">{ev.chargeTime.dc}</td>
                  })}
                </tr>

                {/* Section Header: Powertrain & Dynamics */}
                <tr className="bg-slate-50/90 border-t border-b border-slate-200/80">
                  <td colSpan={4} className="py-2.5 px-4 font-bold text-xs uppercase tracking-wider text-emerald-900 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                    Powertrain & Driving Dynamics
                  </td>
                </tr>

                {[
                  specs.find(s => s.key === 'motor'),
                  specs.find(s => s.key === 'topSpeed'),
                ].filter(Boolean).map(spec => {
                  if (!spec) return null
                  const winnerIdx = getWinner(spec.key)
                  return (
                    <tr key={spec.key} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4 font-bold text-slate-700">{spec.label}</td>
                      {([0, 1, 2] as const).map(idx => {
                        const ev = slots[idx]
                        if (!ev) return <td key={idx} className="p-4 text-center text-slate-300">-</td>
                        const val = (ev as any)[spec.key]
                        const isWinner = winnerIdx === idx
                        return (
                          <td key={idx} className={`p-4 text-center font-mono ${
                            isWinner ? 'bg-emerald-50/80 text-emerald-900 font-black border-x border-emerald-100/70' : 'text-slate-800 font-semibold'
                          }`}>
                            {val} {spec.unit}
                            {isWinner && <span className="ml-1.5 inline-block text-[10px] text-emerald-800 font-bold uppercase">(Best)</span>}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}

                {/* 0-100 Acceleration */}
                <tr className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-4 font-bold text-slate-700">Acceleration</td>
                  {([0, 1, 2] as const).map(idx => {
                    const ev = slots[idx]
                    if (!ev) return <td key={idx} className="p-4 text-center text-slate-300">-</td>
                    return <td key={idx} className="p-4 text-center font-bold text-slate-900 font-mono">{ev.acceleration}</td>
                  })}
                </tr>

                {/* Section Header: Reliability & Ratings */}
                <tr className="bg-slate-50/90 border-t border-b border-slate-200/80">
                  <td colSpan={4} className="py-2.5 px-4 font-bold text-xs uppercase tracking-wider text-emerald-900 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                    Warranty & User Satisfaction
                  </td>
                </tr>

                {/* Warranty */}
                <tr className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-4 font-bold text-slate-700">Battery & Vehicle Warranty</td>
                  {([0, 1, 2] as const).map(idx => {
                    const ev = slots[idx]
                    if (!ev) return <td key={idx} className="p-4 text-center text-slate-300">-</td>
                    return (
                      <td key={idx} className="p-4 text-center">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                          {ev.warranty}
                        </span>
                      </td>
                    )
                  })}
                </tr>

                {/* User Rating */}
                {(() => {
                  const ratingSpec = specs.find(s => s.key === 'rating')
                  if (!ratingSpec) return null
                  const winnerIdx = getWinner('rating')
                  return (
                    <tr className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4 font-bold text-slate-700">{ratingSpec.label}</td>
                      {([0, 1, 2] as const).map(idx => {
                        const ev = slots[idx]
                        if (!ev) return <td key={idx} className="p-4 text-center text-slate-300">-</td>
                        const isWinner = winnerIdx === idx
                        return (
                          <td key={idx} className={`p-4 text-center font-bold font-mono ${
                            isWinner ? 'bg-emerald-50/80 text-emerald-900 font-black border-x border-emerald-100/70' : 'text-slate-800'
                          }`}>
                            {ev.rating} / 5
                            {isWinner && <span className="ml-1.5 inline-block text-[10px] text-emerald-800 font-bold uppercase">(Best)</span>}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })()}

              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* ── 4. VEHICLE PICKER MODAL ── */}
      {picking !== null && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-200 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-xl font-bold text-slate-900 font-space">Select Vehicle for Slot #{picking + 1}</h3>
                <p className="text-xs text-slate-500">Pick an electric car or two-wheeler to add to comparison</p>
              </div>
              <button
                onClick={() => setPicking(null)}
                className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search & Type Filter */}
            <div className="py-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Tata, MG, Mahindra, BYD, Ather, Ola..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex gap-2">
                {(['All', 'Car', 'Scooter'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setSelectedType(t)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                      selectedType === t ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {t}s
                  </button>
                ))}
              </div>
            </div>

            {/* Available Vehicles List */}
            <div className="overflow-y-auto space-y-2 flex-1 pr-1">
              {available.map(ev => (
                <div
                  key={ev.id}
                  onClick={() => addEV(ev, picking)}
                  className="p-3 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <img 
                      src={ev.image} 
                      alt={ev.model} 
                      className="w-16 h-12 rounded-xl object-cover border border-slate-100 bg-slate-50 shrink-0" 
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=600&auto=format&fit=crop&q=80'
                      }}
                    />
                    <div>
                      <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                        {ev.brand} {ev.model}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {ev.range} km range • {ev.battery} kWh • {ev.topSpeed} km/h
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-extrabold text-slate-900 font-mono">₹{ev.priceMin}L</div>
                    <span className="text-[10px] text-emerald-600 font-bold group-hover:underline">Select &gt;</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
