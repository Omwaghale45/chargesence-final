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
    image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=600&auto=format&fit=crop&q=80',
    priceMin: 17.49, priceMax: 21.99, range: 502, battery: 55,
    chargeTime: { ac: '7.5h (7.2kW)', dc: '40m (10-80%)' },
    connector: ['CCS2', 'Type 2'],
    motor: 123, topSpeed: 160, warranty: '8yr/160K km', rating: 4.8, reviews: 312,
    color: '#059669', tag: 'Best Seller 2026', launch: '2024',
    highlights: ['Acti.ev Architecture', 'V2L & V2V capable', '502 km certified range', 'Dual 12.3" screens']
  },
  {
    id: 'ev-2', brand: 'Tata Motors', model: 'Nexon EV Long Range', type: 'car',
    image: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=600&auto=format&fit=crop&q=80',
    priceMin: 14.49, priceMax: 19.29, range: 465, battery: 45,
    chargeTime: { ac: '6h (7.2kW)', dc: '45m (10-80%)' },
    connector: ['CCS2', 'Type 2'],
    motor: 106, topSpeed: 150, warranty: '8yr/160K km', rating: 4.7, reviews: 840,
    color: '#0891B2', tag: 'Most Popular', launch: '2023',
    highlights: ['Arcade.ev App Suite', 'Paddle shifters regen', 'Electronic parking brake', 'V2V reverse charge']
  },
  {
    id: 'ev-3', brand: 'MG Motor', model: 'Windsor EV (BaaS)', type: 'car',
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&auto=format&fit=crop&q=80',
    priceMin: 9.99, priceMax: 15.49, range: 331, battery: 38,
    chargeTime: { ac: '6.5h (3.3kW)', dc: '40m (10-80%)' },
    connector: ['CCS2', 'Type 2'],
    motor: 100, topSpeed: 140, warranty: 'Lifetime Battery', rating: 4.6, reviews: 420,
    color: '#7C3AED', tag: 'BaaS Gamechanger', launch: '2024',
    highlights: ['Battery as a Service (₹3.5/km)', '135° Aero Lounge Seats', '15.6" GrandView Display', 'IP67 Battery Pack']
  },
  {
    id: 'ev-4', brand: 'Mahindra', model: 'XEV 9e Flagship', type: 'car',
    image: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=600&auto=format&fit=crop&q=80',
    priceMin: 21.90, priceMax: 29.50, range: 650, battery: 79,
    chargeTime: { ac: '8h (11kW)', dc: '20m (175kW)' },
    connector: ['CCS2', 'Type 2'],
    motor: 210, topSpeed: 200, warranty: '8yr/200K km', rating: 4.9, reviews: 180,
    color: '#DC2626', tag: 'Hyper Performance', launch: '2025',
    highlights: ['INGLO Platform', 'Triple screen cockpit', '175 kW ultra-fast charge', 'Harman Kardon 16 speakers']
  },
  {
    id: 'ev-5', brand: 'Mahindra', model: 'BE 6e Electric SUV', type: 'car',
    image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=600&auto=format&fit=crop&q=80',
    priceMin: 18.90, priceMax: 26.90, range: 550, battery: 59,
    chargeTime: { ac: '6.5h (11kW)', dc: '20m (175kW)' },
    connector: ['CCS2', 'Type 2'],
    motor: 170, topSpeed: 180, warranty: '8yr/160K km', rating: 4.8, reviews: 95,
    color: '#2563EB', tag: 'Sport Crossover', launch: '2025',
    highlights: ['Semi-Active suspension', 'Level 2+ ADAS', 'Blade LFP Chemistry', 'Panoramic solar roof']
  },
  {
    id: 'ev-6', brand: 'Ather Energy', model: '450 Apex', type: 'scooter',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&auto=format&fit=crop&q=80',
    priceMin: 1.89, priceMax: 1.89, range: 157, battery: 3.7,
    chargeTime: { ac: '5.5h (Home)', dc: '1.5 km/min (Grid)' },
    connector: ['Ather Grid', 'Type 2 Adaptable'],
    motor: 7.0, topSpeed: 100, warranty: '5yr/60K km', rating: 4.8, reviews: 520,
    color: '#059669', tag: 'Flagship Scooter', launch: '2024',
    highlights: ['Warp+ Mode (0-40 in 2.9s)', 'Magic Twist Regen Throttle', 'Indium Blue transparent panels', 'Google Maps Dash']
  },
  {
    id: 'ev-7', brand: 'Ola Electric', model: 'S1 Pro Gen 3', type: 'scooter',
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=600&auto=format&fit=crop&q=80',
    priceMin: 1.34, priceMax: 1.54, range: 250, battery: 4.2,
    chargeTime: { ac: '6.5h (Home)', dc: '75 km/15m (Hypercharger)' },
    connector: ['Ola Hypercharger', '16A Plug'],
    motor: 11.0, topSpeed: 120, warranty: '8yr/80K km', rating: 4.5, reviews: 1200,
    color: '#D97706', tag: 'Longest 2W Range', launch: '2026',
    highlights: ['250 km True Range', 'MoveOS 6.0 AI', '0-40 in 2.1s', 'Party Mode & Cruise Control']
  },
  {
    id: 'ev-8', brand: 'BYD', model: 'Seal EV Performance', type: 'car',
    image: 'https://images.unsplash.com/photo-1617531653332-bd46c16f4d68?w=600&auto=format&fit=crop&q=80',
    priceMin: 41.00, priceMax: 53.00, range: 650, battery: 82.5,
    chargeTime: { ac: '8h (11kW)', dc: '37m (150kW)' },
    connector: ['CCS2', 'Type 2'],
    motor: 390, topSpeed: 180, warranty: '8yr/160K km', rating: 4.9, reviews: 140,
    color: '#0891B2', tag: 'Luxury Sedan', launch: '2024',
    highlights: ['0-100 in 3.8s AWD', 'CTB (Cell-to-Body) Tech', 'Blade Battery (Safest)', '15.6" Rotating Screen']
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
                    title="Simulate route in MP Route Planner"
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
                <div className="text-4xl p-3 bg-slate-50 rounded-2xl border border-slate-200">{selectedEV.image}</div>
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
