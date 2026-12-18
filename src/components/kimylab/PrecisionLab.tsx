'use client'

import { lazy, Suspense, useEffect, useState } from 'react'
import {
  ArrowLeft,
  Droplets,
  FlaskConical,
  Gauge,
  RotateCcw,
  Star,
  Thermometer,
} from 'lucide-react'
import {
  capacity,
  dissolvedTarget,
  empty,
  reagents,
  readings,
  step,
  volume,
  type Contents,
  type Liquid,
  type Reagent,
  type Vessel,
} from '@/engine/chemistry/benchModel'

const Canvas = lazy(() => import('@/scene3d/LabCanvas3D'))
export type PrecisionMode = 'mix' | 'solubility' | 'titration'
const dragType = 'application/x-kimylab-reagent'
const fields = Object.keys(reagents) as Reagent[]
const vessels = { flask: 'Labu Erlenmeyer', beaker: 'Gelas kimia', tube: 'Tabung reaksi' } as const
const names = { mix: 'Campur', solubility: 'Simulasi Kelarutan', titration: 'Game Titrasi' }
const fmt = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })
const panel =
  'rounded-2xl border border-[#435574] bg-[#111b2f]/90 p-3 text-[#ebf3ff] backdrop-blur-md'
const action =
  'min-h-10 rounded-xl border border-[#567087] px-3 py-2 text-xs font-bold hover:bg-[#263d56] focus-visible:outline-2 focus-visible:outline-[#8ee6ee] aria-pressed:border-[#8ee6ee] aria-pressed:bg-[#224756]'

export default function PrecisionLab({
  mode,
  onBack,
}: {
  mode: PrecisionMode
  onBack: () => void
}) {
  const game = mode === 'titration'
  const saltLab = mode === 'solubility'
  const [goal, setGoal] = useState(20)
  const [mix, setMix] = useState<Contents>(() =>
    game ? { ...empty, acid: 20, indicator: 0.5 } : saltLab ? { ...empty, water: 50 } : empty,
  )
  const [vessel, setVessel] = useState<Vessel>('flask')
  const [heat, setHeat] = useState(25)
  const [speed, setSpeed] = useState(1)
  const [flow, setFlow] = useState(0)
  const [reagent, setReagent] = useState<Liquid>(game ? 'base' : 'water')
  const [stirring, setStirring] = useState(false)
  const [tab, setTab] = useState<'contents' | 'reaction'>('contents')
  const [started, setStarted] = useState<number | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [score, setScore] = useState<number | null>(null)
  const allowedReagents: Reagent[] = game ? ['base'] : saltLab ? ['water', 'salt'] : fields
  const ml = volume(mix)
  const measured = readings(mix)
  const isFull = ml >= capacity[vessel] - 0.0001
  const flowLive = isFull || score !== null ? 0 : flow
  const dissolving = mix.dissolved !== dissolvedTarget(mix, heat)

  useEffect(() => {
    if ((!flowLive && !dissolving) || score !== null) return
    let last = performance.now()
    const timer = window.setInterval(() => {
      if (document.hidden) {
        last = performance.now()
        return
      }
      const now = performance.now()
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      setMix((previous) =>
        step(previous, { dt, flow: flowLive, reagent, vessel, heat, speed, stirring }),
      )
    }, 50)
    return () => window.clearInterval(timer)
  }, [flowLive, heat, dissolving, reagent, score, speed, stirring, vessel])

  useEffect(() => {
    if (started === null || score !== null) return
    const timer = window.setInterval(
      () => setElapsed(Math.floor((Date.now() - started) / 1000)),
      250,
    )
    return () => window.clearInterval(timer)
  }, [score, started])

  function reset() {
    const nextGoal = game ? [20, 25, 30][([20, 25, 30].indexOf(goal) + 1) % 3] : goal
    setGoal(nextGoal)
    setFlow(0)
    setMix(
      game
        ? { ...empty, acid: nextGoal, indicator: 0.5 }
        : saltLab
          ? { ...empty, water: 50 }
          : empty,
    )
    setStarted(null)
    setElapsed(0)
    setScore(null)
  }

  function selectReagent(key: Reagent) {
    if (key === 'salt' || key === 'copper') {
      setMix((previous) => ({ ...previous, [key]: Math.min(100, previous[key] + 5) }))
    } else {
      setFlow(0)
      setReagent(key)
    }
  }

  return (
    <section aria-labelledby="precision-title" className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-(--cyan)"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Kembali ke enam studio
      </button>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">KIMYLAB / STUDIO PRESISI</p>
          <h2 id="precision-title" className="mt-1 font-(--rounded) text-3xl font-black">
            {names[mode]}
          </h2>
        </div>
        <p className="text-xs text-(--muted)">Simulasi edukasi · bukan pengukuran laboratorium</p>
      </header>
      {game && (
        <div className={`${panel} flex flex-wrap items-center justify-between gap-3`}>
          <div>
            <p className="font-bold">Misi · Cari titik ekuivalen</p>
            <p className="text-xs text-slate-300">
              Alirkan titran, tutup katup, lalu periksa hasil. Skor dinilai dari ketepatan volume.
            </p>
          </div>
          <span className="font-mono text-sm">{elapsed} dtk</span>
          {score !== null ? (
            <span className="inline-flex items-center gap-1 text-amber-200">
              <Star size={16} aria-hidden="true" /> {score}/3 bintang
            </span>
          ) : (
            <button
              type="button"
              className={action}
              disabled={!mix.base || flow > 0}
              onClick={() => {
                const error = Math.abs(mix.base - goal)
                if (started !== null) setElapsed(Math.floor((Date.now() - started) / 1000))
                setScore(error <= 0.5 ? 3 : error <= 1.5 ? 2 : error <= 3 ? 1 : 0)
                setTab('reaction')
              }}
            >
              Periksa hasil
            </button>
          )}
        </div>
      )}
      <div className="grid overflow-hidden rounded-[1.65rem] border border-[#445b78] bg-[#101a2d] text-[#ebf3ff] lg:grid-cols-[minmax(0,1fr)_minmax(17rem,0.36fr)]">
        <div
          className="relative isolate h-[27rem] bg-[radial-gradient(ellipse_at_50%_38%,#e8f2fc_0%,#afc7e0_55%,#637b9a_100%)] sm:h-[34rem]"
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes(dragType)) {
              e.preventDefault()
              e.dataTransfer.dropEffect = 'copy'
            }
          }}
          onDrop={(e) => {
            const key = allowedReagents.find((item) => item === e.dataTransfer.getData(dragType))
            if (!key || score !== null) return
            e.preventDefault()
            selectReagent(key)
          }}
        >
          <Suspense
            fallback={
              <p className="p-4 text-sm text-slate-900" role="status">
                Memuat meja 3D…
              </p>
            }
          >
            <Canvas
              vessel={vessel}
              fill={Math.min(1, ml / capacity[vessel])}
              color={measured.color}
              flow={flowLive}
              reagentColor={reagents[reagent].color}
              salt={mix.salt - mix.dissolved}
              copper={mix.copper}
              stirring={stirring}
            />
          </Suspense>
          <p className="pointer-events-none absolute top-3 left-3 rounded-full bg-[#101a2d]/90 px-3 py-1.5 font-mono text-[10px] tracking-wider">
            MEJA 3D · {capacity[vessel]} mL
          </p>
          <p className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-[#101a2d]/90 px-3 py-1.5 text-[11px]">
            Seret untuk memutar · cubit atau gulir untuk zoom
          </p>
        </div>
        <aside
          className="grid content-start gap-3 p-3 sm:p-4"
          aria-label="Telemetri dan kontrol simulasi"
        >
          <div className={panel}>
            <div className="mb-3 flex gap-2" role="group" aria-label="Jenis telemetri">
              <button
                type="button"
                aria-pressed={tab === 'contents'}
                onClick={() => setTab('contents')}
                className={action}
              >
                Isi wadah
              </button>
              <button
                type="button"
                aria-pressed={tab === 'reaction'}
                onClick={() => setTab('reaction')}
                className={action}
              >
                Reaksi
              </button>
            </div>
            {tab === 'contents' ? (
              <>
                <p className="mb-2 text-xs text-slate-300">
                  Volume: {fmt.format(ml)} / {capacity[vessel]} mL
                </p>
                {fields.some((key) => mix[key] > 0) ? (
                  <table className="w-full text-left text-xs">
                    <thead className="text-slate-300">
                      <tr>
                        <th scope="col">Bahan</th>
                        <th scope="col">Ditambahkan</th>
                        <th scope="col">Terlarut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fields
                        .filter((key) => mix[key] > 0)
                        .map((key) => (
                          <tr key={key} className="border-t border-slate-600">
                            <td className="py-1.5">{reagents[key].formula}</td>
                            <td>
                              {fmt.format(mix[key])}{' '}
                              {key === 'salt' || key === 'copper' ? 'g' : 'mL'}
                            </td>
                            <td>
                              {key === 'salt'
                                ? `${Math.round((100 * mix.dissolved) / mix.salt)}%`
                                : key === 'copper'
                                  ? 'Tidak larut'
                                  : '—'}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-sm">Wadah kosong. Pilih bahan dan mulai mengalirkan cairan.</p>
                )}
              </>
            ) : (
              <div className="space-y-2 text-sm">
                <p>
                  pH ideal (25 °C):{' '}
                  <strong>{measured.ph === null ? '—' : fmt.format(measured.ph)}</strong>
                </p>
                {measured.neutralized > 0 && <p>Netralisasi: HCl + NaOH → NaCl + H₂O</p>}
                {mix.salt > 0 && (
                  <p>
                    NaCl terlarut: {fmt.format(mix.dissolved)} g · tersisa{' '}
                    {fmt.format(mix.salt - mix.dissolved)} g
                  </p>
                )}
                {game && score !== null && (
                  <p>Selisih dari titik ekuivalen: {fmt.format(Math.abs(mix.base - goal))} mL.</p>
                )}
              </div>
            )}
          </div>
          <div className={panel}>
            <label className="flex items-center gap-2 text-xs font-bold" htmlFor="precision-flow">
              <Droplets size={16} aria-hidden="true" /> Aliran · {Math.round(flowLive * 100)}%
            </label>
            <input
              id="precision-flow"
              className="mt-2 w-full accent-[#83deec]"
              type="range"
              min="0"
              max="100"
              value={Math.round(flowLive * 100)}
              disabled={isFull || score !== null}
              onChange={(e) => {
                const value = Number(e.target.value) / 100
                setFlow(value)
                if (game && value && started === null) setStarted(Date.now())
              }}
            />
            <button type="button" className={`${action} mt-1`} onClick={() => setFlow(0)}>
              Tutup katup
            </button>
          </div>
          {!game && (
            <div className={`${panel} grid gap-2`}>
              <label htmlFor="precision-heat" className="flex items-center gap-2 text-xs font-bold">
                <Thermometer size={16} aria-hidden="true" /> Suhu model · {heat} °C
              </label>
              <input
                id="precision-heat"
                type="range"
                min="0"
                max="100"
                value={heat}
                className="w-full accent-[#efaaaf]"
                onChange={(e) => setHeat(Number(e.target.value))}
              />
              <label className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className="inline-flex items-center gap-2">
                  <Gauge size={16} aria-hidden="true" /> Laju pelarutan
                </span>
                <select
                  className="rounded-lg border border-[#567087] bg-[#111b2f] p-1"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                >
                  {[0.25, 0.5, 1, 2, 4].map((x) => (
                    <option key={x} value={x}>
                      {fmt.format(x)}×
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                aria-pressed={stirring}
                onClick={() => setStirring(!stirring)}
                className={action}
              >
                Aduk larutan
              </button>
            </div>
          )}
        </aside>
        <div className="grid gap-3 border-t border-[#445b78] p-3 sm:p-4 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-2 font-mono text-[10px] tracking-widest text-cyan-100">
              <FlaskConical size={15} aria-hidden="true" /> DOK BAHAN
            </span>
            {allowedReagents.map((key) => (
              <button
                key={key}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData(dragType, key)
                  e.dataTransfer.effectAllowed = 'copy'
                }}
                aria-pressed={key === 'salt' || key === 'copper' ? undefined : reagent === key}
                onClick={() => selectReagent(key)}
                className={action}
              >
                {key === 'salt' || key === 'copper' ? '+' : ''} {reagents[key].formula}{' '}
                <span className="text-slate-300">· {reagents[key].name}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-300">
            Klik atau seret bahan ke meja. Gunakan katup untuk mengalirkan cairan dari buret.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {!game &&
              (Object.keys(vessels) as Vessel[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={vessel === key}
                  disabled={ml > capacity[key]}
                  title={ml > capacity[key] ? 'Volume melebihi kapasitas wadah' : undefined}
                  onClick={() => {
                    setFlow(0)
                    setVessel(key)
                  }}
                  className={`${action} disabled:opacity-45`}
                >
                  {vessels[key]}
                </button>
              ))}
            <button
              type="button"
              className={`${action} inline-flex items-center gap-2`}
              onClick={reset}
            >
              <RotateCcw size={15} aria-hidden="true" /> {game ? 'Misi baru' : 'Kosongkan wadah'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
