'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  Eye,
  FileText,
  Layers,
  Printer,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react'
import {
  generateWorksheetProblems,
  toSubscriptFormula,
  type ReactionType,
  type WorksheetProblem,
} from './chemistry-engine'
import { CATEGORY_META, ELEMENTS } from './elements-data'
import { IONS_DATA } from './ions-and-vsepr-data'
import type { ToolId } from './ChemistryToolsView'

export type LearningSubView = 'jalur' | 'tinjauan' | 'lembar-kerja'

type WorksheetMode = 'setarakan' | 'identifikasi' | 'gabungan'
type WorksheetTab = 'cetak' | 'latihan' | 'kunci'

const REACTION_LABELS: Record<Exclude<ReactionType, 'auto'>, string> = {
  sintesis: 'Sintesis (Penggabungan)',
  dekomposisi: 'Dekomposisi (Penguraian)',
  penggantian_tunggal: 'Penggantian Tunggal',
  penggantian_ganda: 'Penggantian Ganda',
  pembakaran: 'Pembakaran',
}

const SHORT_REACTION_LABELS: Record<Exclude<ReactionType, 'auto'>, string> = {
  sintesis: 'Sintesis',
  dekomposisi: 'Dekomposisi',
  penggantian_tunggal: 'Penggantian Tunggal',
  penggantian_ganda: 'Penggantian Ganda',
  pembakaran: 'Pembakaran',
}

interface CurriculumModule {
  id: string
  level: string
  title: string
  summary: string
  accent: string
  bg: string
  actionLabel: string
  targetTab: 'tabel' | 'ion' | 'alat'
  targetTool?: ToolId
  milestones: Array<{ id: string; text: string }>
}

const CURRICULUM_PATHS: CurriculumModule[] = [
  {
    id: 'struktur-atom',
    level: 'KELAS 10 · DASAR',
    title: 'Struktur Atom & Sistem Periodik',
    summary:
      'Pahami nomor atom, kulit elektron Bohr, orbital mekanika kuantum, serta kecenderungan sifat periodik unsur.',
    accent: 'text-indigo-700',
    bg: 'bg-indigo-50 border-indigo-200',
    actionLabel: 'Jelajahi Tabel Periodik',
    targetTab: 'tabel',
    milestones: [
      { id: 'sa-1', text: 'Membedakan 10 golongan warna unsur pada Tabel Periodik' },
      { id: 'sa-2', text: 'Membaca konfigurasi kulit elektron (K, L, M, N) dan orbital 3D' },
      { id: 'sa-3', text: 'Mengamati garis spektrum emisi atom pada unsur logam & gas mulia' },
      { id: 'sa-4', text: 'Membandingkan tren elektronegativitas dan jari-jari atom dalam satu periode' },
    ],
  },
  {
    id: 'ion-kelarutan',
    level: 'KELAS 10 · IKATAN',
    title: 'Ion, Senyawa Ionik & Kelarutan',
    summary:
      'Kenali kation dan anion umum, cara atom membentuk ion stabil, serta 8 aturan kelarutan garam di dalam air.',
    accent: 'text-emerald-700',
    bg: 'bg-emerald-50 border-emerald-200',
    actionLabel: 'Buka Daftar Ion',
    targetTab: 'ion',
    milestones: [
      { id: 'ik-1', text: 'Menghafal muatan ion monoatomik dan poliatomik inti (SO₄²⁻, NO₃⁻, NH₄⁺)' },
      { id: 'ik-2', text: 'Mengamati transisi Atom → Ion saat melepas atau menerima elektron' },
      { id: 'ik-3', text: 'Memeriksa kelarutan garam (AgCl, BaSO₄, NaCl) di Tabel Kelarutan' },
      { id: 'ik-4', text: 'Mengidentifikasi ion logam melalui warna nyala pada Studio Uji Nyala' },
    ],
  },
  {
    id: 'stoikiometri',
    level: 'KELAS 10–11 · REAKSI',
    title: 'Stoikiometri & Penyetaraan Reaksi',
    summary:
      'Hitung massa molar senyawa, setarakan koefisien persamaan kimia berdasarkan hukum kekekalan massa, dan prediksi produk.',
    accent: 'text-amber-700',
    bg: 'bg-amber-50 border-amber-200',
    actionLabel: 'Buka Penyeimbang Persamaan',
    targetTab: 'alat',
    targetTool: 'balancer',
    milestones: [
      { id: 'st-1', text: 'Menghitung massa molar senyawa berhidrat dan berkurung di kalkulator Massa Molar' },
      { id: 'st-2', text: 'Menyetarakan reaksi pembakaran hidrokarbon dan reaksi redoks sederhana' },
      { id: 'st-3', text: 'Membedakan 5 jenis reaksi: sintesis, dekomposisi, penggantian tunggal/ganda, pembakaran' },
      { id: 'st-4', text: 'Menyelesaikan 10 soal latihan di Studio Lembar Kerja dengan nilai ≥ 80%' },
    ],
  },
  {
    id: 'geometri-vsepr',
    level: 'KELAS 11 · MOLEKUL',
    title: 'Bentuk Molekul (VSEPR) & Orbital SPDF',
    summary:
      'Visualisasikan tolakan pasangan elektron ikatan dan elektron bebas dalam 3D serta bentuk orbital s, p, d, dan f.',
    accent: 'text-violet-700',
    bg: 'bg-violet-50 border-violet-200',
    actionLabel: 'Buka Studio Bentuk Molekul',
    targetTab: 'alat',
    targetTool: 'shapes',
    milestones: [
      { id: 'gv-1', text: 'Menyelesaikan 7 langkah Pelajaran Terpandu VSEPR dari Linear hingga Oktahedral' },
      { id: 'gv-2', text: 'Membandingkan sudut ikatan CH₄ (109,5°), NH₃ (107°), dan H₂O (104,5°)' },
      { id: 'gv-3', text: 'Mengeksplorasi bentuk 3D orbital s, p, d, f beserta grafik densitas radialnya' },
      { id: 'gv-4', text: 'Menjawab soal Simulasi Ujian & Tantangan Harian Bentuk Molekul' },
    ],
  },
]

const PROGRESS_STORAGE_KEY = 'kimylab_periodik_jalur_belajar'

// ---------------------------------------------------------------------------
// 1. Jalur Belajar (Curriculum Progress)
// ---------------------------------------------------------------------------
function JalurBelajarSection({
  onJump,
}: {
  onJump: (tab: 'tabel' | 'ion' | 'alat', tool?: ToolId) => void
}) {
  const [completed, setCompleted] = useState<Record<string, boolean>>({})

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PROGRESS_STORAGE_KEY)
      if (saved) setCompleted(JSON.parse(saved))
    } catch {
      // ignore storage errors
    }
  }, [])

  const toggleMilestone = (id: string) => {
    setCompleted((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      try {
        window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }

  const totalMilestones = CURRICULUM_PATHS.reduce((acc, p) => acc + p.milestones.length, 0)
  const doneCount = Object.values(completed).filter(Boolean).length
  const pct = Math.round((doneCount / totalMilestones) * 100)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[26px] border border-slate-200 bg-white p-6 shadow-2xs">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-indigo-600 uppercase">
            Kurikulum Mandiri Kimia SMA
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Jalur Belajar Interaktif
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Centang target yang telah kamu kuasai dan lompat langsung ke simulasi 3D terkait.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-2xl font-black text-slate-900">{pct}%</div>
            <div className="text-xs font-medium text-slate-500">
              {doneCount} dari {totalMilestones} target selesai
            </div>
          </div>
          <div className="h-3 w-36 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {CURRICULUM_PATHS.map((mod) => {
          const modDone = mod.milestones.filter((m) => completed[m.id]).length
          return (
            <article
              key={mod.id}
              className="flex flex-col justify-between rounded-[24px] border border-slate-200 bg-white p-6 shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${mod.bg} ${mod.accent}`}
                  >
                    {mod.level}
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-400">
                    {modDone}/{mod.milestones.length}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-extrabold text-slate-900">{mod.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{mod.summary}</p>

                <ul className="mt-4 space-y-2">
                  {mod.milestones.map((m) => {
                    const checked = Boolean(completed[m.id])
                    return (
                      <li key={m.id}>
                        <button
                          type="button"
                          onClick={() => toggleMilestone(m.id)}
                          aria-pressed={checked}
                          className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition ${
                            checked
                              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                              : 'border-slate-100 bg-slate-50/60 text-slate-700 hover:border-slate-200'
                          }`}
                        >
                          <span
                            className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-md border ${
                              checked
                                ? 'border-emerald-500 bg-emerald-500 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {checked && <Check size={11} strokeWidth={3} />}
                          </span>
                          <span className={checked ? 'line-through opacity-80' : ''}>{m.text}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => onJump(mod.targetTab, mod.targetTool)}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
                >
                  {mod.actionLabel}
                  <ArrowRight size={14} />
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 2. Tinjauan (Interactive Flashcard Review Deck)
// ---------------------------------------------------------------------------
function TinjauanSection() {
  const [deck, setDeck] = useState<'unsur' | 'ion'>('unsur')
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [mastered, setMastered] = useState<Record<string, boolean>>({})
  const [reviewCount, setReviewCount] = useState(0)

  const cards = useMemo(() => {
    if (deck === 'unsur') {
      // Focus on 36 core curriculum elements (Z=1..30 + Br, Kr, Ag, Sn, I, Xe, Ba, Pt, Au, Hg, Pb, U)
      const featuredZ = new Set([
        1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 25, 26, 27,
        28, 29, 30, 35, 36, 47, 50, 53, 56, 79, 80, 82, 92,
      ])
      return ELEMENTS.filter((e) => featuredZ.has(e.z)).map((e) => ({
        id: `el-${e.z}`,
        frontLabel: `Nomor Atom ${e.z}`,
        frontMain: e.symbol,
        frontHint: 'Klik kartu untuk melihat nama, golongan & konfigurasi',
        backTitle: e.name,
        backBadge: CATEGORY_META[e.category].label,
        backBg: CATEGORY_META[e.category].bg,
        backBorder: CATEGORY_META[e.category].border,
        backText: CATEGORY_META[e.category].text,
        details: [
          ['Massa Atom', `${e.mass} u`],
          ['Golongan / Periode', `${e.group} / ${e.period}`],
          ['Konfigurasi', e.config],
          ['Wujud (STP)', e.phase],
        ],
      }))
    }
    return IONS_DATA.map((ion) => ({
      id: `ion-${ion.id}`,
      frontLabel: ion.charge > 0 ? 'Kation (+)' : 'Anion (−)',
      frontMain: ion.formula,
      frontHint: 'Klik kartu untuk melihat nama ion & peran kimianya',
      backTitle: ion.name,
      backBadge: `Muatan ${ion.charge > 0 ? `+${ion.charge}` : ion.charge}`,
      backBg: ion.colorBg,
      backBorder: ion.colorBorder,
      backText: ion.colorText,
      details: [
        ['Rumus & Muatan', `${ion.formula} (${ion.charge > 0 ? `+${ion.charge}` : ion.charge})`],
        ['Perubahan Elektron', `${ion.electronsBefore}e⁻ → ${ion.electronsAfter}e⁻`],
        ['Kegunaan Utama', ion.uses],
        ['Asal Nama', ion.etymology],
      ],
    }))
  }, [deck])

  const current = cards[index % cards.length]
  const masteredCount = cards.filter((c) => mastered[c.id]).length

  const goNext = (markMastered: boolean) => {
    if (markMastered) {
      setMastered((prev) => ({ ...prev, [current.id]: true }))
    }
    setReviewCount((c) => c + 1)
    setFlipped(false)
    setIndex((i) => (i + 1) % cards.length)
  }

  return (
    <div className="mx-auto max-w-[760px] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-slate-200 bg-white p-5 shadow-2xs">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Tinjauan Kartu Kilas</h2>
          <p className="text-xs text-slate-500">
            Latih hafalan simbol unsur dan rumus ion umum dengan metode pengulangan aktif.
          </p>
        </div>
        <div className="inline-flex rounded-full bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setDeck('unsur')
              setIndex(0)
              setFlipped(false)
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              deck === 'unsur' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Unsur Inti (38)
          </button>
          <button
            type="button"
            onClick={() => {
              setDeck('ion')
              setIndex(0)
              setFlipped(false)
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              deck === 'ion' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Ion Umum ({IONS_DATA.length})
          </button>
        </div>
      </div>

      {/* Progress Strip */}
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
        <span>
          Kartu {(index % cards.length) + 1} dari {cards.length}
        </span>
        <span className="flex items-center gap-4">
          <span className="text-emerald-600">Hafal: {masteredCount}</span>
          <span>Ditinjau: {reviewCount}×</span>
        </span>
      </div>

      {/* Interactive Flip Card */}
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="group relative flex min-h-[320px] w-full flex-col items-center justify-center rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-sm transition hover:border-slate-300 hover:shadow-md"
        style={
          flipped
            ? {
                backgroundColor: current.backBg,
                borderColor: current.backBorder,
                color: current.backText,
              }
            : undefined
        }
      >
        {!flipped ? (
          <>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              {current.frontLabel}
            </span>
            <div className="mt-6 font-mono text-6xl font-black tracking-tight text-slate-900 sm:text-7xl">
              {current.frontMain}
            </div>
            <p className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <Eye size={14} /> {current.frontHint}
            </p>
          </>
        ) : (
          <div className="w-full max-w-md space-y-4 text-left">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold tracking-wider uppercase opacity-75">
                  {current.frontMain} · {current.backBadge}
                </div>
                <h3 className="text-3xl font-black tracking-tight">{current.backTitle}</h3>
              </div>
              {mastered[current.id] && (
                <span className="rounded-full bg-white/80 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                  Sudah Hafal
                </span>
              )}
            </div>
            <dl className="grid gap-2.5 rounded-2xl bg-white/75 p-4 text-slate-800">
              {current.details.map(([label, val]) => (
                <div key={label} className="flex flex-col border-b border-slate-200/60 pb-1.5 last:border-0 last:pb-0">
                  <dt className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    {label}
                  </dt>
                  <dd className="text-xs font-semibold text-slate-800">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </button>

      {/* Action Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => goNext(false)}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
        >
          <RotateCcw size={14} /> Ulangi Lagi
        </button>
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-5 py-2.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
        >
          <Eye size={14} /> {flipped ? 'Lihat Depan' : 'Balik Kartu'}
        </button>
        <button
          type="button"
          onClick={() => goNext(true)}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
        >
          <CheckCircle2 size={14} /> Sudah Hafal & Lanjut
        </button>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 3. Studio Lembar Kerja (Matching 06:00 - 06:11 of reference video)
// ---------------------------------------------------------------------------
function StudioLembarKerjaSection() {
  const [wsMode, setWsMode] = useState<WorksheetMode>('setarakan')
  const [count, setCount] = useState<number>(10)
  const [selectedTypes, setSelectedTypes] = useState<Array<Exclude<ReactionType, 'auto'>>>([
    'sintesis',
    'dekomposisi',
    'penggantian_tunggal',
    'penggantian_ganda',
    'pembakaran',
  ])
  const [difficulty, setDifficulty] = useState<'mudah' | 'sedang' | 'sulit'>('sedang')
  const [activeTab, setActiveTab] = useState<WorksheetTab>('cetak')
  const [seed, setSeed] = useState<number>(2026)

  const [problems, setProblems] = useState<WorksheetProblem[]>(() =>
    generateWorksheetProblems({
      count: 10,
      types: [
        'sintesis',
        'dekomposisi',
        'penggantian_tunggal',
        'penggantian_ganda',
        'pembakaran',
      ],
      difficulty: 'sedang',
      seed: 2026,
    }),
  )

  // Practice mode state: coef inputs keyed by `${problemId}-${side}-${idx}` and type answers keyed by problemId
  const [coefAnswers, setCoefAnswers] = useState<Record<string, string>>({})
  const [typeAnswers, setTypeAnswers] = useState<Record<number, string>>({})
  const [checkedPractice, setCheckedPractice] = useState(false)

  const toggleType = (t: Exclude<ReactionType, 'auto'>) => {
    setSelectedTypes((prev) => {
      if (prev.includes(t)) {
        return prev.length > 1 ? prev.filter((item) => item !== t) : prev
      }
      return [...prev, t]
    })
  }

  const handleGenerate = () => {
    const nextSeed = seed + 37
    setSeed(nextSeed)
    const next = generateWorksheetProblems({
      count,
      types: selectedTypes,
      difficulty,
      seed: nextSeed,
    })
    setProblems(next)
    setCoefAnswers({})
    setTypeAnswers({})
    setCheckedPractice(false)
  }

  const isProblemCorrect = (p: WorksheetProblem): boolean => {
    let coefOk = true
    if (wsMode === 'setarakan' || wsMode === 'gabungan') {
      const rOk = p.reactants.every((term, idx) => {
        const raw = (coefAnswers[`${p.id}-r-${idx}`] ?? '').trim()
        const val = raw === '' ? 1 : Number(raw)
        return val === term.coef
      })
      const pOk = p.products.every((term, idx) => {
        const raw = (coefAnswers[`${p.id}-p-${idx}`] ?? '').trim()
        const val = raw === '' ? 1 : Number(raw)
        return val === term.coef
      })
      coefOk = rOk && pOk
    }
    let typeOk = true
    if (wsMode === 'identifikasi' || wsMode === 'gabungan') {
      typeOk = typeAnswers[p.id] === p.type
    }
    return coefOk && typeOk
  }

  const correctTotal = checkedPractice ? problems.filter(isProblemCorrect).length : 0

  return (
    <div className="grid gap-6 lg:grid-cols-[310px_minmax(0,1fr)]">
      {/* Left Config Panel matching 06:00 - 06:06 */}
      <aside className="space-y-5 rounded-[26px] border border-slate-200 bg-white p-5 shadow-2xs print:hidden">
        <div>
          <span className="text-[10px] font-bold tracking-widest text-emerald-600 uppercase">
            Generator Latihan Kimia
          </span>
          <h2 className="mt-0.5 text-lg font-extrabold text-slate-900">Studio Lembar Kerja</h2>
        </div>

        {/* Jenis Lembar Kerja */}
        <div>
          <label className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Jenis Lembar Kerja
          </label>
          <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
            {(
              [
                ['setarakan', 'Setarakan'],
                ['identifikasi', 'Identifikasi'],
                ['gabungan', 'Gabungan'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setWsMode(id)
                  setCheckedPractice(false)
                }}
                className={`rounded-lg px-2 py-1.5 text-[11px] font-bold transition ${
                  wsMode === id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Jumlah Pertanyaan */}
        <div>
          <label className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Jumlah Pertanyaan
          </label>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {[5, 10, 20, 30].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setCount(num)}
                className={`rounded-xl border py-2 text-xs font-bold transition ${
                  count === num
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* Jenis Reaksi */}
        <div>
          <label className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Jenis Reaksi
          </label>
          <div className="mt-2 space-y-1.5">
            {(Object.keys(REACTION_LABELS) as Array<Exclude<ReactionType, 'auto'>>).map((t) => {
              const active = selectedTypes.includes(t)
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleType(t)}
                  aria-pressed={active}
                  className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                    active
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                      : 'border-slate-200 bg-white text-slate-500'
                  }`}
                >
                  <span
                    className={`grid size-4 place-items-center rounded border ${
                      active
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {active && <Check size={11} strokeWidth={3} />}
                  </span>
                  {REACTION_LABELS[t]}
                </button>
              )
            })}
          </div>
        </div>

        {/* Kesulitan */}
        <div>
          <label className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Tingkat Kesulitan
          </label>
          <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
            {(
              [
                ['mudah', 'Mudah'],
                ['sedang', 'Sedang'],
                ['sulit', 'Sulit'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setDifficulty(id)}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  difficulty === id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <Sparkles size={15} /> Buat Lembar Kerja
        </button>
      </aside>

      {/* Right Preview / Practice / Answer Key Panel */}
      <section className="flex flex-col rounded-[26px] border border-slate-200 bg-white shadow-2xs">
        {/* Top Mode Tabs matching 06:06 - 06:11 */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5 print:hidden">
          <div className="inline-flex rounded-full bg-slate-100 p-1">
            {(
              [
                ['cetak', 'Cetak', Printer],
                ['latihan', 'Latihan', ClipboardList],
                ['kunci', 'Kunci Jawaban', FileText],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  activeTab === id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                <Icon size={13} />
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'cetak' && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <Printer size={13} /> Cetak Lembar
            </button>
          )}

          {activeTab === 'latihan' && (
            <div className="flex items-center gap-2">
              {checkedPractice && (
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
                  Skor: {correctTotal}/{problems.length} (
                  {Math.round((correctTotal / Math.max(1, problems.length)) * 100)}%)
                </span>
              )}
              <button
                type="button"
                onClick={() => setCheckedPractice(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-700"
              >
                <CheckCircle2 size={13} /> Periksa Jawaban
              </button>
            </div>
          )}
        </div>

        {/* Sheet Body */}
        <div className="p-6 sm:p-8">
          {/* Header Block for Print/Key */}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Lembar Kerja Kimia —{' '}
                {wsMode === 'setarakan'
                  ? 'Penyetaraan Persamaan'
                  : wsMode === 'identifikasi'
                    ? 'Identifikasi Jenis Reaksi'
                    : 'Setarakan & Identifikasi Reaksi'}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                KimyLab Periodik · {problems.length} Soal · Tingkat{' '}
                {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
              </p>
            </div>
            {activeTab === 'cetak' && (
              <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                <span>Nama: ___________________</span>
                <span>Tanggal: __________</span>
                <span>Skor: ____ / {problems.length}</span>
              </div>
            )}
          </div>

          {/* Problems List */}
          {activeTab === 'cetak' && (
            <ol className="space-y-4">
              {problems.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-3 text-sm text-slate-800"
                >
                  <div className="flex flex-wrap items-center gap-1.5 font-mono">
                    <span className="mr-2 font-sans text-xs font-bold text-slate-400">{p.id}.</span>
                    {p.reactants.map((r, i) => (
                      <span key={`r-${i}`} className="inline-flex items-center gap-1">
                        {i > 0 && <span className="mx-1 text-slate-400">+</span>}
                        {(wsMode === 'setarakan' || wsMode === 'gabungan') && (
                          <span className="inline-block w-7 border-b-2 border-slate-400 text-center text-transparent">
                            _
                          </span>
                        )}
                        <span className="font-semibold">{toSubscriptFormula(r.formula)}</span>
                      </span>
                    ))}
                    <span className="mx-2 font-sans text-slate-400">→</span>
                    {p.products.map((pr, i) => (
                      <span key={`p-${i}`} className="inline-flex items-center gap-1">
                        {i > 0 && <span className="mx-1 text-slate-400">+</span>}
                        {(wsMode === 'setarakan' || wsMode === 'gabungan') && (
                          <span className="inline-block w-7 border-b-2 border-slate-400 text-center text-transparent">
                            _
                          </span>
                        )}
                        <span className="font-semibold">{toSubscriptFormula(pr.formula)}</span>
                      </span>
                    ))}
                  </div>
                  {(wsMode === 'identifikasi' || wsMode === 'gabungan') && (
                    <span className="text-xs text-slate-400">Jenis: ______________________</span>
                  )}
                </li>
              ))}
            </ol>
          )}

          {activeTab === 'latihan' && (
            <ol className="space-y-3">
              {problems.map((p) => {
                const ok = checkedPractice ? isProblemCorrect(p) : null
                return (
                  <li
                    key={p.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition ${
                      ok === true
                        ? 'border-emerald-200 bg-emerald-50/60'
                        : ok === false
                          ? 'border-rose-200 bg-rose-50/50'
                          : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-sm">
                      <span className="mr-1 font-sans text-xs font-bold text-slate-400">
                        {p.id}.
                      </span>
                      {p.reactants.map((r, i) => (
                        <span key={`r-${i}`} className="inline-flex items-center gap-1">
                          {i > 0 && <span className="mx-0.5 text-slate-400">+</span>}
                          {(wsMode === 'setarakan' || wsMode === 'gabungan') && (
                            <input
                              type="number"
                              min={1}
                              max={20}
                              placeholder="1"
                              aria-label={`Koefisien soal ${p.id} reaktan ${r.formula}`}
                              value={coefAnswers[`${p.id}-r-${i}`] ?? ''}
                              onChange={(e) => {
                                setCoefAnswers((prev) => ({
                                  ...prev,
                                  [`${p.id}-r-${i}`]: e.target.value,
                                }))
                                setCheckedPractice(false)
                              }}
                              className="w-11 rounded-lg border border-slate-300 bg-white px-1.5 py-1 text-center text-xs font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
                            />
                          )}
                          <span className="font-semibold text-slate-800">
                            {toSubscriptFormula(r.formula)}
                          </span>
                        </span>
                      ))}
                      <span className="mx-1.5 font-sans text-slate-400">→</span>
                      {p.products.map((pr, i) => (
                        <span key={`p-${i}`} className="inline-flex items-center gap-1">
                          {i > 0 && <span className="mx-0.5 text-slate-400">+</span>}
                          {(wsMode === 'setarakan' || wsMode === 'gabungan') && (
                            <input
                              type="number"
                              min={1}
                              max={20}
                              placeholder="1"
                              aria-label={`Koefisien soal ${p.id} produk ${pr.formula}`}
                              value={coefAnswers[`${p.id}-p-${i}`] ?? ''}
                              onChange={(e) => {
                                setCoefAnswers((prev) => ({
                                  ...prev,
                                  [`${p.id}-p-${i}`]: e.target.value,
                                }))
                                setCheckedPractice(false)
                              }}
                              className="w-11 rounded-lg border border-slate-300 bg-white px-1.5 py-1 text-center text-xs font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
                            />
                          )}
                          <span className="font-semibold text-slate-800">
                            {toSubscriptFormula(pr.formula)}
                          </span>
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      {(wsMode === 'identifikasi' || wsMode === 'gabungan') && (
                        <select
                          aria-label={`Jenis reaksi soal ${p.id}`}
                          value={typeAnswers[p.id] ?? ''}
                          onChange={(e) => {
                            setTypeAnswers((prev) => ({ ...prev, [p.id]: e.target.value }))
                            setCheckedPractice(false)
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          <option value="">Pilih jenis reaksi…</option>
                          {(Object.keys(SHORT_REACTION_LABELS) as Array<Exclude<ReactionType, 'auto'>>).map(
                            (k) => (
                              <option key={k} value={k}>
                                {SHORT_REACTION_LABELS[k]}
                              </option>
                            ),
                          )}
                        </select>
                      )}
                      {ok === true && <CheckCircle2 size={17} className="text-emerald-600" />}
                      {ok === false && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600">
                          <XCircle size={15} /> {p.balancedFormatted}
                        </span>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          )}

          {activeTab === 'kunci' && (
            <ol className="space-y-3">
              {problems.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50/40 px-4 py-3 text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-emerald-700">{p.id}.</span>
                    <span className="font-mono font-bold text-slate-900">{p.balancedFormatted}</span>
                  </div>
                  <span className="rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    {SHORT_REACTION_LABELS[p.type]}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main Learning Space View
// ---------------------------------------------------------------------------
export default function LearningSpaceView({
  subView,
  onChangeSubView,
  onJumpToStudio,
}: {
  subView: LearningSubView
  onChangeSubView: (next: LearningSubView) => void
  onJumpToStudio: (tab: 'tabel' | 'ion' | 'alat', tool?: ToolId) => void
}) {
  return (
    <div className="mx-auto max-w-[1220px] px-4 py-6 sm:px-8">
      {/* Sub-navigation bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Ruang Belajar
          </h1>
          <p className="text-xs font-medium text-slate-500">
            Jalur belajar terstruktur, kartu kilas hafalan, dan generator lembar kerja kimia.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-slate-200 bg-white p-1 shadow-2xs">
          {(
            [
              ['jalur', 'Jalur Belajar', BookOpen],
              ['tinjauan', 'Tinjauan', Layers],
              ['lembar-kerja', 'Studio Lembar Kerja', ClipboardList],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => onChangeSubView(id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                subView === id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {subView === 'jalur' && <JalurBelajarSection onJump={onJumpToStudio} />}
      {subView === 'tinjauan' && <TinjauanSection />}
      {subView === 'lembar-kerja' && <StudioLembarKerjaSection />}
    </div>
  )
}
