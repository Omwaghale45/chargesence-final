import { useState } from 'react'
import { ShoppingBag, Star, Zap, ShieldCheck, Truck, ArrowRight, Check, Sparkles } from 'lucide-react'

interface Accessory {
  id: string
  name: string
  category: 'Chargers' | 'Adapters' | 'Cables' | 'Safety & Tech'
  price: number
  originalPrice: number
  rating: number
  reviewsCount: number
  image: string
  tag?: string
  specs: string[]
  compatibleWith: string
}

const ACCESSORIES: Accessory[] = [
  {
    id: 'acc-1',
    name: 'ChargeSense Portable 3.3 kW 16A Smart EV Charger (5m Cable)',
    category: 'Chargers',
    price: 13999,
    originalPrice: 18999,
    rating: 4.8,
    reviewsCount: 342,
    image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=600&auto=format&fit=crop&q=80',
    tag: 'Bestseller',
    specs: ['IP67 Waterproof', 'OLED Display (Voltage, Amps, kWh)', 'Leakage & Overheat Protection'],
    compatibleWith: 'All Indian EVs (Tata, MG, Mahindra, Hyundai, BYD)'
  },
  {
    id: 'acc-2',
    name: 'Universal Type 2 to 16A Female Socket Emergency Adapter',
    category: 'Adapters',
    price: 3499,
    originalPrice: 4999,
    rating: 4.9,
    reviewsCount: 512,
    image: 'https://images.unsplash.com/photo-1558441719-5b0c9a41c107?w=600&auto=format&fit=crop&q=80',
    tag: 'Essential Road Trip Tool',
    specs: ['Pure Copper Terminals', 'Allows 2-wheelers & gadgets to charge from public Type 2 gun', 'Rated for 16A / 3.7 kW'],
    compatibleWith: 'Ather, Ola, TVS, Laptops, Camping Gear'
  },
  {
    id: 'acc-3',
    name: 'ChargeSense 7.4 kW Type 2 Smart Home Wallbox (App & RFID)',
    category: 'Chargers',
    price: 28999,
    originalPrice: 35000,
    rating: 4.7,
    reviewsCount: 188,
    image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=600&auto=format&fit=crop&q=80',
    tag: 'MPPKVVCL Approved',
    specs: ['Wi-Fi & Bluetooth App Control', 'Dynamic Solar TOD Charging', 'Dual RFID Keycards included'],
    compatibleWith: 'All Type 2 4-Wheeler EVs'
  },
  {
    id: 'acc-4',
    name: 'Heavy Duty 5-Meter Type 2 to Type 2 32A Charging Extension Cord',
    category: 'Cables',
    price: 8499,
    originalPrice: 11000,
    rating: 4.8,
    reviewsCount: 94,
    image: 'https://images.unsplash.com/photo-1593941707874-ef25b8b4a92b?w=600&auto=format&fit=crop&q=80',
    specs: ['3-Phase 22 kW Capable', 'TPU Ultra-Flexible Jacket', 'Drop & Crush Resistant Plug Heads'],
    compatibleWith: 'All Type 2 AC charging stations'
  },
  {
    id: 'acc-5',
    name: 'EV Surge & Earthing Tester with Smart Ground Fault Detection',
    category: 'Safety & Tech',
    price: 1899,
    originalPrice: 2500,
    rating: 4.9,
    reviewsCount: 730,
    image: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=600&auto=format&fit=crop&q=80',
    tag: 'Safety Must-Have',
    specs: ['Instant LED Grounding Status', 'Tests 16A 3-Pin socket before plugging vehicle', 'Prevents BMS error codes'],
    compatibleWith: 'Universal for all Indian electrical sockets'
  },
  {
    id: 'acc-6',
    name: 'V2L (Vehicle-to-Load) 16A Discharge Adapter Cable for Tata/MG',
    category: 'Adapters',
    price: 4999,
    originalPrice: 7000,
    rating: 4.8,
    reviewsCount: 128,
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&auto=format&fit=crop&q=80',
    tag: 'Power Camping',
    specs: ['Powers 230V AC home appliances from car battery', 'Up to 3.3 kW output', 'Built-in thermal cutoff switch'],
    compatibleWith: 'Tata Curvv EV, Nexon EV Max, MG ZS EV, Ioniq 5'
  }
]

export function EVAccessories() {
  const [selectedCat, setSelectedCat] = useState('All')
  const [cartItems, setCartItems] = useState<string[]>([])

  const filtered = selectedCat === 'All' ? ACCESSORIES : ACCESSORIES.filter(a => a.category === selectedCat)

  const toggleCart = (id: string) => {
    setCartItems(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 pb-20">
      {/* Header */}
      <div className="border-b border-slate-200 bg-slate-50 py-10 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-3">
              <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
              ChargeSense Curated • EV Accessories & Gear
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight font-space">
              EV Gear & Charging Accessories
            </h1>
            <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl">
              Certified, road-tested charging cables, adapters, portable wallboxes, and safety tools curated for Indian EV conditions.
            </p>
          </div>

          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 shadow-sm">
            <Truck className="w-4 h-4 text-emerald-600" />
            <span>Free express delivery across Indore & MP within 24-48 hrs</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
          {['All', 'Chargers', 'Adapters', 'Cables', 'Safety & Tech'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                selectedCat === cat
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="group rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-lg p-5 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 rounded-xl overflow-hidden mb-4 bg-slate-100 border border-slate-200">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {item.tag && (
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
                      {item.tag}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 text-amber-500 text-xs mb-2">
                  <Star className="w-3.5 h-3.5 fill-amber-500" />
                  <span className="font-bold text-slate-800">{item.rating}</span>
                  <span className="text-slate-400 text-[11px]">({item.reviewsCount} reviews)</span>
                </div>

                <h3 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug">
                  {item.name}
                </h3>

                <div className="mt-3 space-y-1">
                  {item.specs.map((s, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-slate-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                      <span>{s}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 text-[11px] text-slate-500">
                  <strong className="text-slate-800">Fits:</strong> {item.compatibleWith}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-bold text-slate-900 font-space">₹{item.price.toLocaleString('en-IN')}</span>
                    <span className="text-xs text-slate-400 line-through">₹{item.originalPrice.toLocaleString('en-IN')}</span>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-bold">Save ₹{(item.originalPrice - item.price).toLocaleString('en-IN')}</span>
                </div>

                <button
                  onClick={() => toggleCart(item.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    cartItems.includes(item.id)
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                  }`}
                >
                  {cartItems.includes(item.id) ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Added to Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Order Now</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
