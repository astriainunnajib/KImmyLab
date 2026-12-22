'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
  XCircle,
} from 'lucide-react'
import { getVseprGeometry } from './chemistry-engine'
import {
  REAL_MOLECULES,
  VSEPR_QUIZ_BANK,
  type RealMoleculeData,
  type VseprQuizQuestion,
} from './ions-and-vsepr-data'
import { MoleculeVsepr3D, type VseprBondItem } from './Visualizers3D'

type VseprTab = 'model' | 'nyata' | 'belajar' | 'latihan'

const GUIDED_LESSONS: Array<{
  title: string
  text: string
  bonds: VseprBondItem[]
  lonePairs: number
}> = [
  {
    title: 'Kelompok elektron saling menolak',
    text: 'Ikatan dan pasangan elektron bebas disebut "kelompok elektron". Keduanya bermuatan negatif sehingga saling menjauh sejauh mungkin. Dengan dua kelompok, susunan terjauh adalah garis lurus (180°).',
    bonds: [{ order: 1 }, { order: 1 }],
    lonePairs: 0,
  },
  {
    title: 'Tiga kelompok: segitiga datar',
    text: 'Tambahkan ikatan ketiga — ketiga kelompok tersebar simetris pada satu bidang datar membentuk sudut 120° (segitiga datar, AX₃).',
    bonds: [{ order: 1 }, { order: 1 }, { order: 1 }],
    lonePairs: 0,
  },
  {
    title: 'Empat kelompok: tetrahedral',
    text: 'Di ruang 3D, empat kelompok elektron tidak membentuk persegi datar 90°, melainkan tetrahedron beraturan dengan sudut lebih lebar 109,5°!',
    bonds: [{ order: 1 }, { order: 1 }, { order: 1 }, { order: 1 }],
    lonePairs: 0,
  },
  {
    title: 'Satu PEB: piramida trigonal',
    text: 'Ganti satu ikatan dengan Pasangan Elektron Bebas (PEB). Geometri elektronnya tetap tetrahedral, tetapi bentuk molekul yang tampak adalah piramida trigonal seperti NH₃ (~107°).',
    bonds: [{ order: 1 }, { order: 1 }, { order: 1 }],
    lonePairs: 1,
  },
  {
    title: 'Dua PEB: bengkok (H₂O)',
    text: 'Air memiliki 2 ikatan dan 2 PEB (AX₂E₂). Tolakan kuat dari dua PEB menekan sudut ikatan H–O–H menjadi sekitar 104,5°, menjadikan air bersifat polar!',
    bonds: [{ order: 1 }, { order: 1 }],
    lonePairs: 2,
  },
  {
    title: 'Lima kelompok: trigonal bipiramida',
    text: 'Lima kelompok elektron (AX₅) memiliki dua posisi unik: 3 posisi ekuatorial (120°) dan 2 posisi aksial tegak lurus (90°).',
    bonds: [{ order: 1 }, { order: 1 }, { order: 1 }, { order: 1 }, { order: 1 }],
    lonePairs: 0,
  },
  {
    title: 'Enam kelompok: oktahedral',
    text: 'Enam kelompok elektron (AX₆ seperti SF₆) tersusun simetris sepanjang sumbu X, Y, dan Z dengan semua sudut tepat 90°.',
    bonds: [{ order: 1 }, { order: 1 }, { order: 1 }, { order: 1 }, { order: 1 }, { order: 1 }],
    lonePairs: 0,
  },
]

const QUIZ_TOPICS = [
  'Geometri molekul',
  'Kelompok & geometri elektron',
  'Notasi AXE & PEB',
  'Sudut ikatan',
  'Hibridisasi',
  'Kepolaran',
  'Konsep dasar',
]

function LewisDiagram2D({
  molecule,
  styleMode,
}: {
  molecule: RealMoleculeData
  styleMode: 'garis' | 'titik'
}) {
  const count = molecule.bondingPairs
  const angles = Array.from({ length: count }, (_, i) => {
    if (count === 2 && molecule.lonePairs === 0) return i === 0 ? Math.PI : 0
    if (count === 2 && molecule.lonePairs > 0) return i === 0 ? (Math.PI * 3) / 4 : Math.PI / 4
    return (i / count) * Math.PI * 2 - Math.PI / 2
  })

  return (
    <svg viewBox="0 0 200 170" className="mx-auto h-40 w-full max-w-[200px]" aria-label={`Struktur Lewis ${molecule.formula}`}>
      {/* Bond lines or dots */}
      {angles.map((ang, idx) => {
        const x2 = 100 + Math.cos(ang) * 56
        const y2 = 85 + Math.sin(ang) * 56
        const nx = -Math.sin(ang) * 4.5
        const ny = Math.cos(ang) * 4.5
        return (
          <g key={`bond-${idx}`}>
            {styleMode === 'garis' ? (
              molecule.bondOrder === 1 ? (
                <line x1="100" y1="85" x2={x2} y2={y2} stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
              ) : molecule.bondOrder === 2 ? (
                <>
                  <line x1={100 + nx} y1={85 + ny} x2={x2 + nx} y2={y2 + ny} stroke="#334155" strokeWidth="2" />
                  <line x1={100 - nx} y1={85 - ny} x2={x2 - nx} y2={y2 - ny} stroke="#334155" strokeWidth="2" />
                </>
              ) : (
                <>
                  <line x1="100" y1="85" x2={x2} y2={y2} stroke="#334155" strokeWidth="1.8" />
                  <line x1={100 + nx * 1.2} y1={85 + ny * 1.2} x2={x2 + nx * 1.2} y2={y2 + ny * 1.2} stroke="#334155" strokeWidth="1.8" />
                  <line x1={100 - nx * 1.2} y1={85 - ny * 1.2} x2={x2 - nx * 1.2} y2={y2 - ny * 1.2} stroke="#334155" strokeWidth="1.8" />
                </>
              )
            ) : (
              <>
                <circle cx={100 + Math.cos(ang) * 28 + nx * 0.7} cy={85 + Math.sin(ang) * 28 + ny * 0.7} r="2.6" fill="#0f766e" />
                <circle cx={100 + Math.cos(ang) * 28 - nx * 0.7} cy={85 + Math.sin(ang) * 28 - ny * 0.7} r="2.6" fill="#0f766e" />
              </>
            )}
            <circle cx={x2} cy={y2} r="14" fill="#ffffff" />
            <text x={x2} y={y2 + 5} textAnchor="middle" className="fill-slate-800 font-mono text-[14px] font-bold">
              {molecule.outerSymbol}
            </text>
          </g>
        )
      })}

      {/* Lone pair dots on central atom */}
      {Array.from({ length: molecule.lonePairs }).map((_, lpIdx) => {
        const ang = -Math.PI / 2 + (lpIdx - (molecule.lonePairs - 1) / 2) * 0.85
        const cx = 100 + Math.cos(ang) * 24
        const cy = 85 + Math.sin(ang) * 24
        const tx = -Math.sin(ang) * 4.5
        const ty = Math.cos(ang) * 4.5
        return (
          <g key={`lp-${lpIdx}`}>
            <circle cx={cx + tx} cy={cy + ty} r="2.8" fill="#2563eb" />
            <circle cx={cx - tx} cy={cy - ty} r="2.8" fill="#2563eb" />
          </g>
        )
      })}

      {/* Central atom */}
      <circle cx="100" cy="85" r="16" fill="#ffffff" />
      <text x="100" y="90" textAnchor="middle" className="fill-teal-700 font-mono text-[16px] font-extrabold">
        {molecule.centralSymbol}
      </text>
    </svg>
  )
}

export default function MoleculeShapesStudio({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<VseprTab>('model')

  // Model builder state
  const [bonds, setBonds] = useState<VseprBondItem[]>([{ order: 1 }, { order: 1 }])
  const [lonePairs, setLonePairs] = useState(0)
  const [showElectronGeom, setShowElectronGeom] = useState(true)
  const [showMolGeom, setShowMolGeom] = useState(true)
  const [showLonePairs, setShowLonePairs] = useState(true)
  const [showAngles, setShowAngles] = useState(false)
  const [showContours, setShowContours] = useState(false)
  const [showPolarity, setShowPolarity] = useState(false)
  const [resetTick, setResetTick] = useState(0)
  const [guidedIndex, setGuidedIndex] = useState<number | null>(null)

  // Real molecule state
  const [realFilter, setRealFilter] = useState<'semua' | 'polar' | 'nonpolar' | 'linear'>('semua')
  const [selectedReal, setSelectedReal] = useState<RealMoleculeData>(
    REAL_MOLECULES.find((m) => m.id === 'H2O') ?? REAL_MOLECULES[0],
  )
  const [lewisMode, setLewisMode] = useState<'garis' | 'titik'>('garis')
  const [realViewMode, setRealViewMode] = useState<'nyata' | 'model'>('nyata')

  // Quiz state
  const [selectedTopics, setSelectedTopics] = useState<string[]>(QUIZ_TOPICS)
  const [quizDifficulty, setQuizDifficulty] = useState<'Semua' | 'Dasar' | 'Menengah' | 'Lanjutan'>('Semua')
  const [quizCount, setQuizCount] = useState(5)
  const [activeQuiz, setActiveQuiz] = useState<{
    modeLabel: string
    questions: VseprQuizQuestion[]
    index: number
    answers: Record<string, number>
    finished: boolean
  } | null>(null)
  const [missedIds, setMissedIds] = useState<string[]>([])

  const totalGroups = bonds.length + lonePairs
  const modelGeom = useMemo(() => getVseprGeometry(bonds.length, lonePairs), [bonds.length, lonePairs])
  const realGeom = useMemo(
    () => getVseprGeometry(selectedReal.bondingPairs, selectedReal.lonePairs),
    [selectedReal],
  )

  const addBond = (order: 1 | 2 | 3) => {
    if (totalGroups >= 6) return
    setBonds((prev) => [...prev, { order }])
  }
  const addLonePair = () => {
    if (totalGroups >= 6) return
    setLonePairs((prev) => prev + 1)
  }

  const startGuided = (idx: number) => {
    const step = GUIDED_LESSONS[idx]
    if (!step) {
      setGuidedIndex(null)
      return
    }
    setGuidedIndex(idx)
    setBonds(step.bonds)
    setLonePairs(step.lonePairs)
    setShowLonePairs(true)
  }

  const filteredRealMolecules = REAL_MOLECULES.filter((m) => {
    if (realFilter === 'polar') return m.polarity === 'Polar'
    if (realFilter === 'nonpolar') return m.polarity === 'Nonpolar'
    if (realFilter === 'linear') return m.actualAngle === '180°'
    return true
  })

  const launchQuiz = (modeLabel: string, pool: VseprQuizQuestion[], limit: number) => {
    const picked = (pool.length > 0 ? pool : VSEPR_QUIZ_BANK).slice(0, limit)
    setActiveQuiz({
      modeLabel,
      questions: picked,
      index: 0,
      answers: {},
      finished: false,
    })
  }

  const startCustomQuiz = () => {
    const pool = VSEPR_QUIZ_BANK.filter(
      (q) =>
        selectedTopics.includes(q.topic) &&
        (quizDifficulty === 'Semua' || q.difficulty === quizDifficulty),
    )
    launchQuiz('Latihan Terarah', pool.length > 0 ? pool : VSEPR_QUIZ_BANK, quizCount)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#f8fafc] text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label="Studio Bentuk Molekul VSEPR"
    >
      {/* Top Bar matching 04:25 in reference video */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft size={14} /> Kembali
          </button>
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg bg-teal-600 text-white">
              <Compass size={16} />
            </span>
            <h1 className="text-base font-bold tracking-tight text-slate-900">
              Bentuk Molekul (VSEPR)
            </h1>
          </div>
        </div>

        {/* 4 Segmented Sub-tabs: Model | Molekul Nyata | Belajar | Latihan */}
        <nav aria-label="Mode Bentuk Molekul" className="flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1">
          {(
            [
              ['model', 'Model'],
              ['nyata', 'Molekul Nyata'],
              ['belajar', 'Belajar'],
              ['latihan', 'Latihan'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id)
                setActiveQuiz(null)
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                tab === id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup Bentuk Molekul"
          className="grid size-8 place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100"
        >
          <X size={16} />
        </button>
      </header>

      {/* BODY */}
      <div className="flex-1 overflow-y-auto">
        {tab === 'model' && (
          <div className="mx-auto grid h-full min-h-[600px] max-w-[1440px] gap-4 p-4 lg:grid-cols-[290px_1fr_270px]">
            {/* Left Info Panel */}
            <aside className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Nama Geometri</p>
              <div className="space-y-2.5 border-b border-slate-100 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Geometri elektron</p>
                    <p className="text-sm font-bold text-slate-900">
                      {showElectronGeom ? modelGeom.electronGeometry : 'Disembunyikan'}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showElectronGeom}
                    aria-label="Tampilkan geometri elektron"
                    onClick={() => setShowElectronGeom((v) => !v)}
                    className={`h-6 w-11 rounded-full p-0.5 transition ${showElectronGeom ? 'bg-teal-600' : 'bg-slate-200'}`}
                  >
                    <span className={`block size-5 rounded-full bg-white shadow-xs transition ${showElectronGeom ? 'translate-x-5' : ''}`} />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Geometri molekul</p>
                    <p className="text-sm font-bold text-teal-700">
                      {showMolGeom ? modelGeom.molecularGeometry : 'Disembunyikan'}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showMolGeom}
                    aria-label="Tampilkan geometri molekul"
                    onClick={() => setShowMolGeom((v) => !v)}
                    className={`h-6 w-11 rounded-full p-0.5 transition ${showMolGeom ? 'bg-teal-600' : 'bg-slate-200'}`}
                  >
                    <span className={`block size-5 rounded-full bg-white shadow-xs transition ${showMolGeom ? 'translate-x-5' : ''}`} />
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-2xl font-black text-slate-900">{modelGeom.notation}</span>
                  <span className="text-xs font-medium text-slate-500">
                    {bonds.length} ikatan · {lonePairs} PEB
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-slate-50 p-2.5">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase">Kelompok Elektron</p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">{totalGroups}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase">Hibridisasi</p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-teal-700">{modelGeom.hybridization}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase">Sudut Ideal</p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">{modelGeom.idealAngle}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase">Kepolaran</p>
                    <p className="mt-0.5 text-sm font-bold text-emerald-700">{modelGeom.polarity}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                <p className="mb-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Penjelasan Saat Ini
                </p>
                {modelGeom.description}
              </div>

              {modelGeom.examples.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Contoh Molekul Nyata
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {modelGeom.examples.map((ex) => (
                      <span
                        key={ex}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700"
                      >
                        {ex}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </aside>

            {/* Center 3D Interactive Stage */}
            <div className="relative flex min-h-[440px] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-[radial-gradient(circle_at_center,#ffffff_0%,#f1f5f9_100%)]">
              <p className="pointer-events-none pt-3 text-center text-xs font-medium text-slate-400">
                Seret untuk memutar · Gulir untuk zoom · Tambah ikatan atau PEB di panel kanan
              </p>

              <div className="flex-1">
                <MoleculeVsepr3D
                  atomPositions={modelGeom.atomPositions}
                  lonePairPositions={modelGeom.lonePairPositions}
                  bonds={bonds}
                  showLonePairs={showLonePairs}
                  showAngles={showAngles}
                  showContours={showContours}
                  showPolarity={showPolarity}
                  isPolar={modelGeom.polarity === 'Polar'}
                  resetSignal={resetTick}
                />
              </div>

              {/* Guided Lesson Overlay Card matching 04:47 */}
              {guidedIndex !== null && (
                <div className="mx-auto mb-16 w-[min(92%,460px)] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                    <span>
                      PELAJARAN {guidedIndex + 1} DARI {GUIDED_LESSONS.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setGuidedIndex(null)}
                      aria-label="Tutup pelajaran terpandu"
                      className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900">
                    {GUIDED_LESSONS[guidedIndex].title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {GUIDED_LESSONS[guidedIndex].text}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <button
                      type="button"
                      disabled={guidedIndex === 0}
                      onClick={() => startGuided(guidedIndex - 1)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40"
                    >
                      Sebelumnya
                    </button>
                    {guidedIndex < GUIDED_LESSONS.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => startGuided(guidedIndex + 1)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Berikutnya <ArrowRight size={13} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setGuidedIndex(null)
                          setTab('latihan')
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                      >
                        Coba Kuis <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Bottom Floating Action Bar */}
              <div className="pointer-events-none absolute inset-x-0 bottom-4 flex items-center justify-center gap-2 px-4">
                <button
                  type="button"
                  onClick={() => setResetTick((t) => t + 1)}
                  className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
                >
                  <RotateCcw size={13} /> Reset Sudut
                </button>
                <button
                  type="button"
                  onClick={() => startGuided(guidedIndex === null ? 0 : guidedIndex)}
                  className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition ${
                    guidedIndex !== null
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <BookOpen size={14} /> Pelajaran terpandu
                </button>
              </div>
            </div>

            {/* Right Controls Panel: Ikatan & Tampilan */}
            <aside className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Ikatan</p>
                  <span className="font-mono text-xs font-bold text-slate-500">{totalGroups}/6</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={totalGroups >= 6}
                    onClick={() => addBond(1)}
                    className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs font-semibold text-slate-800 transition hover:border-teal-400 hover:bg-teal-50/50 disabled:opacity-40"
                  >
                    <span className="font-mono text-base font-black text-teal-700">—</span>
                    Ikatan tunggal
                  </button>
                  <button
                    type="button"
                    disabled={totalGroups >= 6}
                    onClick={() => addBond(2)}
                    className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs font-semibold text-slate-800 transition hover:border-teal-400 hover:bg-teal-50/50 disabled:opacity-40"
                  >
                    <span className="font-mono text-base font-black text-teal-700">=</span>
                    Rangkap dua
                  </button>
                  <button
                    type="button"
                    disabled={totalGroups >= 6}
                    onClick={() => addBond(3)}
                    className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs font-semibold text-slate-800 transition hover:border-teal-400 hover:bg-teal-50/50 disabled:opacity-40"
                  >
                    <span className="font-mono text-base font-black text-teal-700">≡</span>
                    Rangkap tiga
                  </button>
                  <button
                    type="button"
                    disabled={totalGroups >= 6}
                    onClick={addLonePair}
                    className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs font-semibold text-slate-800 transition hover:border-blue-400 hover:bg-blue-50/60 disabled:opacity-40"
                  >
                    <span className="font-mono text-base font-black text-blue-600">••</span>
                    Pasangan bebas
                  </button>
                </div>

                <div className="mt-2.5 flex gap-2">
                  <button
                    type="button"
                    disabled={bonds.length === 0 && lonePairs === 0}
                    onClick={() => {
                      if (lonePairs > 0) setLonePairs((p) => p - 1)
                      else setBonds((b) => b.slice(0, -1))
                    }}
                    className="flex-1 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Kurangi 1
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBonds([])
                      setLonePairs(0)
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50/70 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 size={13} /> Hapus Semua
                  </button>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <p className="mb-2.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Tampilan
                </p>
                <div className="space-y-2.5 text-xs font-medium text-slate-700">
                  {(
                    [
                      ['Pasangan elektron bebas', showLonePairs, setShowLonePairs],
                      ['Sudut ikatan', showAngles, setShowAngles],
                      ['Kontur elektron', showContours, setShowContours],
                      ['Panah kepolaran', showPolarity, setShowPolarity],
                    ] as const
                  ).map(([label, val, setter]) => (
                    <label key={label} className="flex cursor-pointer items-center justify-between">
                      <span>{label}</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={val}
                        onClick={() => setter((prev) => !prev)}
                        className={`h-5 w-9 rounded-full p-0.5 transition ${val ? 'bg-teal-600' : 'bg-slate-200'}`}
                      >
                        <span className={`block size-4 rounded-full bg-white shadow-xs transition ${val ? 'translate-x-4' : ''}`} />
                      </button>
                    </label>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        )}

        {tab === 'nyata' && (
          /* Real Molecules View matching 04:30 */
          <div className="mx-auto grid h-full min-h-[600px] max-w-[1440px] gap-4 p-4 lg:grid-cols-[290px_1fr_290px]">
            {/* Left Lewis Structure Card */}
            <aside className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Struktur Lewis
                </p>
                <span className="font-mono text-xs font-semibold text-slate-500">
                  {selectedReal.valenceElectrons} e⁻ valensi
                </span>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <LewisDiagram2D molecule={selectedReal} styleMode={lewisMode} />
                <div className="mt-2 flex justify-center gap-1">
                  <button
                    type="button"
                    onClick={() => setLewisMode('garis')}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold ${lewisMode === 'garis' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                  >
                    Garis
                  </button>
                  <button
                    type="button"
                    onClick={() => setLewisMode('titik')}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold ${lewisMode === 'titik' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                  >
                    Titik
                  </button>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-600">{selectedReal.lewisNote}</p>

              <div className="space-y-2 border-t border-slate-100 pt-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Geometri elektron</span>
                  <span className="font-bold text-slate-900">{realGeom.electronGeometry}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Geometri molekul</span>
                  <span className="font-bold text-teal-700">{realGeom.molecularGeometry}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Sudut {realViewMode === 'nyata' ? 'nyata' : 'ideal'}</span>
                  <span className="font-mono font-bold text-slate-900">
                    {realViewMode === 'nyata' ? selectedReal.actualAngle : selectedReal.idealAngle}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Kepolaran</span>
                  <span className="font-bold text-emerald-700">{selectedReal.polarity}</span>
                </div>
              </div>
            </aside>

            {/* Center Real Molecule 3D */}
            <div className="relative flex min-h-[440px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[radial-gradient(circle_at_center,#ffffff_0%,#f1f5f9_100%)]">
              <div className="pt-4 text-center">
                <h2 className="font-mono text-2xl font-black text-slate-900">{selectedReal.formula}</h2>
                <p className="text-xs font-medium text-slate-500">{selectedReal.name}</p>
                <div className="mt-2 inline-flex rounded-full border border-slate-200 bg-white p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setRealViewMode('nyata')}
                    className={`rounded-full px-3 py-1 font-semibold ${realViewMode === 'nyata' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
                  >
                    Nyata ({selectedReal.actualAngle})
                  </button>
                  <button
                    type="button"
                    onClick={() => setRealViewMode('model')}
                    className={`rounded-full px-3 py-1 font-semibold ${realViewMode === 'model' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
                  >
                    Model ({selectedReal.idealAngle})
                  </button>
                </div>
              </div>
              <div className="flex-1">
                <MoleculeVsepr3D
                  atomPositions={realGeom.atomPositions}
                  lonePairPositions={realGeom.lonePairPositions}
                  bonds={Array.from({ length: selectedReal.bondingPairs }, () => ({
                    order: selectedReal.bondOrder,
                  }))}
                  centralColor={selectedReal.centralColor}
                  outerColor={selectedReal.outerColor}
                  showLonePairs={showLonePairs}
                  showAngles={showAngles}
                  showPolarity={showPolarity}
                  isPolar={selectedReal.polarity === 'Polar'}
                />
              </div>
            </div>

            {/* Right Molecule Selector Grid */}
            <aside className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Molekul</p>
                <span className="font-mono text-xs text-slate-400">{filteredRealMolecules.length}/16</span>
              </div>
              <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1 text-[11px] font-semibold">
                {(
                  [
                    ['semua', 'Semua'],
                    ['polar', 'Polar'],
                    ['nonpolar', 'Nonpolar'],
                    ['linear', 'Linear'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setRealFilter(id)}
                    className={`rounded-lg py-1 transition ${realFilter === id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2 overflow-y-auto pr-0.5">
                {filteredRealMolecules.map((mol) => {
                  const active = mol.id === selectedReal.id
                  return (
                    <button
                      key={mol.id}
                      type="button"
                      onClick={() => setSelectedReal(mol)}
                      className={`rounded-xl border p-2 text-center transition ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                          : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <span className="block font-mono text-sm font-bold">{mol.formula}</span>
                      <span className={`block truncate text-[10px] ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                        {mol.name}
                      </span>
                    </button>
                  )
                })}
              </div>
            </aside>
          </div>
        )}

        {tab === 'belajar' && (
          /* Learn Reference Chart matching 04:32 */
          <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
            <div className="text-center">
              <p className="text-xs font-bold tracking-widest text-teal-600 uppercase">
                Panduan VSEPR Lengkap
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                Cara kerja bentuk molekul
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">
                Klik bentuk molekul mana saja di bagan bawah untuk langsung membukanya di ruang model 3D.
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTab('model')
                    startGuided(0)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Sparkles size={14} /> Mulai pelajaran terpandu
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-3">Kelompok Elektron</th>
                    <th className="px-2 py-2.5">0 PEB</th>
                    <th className="px-2 py-2.5">1 PEB</th>
                    <th className="px-2 py-2.5">2 PEB</th>
                    <th className="px-2 py-2.5">3 PEB</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { sn: 2, label: '2 Kelompok (sp)', cells: [[2, 0], null, null, null] },
                    { sn: 3, label: '3 Kelompok (sp²)', cells: [[3, 0], [2, 1], null, null] },
                    { sn: 4, label: '4 Kelompok (sp³)', cells: [[4, 0], [3, 1], [2, 2], null] },
                    { sn: 5, label: '5 Kelompok (sp³d)', cells: [[5, 0], [4, 1], [3, 2], [2, 3]] },
                    { sn: 6, label: '6 Kelompok (sp³d²)', cells: [[6, 0], [5, 1], [4, 2], null] },
                  ].map((row) => (
                    <tr key={row.sn}>
                      <td className="py-3 pr-3 font-bold text-slate-800">{row.label}</td>
                      {row.cells.map((pair, cIdx) => {
                        if (!pair) return <td key={cIdx} className="px-2 py-3 text-slate-300">—</td>
                        const info = getVseprGeometry(pair[0], pair[1])
                        return (
                          <td key={cIdx} className="px-2 py-2">
                            <button
                              type="button"
                              onClick={() => {
                                setBonds(Array.from({ length: pair[0] }, () => ({ order: 1 })))
                                setLonePairs(pair[1])
                                setTab('model')
                              }}
                              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 text-left transition hover:border-teal-400 hover:bg-teal-50/50"
                            >
                              <span className="block font-mono text-xs font-extrabold text-teal-700">
                                {info.notation}
                              </span>
                              <span className="mt-0.5 block font-bold text-slate-900">
                                {info.molecularGeometry}
                              </span>
                              <span className="block text-[11px] text-slate-500">{info.idealAngle}</span>
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'latihan' && !activeQuiz && (
          /* Practice & Quiz Hub matching 04:35 & 04:53 */
          <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
            <div className="text-center">
              <p className="text-xs font-bold tracking-widest text-teal-600 uppercase">
                Latihan & Evaluasi
              </p>
              <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
                Latihan & kuis VSEPR
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Berlatih, uji pemahaman, dan pantau kemajuan Anda dalam menguasai geometri molekul.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">Latihan Topik</p>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedTopics(selectedTopics.length === QUIZ_TOPICS.length ? [QUIZ_TOPICS[0]] : QUIZ_TOPICS)
                  }
                  className="text-xs font-semibold text-teal-700 hover:underline"
                >
                  {selectedTopics.length === QUIZ_TOPICS.length ? 'Pilih satu' : 'Pilih semua topik'}
                </button>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {QUIZ_TOPICS.map((topic) => {
                  const checked = selectedTopics.includes(topic)
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() =>
                        setSelectedTopics((prev) =>
                          prev.includes(topic)
                            ? prev.length > 1
                              ? prev.filter((t) => t !== topic)
                              : prev
                            : [...prev, topic],
                        )
                      }
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                        checked
                          ? 'border-teal-500 bg-teal-50/50 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                      }`}
                    >
                      <span>{topic}</span>
                      <span
                        className={`grid size-5 place-items-center rounded-md ${
                          checked ? 'bg-teal-600 text-white' : 'border border-slate-300'
                        }`}
                      >
                        {checked && <Check size={12} />}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap gap-4">
                  <div>
                    <p className="mb-1.5 text-[11px] font-bold text-slate-400 uppercase">Tingkat</p>
                    <div className="flex gap-1">
                      {(['Semua', 'Dasar', 'Menengah', 'Lanjutan'] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setQuizDifficulty(lvl)}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                            quizDifficulty === lvl
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-1.5 text-[11px] font-bold text-slate-400 uppercase">Pertanyaan</p>
                    <div className="flex gap-1">
                      {[5, 10, 12].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setQuizCount(n)}
                          className={`rounded-lg px-3 py-1 font-mono text-xs font-semibold ${
                            quizCount === n ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={startCustomQuiz}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-slate-800"
                >
                  Mulai Latihan <ArrowRight size={14} />
                </button>
              </div>
            </div>

            {/* 3 Quick Modes: Simulasi Ujian, Tantangan Harian, Ulasan Cerdas */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Simulasi Ujian</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    12 soal campuran berbagai topik & tingkat kesulitan untuk evaluasi menyeluruh.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => launchQuiz('Simulasi Ujian', VSEPR_QUIZ_BANK, 12)}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline"
                >
                  Mulai <ArrowRight size={13} />
                </button>
              </div>
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Tantangan Harian</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    5 soal pilihan harian cepat dengan pratinjau struktur Lewis dan model 3D.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => launchQuiz('Tantangan Harian', VSEPR_QUIZ_BANK.slice(0, 5), 5)}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline"
                >
                  Mulai <ArrowRight size={13} />
                </button>
              </div>
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Ulasan Cerdas</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {missedIds.length > 0
                      ? `${missedIds.length} pertanyaan yang sempat keliru siap diulas ulang.`
                      : 'Belum ada pertanyaan yang perlu ditinjau — luar biasa!'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={missedIds.length === 0}
                  onClick={() =>
                    launchQuiz(
                      'Ulasan Cerdas',
                      VSEPR_QUIZ_BANK.filter((q) => missedIds.includes(q.id)),
                      missedIds.length,
                    )
                  }
                  className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline disabled:opacity-40"
                >
                  Ulas Sekarang <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'latihan' && activeQuiz && (
          /* Live Quiz Session with 2D Lewis + 3D Reveal matching 05:15 - 05:44 */
          <div className="mx-auto max-w-6xl p-4 sm:p-6">
            {activeQuiz.finished ? (
              <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <CheckCircle2 size={44} className="mx-auto text-teal-600" />
                <h2 className="mt-3 text-2xl font-extrabold text-slate-900">Sesi Selesai!</h2>
                <p className="mt-1 text-sm text-slate-500">{activeQuiz.modeLabel}</p>
                <p className="mt-4 font-mono text-4xl font-black text-teal-700">
                  {
                    activeQuiz.questions.filter((q) => activeQuiz.answers[q.id] === q.correctIndex)
                      .length
                  }{' '}
                  / {activeQuiz.questions.length}
                </p>
                <p className="mt-1 text-xs text-slate-500">Jawaban benar</p>
                <div className="mt-6 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveQuiz(null)}
                    className="rounded-full bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    Kembali ke Menu Latihan
                  </button>
                </div>
              </div>
            ) : (
              (() => {
                const q = activeQuiz.questions[activeQuiz.index]
                const mol =
                  REAL_MOLECULES.find((m) => m.id === q.moleculeId) ?? REAL_MOLECULES[0]
                const geom = getVseprGeometry(mol.bondingPairs, mol.lonePairs)
                const chosen = activeQuiz.answers[q.id]
                const answered = chosen !== undefined
                const isCorrect = chosen === q.correctIndex

                return (
                  <div className="grid min-h-[520px] gap-4 lg:grid-cols-[260px_1fr_340px]">
                    {/* Left Lewis hint */}
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-5 text-center">
                      <h3 className="font-mono text-2xl font-black text-slate-900">{mol.formula}</h3>
                      <p className="text-xs text-slate-500">{mol.name}</p>
                      <div className="my-4 w-full">
                        <LewisDiagram2D molecule={mol} styleMode="garis" />
                      </div>
                      <p className="font-mono text-xs text-slate-400">
                        Elektron valensi: {mol.valenceElectrons}
                      </p>
                    </div>

                    {/* Center 3D Reveal Stage */}
                    <div className="relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-[radial-gradient(circle_at_center,#ffffff_0%,#f1f5f9_100%)]">
                      {answered ? (
                        <MoleculeVsepr3D
                          atomPositions={geom.atomPositions}
                          lonePairPositions={geom.lonePairPositions}
                          bonds={Array.from({ length: mol.bondingPairs }, () => ({
                            order: mol.bondOrder,
                          }))}
                          centralColor={mol.centralColor}
                          outerColor={mol.outerColor}
                          showLonePairs
                          showAngles
                        />
                      ) : (
                        <div className="px-6 text-center text-slate-400">
                          <Sparkles size={32} className="mx-auto mb-2 opacity-60" />
                          <p className="text-sm font-semibold text-slate-600">
                            Pilih jawaban di sebelah kanan
                          </p>
                          <p className="mt-1 text-xs">
                            Model 3D molekul & sudut ikatan akan terbuka otomatis setelah Anda menjawab.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Right Question & Options */}
                    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
                          <span>
                            {activeQuiz.modeLabel} · {activeQuiz.index + 1}/{activeQuiz.questions.length}
                          </span>
                          <span>{q.difficulty}</span>
                        </div>
                        <p className="mt-1 text-xs font-semibold text-teal-700">{q.topic}</p>
                        <h3 className="mt-2 text-base font-bold text-slate-900">{q.question}</h3>

                        <div className="mt-4 space-y-2">
                          {q.options.map((opt, oIdx) => {
                            const selected = chosen === oIdx
                            const right = oIdx === q.correctIndex
                            let cls = 'border-slate-200 bg-white text-slate-800 hover:border-slate-400'
                            if (answered) {
                              if (right) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900'
                              else if (selected) cls = 'border-rose-400 bg-rose-50 text-rose-900'
                              else cls = 'border-slate-100 bg-slate-50/50 text-slate-400'
                            }
                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={answered}
                                onClick={() => {
                                  setActiveQuiz((prev) =>
                                    prev
                                      ? { ...prev, answers: { ...prev.answers, [q.id]: oIdx } }
                                      : prev,
                                  )
                                  if (oIdx !== q.correctIndex) {
                                    setMissedIds((prev) => (prev.includes(q.id) ? prev : [...prev, q.id]))
                                  } else {
                                    setMissedIds((prev) => prev.filter((id) => id !== q.id))
                                  }
                                }}
                                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${cls}`}
                              >
                                <span>{opt}</span>
                                {answered && right && <CheckCircle2 size={15} className="text-emerald-600" />}
                                {answered && selected && !right && <XCircle size={15} className="text-rose-500" />}
                              </button>
                            )
                          })}
                        </div>

                        {answered && (
                          <div
                            className={`mt-4 rounded-xl p-3 text-xs leading-relaxed ${
                              isCorrect ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-950'
                            }`}
                          >
                            <p className="font-bold">
                              {isCorrect ? 'Tepat sekali!' : 'Kurang tepat — simak pembahasannya:'}
                            </p>
                            <p className="mt-1">{q.explanation}</p>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() => setActiveQuiz(null)}
                          className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                        >
                          Kembali ke menu
                        </button>
                        {answered && (
                          <button
                            type="button"
                            onClick={() =>
                              setActiveQuiz((prev) => {
                                if (!prev) return null
                                if (prev.index + 1 >= prev.questions.length) {
                                  return { ...prev, finished: true }
                                }
                                return { ...prev, index: prev.index + 1 }
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                          >
                            {activeQuiz.index + 1 >= activeQuiz.questions.length
                              ? 'Lihat Hasil'
                              : 'Lanjutkan'}{' '}
                            <ArrowRight size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })()
            )}
          </div>
        )}
      </div>
    </div>
  )
}
