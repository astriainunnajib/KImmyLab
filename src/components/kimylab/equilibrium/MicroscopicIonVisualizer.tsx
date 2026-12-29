'use client'

import { useEffect, useRef, useState } from 'react'
import { Atom, Flame, Pause, Play, Snowflake, Sparkles } from 'lucide-react'
import type { ShiftDirection, ThermalMode, TubeVisualState } from './equilibrium-data'

export interface MicroscopicIonVisualizerProps {
  tubeLabel: string
  visualState: TubeVisualState
  shiftDirection: ShiftDirection
  thermal?: ThermalMode
  fillPercent?: number
  tested?: boolean
}

interface IonParticle {
  x: number
  y: number
  vx: number
  vy: number
  kind: 'fe' | 'scn' | 'fescn' | 'ppt'
  r: number
}

function getIonCounts(
  visualState: TubeVisualState,
  shiftDirection: ShiftDirection,
  tested: boolean,
) {
  if (!tested || shiftDirection === 'Setimbang awal') {
    return { fe: 9, scn: 9, fescn: 10, ppt: 0 }
  }
  if (shiftDirection === 'Kanan') {
    return { fe: 5, scn: 5, fescn: 19, ppt: 0 }
  }
  if (visualState.precipitate === 'white') {
    return { fe: 14, scn: 3, fescn: 3, ppt: 11 }
  }
  if (visualState.precipitate === 'red-brown') {
    return { fe: 3, scn: 14, fescn: 3, ppt: 11 }
  }
  // Kiri without precipitate (Na2HPO4, heat, dilution)
  return { fe: 12, scn: 12, fescn: 4, ppt: 0 }
}

export default function MicroscopicIonVisualizer({
  tubeLabel,
  visualState,
  shiftDirection,
  thermal = 'ambient',
  fillPercent = 52,
  tested = true,
}: MicroscopicIonVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [paused, setPaused] = useState(false)

  const counts = getIonCounts(visualState, shiftDirection, tested)
  const isDiluted = fillPercent >= 70
  const kcStatus =
    thermal === 'heat'
      ? 'Suhu NAIK → Nilai Kc MENURUN (ΔH < 0)'
      : thermal === 'ice'
        ? 'Suhu TURUN → Nilai Kc MENINGKAT (ΔH < 0)'
        : 'Suhu Tetap → Nilai Kc TETAP (≈ 113 pada 20 °C)'

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = 520
    const H = 220
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const speedMult = thermal === 'heat' ? 1.85 : thermal === 'ice' ? 0.52 : 1.0
    const boxLeft = isDiluted ? 16 : 64
    const boxRight = isDiluted ? W - 16 : W - 64
    const boxTop = 18
    const boxBottom = H - 18

    // Deterministic pseudo-random seed for calm, reproducible layout
    let seed = 42
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296
      return seed / 4294967296
    }

    const particles: IonParticle[] = []
    const spawn = (kind: IonParticle['kind'], n: number, r: number) => {
      for (let i = 0; i < n; i++) {
        const angle = rand() * Math.PI * 2
        const baseSpd = kind === 'ppt' ? 0.16 : (0.55 + rand() * 0.75) * speedMult
        particles.push({
          x: boxLeft + r + 4 + rand() * (boxRight - boxLeft - (r + 4) * 2),
          y:
            kind === 'ppt'
              ? boxBottom - 16 - rand() * 26
              : boxTop + r + 4 + rand() * (boxBottom - boxTop - (r + 4) * 2),
          vx: Math.cos(angle) * baseSpd,
          vy: kind === 'ppt' ? Math.abs(Math.sin(angle)) * 0.18 : Math.sin(angle) * baseSpd,
          kind,
          r,
        })
      }
    }

    spawn('fe', counts.fe, 8.5)
    spawn('scn', counts.scn, 8)
    spawn('fescn', counts.fescn, 12.5)
    spawn('ppt', counts.ppt, 6.5)

    let rafId = 0
    let lastTime = performance.now()

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.67, 2.2)
      lastTime = now

      ctx.clearRect(0, 0, W, H)

      // Soft container glass backdrop tinted with solution color
      const bgGrad = ctx.createLinearGradient(0, boxTop, 0, boxBottom)
      bgGrad.addColorStop(0, '#0f172a')
      bgGrad.addColorStop(1, '#1e1b4b')
      ctx.fillStyle = bgGrad
      ctx.beginPath()
      ctx.roundRect(0, 0, W, H, 16)
      ctx.fill()

      // Inner aqueous volume zone (widens visually on dilution!)
      ctx.save()
      ctx.fillStyle = `${visualState.liquidTop}24`
      ctx.strokeStyle = isDiluted ? '#38bdf8' : '#818cf8'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(boxLeft, boxTop, boxRight - boxLeft, boxBottom - boxTop, 12)
      ctx.fill()
      ctx.stroke()

      // Subtle thermal glow tint
      if (thermal === 'heat') {
        ctx.fillStyle = 'rgba(249, 115, 22, 0.12)'
        ctx.fill()
      } else if (thermal === 'ice') {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.12)'
        ctx.fill()
      }
      ctx.restore()

      // Update & draw particles
      for (const p of particles) {
        if (!paused) {
          p.x += p.vx * dt
          p.y += p.vy * dt
          if (p.kind === 'ppt') {
            p.vy = Math.min(0.35, p.vy + 0.01 * dt)
            if (p.y > boxBottom - p.r - 4) {
              p.y = boxBottom - p.r - 4
              p.vy *= -0.15
              p.vx *= 0.85
            }
          } else {
            if (p.y < boxTop + p.r + 3) {
              p.y = boxTop + p.r + 3
              p.vy = Math.abs(p.vy)
            } else if (p.y > boxBottom - p.r - 3) {
              p.y = boxBottom - p.r - 3
              p.vy = -Math.abs(p.vy)
            }
          }
          if (p.x < boxLeft + p.r + 3) {
            p.x = boxLeft + p.r + 3
            p.vx = Math.abs(p.vx)
          } else if (p.x > boxRight - p.r - 3) {
            p.x = boxRight - p.r - 3
            p.vx = -Math.abs(p.vx)
          }
        }

        if (p.kind === 'fescn') {
          // Complex ion: linked Fe (amber) + SCN (cyan) wrapped in deep crimson aura
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fillStyle = '#dc2626'
          ctx.fill()
          ctx.strokeStyle = '#fca5a5'
          ctx.lineWidth = 1.6
          ctx.stroke()

          ctx.beginPath()
          ctx.arc(p.x - 3.5, p.y, 4.2, 0, Math.PI * 2)
          ctx.fillStyle = '#facc15'
          ctx.fill()

          ctx.beginPath()
          ctx.arc(p.x + 4, p.y, 3.8, 0, Math.PI * 2)
          ctx.fillStyle = '#38bdf8'
          ctx.fill()
        } else if (p.kind === 'fe') {
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fillStyle = '#facc15'
          ctx.fill()
          ctx.strokeStyle = '#fef08a'
          ctx.lineWidth = 1.3
          ctx.stroke()
          ctx.fillStyle = '#422006'
          ctx.font = 'bold 8px sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText('Fe³⁺', p.x, p.y + 0.5)
        } else if (p.kind === 'scn') {
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fillStyle = '#38bdf8'
          ctx.fill()
          ctx.strokeStyle = '#e0f2fe'
          ctx.lineWidth = 1.3
          ctx.stroke()
          ctx.fillStyle = '#082f49'
          ctx.font = 'bold 7px sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText('SCN⁻', p.x, p.y + 0.5)
        } else {
          // Precipitate crystal / floc
          ctx.fillStyle = visualState.precipitate === 'white' ? '#f8fafc' : '#b45309'
          ctx.strokeStyle = visualState.precipitate === 'white' ? '#cbd5e1' : '#78350f'
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.rect(p.x - p.r * 0.7, p.y - p.r * 0.7, p.r * 1.4, p.r * 1.4)
          ctx.fill()
          ctx.stroke()
        }
      }

      // Volume indicator text inside top-left of aqueous box
      ctx.fillStyle = 'rgba(226, 232, 240, 0.85)'
      ctx.font = 'bold 10px monospace'
      ctx.textAlign = 'left'
      ctx.fillText(
        isDiluted ? 'VOLUME DIPERBESAR (+5 mL H₂O)' : 'VOLUME LARUTAN (aq)',
        boxLeft + 10,
        boxTop + 14,
      )

      if (!paused) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    rafId = requestAnimationFrame(drawFrame)
    return () => cancelAnimationFrame(rafId)
  }, [
    counts.fe,
    counts.fescn,
    counts.ppt,
    counts.scn,
    isDiluted,
    paused,
    thermal,
    visualState.liquidTop,
    visualState.precipitate,
  ])

  return (
    <div className="rounded-3xl border border-indigo-200/90 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4 text-white shadow-md sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-grid size-8 place-items-center rounded-xl bg-cyan-400/20 text-cyan-300">
            <Atom size={17} />
          </span>
          <div>
            <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
              Mode Mikroskopis Ion · {tubeLabel}
            </p>
            <h4 className="text-sm font-black text-white">
              Dinamika Tumbukan Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {thermal === 'heat' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/25 px-2.5 py-1 text-[11px] font-extrabold text-orange-200">
              <Flame size={12} /> Energi Kinetik Tinggi
            </span>
          )}
          {thermal === 'ice' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/25 px-2.5 py-1 text-[11px] font-extrabold text-sky-200">
              <Snowflake size={12} /> Gerak Ion Melambat
            </span>
          )}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Lanjutkan animasi ion' : 'Jeda animasi ion'}
            className="inline-flex items-center gap-1 rounded-xl border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-white/20"
          >
            {paused ? <Play size={12} /> : <Pause size={12} />}
            {paused ? 'Putar' : 'Jeda'}
          </button>
        </div>
      </div>

      {/* Live Particle Simulation Canvas */}
      <div className="mt-3 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60">
        <canvas
          ref={canvasRef}
          data-testid="microscopic-ion-canvas"
          className="h-[195px] w-full sm:h-[220px]"
        />
      </div>

      {/* Dynamic Rate Indicators + Legend + Kc Invariance Badge */}
      <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px]">
          <p className="font-bold text-slate-300">Komposisi Ion Aktif</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5 font-mono text-[11px] font-extrabold">
            <span className="inline-flex items-center gap-1 text-amber-300">
              <span className="size-2.5 rounded-full bg-amber-400" /> Fe³⁺: {counts.fe}
            </span>
            <span className="inline-flex items-center gap-1 text-sky-300">
              <span className="size-2.5 rounded-full bg-sky-400" /> SCN⁻: {counts.scn}
            </span>
            <span className="inline-flex items-center gap-1 text-rose-300">
              <span className="size-2.5 rounded-full bg-red-600 ring-1 ring-rose-300" /> FeSCN²⁺:{' '}
              {counts.fescn}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px]">
          <p className="font-bold text-slate-300">Laju Maju vs Laju Balik</p>
          <p className="mt-1 font-extrabold text-cyan-200">
            {shiftDirection === 'Kanan'
              ? 'v_maju > v_balik sesaat → setimbang baru (FeSCN²⁺ ↑)'
              : shiftDirection === 'Kiri'
                ? 'v_balik > v_maju sesaat → setimbang baru (FeSCN²⁺ ↓)'
                : 'v_maju = v_balik (Kesetimbangan Dinamis Stabil)'}
          </p>
        </div>

        <div className="rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3 py-2 text-[11px]">
          <p className="flex items-center gap-1 font-bold text-cyan-200">
            <Sparkles size={12} /> Status Tetapan Kc
          </p>
          <p className="mt-1 font-extrabold text-white">{kcStatus}</p>
        </div>
      </div>
    </div>
  )
}
