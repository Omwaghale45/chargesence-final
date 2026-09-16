import { useState } from 'react'
import { Sparkles, ChevronLeft, ChevronRight, Share2, Heart, Zap, X } from 'lucide-react'

interface Story {
  id: string
  title: string
  category: string
  bgImage: string
  fact: string
  statNumber: string
  statLabel: string
  tip: string
}

const STORIES: Story[] = [
  {
    id: 'sb-1',
    title: 'The 80% Fast Charge Secret',
    category: 'Charging Hack',
    bgImage: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&auto=format&fit=crop&q=80',
    statNumber: '2X Slower',
    statLabel: 'Charging speed beyond 80% SoC on DC fast chargers',
    fact: 'Lithium ions pack tightly near full capacity. Charging 10-80% takes 35 mins, but 80-100% takes another 40 mins!',
    tip: 'Unplug at 80% on road trips to save both time and money.'
  },
  {
    id: 'sb-2',
    title: 'Indore: Cleanest City, Greenest Fleet',
    category: 'Local Milestone',
    bgImage: 'https://images.unsplash.com/photo-1558441719-5b0c9a41c107?w=800&auto=format&fit=crop&q=80',
    statNumber: '25,000+',
    statLabel: 'Registered EVs running in Indore District (2026)',
    fact: 'Indore has the highest per-capita EV penetration in Madhya Pradesh with 100% electrified municipal garbage vans and 150+ i-Bus electric fleets.',
    tip: 'Charge at municipal solar plazas during daytime for 15% lower rates.'
  },
  {
    id: 'sb-3',
    title: 'How V2G Pays Your Grocery Bill',
    category: 'Earn with EV',
    bgImage: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800&auto=format&fit=crop&q=80',
    statNumber: '₹4,200',
    statLabel: 'Average monthly earnings by feeding energy back to grid',
    fact: 'When grid demand peaks at 7 PM during summer, utilities pay up to ₹14.50/kWh to draw power back from plugged-in EVs.',
    tip: 'Enable V2G on ChargeSense AI to monetize your car battery safely.'
  },
  {
    id: 'sb-4',
    title: 'LFP vs NMC: Which Battery Wins?',
    category: 'Battery Science',
    bgImage: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=800&auto=format&fit=crop&q=80',
    statNumber: '3,000+',
    statLabel: 'Full cycles life for LFP cells before 80% health',
    fact: 'LFP (Lithium Iron Phosphate) resists high Indian summer temperatures far better than NMC and can be safely charged to 100% regularly.',
    tip: 'Tata and MG predominantly use LFP chemistry in their Indian line-ups.'
  },
  {
    id: 'sb-5',
    title: 'Why Regenerative Braking Changes Everything',
    category: 'Driving Tip',
    bgImage: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&auto=format&fit=crop&q=80',
    statNumber: '20-30%',
    statLabel: 'Range recovered during urban stop-and-go driving',
    fact: 'Electric motors reverse polarity when you lift off the accelerator, acting as generators that slow the car while pumping electricity back into the pack.',
    tip: 'Set Regen level to Level 3 / One-Pedal driving in city traffic.'
  }
]

export function QuickBites() {
  const [activeStoryIdx, setActiveStoryIdx] = useState<number | null>(null)
  const [likes, setLikes] = useState<Record<string, number>>({
    'sb-1': 142, 'sb-2': 289, 'sb-3': 415, 'sb-4': 198, 'sb-5': 310
  })

  const handleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setLikes(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
  }

  const prevStory = () => {
    if (activeStoryIdx !== null && activeStoryIdx > 0) {
      setActiveStoryIdx(activeStoryIdx - 1)
    }
  }

  const nextStory = () => {
    if (activeStoryIdx !== null && activeStoryIdx < STORIES.length - 1) {
      setActiveStoryIdx(activeStoryIdx + 1)
    }
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 pb-20">
      {/* Header */}
      <div className="border-b border-slate-200 bg-slate-50 py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            Ecogears Web Stories Equivalent • Micro EV Knowledge
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight font-space">
            Quick Bites & Web Stories
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl">
            Bite-sized EV facts, driving tips, battery hacks, and local statistics in immersive visual story format.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Story Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
          {STORIES.map((story, idx) => (
            <div
              key={story.id}
              onClick={() => setActiveStoryIdx(idx)}
              className="group relative h-80 sm:h-96 rounded-3xl overflow-hidden cursor-pointer border border-slate-200 hover:border-emerald-500 transition-all duration-300 hover:scale-[1.02] shadow-md flex flex-col justify-between p-4"
            >
              <img
                src={story.bgImage}
                alt={story.title}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-black/30" />

              <div className="relative z-10 flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
                  {story.category}
                </span>
                <button
                  onClick={(e) => handleLike(story.id, e)}
                  className="p-1.5 rounded-full bg-black/50 backdrop-blur text-white hover:text-rose-400 transition-colors flex items-center gap-1 text-[11px]"
                >
                  <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                  <span>{likes[story.id]}</span>
                </button>
              </div>

              <div className="relative z-10 text-white">
                <div className="text-emerald-300 font-extrabold text-xl sm:text-2xl font-space leading-none mb-1">
                  {story.statNumber}
                </div>
                <h3 className="font-bold text-sm sm:text-base text-white leading-snug group-hover:text-emerald-300 transition-colors">
                  {story.title}
                </h3>
                <p className="text-[11px] text-slate-200 line-clamp-2 mt-1">
                  {story.fact}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Fullscreen Story Reader */}
      {activeStoryIdx !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md h-[85vh] rounded-3xl overflow-hidden border border-slate-700 bg-slate-950 shadow-2xl flex flex-col justify-between p-6 text-white">
            <img
              src={STORIES[activeStoryIdx].bgImage}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/40" />

            <div className="relative z-10">
              <div className="flex gap-1.5 mb-4">
                {STORIES.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-all ${
                      i === activeStoryIdx ? 'bg-emerald-400' : i < activeStoryIdx ? 'bg-white' : 'bg-white/20'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold uppercase">
                  {STORIES[activeStoryIdx].category}
                </span>
                <button
                  onClick={() => setActiveStoryIdx(null)}
                  className="p-1.5 rounded-full bg-black/70 text-white hover:text-emerald-400 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="relative z-10 space-y-4">
              <div className="inline-block px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-2xl font-extrabold font-mono">
                {STORIES[activeStoryIdx].statNumber}
              </div>
              <div className="text-xs text-emerald-300 font-semibold uppercase tracking-wider">
                {STORIES[activeStoryIdx].statLabel}
              </div>

              <h2 className="text-2xl font-bold text-white font-space leading-tight">
                {STORIES[activeStoryIdx].title}
              </h2>

              <p className="text-sm text-slate-200 leading-relaxed bg-black/50 backdrop-blur p-4 rounded-2xl border border-white/10">
                {STORIES[activeStoryIdx].fact}
              </p>

              <div className="p-3.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-xs text-emerald-300 flex items-start gap-2">
                <Zap className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong className="text-white">Pro Tip:</strong> {STORIES[activeStoryIdx].tip}</span>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/10">
              <button
                onClick={prevStory}
                disabled={activeStoryIdx === 0}
                className="px-4 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs font-semibold disabled:opacity-30 flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <button
                onClick={(e) => handleLike(STORIES[activeStoryIdx].id, e)}
                className="p-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center gap-1.5 text-xs font-bold"
              >
                <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
                <span>{likes[STORIES[activeStoryIdx].id]}</span>
              </button>
              <button
                onClick={nextStory}
                disabled={activeStoryIdx === STORIES.length - 1}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-30 flex items-center gap-1"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
