'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Pause, Play, Sparkles } from 'lucide-react'
import {
  FOUNDER_LIQUID_PALETTES,
  createExplosionSim,
  getActiveParticleCount,
  renderExplosionSim,
  spawnFlaskExplosion,
  stepExplosionSim,
  type ExplosionSimState,
} from './flask-explosion-engine'

type FounderRole = 'CEO' | 'CFO' | 'CMO' | 'CTO'

type FounderConfig = {
  name: string
  role: FounderRole
  focus: string
  image: string
  color: string
  dark: string
  /** Flask mouth origin inside the unflipped 690x675 portrait stage */
  flask: {
    left: string
    top: string
  }
}

const founders: FounderConfig[] = [
  {
    name: 'Rida Astria, S.Pd',
    role: 'CEO',
    focus: 'Strategi & kepemimpinan',
    image: 'rida',
    color: '#4eaaff',
    dark: '#155695',
    flask: { left: '22.5%', top: '57.0%' },
  },
  {
    name: 'Rahmah Inayah, S.M',
    role: 'CFO',
    focus: 'Keuangan',
    image: 'rahmah',
    color: '#f489c5',
    dark: '#a13573',
    flask: { left: '22.8%', top: '56.5%' },
  },
  {
    name: 'Yasmin Azhara Malik, S.Pd',
    role: 'CMO',
    focus: 'Pemasaran',
    image: 'yasmin',
    color: '#50d6a0',
    dark: '#12674d',
    flask: { left: '22.0%', top: '57.5%' },
  },
  {
    name: 'Astri Ainun Najib, S.Pd',
    role: 'CTO',
    focus: 'Teknologi',
    image: 'astri',
    color: '#ae95ff',
    dark: '#6042ad',
    flask: { left: '23.0%', top: '57.0%' },
  },
]

export default function Founders() {
  const gridRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const originRefs = useRef<Record<string, HTMLSpanElement | null>>({})
  const roleRefs = useRef<Record<string, HTMLSpanElement | null>>({})

  const simRef = useRef<ExplosionSimState>(createExplosionSim())
  const rafRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number>(0)
  const staggerTimersRef = useRef<number[]>([])
  const canvasSizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 0,
    height: 0,
    dpr: 1,
  })

  const [inView, setInView] = useState(false)
  const [paused, setPaused] = useState(false)
  const [recoilTicks, setRecoilTicks] = useState<Record<string, number>>({})

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const pixelW = Math.round(rect.width * dpr)
    const pixelH = Math.round(rect.height * dpr)
    if (canvas.width !== pixelW || canvas.height !== pixelH) {
      canvas.width = pixelW
      canvas.height = pixelH
    }
    canvasSizeRef.current = { width: rect.width, height: rect.height, dpr }
  }, [])

  const applyRoleMeltEffects = useCallback((sim: ExplosionSimState) => {
    for (const founder of founders) {
      const role = founder.role
      const roleEl = roleRefs.current[role]
      if (!roleEl) continue

      const melt = sim.roleMelts[role]
      if (melt && melt.intensity > 0.015) {
        const m = melt.intensity
        const wobbleSkew = Math.sin(melt.age * 7.5) * 2.4 * m
        roleEl.style.transform = `translateY(${(m * 7.5).toFixed(1)}px) scaleY(${(1 + m * 0.17).toFixed(3)}) scaleX(${(1 - m * 0.04).toFixed(3)}) skewX(${wobbleSkew.toFixed(2)}deg)`
        if (roleEl.dataset.melting !== 'true') {
          roleEl.dataset.melting = 'true'
        }
      } else if (roleEl.dataset.melting === 'true') {
        roleEl.style.transform = ''
        roleEl.dataset.melting = 'false'
      }
    }
  }, [])

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return
    lastTimeRef.current = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeRef.current) / 1000))
      lastTimeRef.current = now

      const sim = simRef.current
      stepExplosionSim(sim, dt)
      applyRoleMeltEffects(sim)

      const canvas = canvasRef.current
      const activeCount = getActiveParticleCount(sim)
      if (canvas) {
        const ctx = canvas.getContext('2d')
        const { width, height, dpr } = canvasSizeRef.current
        if (ctx && width > 0 && height > 0) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
          const isDark = document.documentElement.dataset.theme === 'dark'
          renderExplosionSim(ctx, sim, width, height, isDark)
        }
        canvas.dataset.activeParticles = String(activeCount)
      }

      if (activeCount > 0) {
        rafRef.current = window.requestAnimationFrame(tick)
      } else {
        rafRef.current = null
      }
    }

    rafRef.current = window.requestAnimationFrame(tick)
  }, [applyRoleMeltEffects])

  useEffect(() => {
    const target = gridRef.current
    if (!target) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.15,
    })
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    syncCanvasSize()
    const canvas = canvasRef.current
    if (!canvas) return
    const ro = new ResizeObserver(() => syncCanvasSize())
    ro.observe(canvas)
    window.addEventListener('resize', syncCanvasSize, { passive: true })

    return () => {
      ro.disconnect()
      window.removeEventListener('resize', syncCanvasSize)
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      for (const id of staggerTimersRef.current) {
        window.clearTimeout(id)
      }
      staggerTimersRef.current = []
    }
  }, [syncCanvasSize])

  const triggerFounderBurst = useCallback(
    (role: FounderRole, intensity = 1.12) => {
      const canvas = canvasRef.current
      const originEl = originRefs.current[role]
      const stageEl = stageRefs.current[role]
      const roleEl = roleRefs.current[role]
      if (!canvas || !originEl || !stageEl) return

      syncCanvasSize()

      const canvasRect = canvas.getBoundingClientRect()
      const originRect = originEl.getBoundingClientRect()
      const stageRect = stageEl.getBoundingClientRect()

      const x = originRect.left + originRect.width * 0.5 - canvasRect.left
      const y = originRect.top + originRect.height * 0.5 - canvasRect.top
      const stageCenterX = stageRect.left + stageRect.width * 0.5
      const facingX: 1 | -1 = originRect.left + originRect.width * 0.5 >= stageCenterX ? 1 : -1
      const scale = Math.max(0.62, Math.min(1.22, stageRect.width / 250))
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

      let roleBounds = undefined
      if (roleEl) {
        const roleRect = roleEl.getBoundingClientRect()
        roleBounds = {
          left: roleRect.left - canvasRect.left,
          width: roleRect.width,
          baselineY: roleRect.top + roleRect.height * 0.77 - canvasRect.top,
          height: roleRect.height,
        }
      }

      spawnFlaskExplosion(simRef.current, {
        role,
        x,
        y,
        facingX,
        scale,
        intensity,
        reducedMotion,
        roleBounds,
        palette: FOUNDER_LIQUID_PALETTES[role],
      })

      canvas.dataset.activeParticles = String(getActiveParticleCount(simRef.current))
      setRecoilTicks((prev) => ({ ...prev, [role]: (prev[role] ?? 0) + 1 }))
      startLoop()
    },
    [startLoop, syncCanvasSize],
  )

  const triggerAllBursts = useCallback(() => {
    for (const id of staggerTimersRef.current) {
      window.clearTimeout(id)
    }
    staggerTimersRef.current = []

    founders.forEach((founder, index) => {
      const timerId = window.setTimeout(() => {
        triggerFounderBurst(founder.role, 1.12)
      }, index * 85)
      staggerTimersRef.current.push(timerId)
    })
  }, [triggerFounderBurst])

  return (
    <section id="pendiri" className="wrap page-section founders" aria-labelledby="founders-title">
      <header className="section-title">
        <span className="eyebrow">05 / PERKENALAN PEMBUATNYA</span>
        <h2 id="founders-title" lang="en">
          Meet our <span className="studio-title-accent">StartUp Founder</span>
        </h2>
        <p>Kenali empat pendiri yang membangun KimyLab. Klik foto untuk meledakkan labu Erlenmeyer!</p>
      </header>

      <div className="founder-display" data-moving={inView && !paused} ref={gridRef}>
        <div className="founder-confluence" aria-hidden="true" />
        <canvas
          ref={canvasRef}
          className="founder-fx-canvas"
          data-testid="founder-fx-canvas"
          data-active-particles="0"
          aria-hidden="true"
        />

        <ol className="founder-procession" aria-label="Pendiri KimyLab">
          {founders.map(({ name, role, focus, image, color, dark, flask }, index) => {
            const recoilKey = recoilTicks[role] ?? 0
            return (
              <li
                key={role}
                className="founder-profile"
                style={
                  {
                    '--founder-color': color,
                    '--founder-deep': dark,
                    '--phase': `${-index * 1.15}s`,
                  } as CSSProperties
                }
              >
                <div className="founder-visual">
                  <span
                    ref={(el) => {
                      roleRefs.current[role] = el
                    }}
                    className="founder-role-backdrop"
                    data-role-title={role}
                    data-melting="false"
                    aria-hidden="true"
                  >
                    {role}
                  </span>
                  <button
                    type="button"
                    className="founder-walker"
                    onClick={() => triggerFounderBurst(role)}
                    aria-label={`Ledakkan labu Erlenmeyer ${name} (${role})`}
                    title={`Klik untuk meledakkan labu ${role}`}
                  >
                    <div
                      key={`stage-${role}-${recoilKey}`}
                      ref={(el) => {
                        stageRefs.current[role] = el
                      }}
                      className={`founder-stage ${recoilKey > 0 ? 'is-recoiling' : ''}`}
                    >
                      <Image
                        src={`/pendiri/${image}-foto.webp`}
                        alt={`${name} memegang labu Erlenmeyer`}
                        width={690}
                        height={675}
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                        unoptimized
                      />
                      <span
                        ref={(el) => {
                          originRefs.current[role] = el
                        }}
                        className="founder-flask-origin"
                        style={{ left: flask.left, top: flask.top }}
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                </div>
                <div className="founder-caption">
                  <h3>{name}</h3>
                  <p>
                    <strong>{role}</strong>
                    <span>{focus}</span>
                  </p>
                </div>
              </li>
            )
          })}
        </ol>

        <div className="founder-controls">
          <button className="founder-blast-trigger" type="button" onClick={triggerAllBursts}>
            <Sparkles size={14} aria-hidden="true" />
            Ledakkan Semua Labu
          </button>
          <button className="founder-motion" type="button" onClick={() => setPaused(!paused)}>
            {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            {paused ? 'Lanjutkan animasi' : 'Jeda animasi'}
          </button>
        </div>
      </div>
    </section>
  )
}
