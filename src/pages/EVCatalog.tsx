import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Search, Filter, Star, Zap, Battery, IndianRupee, Clock, ChevronRight, X, Check, Sparkles, Navigation } from 'lucide-react'

interface EV {
  id: string
  brand: string
  model: string
  type: 'car' | 'scooter' | 'bike'
  image: string
  priceMin: number
  priceMax: number
  range: number
  battery: number
  chargeTime: { ac: string; dc: string }
  connector: string[]
  motor: number
  topSpeed: number
  warranty: string
  rating: number
  reviews: number
  color: string
  tag?: string
  launch: string
  highlights: string[]
}

const evData: EV[] = [
  {
    id: 'ev-1', brand: 'Tata Motors', model: 'Curvv EV', type: 'car',
    image: '/images/ev/curvv-ev.png',
    priceMin: 17.49, priceMax: 21.99, range: 502, battery: 55,
    chargeTime: { ac: '7.5h (7.2kW)', dc: '40m (10-80%)' },
    connector: ['CCS2', 'Type 2'],
    motor: 123, topSpeed: 160, warranty: '8yr/160K km', rating: 4.9, reviews: 340,
    color: '#059669', tag: 'Coupe SUV Flagship', launch: '2024',
    highlights: ['Acti.ev Architecture', 'V2L & V2V bidirectional charging', '502 km ARAI certified range', 'Dual 12.3" cinematic screens']
  },
  {
    id: 'ev-2', brand: 'Tata Motors', model: 'Punch EV', type: 'car',
    image: '/images/ev/punch-ev.png',
    priceMin: 10.99, priceMax: 15.49, range: 421, battery: 35,
    chargeTime: { ac: '5h (7.2kW)', dc: '56m (10-80%)' },
    connector: ['CCS2', 'Type 2'],
    motor: 90, topSpeed: 140, warranty: '8yr/160K km', rating: 4.8, reviews: 620,
    color: '#0891B2', tag: 'Micro SUV Leader', launch: '2024',
    highlights: ['Acti.ev Modular Sub-compact', 'Electronic Parking Brake with Auto-Hold', '10.25" Touchscreen with Arcade.ev', '360° Surround Camera & Frunk']
  },
  {
    id: 'ev-3', brand: 'Tata Motors', model: 'Nexon EV Long Range', type: 'car',
    image: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=600&auto=format&fit=crop&q=80',
    priceMin: 14.49, priceMax: 19.29, range: 465, battery: 45,
    chargeTime: { ac: '6h (7.2kW)', dc: '45m (10-80%)' },
    connector: ['CCS2', 'Type 2'],
    motor: 106, topSpeed: 150, warranty: '8yr/160K km', rating: 4.7, reviews: 840,
    color: '#0891B2', tag: 'Best Selling Electric SUV', launch: '2023',
    highlights: ['Arcade.ev App Suite', 'Paddle shifters regen', 'Electronic parking brake', 'V2V reverse charge']
  },
  {
    id: 'ev-4', brand: 'Tata Motors', model: 'Tiago EV', type: 'car',
    image: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=600&auto=format&fit=crop&q=80',
    priceMin: 7.99, priceMax: 11.89, range: 315, battery: 24,
    chargeTime: { ac: '3.6h (7.2kW)', dc: '57m (10-80%)' },
    connector: ['CCS2', 'Type 2'],
    motor: 55, topSpeed: 120, warranty: '8yr/160K km', rating: 4.6, reviews: 1100,
    color: '#10B981', tag: 'Most Affordable Car', launch: '2023',
    highlights: ['Ziptron High Voltage Tech', 'Multi-mode Regenerative Braking', 'Harman 8-Speaker Audio', 'ZConnect Connected Car Suite']
  },
  {
    id: 'ev-5', brand: 'MG Motor', model: 'Windsor EV (BaaS)', type: 'car',
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&auto=format&fit=crop&q=80',
    priceMin: 9.99, priceMax: 15.49, range: 331, battery: 38,
    chargeTime: { ac: '6.5h (3.3kW)', dc: '40m (10-80%)' },
    connector: ['CCS2', 'Type 2'],
    motor: 100, topSpeed: 140, warranty: 'Lifetime Battery', rating: 4.7, reviews: 420,
    color: '#7C3AED', tag: 'BaaS Gamechanger', launch: '2024',
    highlights: ['Battery as a Service (₹3.5/km)', '135° Aero Lounge Seats', '15.6" GrandView Display', 'IP67 Battery Pack']
  },
  {
    id: 'ev-6', brand: 'MG Motor', model: 'ZS EV Executive', type: 'car',
    image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=600&auto=format&fit=crop&q=80',
    priceMin: 18.98, priceMax: 25.44, range: 461, battery: 50.3,
    chargeTime: { ac: '8.5h (7.4kW)', dc: '60m (10-80%)' },
    connector: ['CCS2', 'Type 2'],
    motor: 130, topSpeed: 175, warranty: '8yr/160K km', rating: 4.7, reviews: 510,
    color: '#2563EB', tag: 'Executive Crossover', launch: '2023',
    highlights: ['50.3 kWh Prismatic Cell Pack', 'Level 2 ADAS Suite', 'Dual-pane Panoramic Sunroof', 'i-SMART 75+ Connected Features']
  },
  {
    id: 'ev-7', brand: 'MG Motor', model: 'Comet EV Urban', type: 'car',
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&auto=format&fit=crop&q=80',
    priceMin: 6.99, priceMax: 9.40, range: 230, battery: 17.3,
    chargeTime: { ac: '7h (3.3kW)', dc: '3.5h (7.4kW AC)' },
    connector: ['Type 2'],
    motor: 31, topSpeed: 100, warranty: '8yr/120K km', rating: 4.5, reviews: 380,
    color: '#F59E0B', tag: 'Smart Urban Commuter', launch: '2023',
    highlights: ['Ultra Compact 4.2m Turning Radius', 'Dual 10.25" Floating Screens', 'GSEV Platform', 'Fast Home Charging Compatibility']
  },
  {
    id: 'ev-8', brand: 'Mahindra', model: 'XEV 9e Flagship', type: 'car',
    image: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=600&auto=format&fit=crop&q=80',
    priceMin: 21.90, priceMax: 29.50, range: 650, battery: 79,
    chargeTime: { ac: '8h (11kW)', dc: '20m (175kW)' },
    connector: ['CCS2', 'Type 2'],
    motor: 210, topSpeed: 200, warranty: '8yr/200K km', rating: 4.9, reviews: 180,
    color: '#DC2626', tag: 'Hyper Performance SUV', launch: '2025',
    highlights: ['INGLO Platform', 'Triple screen cockpit', '175 kW ultra-fast charge', 'Harman Kardon 16 speakers']
  },
  {
    id: 'ev-9', brand: 'Mahindra', model: 'BE 6e Electric SUV', type: 'car',
    image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=600&auto=format&fit=crop&q=80',
    priceMin: 18.90, priceMax: 26.90, range: 550, battery: 59,
    chargeTime: { ac: '6.5h (11kW)', dc: '20m (175kW)' },
    connector: ['CCS2', 'Type 2'],
    motor: 170, topSpeed: 180, warranty: '8yr/160K km', rating: 4.8, reviews: 95,
    color: '#2563EB', tag: 'Sport Crossover', launch: '2025',
    highlights: ['Semi-Active suspension', 'Level 2+ ADAS', 'Blade LFP Chemistry', 'Panoramic solar glass roof']
  },
  {
    id: 'ev-10', brand: 'Mahindra', model: 'XUV400 EV Pro', type: 'car',
    image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&auto=format&fit=crop&q=80',
    priceMin: 15.49, priceMax: 19.39, range: 456, battery: 39.4,
    chargeTime: { ac: '6.5h (7.2kW)', dc: '50m (50kW)' },
    connector: ['CCS2', 'Type 2'],
    motor: 110, topSpeed: 150, warranty: '8yr/160K km', rating: 4.6, reviews: 290,
    color: '#059669', tag: 'Spacious Family SUV', launch: '2024',
    highlights: ['0-100 km/h in 8.3s', 'Dual 10.25" Screens', 'AdrenoX Connected Mobility', 'Spacious 378L Boot Space']
  },
  {
    id: 'ev-11', brand: 'Hyundai', model: 'Ioniq 5 Flagship', type: 'car',
    image: 'https://images.unsplash.com/photo-1593941707874-ef25b8b4a92b?w=600&auto=format&fit=crop&q=80',
    priceMin: 46.05, priceMax: 46.05, range: 631, battery: 72.6,
    chargeTime: { ac: '6.9h (11kW)', dc: '18m (350kW 800V)' },
    connector: ['CCS2', 'Type 2'],
    motor: 160, topSpeed: 185, warranty: '8yr/160K km', rating: 4.9, reviews: 215,
    color: '#4F46E5', tag: '800V Supercharging Leader', launch: '2023',
    highlights: ['800V E-GMP Architecture', '18 min 10-80% Ultra-fast DC Charge', 'V2L (3.6 kW output for appliances)', 'Relaxation Comfort Seats']
  },
  {
    id: 'ev-12', brand: 'BYD', model: 'Seal EV Performance', type: 'car',
    image: 'https://images.unsplash.com/photo-1617531653332-bd46c16f4d68?w=600&auto=format&fit=crop&q=80',
    priceMin: 41.00, priceMax: 53.00, range: 650, battery: 82.5,
    chargeTime: { ac: '8h (11kW)', dc: '37m (150kW)' },
    connector: ['CCS2', 'Type 2'],
    motor: 390, topSpeed: 180, warranty: '8yr/160K km', rating: 4.9, reviews: 140,
    color: '#0891B2', tag: 'Luxury Sports Sedan', launch: '2024',
    highlights: ['0-100 in 3.8s Dual Motor AWD', 'CTB (Cell-to-Body) Structural Battery', 'Blade Battery (Safest Nail-Penetration Proof)', '15.6" Rotating Center Console']
  },
  {
    id: 'ev-13', brand: 'BYD', model: 'Atto 3 Dynamic', type: 'car',
    image: 'https://images.unsplash.com/photo-1542362567-b07e54358753?w=600&auto=format&fit=crop&q=80',
    priceMin: 24.99, priceMax: 33.99, range: 521, battery: 60.48,
    chargeTime: { ac: '9.5h (7kW)', dc: '50m (80kW)' },
    connector: ['CCS2', 'Type 2'],
    motor: 150, topSpeed: 160, warranty: '8yr/160K km', rating: 4.8, reviews: 310,
    color: '#059669', tag: 'Global EV Benchmark', launch: '2023',
    highlights: ['e-Platform 3.0', 'VTOL Mobile Powerstation', 'Gym-themed ergonomic interior', '5-Star Euro NCAP Safety']
  },
  {
    id: 'ev-14', brand: 'Ather Energy', model: '450 Apex', type: 'scooter',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&auto=format&fit=crop&q=80',
    priceMin: 1.89, priceMax: 1.89, range: 157, battery: 3.7,
    chargeTime: { ac: '5.5h (Home)', dc: '1.5 km/min (Grid)' },
    connector: ['Ather Grid', 'Type 2 Adaptable'],
    motor: 7.0, topSpeed: 100, warranty: '5yr/60K km', rating: 4.8, reviews: 520,
    color: '#059669', tag: 'Flagship Performance', launch: '2024',
    highlights: ['Warp+ Mode (0-40 in 2.9s)', 'Magic Twist Regen Throttle', 'Indium Blue transparent panels', 'Google Maps Dash']
  },
  {
    id: 'ev-15', brand: 'Ather Energy', model: 'Rizta Family Scooter', type: 'scooter',
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=600&auto=format&fit=crop&q=80',
    priceMin: 1.10, priceMax: 1.45, range: 160, battery: 3.7,
    chargeTime: { ac: '6h (Home)', dc: '1 km/min (Grid)' },
    connector: ['Ather Grid', '16A Plug'],
    motor: 4.3, topSpeed: 80, warranty: '5yr/60K km', rating: 4.7, reviews: 450,
    color: '#0891B2', tag: 'Comfort Family Scooter', launch: '2024',
    highlights: ['Largest Single Seat in India', '34L Underseat Storage + Frunk', 'SkidControl Traction Tech', 'FallSafe Auto Motor Cutoff']
  },
  {
    id: 'ev-16', brand: 'Ola Electric', model: 'S1 Pro Gen 3', type: 'scooter',
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=600&auto=format&fit=crop&q=80',
    priceMin: 1.34, priceMax: 1.54, range: 250, battery: 4.2,
    chargeTime: { ac: '6.5h (Home)', dc: '75 km/15m (Hypercharger)' },
    connector: ['Ola Hypercharger', '16A Plug'],
    motor: 11.0, topSpeed: 120, warranty: '8yr/80K km', rating: 4.5, reviews: 1200,
    color: '#D97706', tag: 'Longest 2W Range', launch: '2026',
    highlights: ['250 km True Range', 'MoveOS 6.0 AI', '0-40 in 2.1s Hyper Mode', 'Party Mode & Cruise Control']
  },
  {
    id: 'ev-17', brand: 'TVS', model: 'iQube ST Electric', type: 'scooter',
    image: 'https://images.unsplash.com/photo-1558980664-769d59546b3d?w=600&auto=format&fit=crop&q=80',
    priceMin: 1.25, priceMax: 1.55, range: 150, battery: 5.1,
    chargeTime: { ac: '4.5h (950W)', dc: '2.5h (1.5kW Fast)' },
    connector: ['Type 2 Adaptable', '16A Plug'],
    motor: 4.4, topSpeed: 82, warranty: '3yr/50K km', rating: 4.7, reviews: 890,
    color: '#2563EB', tag: 'Trusted Reliability', launch: '2024',
    highlights: ['7" Touchscreen SmartXonnect', 'Alexa Skill Integration', '32L Helmet Storage Space', 'IP67 Rated Water Resistance']
  },
  {
    id: 'ev-18', brand: 'Ultraviolette', model: 'F77 Mach 2 Recon', type: 'bike',
    image: 'https://images.unsplash.com/photo-1558981408-db0ecd8a1ee4?w=600&auto=format&fit=crop&q=80',
    priceMin: 2.99, priceMax: 3.99, range: 323, battery: 10.3,
    chargeTime: { ac: '5h (Home Boost)', dc: '60m (12kW Supernova)' },
    connector: ['Type 2 Adaptable', 'Boost Charger'],
    motor: 30.0, topSpeed: 155, warranty: '8yr/800K km', rating: 4.9, reviews: 160,
    color: '#DC2626', tag: 'Performance Electric Motorcycle', launch: '2024',
    highlights: ['10.3 kWh SRB Battery', '100 Nm Instant Torque (0-60 in 2.8s)', 'Dynamic 10-Level Regen & Ballistic Mode', 'Aviation-grade Aluminium Frame']
  },
  {
    id: 'ev-19', brand: 'Revolt', model: 'RV400 BRZ', type: 'bike',
    image: 'https://images.unsplash.com/photo-1558981854-3e9160988e73?w=600&auto=format&fit=crop&q=80',
    priceMin: 1.38, priceMax: 1.49, range: 150, battery: 3.24,
    chargeTime: { ac: '4.5h (15A Home)', dc: 'Removable Swappable Pack' },
    connector: ['Removable Battery', '15A Socket'],
    motor: 3.0, topSpeed: 85, warranty: '5yr/75K km', rating: 4.6, reviews: 670,
    color: '#7C3AED', tag: 'Commuter E-Motorcycle', launch: '2024',
    highlights: ['Removable Battery Pack for Indoor Charging', 'MyRevolt App Geo-fencing', 'Eco/Normal/Sport Drive Modes', 'Low Running Cost ₹0.25/km']
  }
]

const brands = ['All', ...Array.from(new Set(evData.map(e => e.brand)))]
const types = ['All', 'car', 'scooter', 'bike']

export default function EVCatalog() {
  const [search, setSearch] = useState('')
  const [selectedBrand, setSelectedBrand] = useState('All')
  const [selectedType, setSelectedType] = useState('All')
  const [maxPrice, setMaxPrice] = useState(70)
  const [minRange, setMinRange] = useState(0)
  const [selectedEV, setSelectedEV] = useState<EV | null>(null)

  const filtered = useMemo(() => {
    return evData.filter(ev => {
      if (search && !`${ev.brand} ${ev.model}`.toLowerCase().includes(search.toLowerCase())) return false
      if (selectedBrand !== 'All' && ev.brand !== selectedBrand) return false
      if (selectedType !== 'All' && ev.type !== selectedType) return false
      if (ev.priceMin > maxPrice) return false
      if (ev.range < minRange) return false
      return true
    })
  }, [search, selectedBrand, selectedType, maxPrice, minRange])

  const typeLabel = { car: 'Electric Car', scooter: 'E-Scooter', bike: 'E-Bike' }

  return (
    <div className="min-h-screen bg-white text-slate-900 pb-20">
      {/* Top Banner Header */}
      <div className="border-b border-slate-200 bg-slate-50 py-10 px-4">
        <div className="max-w-7xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider">
            <Zap size={13} className="text-emerald-600" />
            Ecogears-Style EV Database
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight font-space">
            India's Electric Vehicle Database
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
            Browse, compare and discover electric cars, scooters, and bikes available in India. Real specs, prices, and ARAI-certified range data.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Filters */}
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search brand or model (e.g. Curvv, Nexon, Windsor, Ather)..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-sm focus:border-emerald-500 shadow-sm outline-none"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {types.map(t => (
                <button
                  key={t}
                  onClick={() => setSelectedType(t)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    selectedType === t
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {t === 'All' ? 'All Types' : t === 'car' ? 'Electric Cars' : t === 'scooter' ? 'E-Scooters' : 'E-Bikes'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-200">
            {brands.map(b => (
              <button
                key={b}
                onClick={() => setSelectedBrand(b)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  selectedBrand === b
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {b}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div>
              <div className="flex justify-between text-xs mb-1 font-semibold text-slate-700">
                <span className="flex items-center gap-1"><Filter size={12} /> Max Price</span>
                <span className="text-emerald-700 font-bold">₹{maxPrice} Lakh</span>
              </div>
              <input
                type="range"
                min={1}
                max={70}
                value={maxPrice}
                onChange={e => setMaxPrice(Number(e.target.value))}
                className="w-full accent-emerald-600 bg-slate-200 rounded-lg h-2"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1 font-semibold text-slate-700">
                <span className="flex items-center gap-1"><Zap size={12} /> Min Range</span>
                <span className="text-emerald-700 font-bold">{minRange} km</span>
              </div>
              <input
                type="range"
                min={0}
                max={700}
                step={10}
                value={minRange}
                onChange={e => setMinRange(Number(e.target.value))}
                className="w-full accent-emerald-600 bg-slate-200 rounded-lg h-2"
              />
            </div>
          </div>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">
            Showing <strong className="text-slate-900">{filtered.length}</strong> of {evData.length} EVs
          </span>
          <span className="text-xs text-slate-400">Data sourced from ARAI & OEM specifications</span>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map(ev => (
            <div
              key={ev.id}
              onClick={() => setSelectedEV(ev)}
              className="group rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-lg p-5 transition-all duration-300 cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="relative h-36 rounded-xl overflow-hidden mb-4 border border-slate-100 bg-slate-50">
                  <img
                    src={ev.image}
                    alt={`${ev.brand} ${ev.model}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                  />
                  {ev.tag && (
                    <span className="absolute top-2.5 right-2.5 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-600 text-white shadow-sm">
                      {ev.tag}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{ev.brand}</div>
                  <h3 className="font-bold text-slate-900 text-base group-hover:text-emerald-700 transition-colors leading-tight">
                    {ev.model}
                  </h3>
                  <div className="text-[11px] text-slate-500">{typeLabel[ev.type]} • {ev.launch}</div>

                  <div className="flex items-center gap-1 pt-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={12}
                        className={i < Math.floor(ev.rating) ? 'text-amber-500 fill-amber-500' : 'text-slate-300'}
                      />
                    ))}
                    <span className="text-xs text-slate-500 ml-1 font-semibold">{ev.rating} ({ev.reviews})</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-2">
                    <div className="bg-slate-50 rounded-xl p-2 border border-slate-100">
                      <div className="text-slate-400 text-[9px] uppercase font-bold">Range</div>
                      <div className="text-slate-900 font-extrabold">{ev.range} km</div>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-2 border border-slate-100">
                      <div className="text-slate-400 text-[9px] uppercase font-bold">DC Fast</div>
                      <div className="text-slate-900 font-extrabold">{ev.chargeTime.dc}</div>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-2 border border-slate-100">
                      <div className="text-slate-400 text-[9px] uppercase font-bold">Battery</div>
                      <div className="text-emerald-700 font-extrabold">{ev.battery} kWh</div>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-2 border border-slate-100">
                      <div className="text-slate-400 text-[9px] uppercase font-bold">Motor</div>
                      <div className="text-slate-900 font-extrabold">{ev.motor} kW</div>
                    </div>
                  </div>

                  {/* Real-World Efficiency Index Badge */}
                  <div className="mt-2.5 p-2 rounded-xl bg-emerald-50/70 border border-emerald-100 flex items-center justify-between text-[11px]">
                    <span className="text-emerald-800 font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-emerald-600" /> Real-World MP Range:
                    </span>
                    <span className="font-extrabold text-emerald-900 font-mono">
                      ~{Math.round(ev.range * 0.76)} km
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100">
                <div>
                  <div className="text-[9px] text-slate-400">Starting at</div>
                  <div className="font-extrabold text-slate-900 text-sm sm:text-base flex items-center">
                    <IndianRupee size={13} />
                    <span>{ev.priceMin} Lakh</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to="/route-planner"
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 text-[11px] font-bold transition-all flex items-center gap-1"
                    title="Simulate route in Planner"
                  >
                    <Navigation className="w-3 h-3 text-emerald-600" />
                    <span>Route</span>
                  </Link>
                  <button className="flex items-center gap-0.5 text-xs font-bold text-emerald-600 group-hover:translate-x-0.5 transition-transform">
                    Specs <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedEV && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-8 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-24 h-20 sm:w-28 sm:h-20 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shrink-0 shadow-xs">
                  <img
                    src={selectedEV.image}
                    alt={`${selectedEV.brand} ${selectedEV.model}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=600&auto=format&fit=crop&q=80'
                    }}
                  />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-bold uppercase">{selectedEV.brand}</div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-space">{selectedEV.model}</h2>
                  <div className="text-xs text-emerald-700 font-semibold">₹{selectedEV.priceMin} - ₹{selectedEV.priceMax} Lakh (Ex-Showroom)</div>
                </div>
              </div>
              <button
                onClick={() => setSelectedEV(null)}
                className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="py-6 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">ARAI Range</div>
                  <div className="text-slate-900 font-extrabold text-base">{selectedEV.range} km</div>
                </div>
                <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Battery Capacity</div>
                  <div className="text-emerald-700 font-extrabold text-base">{selectedEV.battery} kWh</div>
                </div>
                <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">DC Fast Charge</div>
                  <div className="text-slate-900 font-extrabold text-base">{selectedEV.chargeTime.dc}</div>
                </div>
                <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Top Speed</div>
                  <div className="text-slate-900 font-extrabold text-base">{selectedEV.topSpeed} km/h</div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-3">Key Highlights</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedEV.highlights.map(h => (
                    <div key={h} className="flex items-center gap-2 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <Check size={14} className="text-emerald-600 shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-2">Supported Connectors</h3>
                <div className="flex gap-2">
                  {selectedEV.connector.map(c => (
                    <span key={c} className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-50 text-cyan-800 border border-cyan-200">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => setSelectedEV(null)}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md"
              >
                Close Specifications
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
