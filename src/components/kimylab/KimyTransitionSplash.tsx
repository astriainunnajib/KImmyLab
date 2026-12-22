'use client'

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
} from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import {
  isSoundEnabled,
  playBubble,
  playFlaskSpill,
  playPop,
  setSoundEnabled,
  subscribeSoundChange,
} from './kimy-sound'

export function KimySoundToggle({ compact = false }: { compact?: boolean }) {
  const enabled = useSyncExternalStore(
    subscribeSoundChange,
    isSoundEnabled,
    () => true,
  )

  return (
    <button
      type="button"
      onClick={() => {
        const next = !enabled
        setSoundEnabled(next)
        if (next) playPop(1.15)
      }}
      aria-pressed={enabled}
      aria-label={enabled ? 'Matikan efek suara KimyLab' : 'Aktifkan efek suara KimyLab'}
      title={enabled ? 'Suara Aktif' : 'Suara Bisu'}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-bold shadow-2xs transition active:scale-95 ${
        enabled
          ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
          : 'border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600'
      }`}
    >
      {enabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
      {!compact && <span className="hidden sm:inline">{enabled ? 'Suara' : 'Bisu'}</span>}
    </button>
  )
}

interface TapSplash {
  id: number
  x: number
  y: number
}

const RADIAL_DROPS = [
  { dx: '-220px', dy: '-110px', size: 22, color: '#22d3ee', delay: '0ms' },
  { dx: '-150px', dy: '-165px', size: 15, color: '#818cf8', delay: '35ms' },
  { dx: '-290px', dy: '-25px', size: 26, color: '#38bdf8', delay: '50ms' },
  { dx: '-90px', dy: '-190px', size: 13, color: '#67e8f9', delay: '80ms' },
  { dx: '65px', dy: '-165px', size: 17, color: '#a5b4fc', delay: '45ms' },
  { dx: '175px', dy: '-120px', size: 22, color: '#22d3ee', delay: '20ms' },
  { dx: '260px', dy: '-45px', size: 20, color: '#38bdf8', delay: '65ms' },
  { dx: '-240px', dy: '45px', size: 16, color: '#5eead4', delay: '95ms' },
  { dx: '215px', dy: '40px', size: 16, color: '#c4b5fd', delay: '75ms' },
  { dx: '-45px', dy: '-130px', size: 24, color: '#7dd3fc', delay: '30ms' },
]

const RISING_BUBBLES = [
  { left: '8%', size: 24, delay: '0ms' },
  { left: '19%', size: 14, delay: '140ms' },
  { left: '31%', size: 28, delay: '70ms' },
  { left: '46%', size: 18, delay: '220ms' },
  { left: '59%', size: 26, delay: '110ms' },
  { left: '72%', size: 16, delay: '260ms' },
  { left: '83%', size: 22, delay: '50ms' },
  { left: '92%', size: 15, delay: '190ms' },
]

const FUN_REACTIONS = [
  'Byuur! Cairan KimyLab tumpah melebar!',
  'Bloop-bloop! Reaksinya makin meriah!',
  'Ciprat! Gelembung penuh warna!',
  'Wush! Gelas Erlenmeyer siap beraksi!',
]

export default function KimyTransitionSplash({
  studioTitle,
  subtitle = 'Menyiapkan laboratorium interaktif KimyLab…',
  accentColor = '#38bdf8',
  durationMs = 2150,
}: {
  studioTitle: string
  subtitle?: string
  accentColor?: string
  durationMs?: number
}) {
  // Phases: wiggle -> spill (flask tips & liquid floods wide across viewport) -> wipe (wave washes out) -> done
  const [phase, setPhase] = useState<'wiggle' | 'spill' | 'wipe' | 'done'>('wiggle')
  const [tapCount, setTapCount] = useState(0)
  const [splashes, setSplashes] = useState<TapSplash[]>([])
  const splashIdRef = useRef(0)

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    playFlaskSpill()

    if (reduced) {
      const tEnd = window.setTimeout(() => setPhase('done'), 320)
      return () => window.clearTimeout(tEnd)
    }

    const tSpill = window.setTimeout(() => setPhase('spill'), 320)
    const tWipe = window.setTimeout(() => setPhase('wipe'), Math.max(1500, durationMs - 520))
    const tDone = window.setTimeout(() => setPhase('done'), durationMs)

    return () => {
      window.clearTimeout(tSpill)
      window.clearTimeout(tWipe)
      window.clearTimeout(tDone)
    }
  }, [durationMs])

  const triggerInteractiveSplash = (e: MouseEvent<HTMLElement>) => {
    playBubble()
    setTapCount((c) => c + 1)
    if (phase === 'wiggle') setPhase('spill')

    const id = ++splashIdRef.current
    const x = e.clientX
    const y = e.clientY
    setSplashes((prev) => [...prev.slice(-6), { id, x, y }])
    window.setTimeout(() => {
      setSplashes((prev) => prev.filter((item) => item.id !== id))
    }, 900)
  }

  if (phase === 'done') return null

  const isSpilling = phase === 'spill' || phase === 'wipe'
  const isWiping = phase === 'wipe'
  const reactionText =
    tapCount > 0 ? FUN_REACTIONS[(tapCount - 1) % FUN_REACTIONS.length] : subtitle

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={triggerInteractiveSplash}
      className={`fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center overflow-hidden select-none transition-opacity duration-500 ${
        isWiping ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 34%, #ffffff 0%, #eff8ff 52%, #e6eeff 100%)',
      }}
    >
      {/* Interactive Click-to-Splash Bursts */}
      {splashes.map((sp) => (
        <div
          key={`tap-${sp.id}`}
          className="pointer-events-none fixed z-40"
          style={{ left: sp.x, top: sp.y }}
          aria-hidden="true"
        >
          {[
            { dx: '-64px', dy: '-54px', c: '#22d3ee' },
            { dx: '58px', dy: '-60px', c: '#818cf8' },
            { dx: '-74px', dy: '18px', c: '#38bdf8' },
            { dx: '70px', dy: '22px', c: '#5eead4' },
            { dx: '0px', dy: '-82px', c: '#a5b4fc' },
            { dx: '14px', dy: '54px', c: '#7dd3fc' },
          ].map((d, idx) => (
            <span
              key={`td-${idx}`}
              className="kimy-splash-drop absolute -top-2 -left-2 size-4 rounded-full shadow-xs"
              style={
                {
                  backgroundColor: d.c,
                  '--dx': d.dx,
                  '--dy': d.dy,
                } as CSSProperties
              }
            />
          ))}
        </div>
      ))}

      {/* WIDE-SPREADING LIQUID SPLASH WAVE FLOODING ACROSS THE ENTIRE VIEWPORT */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-10 overflow-hidden transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          height: '115vh',
          transform:
            phase === 'wiggle'
              ? 'translateY(112vh)'
              : phase === 'spill'
                ? 'translateY(52vh)'
                : 'translateY(-112vh)',
        }}
      >
        {/* Back lavender undulating wave */}
        <div className="kimy-wave-drift-reverse absolute top-0 left-0 flex w-[200%]">
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="h-28 w-1/2 sm:h-36">
            <path
              d="M0,74 C200,152 380,4 640,78 C900,152 1180,12 1440,74 L1440,160 L0,160 Z"
              fill="#818cf8"
              fillOpacity="0.65"
            />
          </svg>
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="h-28 w-1/2 sm:h-36">
            <path
              d="M0,74 C200,152 380,4 640,78 C900,152 1180,12 1440,74 L1440,160 L0,160 Z"
              fill="#818cf8"
              fillOpacity="0.65"
            />
          </svg>
        </div>

        {/* Mid bright turquoise cyan wave */}
        <div className="kimy-wave-drift absolute top-4 left-0 flex w-[200%]">
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="h-28 w-1/2 sm:h-36">
            <path
              d="M0,64 C240,0 440,145 720,68 C1000,-10 1220,140 1440,64 L1440,160 L0,160 Z"
              fill="#22d3ee"
              fillOpacity="0.92"
            />
          </svg>
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="h-28 w-1/2 sm:h-36">
            <path
              d="M0,64 C240,0 440,145 720,68 C1000,-10 1220,140 1440,64 L1440,160 L0,160 Z"
              fill="#22d3ee"
              fillOpacity="0.92"
            />
          </svg>
        </div>

        {/* Front glossy KimyLab potion wave with white foam highlight */}
        <div className="kimy-wave-drift absolute top-10 left-0 flex w-[200%]">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="h-24 w-1/2 sm:h-28">
            <defs>
              <linearGradient id="kimy-liquid-grad-a" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor={accentColor} />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
            <path
              d="M0,42 C260,96 460,6 740,52 C1020,98 1240,14 1440,42 L1440,120 L0,120 Z"
              fill="url(#kimy-liquid-grad-a)"
            />
            <path
              d="M0,44 C260,98 460,8 740,54 C1020,100 1240,16 1440,44"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4"
              strokeOpacity="0.55"
            />
          </svg>
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="h-24 w-1/2 sm:h-28">
            <defs>
              <linearGradient id="kimy-liquid-grad-b" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor={accentColor} />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
            <path
              d="M0,42 C260,96 460,6 740,52 C1020,98 1240,14 1440,42 L1440,120 L0,120 Z"
              fill="url(#kimy-liquid-grad-b)"
            />
            <path
              d="M0,44 C260,98 460,8 740,54 C1020,100 1240,16 1440,44"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4"
              strokeOpacity="0.55"
            />
          </svg>
        </div>

        {/* Rich gradient liquid body below the wave crest */}
        <div
          className="absolute inset-x-0 top-28 bottom-0"
          style={{
            background: `linear-gradient(155deg, #38bdf8 0%, ${accentColor} 46%, #6366f1 100%)`,
          }}
        >
          {/* Floating translucent chemical bubbles rising inside the spilled ocean */}
          {RISING_BUBBLES.map((b, i) => (
            <span
              key={`rise-${i}`}
              className="kimy-bubble-float absolute top-20 rounded-full border-2 border-white/70 bg-white/30"
              style={{
                left: b.left,
                width: b.size,
                height: b.size,
                animationDelay: b.delay,
              }}
            />
          ))}
        </div>
      </div>

      {/* CENTER STAGE: KAWAII SPILLING ERLENMEYER FLASK + CONNECTED POUR STREAM + WIDE SPLASH */}
      <div className="relative z-20 -mt-16 flex flex-col items-center px-6 text-center">
        <div className="relative mb-2 flex h-48 w-80 items-center justify-center sm:h-52 sm:w-96">
          {isSpilling && (
            <>
              {/* Big wide expanding liquid splash puddle right underneath the pour */}
              <div
                aria-hidden="true"
                className="kimy-puddle-spread pointer-events-none absolute -bottom-10 left-1/2 h-16 w-72 -translate-x-1/2 rounded-full"
                style={{
                  background:
                    'radial-gradient(ellipse at center, #22d3ee 0%, #38bdf8 55%, rgba(129,140,248,0.22) 100%)',
                }}
              />

              {/* Flying cartoon liquid splash droplets bursting wide */}
              {RADIAL_DROPS.map((drop, idx) => (
                <span
                  key={`drop-${idx}`}
                  aria-hidden="true"
                  className="kimy-splash-drop pointer-events-none absolute bottom-2 left-1/2 rounded-full shadow-sm"
                  style={
                    {
                      width: drop.size,
                      height: drop.size,
                      backgroundColor: drop.color,
                      animationDelay: drop.delay,
                      '--dx': drop.dx,
                      '--dy': drop.dy,
                    } as CSSProperties
                  }
                />
              ))}

              {/* Glossy pouring liquid stream connected seamlessly from tilted flask mouth down into wave */}
              <svg
                aria-hidden="true"
                viewBox="0 0 260 280"
                className="pointer-events-none absolute top-4 left-2 h-72 w-64 overflow-visible"
              >
                <defs>
                  <linearGradient id="kimy-stream-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#67e8f9" />
                    <stop offset="52%" stopColor="#22d3ee" />
                    <stop offset="100%" stopColor="#818cf8" />
                  </linearGradient>
                </defs>
                {/* Thick bubbly waterfall arc pouring into the spreading ocean */}
                <path
                  d="M118,52 C74,60 54,110 48,255 C74,264 102,262 114,248 C96,170 98,104 134,76 Z"
                  fill="url(#kimy-stream-grad)"
                  opacity="0.96"
                />
                {/* Glossy white highlight running down the liquid stream */}
                <path
                  d="M110,64 C84,82 72,135 69,224"
                  stroke="#ffffff"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  opacity="0.7"
                  fill="none"
                />
                {/* Little splash crown where stream hits the wave */}
                <circle cx="52" cy="232" r="9" fill="#67e8f9" opacity="0.85" />
                <circle cx="110" cy="226" r="7" fill="#a5b4fc" opacity="0.85" />
                <circle cx="34" cy="210" r="5.5" fill="#22d3ee" opacity="0.85" />
              </svg>
            </>
          )}

          {/* Interactive Cute Kawaii Erlenmeyer Flask Button */}
          <button
            type="button"
            aria-label="Goyangkan gelas Erlenmeyer KimyLab"
            onClick={(e) => {
              e.stopPropagation()
              triggerInteractiveSplash(e)
            }}
            className={`group relative z-10 origin-center transition-transform focus:outline-none ${
              isSpilling ? 'kimy-flask-tip' : 'kimy-flask-wiggle'
            }`}
          >
            <svg
              viewBox="0 0 180 185"
              className="h-44 w-44 drop-shadow-[0_16px_26px_rgba(30,64,175,0.24)] transition-transform duration-150 group-hover:scale-105 group-active:scale-95 sm:h-48 sm:w-48"
            >
              <defs>
                <linearGradient id="flask-potion" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#67e8f9" />
                  <stop offset="48%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#818cf8" />
                </linearGradient>
                <linearGradient id="flask-glass" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
                  <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.9" />
                </linearGradient>
                <clipPath id="flask-body-clip">
                  <path d="M72 34 H108 V68 L149 144 C155 155 147 168 134 168 H46 C33 168 25 155 31 144 L72 68 Z" />
                </clipPath>
              </defs>

              <circle cx="90" cy="116" r="66" fill="#38bdf8" opacity="0.18" />

              {/* Erlenmeyer Glass Body */}
              <path
                d="M72 34 H108 V68 L149 144 C155 155 147 168 134 168 H46 C33 168 25 155 31 144 L72 68 Z"
                fill="url(#flask-glass)"
                stroke="#1e3a5f"
                strokeWidth="5.5"
                strokeLinejoin="round"
              />

              {/* Swirling Potion Liquid Inside Flask */}
              <g clipPath="url(#flask-body-clip)">
                <path
                  d={
                    isSpilling
                      ? 'M12 64 Q68 42 112 74 T176 90 L176 180 L12 180 Z'
                      : 'M12 104 Q54 90 90 104 T176 102 L176 180 L12 180 Z'
                  }
                  fill="url(#flask-potion)"
                />
                <circle cx="64" cy="144" r="6" fill="#ffffff" opacity="0.6" />
                <circle cx="116" cy="136" r="4.5" fill="#ffffff" opacity="0.65" />
                <circle cx="92" cy="152" r="3.5" fill="#ffffff" opacity="0.55" />
                <circle cx="82" cy="120" r="5" fill="#e0f2fe" opacity="0.7" />
              </g>

              {/* Flask Neck Lip / Rim */}
              <rect
                x="62"
                y="22"
                width="56"
                height="15"
                rx="7.5"
                fill="#ffffff"
                stroke="#1e3a5f"
                strokeWidth="5.5"
              />

              {/* Measurement Ticks */}
              <path
                d="M114 96 H125 M122 114 H132 M128 132 H140"
                stroke="#1e3a5f"
                strokeOpacity="0.34"
                strokeWidth="3.2"
                strokeLinecap="round"
              />

              {/* Glossy Glass Reflection */}
              <path
                d="M66 84 L46 132"
                stroke="#ffffff"
                strokeWidth="5.5"
                strokeLinecap="round"
                opacity="0.85"
              />

              {/* KAWAII FACE ON THE FLASK */}
              {isSpilling ? (
                <g
                  stroke="#162847"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                >
                  <path d="M64 114 L74 120 L64 126" />
                  <path d="M116 114 L106 120 L116 126" />
                  <path
                    d="M81 124 Q90 139 99 124 Z"
                    fill="#ff7aa2"
                    stroke="#162847"
                    strokeWidth="3.2"
                  />
                  <ellipse cx="59" cy="131" rx="7" ry="4" fill="#fb7185" opacity="0.6" stroke="none" />
                  <ellipse cx="121" cy="131" rx="7" ry="4" fill="#fb7185" opacity="0.6" stroke="none" />
                </g>
              ) : (
                <g>
                  <circle cx="71" cy="118" r="6" fill="#162847" />
                  <circle cx="69" cy="116" r="2.2" fill="#ffffff" />
                  <circle cx="109" cy="118" r="6" fill="#162847" />
                  <circle cx="107" cy="116" r="2.2" fill="#ffffff" />
                  <path
                    d="M82 125 Q90 134 98 125"
                    stroke="#162847"
                    strokeWidth="3.8"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <ellipse cx="59" cy="127" rx="6.5" ry="3.8" fill="#fb7185" opacity="0.55" />
                  <ellipse cx="121" cy="127" rx="6.5" ry="3.8" fill="#fb7185" opacity="0.55" />
                </g>
              )}

              {/* Cute sparkles above the neck */}
              <path
                d="M90 4 L92.5 10.5 L99 13 L92.5 15.5 L90 22 L87.5 15.5 L81 13 L87.5 10.5 Z"
                fill="#fbbf24"
              />
              <circle cx="126" cy="24" r="4" fill="#38bdf8" />
              <circle cx="52" cy="30" r="3.5" fill="#a78bfa" />
            </svg>
          </button>
        </div>

        {/* Canonical KimyLab Signature Wordmark */}
        <div className="mt-4 flex flex-col items-center rounded-3xl bg-white/80 px-6 py-3 shadow-lg backdrop-blur-md">
          <span className="brand-type !text-[34px]">
            Kimy<span className="brand-lab">Lab</span>
          </span>
          <h2 className="mt-0.5 text-lg font-black tracking-tight text-slate-900 sm:text-xl">
            {studioTitle}
          </h2>
          <p className="mt-0.5 max-w-md text-xs font-semibold text-slate-600 sm:text-sm">
            {reactionText}
          </p>
        </div>
      </div>

      {/* Interactive Hint & Instant Skip Button */}
      <div className="fixed right-5 bottom-5 z-30 flex items-center gap-2">
        <span className="hidden rounded-full bg-white/85 px-3.5 py-1.5 text-[11px] font-bold text-slate-700 shadow-xs backdrop-blur-xs sm:inline">
          Klik di mana saja untuk cipratan air!
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            playPop(1.2)
            setPhase('wipe')
            window.setTimeout(() => setPhase('done'), 300)
          }}
          className="rounded-full border border-white/70 bg-slate-900/90 px-4 py-2 text-xs font-bold text-white shadow-md backdrop-blur-xs transition hover:bg-slate-800 active:scale-95"
        >
          Langsung Masuk →
        </button>
      </div>
    </div>
  )
}
