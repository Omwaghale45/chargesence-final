import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Zap, ShieldAlert, Cpu, Sparkles, Database, BarChart3, ChevronRight, 
  RotateCcw, AlertOctagon, SunDim, Car, Building2, Shield, User,
  ArrowRight, KeyRound, MapPin, CheckCircle2, Compass, Newspaper,
  Layers, Navigation, BookOpen, CreditCard, ShoppingBag, Flame,
  Search, ArrowLeftRight, Check, Star, IndianRupee, ExternalLink, ArrowDown, Brain
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

interface Node3D {
  x: number
  y: number
  z: number
  baseX: number
  baseY: number
  baseZ: number
  label: string
  type: 'substation' | 'charging' | 'solar'
  status: 'optimal' | 'warning' | 'critical'
}

export default function LandingPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const navigate = useNavigate()
  const { user, role, openLoginModal, quickLogin } = useAuth()
  
  const [rotationSpeed, setRotationSpeed] = useState<number>(1.2)
  const [stationDensity, setStationDensity] = useState<number>(26)
  const [counters, setCounters] = useState({ stations: 0, capacity: 0, proposals: 0, savings: 0 })

  useEffect(() => {
    const interval = setInterval(() => {
      setCounters(prev => ({
        stations: Math.min(142, prev.stations + 4),
        capacity: Math.min(8420, prev.capacity + 250),
        proposals: Math.min(28, prev.proposals + 1),
        savings: Math.min(1620, prev.savings + 55),
      }))
    }, 30)
    return () => clearInterval(interval)
  }, [])

  // 3D Canvas Rendering Loop (Clean Light Background)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let width = canvas.width = canvas.offsetWidth
    let height = canvas.height = canvas.offsetHeight
    
    const handleResize = () => {
      if (!canvas) return
      width = canvas.width = canvas.offsetWidth
      height = canvas.height = canvas.offsetHeight
    }
    window.addEventListener('resize', handleResize)

    const nodes: Node3D[] = []
    const nodeCount = stationDensity
    const types: ('substation' | 'charging' | 'solar')[] = ['substation', 'charging', 'solar']
    const statuses: ('optimal' | 'warning' | 'critical')[] = ['optimal', 'warning', 'critical']

    const names = [
      'Vijay Nagar Smart Hub', 'Palasia EV Station', 'Super Corridor Giga Hub',
      'Rajwada MPPKVVCL Node', 'Chappan Dukan Power Link', 'Bhawarkua BRTS Charger',
      'Rau Bypass Substation', 'Sanwer Road Industrial Grid', 'Khajrana Fast Charger',
      'Scheme 54 Solar Array', 'Scheme 140 Power Feed', 'Silicon City Smart Link',
      'Pologround Substation-2', 'Bengali Square EV Loop', 'Airport Road Node',
      'Mahalakshmi Nagar Hub', 'Treasure Island Charger', 'Brilliant Convention Centre Grid',
      'Annapurna Solar Feed', 'Sapna Sangeeta Node'
    ]

    for (let i = 0; i < nodeCount; i++) {
      const theta = Math.acos(1 - 2 * (i + 0.5) / nodeCount)
      const phi = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5)
      const radius = 160 + Math.sin(i * 3) * 15

      const x = radius * Math.sin(theta) * Math.cos(phi)
      const y = radius * Math.sin(theta) * Math.sin(phi)
      const z = radius * Math.cos(theta)

      nodes.push({
        x, y, z,
        baseX: x, baseY: y, baseZ: z,
        label: names[i % names.length],
        type: types[i % types.length],
        status: statuses[i % statuses.length],
      })
    }

    let angleX = 0.2
    let angleY = 0.2

    let isDragging = false
    let lastMouseX = 0
    let lastMouseY = 0

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true
      lastMouseX = e.clientX
      lastMouseY = e.clientY
    }
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return
      const dx = e.clientX - lastMouseX
      const dy = e.clientY - lastMouseY
      angleY += dx * 0.005
      angleX += dy * 0.005
      lastMouseX = e.clientX
      lastMouseY = e.clientY
    }
    const onMouseUp = () => { isDragging = false }

    canvas.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)

    const render = () => {
      ctx.clearRect(0, 0, width, height)
      if (!isDragging) {
        angleY += 0.004 * rotationSpeed
        angleX += 0.002 * rotationSpeed
      }

      const cosY = Math.cos(angleY), sinY = Math.sin(angleY)
      const cosX = Math.cos(angleX), sinX = Math.sin(angleX)
      const fov = 400
      const cx = width / 2
      const cy = height / 2

      const projected = nodes.map(n => {
        let x1 = n.baseX * cosY - n.baseZ * sinY
        let z1 = n.baseZ * cosY + n.baseX * sinY
        let y1 = n.baseY * cosX - z1 * sinX
        let z2 = z1 * cosX + n.baseY * sinX
        const scale = fov / (fov + z2 + 250)
        return {
          node: n,
          px: cx + x1 * scale,
          py: cy + y1 * scale,
          scale,
          z: z2
        }
      })

      projected.sort((a, b) => b.z - a.z)

      // Draw connections
      ctx.lineWidth = 1.0
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const p1 = projected[i]
          const p2 = projected[j]
          const dist = Math.hypot(p1.px - p2.px, p1.py - p2.py)
          if (dist < 90) {
            const alpha = (1 - dist / 90) * 0.35 * Math.min(p1.scale, p2.scale)
            ctx.strokeStyle = `rgba(16, 185, 129, ${alpha})`
            ctx.beginPath()
            ctx.moveTo(p1.px, p1.py)
            ctx.lineTo(p2.px, p2.py)
            ctx.stroke()
          }
        }
      }

      // Draw nodes
      projected.forEach(p => {
        const radius = Math.max(3, 6 * p.scale)
        ctx.beginPath()
        ctx.arc(p.px, p.py, radius, 0, Math.PI * 2)

        if (p.node.type === 'substation') {
          ctx.fillStyle = '#059669' // Emerald
        } else if (p.node.type === 'solar') {
          ctx.fillStyle = '#D97706' // Amber
        } else {
          ctx.fillStyle = '#0891B2' // Cyan
        }

        ctx.fill()
      })

      animationId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
      canvas.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }
  }, [rotationSpeed, stationDensity])

  const quickEnter = (targetRole: 'user' | 'station_manager') => {
    if (targetRole === 'user') {
      quickLogin('user_driver')
      navigate('/user/nearest')
    } else {
      quickLogin('manager_vijay')
      navigate('/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-emerald-500 selection:text-white overflow-x-hidden">
      
      {/* ── Single-Line Clean Navigation Header ── */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Zap className="w-4 h-4 text-white fill-white" />
            </div>
            <div>
              <div className="font-extrabold text-base text-slate-900 tracking-tight">
                ChargeSense <span className="text-emerald-600">AI</span>
              </div>
              <div className="text-[9px] text-slate-400 font-semibold tracking-widest uppercase leading-none">MPPKVVCL Smart Grid</div>
            </div>
          </Link>

          {/* Navigation Links - Single Row */}
          <nav className="hidden xl:flex items-center gap-1">
            {[
              { label: 'EV News', href: '/news', Icon: Newspaper },
              { label: 'EV Catalog', href: '/ev-catalog', Icon: Car },
              { label: 'Compare EVs', href: '/ev-compare', Icon: ArrowLeftRight },
              { label: 'EV Guides', href: '/guides', Icon: BookOpen },
              { label: 'Ecopass Card', href: '/pass', Icon: CreditCard },
              { label: 'Web Stories', href: '/stories', Icon: Sparkles },
              { label: 'AI Models & Research', href: '/models', Icon: Brain },
            ].map(item => (
              <Link
                key={item.label}
                to={item.href}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all"
              >
                <item.Icon className="w-3.5 h-3.5 flex-shrink-0" />
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Action Button - Leads to Directed Role Portals at Bottom */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#portals"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm"
            >
              <span>Role Portals</span>
              <ArrowDown className="w-3.5 h-3.5 text-emerald-400" />
            </a>
          </div>
        </div>

        {/* Responsive Horizontal Nav bar for screens below XL */}
        <div className="xl:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-1.5 overflow-x-auto scrollbar-none bg-slate-50/50">
          {[
            { label: 'EV News', href: '/news', Icon: Newspaper },
            { label: 'EV Catalog', href: '/ev-catalog', Icon: Car },
            { label: 'Compare EVs', href: '/ev-compare', Icon: ArrowLeftRight },
            { label: 'EV Guides', href: '/guides', Icon: BookOpen },
            { label: 'Ecopass Card', href: '/pass', Icon: CreditCard },
            { label: 'Web Stories', href: '/stories', Icon: Sparkles },
            { label: 'AI Models & Research', href: '/models', Icon: Brain },
          ].map(item => (
            <Link
              key={item.label}
              to={item.href}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap text-slate-600 hover:text-slate-900 bg-white border border-slate-200 transition-all"
            >
              <item.Icon className="w-3 h-3 flex-shrink-0" />
              {item.label}
            </Link>
          ))}
        </div>
      </header>


      {/* 2. BREAKING EV NEWS TICKER */}
      <div className="bg-emerald-50 border-b border-emerald-200/80 py-2.5 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-extrabold uppercase text-[10px] shrink-0 shadow-sm">
            <Flame className="w-3 h-3 fill-white" /> EV FLASH
          </span>
          <div className="overflow-hidden whitespace-nowrap w-full">
            <div className="inline-block animate-marquee text-slate-700 font-medium space-x-8">
              <span>Tata Curvv EV crosses 15,000 unit deliveries across MP and India</span>
              <span>•</span>
              <span>Madhya Pradesh extends 100% Road Tax &amp; Registration waiver through 2028</span>
              <span>•</span>
              <span>Mahindra XEV 9e 79 kWh flagship test drives open in Indore</span>
              <span>•</span>
              <span>200 Net-Zero Solar EV Plazas commissioned by Indore Smart City Development</span>
              <span>•</span>
              <span>Fleet V2G trial delivers ₹4,200/mo extra income per electric cab in MP</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. HERO SECTION */}
      <section className="relative pt-12 pb-20 lg:pt-16 lg:pb-24 border-b border-slate-200/80 bg-gradient-to-b from-white via-slate-50/50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Hero Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                The Complete Indian Electric Vehicle Ecosystem
              </div>

              <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight font-space leading-[1.1]">
                Smart EV Charging, <br />
                <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
                  Zero Grid Stress.
                </span>
              </h1>

              <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-xl">
                Explore 20+ Indian EVs, plan cross-state journeys, access 5,000+ chargers via <strong>ChargeSense Pass</strong>, read curated EV news, and power smart city grid resilience in Indore.
              </p>

              {/* Quick Feature Chips */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link to="/ev-catalog" className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 shadow-sm text-slate-700 hover:border-emerald-500 hover:text-emerald-700 text-xs font-semibold transition-all flex items-center gap-1.5">
                  <Car className="w-4 h-4 text-emerald-600" /> Browse 20+ Indian EVs
                </Link>
                <Link to="/ev-compare" className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 shadow-sm text-slate-700 hover:border-cyan-500 hover:text-cyan-700 text-xs font-semibold transition-all flex items-center gap-1.5">
                  <ArrowLeftRight className="w-4 h-4 text-cyan-600" /> Compare Specs
                </Link>
                <Link to="/route-planner" className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 shadow-sm text-slate-700 hover:border-purple-500 hover:text-purple-700 text-xs font-semibold transition-all flex items-center gap-1.5">
                  <Navigation className="w-4 h-4 text-purple-600" /> Highway Route Planner
                </Link>
              </div>

              {/* Explore Ecosystem & Jump to Directed Portals */}
              <div className="pt-4 flex flex-col sm:flex-row gap-3.5">
                <Link
                  to="/ev-catalog"
                  className="px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm transition-all shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2"
                >
                  <Car className="w-4 h-4" />
                  <span>Explore EV Catalog</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href="#portals"
                  className="px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 shadow-sm font-bold text-sm transition-all flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 text-purple-600" />
                  <span>View Role Portals (Driver & Manager) ↓</span>
                </a>
              </div>

              {/* Real-time stats */}
              <div className="grid grid-cols-4 gap-4 pt-6 border-t border-slate-200 text-center sm:text-left">
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold text-slate-900 font-space">{counters.stations}+</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">MPPKVVCL Nodes</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 font-space">{(counters.capacity / 1000).toFixed(1)} MW</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Solar Grid Power</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold text-cyan-600 font-space">25k+</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">EV Drivers</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold text-teal-600 font-space">₹16.2L</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">CO₂ Offset Val</div>
                </div>
              </div>
            </div>

            {/* Right 3D Interactive Canvas */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl bg-white border border-slate-200 p-4 shadow-xl overflow-hidden">
                
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-xs">
                  <div className="flex items-center gap-2 text-emerald-700 font-bold">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                    <span>Live 3D Feeder Mesh (Indore)</span>
                  </div>
                  <span className="text-slate-400 text-[10px]">Drag to rotate globe</span>
                </div>

                <div className="relative h-[340px] sm:h-[380px] w-full cursor-grab active:cursor-grabbing bg-slate-50/70 rounded-2xl">
                  <canvas ref={canvasRef} className="w-full h-full rounded-2xl" />
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-[11px] text-slate-500 font-medium">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                    <span>Substations</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-600" />
                    <span>Fast Plazas</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span>Solar Synergies</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. LATEST EV NEWS TICKER & FEATURED STORIES */}
      <section className="py-16 bg-slate-50/70 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-2">
                <Newspaper className="w-3.5 h-3.5" />
                Curated Newsroom • EV Market Intelligence
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-space">
                Latest EV News & Market Developments
              </h2>
            </div>
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
            >
              <span>View All 20+ Articles</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link to="/news" className="group p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="relative h-44 rounded-xl overflow-hidden mb-4 bg-slate-100">
                  <img
                    src="https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=600&auto=format&fit=crop&q=80"
                    alt="Tata Curvv EV"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-600 text-white shadow-sm">
                    Cars
                  </span>
                </div>
                <div className="text-xs text-slate-500 mb-1.5">Sep 12, 2026 • 4 min read</div>
                <h3 className="font-bold text-base text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-2">
                  Tata Curvv EV Crosses 15,000 Deliveries in India: Pricing & Range Breakdown
                </h3>
                <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                  Tata Motors announces landmark milestone for its coupe SUV EV with 55 kWh pack delivering 502 km certified ARAI range.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-emerald-600 font-bold">
                <span>Read Full Story</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link to="/news" className="group p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="relative h-44 rounded-xl overflow-hidden mb-4 bg-slate-100">
                  <img
                    src="https://images.unsplash.com/photo-1558441719-5b0c9a41c107?w=600&auto=format&fit=crop&q=80"
                    alt="MP EV Policy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded text-[10px] font-bold bg-cyan-600 text-white shadow-sm">
                    Policy & Subsidies
                  </span>
                </div>
                <div className="text-xs text-slate-500 mb-1.5">Sep 10, 2026 • 3 min read</div>
                <h3 className="font-bold text-base text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-2">
                  Madhya Pradesh Launches ₹500 Crore EV Subsidies & Free Road Tax Policy Extension
                </h3>
                <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                  MPPKVVCL and Department of Energy announce 100% road tax waiver and ₹10,000/kWh subsidy for commercial and fleet EVs.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-emerald-600 font-bold">
                <span>Read Full Story</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link to="/news" className="group p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="relative h-44 rounded-xl overflow-hidden mb-4 bg-slate-100">
                  <img
                    src="https://images.unsplash.com/photo-1563720223185-11003d516935?w=600&auto=format&fit=crop&q=80"
                    alt="Mahindra XEV 9e"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded text-[10px] font-bold bg-purple-600 text-white shadow-sm">
                    Cars
                  </span>
                </div>
                <div className="text-xs text-slate-500 mb-1.5">Sep 8, 2026 • 5 min read</div>
                <h3 className="font-bold text-base text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-2">
                  Mahindra XEV 9e & BE 6e Electric Flagships Begin Test Drives Across Indore
                </h3>
                <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                  Mahindra unveils its INGLO-platform electric flagships featuring 79 kWh LFP battery, 650 km range, and 175 kW ultra-fast charging.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-emerald-600 font-bold">
                <span>Read Full Story</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. TOP ELECTRIC VEHICLES IN INDIA */}
      <section className="py-16 border-b border-slate-200/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-700 uppercase tracking-wider mb-2">
                <Car className="w-3.5 h-3.5" />
                Electric Vehicle Database
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-space">
                Top Electric Vehicles in India
              </h2>
            </div>
            <Link
              to="/ev-catalog"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 hover:text-cyan-700 transition-colors"
            >
              <span>Explore All 20+ Vehicles</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                brand: 'Tata Motors',
                model: 'Curvv EV',
                type: 'Coupe SUV',
                range: '502 km',
                price: '₹17.49 - 21.99 L',
                battery: '55 kWh',
                image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=600&auto=format&fit=crop&q=80'
              },
              {
                brand: 'MG Motor',
                model: 'Windsor EV',
                type: 'CUV (BaaS)',
                range: '331 km',
                price: '₹9.99 - 15.49 L',
                battery: '38 kWh',
                image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&auto=format&fit=crop&q=80'
              },
              {
                brand: 'Mahindra',
                model: 'XEV 9e',
                type: 'Luxury SUV',
                range: '650 km',
                price: '₹21.90 - 29.50 L',
                battery: '79 kWh',
                image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=600&auto=format&fit=crop&q=80'
              },
              {
                brand: 'Ather Energy',
                model: '450 Apex',
                type: 'Smart Scooter',
                range: '157 km',
                price: '₹1.89 Lakh',
                battery: '3.7 kWh',
                image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&auto=format&fit=crop&q=80'
              }
            ].map((car, idx) => (
              <Link
                key={idx}
                to="/ev-catalog"
                className="group rounded-2xl bg-white border border-slate-200 hover:border-cyan-500 hover:shadow-md p-4 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-40 rounded-xl overflow-hidden mb-3 bg-slate-100">
                    <img
                      src={car.image}
                      alt={car.model}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-white/90 backdrop-blur text-cyan-800 border border-cyan-200">
                      {car.type}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-500 font-semibold">{car.brand}</div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-cyan-700 transition-colors">
                    {car.model}
                  </h3>

                  <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 text-[11px]">
                    <div>
                      <span className="text-slate-400 block">ARAI Range</span>
                      <span className="font-bold text-slate-800">{car.range}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Battery Pack</span>
                      <span className="font-bold text-emerald-600">{car.battery}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">{car.price}</span>
                  <span className="text-xs text-cyan-600 font-bold group-hover:translate-x-1 transition-transform">Specs →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CHARGESENSE PASS BANNER */}
      <section className="py-16 bg-slate-50/80 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-emerald-700 via-teal-800 to-slate-900 p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-xl text-white">
            <div className="space-y-4 max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur text-emerald-200 text-xs font-bold uppercase tracking-wider">
                <CreditCard className="w-3.5 h-3.5" />
                ChargeSense Pass • Universal EV Card
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-space leading-tight">
                One Digital Card for All Public EV Chargers in MP
              </h2>
              <p className="text-emerald-100 text-sm sm:text-base leading-relaxed">
                Recharge with UPI, tap-to-charge at 5,000+ interoperable public chargers (Tata Power, Ather, Kazam, ChargeSense), and earn flat 15% Green Cashback during solar hours.
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <Link
                  to="/pass"
                  className="px-6 py-3 rounded-xl bg-white text-slate-950 font-bold text-xs hover:bg-emerald-50 transition-all shadow-md flex items-center gap-2"
                >
                  <Zap className="w-4 h-4 text-emerald-600" />
                  <span>Activate Free Digital Pass</span>
                </Link>
                <Link
                  to="/partner"
                  className="px-6 py-3 rounded-xl bg-black/40 hover:bg-black/60 text-white font-semibold text-xs border border-white/20 transition-all flex items-center gap-2"
                >
                  <Building2 className="w-4 h-4 text-emerald-300" />
                  <span>Install Charger at Your Land</span>
                </Link>
              </div>
            </div>

            {/* Visual Digital Card Preview */}
            <div className="w-full lg:w-96 rounded-2xl p-6 bg-gradient-to-tr from-emerald-500 via-teal-600 to-slate-800 border border-white/30 shadow-2xl text-white space-y-6">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm font-space tracking-wider">ChargeSense PASS</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-black/40 text-emerald-200 font-mono font-bold">RFID • UPI</span>
              </div>
              <div className="font-mono text-xs tracking-widest text-emerald-100">
                CS-IND-9482-6102
              </div>
              <div className="flex items-end justify-between pt-2 border-t border-white/20">
                <div>
                  <div className="text-[9px] text-emerald-200 uppercase">Cardholder</div>
                  <div className="text-xs font-bold">MP ELECTRIC FLEET</div>
                </div>
                <div className="text-right">
                  <div className="text-[9px] text-emerald-200 uppercase">Live Balance</div>
                  <div className="text-base font-extrabold font-mono text-white">₹2,450</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. TWO ROLE ACCESS HUBS */}
      <section id="portals" className="py-20 border-b border-slate-200/80 bg-white scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900 font-space">
              Two Dedicated Role Portals
            </h2>
            <p className="text-slate-500 text-sm mt-2">
              Clean separation of views for retail EV drivers and grid charging station operators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-8">
            
            {/* 1. Driver Portal */}
            <div className="rounded-3xl bg-white border border-slate-200 hover:border-emerald-500 p-8 flex flex-col justify-between transition-all shadow-sm hover:shadow-xl">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Car className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">For Citizens & Fleets</span>
                  <h3 className="text-xl font-bold text-slate-900 mt-1">EV Driver Portal</h3>
                  <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
                    Live Indore station map, fast slot booking, UPI receipts, V2G battery health monitor, and real-time TOD green pricing.
                  </p>
                </div>
                <ul className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Nearest Charger GPS Routing
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Digital Passes & GST Receipts
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Automatic Solar Discounts
                  </li>
                </ul>
              </div>

              <button
                onClick={() => quickEnter('user')}
                className="mt-8 w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20"
              >
                <span>Enter Driver Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 2. Station Manager Portal */}
            <div className="rounded-3xl bg-white border border-slate-200 hover:border-purple-500 p-8 flex flex-col justify-between transition-all shadow-sm hover:shadow-xl">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">For Hub Operators</span>
                  <h3 className="text-xl font-bold text-slate-900 mt-1">Station Operations Hub</h3>
                  <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
                    24h feeder forecasting, RL dynamic pricing, solar synergy optimization, transformer alerts, and expansion ROI plans.
                  </p>
                </div>
                <ul className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600" /> PINN & RL Load Scheduling
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600" /> Solar Rooftop Feed Optimization
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600" /> Transformer Degradation Guard
                  </li>
                </ul>
              </div>

              <button
                onClick={() => quickEnter('station_manager')}
                className="mt-8 w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-md shadow-purple-500/20"
              >
                <span>Enter Manager Hub</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* 8. FOOTER */}
      <footer className="bg-slate-50 border-t border-slate-200 py-14 text-xs text-slate-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            
            <div className="col-span-2 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <Zap className="w-4 h-4 text-emerald-700" />
                </div>
                <span className="font-bold text-slate-900 text-base font-space">ChargeSense AI</span>
              </div>
              <p className="text-slate-500 text-xs leading-relaxed max-w-sm">
                India's leading intelligent EV charging and grid orchestration platform, built for Smart Cities and MPPKVVCL power distribution grids.
              </p>
              <div className="text-[11px] text-emerald-700 font-semibold">
                National Clean Energy & Smart EV Grid Platform
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-slate-900 font-bold text-xs uppercase tracking-wider">EV Platform</div>
              <ul className="space-y-1.5">
                <li><Link to="/news" className="hover:text-emerald-600 transition-colors">EV News Hub</Link></li>
                <li><Link to="/ev-catalog" className="hover:text-emerald-600 transition-colors">Vehicle Catalog</Link></li>
                <li><Link to="/ev-compare" className="hover:text-emerald-600 transition-colors">Compare EVs</Link></li>
                <li><Link to="/route-planner" className="hover:text-emerald-600 transition-colors">Route Planner</Link></li>
                <li><Link to="/stories" className="hover:text-emerald-600 transition-colors">Quick Bites</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="text-slate-900 font-bold text-xs uppercase tracking-wider">Charging</div>
              <ul className="space-y-1.5">
                <li><Link to="/pass" className="hover:text-emerald-600 transition-colors">ChargeSense Pass</Link></li>
                <li><Link to="/accessories" className="hover:text-emerald-600 transition-colors">EV Accessories</Link></li>
                <li><Link to="/partner" className="hover:text-emerald-600 transition-colors">Install EV Charger</Link></li>
                <li><Link to="/guides" className="hover:text-emerald-600 transition-colors">Subsidy Guide</Link></li>
                <li><Link to="/about" className="hover:text-emerald-600 transition-colors">About Mission</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="text-slate-900 font-bold text-xs uppercase tracking-wider">Role Portals</div>
              <ul className="space-y-1.5">
                <li><button onClick={() => quickEnter('user')} className="hover:text-emerald-600 text-left">EV Driver View</button></li>
                <li><button onClick={() => quickEnter('station_manager')} className="hover:text-emerald-600 text-left">Station Manager</button></li>
                <li><button onClick={() => openLoginModal()} className="hover:text-emerald-600 text-left">Switch Role</button></li>
              </ul>
            </div>

          </div>

          <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <div>
              © 2026 ChargeSense AI & MPPKVVCL. India's Intelligent EV Charging & Grid Orchestration Platform.
            </div>
            <div className="flex items-center gap-4">
              <span>Indore Smart Grid Node</span>
              <span>•</span>
              <span>Privacy Policy</span>
              <span>•</span>
              <span>Terms of Service</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  )
}
