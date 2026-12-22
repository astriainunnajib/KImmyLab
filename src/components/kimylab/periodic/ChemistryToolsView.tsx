'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  Beaker,
  Check,
  Compass,
  Copy,
  Droplets,
  Flame,
  Plus,
  Printer,
  RotateCcw,
  Scale,
  Sparkles,
  Table2,
  X,
} from 'lucide-react'
import {
  balanceChemicalEquation,
  calculateMolarMass,
  checkCompoundSolubility,
  inspectEquationBalance,
  predictReactionProducts,
  SOLUBILITY_RULES,
  toSubscriptFormula,
  type ReactionType,
} from './chemistry-engine'
import { wavelengthToColor } from './elements-data'
import {
  FLAME_SAMPLES,
  SPDF_ORBITALS,
  VIRTUAL_LAB_METALS,
  type OrbitalSpec,
} from './ions-and-vsepr-data'
import MoleculeShapesStudio from './MoleculeShapesStudio'
import { SpdfOrbital3D } from './Visualizers3D'
import { playBubble, playClose, playLaunchChime, playPop, playSuccess } from '../kimy-sound'

export type ToolId =
  | 'balancer'
  | 'molar'
  | 'solubility'
  | 'virtuallab'
  | 'orbital'
  | 'shapes'
  | 'flame'

const TOOL_CARDS: Array<{
  id: ToolId
  title: string
  desc: string
  accent: string
  iconBg: string
  icon: typeof Scale
  badge?: string
}> = [
  {
    id: 'balancer',
    title: 'Penyeimbang Persamaan',
    desc: 'Seimbangkan persamaan kimia secara otomatis dengan timbangan visual & prediksi produk.',
    accent: 'text-orange-600',
    iconBg: 'bg-orange-50 text-orange-600 border-orange-200',
    icon: Scale,
  },
  {
    id: 'molar',
    title: 'Massa Molar',
    desc: 'Hitung berat molekul secara instan dengan timbangan interaktif dan cetak tiket berat.',
    accent: 'text-amber-700',
    iconBg: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Sparkles,
  },
  {
    id: 'solubility',
    title: 'Tabel Kelarutan',
    desc: 'Referensi cepat aturan kelarutan senyawa ionik beserta pemeriksa kelarutan instan.',
    accent: 'text-emerald-700',
    iconBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: Table2,
  },
  {
    id: 'virtuallab',
    title: 'Laboratorium Virtual',
    desc: 'Jatuhkan logam ke gelas kimia berisi air dan amati reaksi eksotermik beserta gelembung H₂.',
    accent: 'text-sky-700',
    iconBg: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: Beaker,
  },
  {
    id: 'orbital',
    title: 'Atlas Orbital SPDF',
    desc: 'Jelajahi ke-16 bentuk orbital atom 3D dengan mode transparan, padat, dan awan probabilitas.',
    accent: 'text-violet-700',
    iconBg: 'bg-violet-50 text-violet-700 border-violet-200',
    icon: Atom,
  },
  {
    id: 'shapes',
    title: 'Bentuk Molekul',
    desc: 'Bangun molekul 3D, eksplorasi pasangan elektron bebas, sudut ikatan VSEPR, dan kuis latihan.',
    accent: 'text-teal-700',
    iconBg: 'bg-teal-50 text-teal-700 border-teal-200',
    icon: Compass,
  },
  {
    id: 'flame',
    title: 'Studio Uji Nyala',
    desc: 'Uji warna nyala berbagai garam ion logam di ruang gelap beserta spektrum emisinya.',
    accent: 'text-rose-700',
    iconBg: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: Flame,
    badge: 'Baru',
  },
]

// ---------------------------------------------------------------------------
// Tool 1: Penyeimbang Persamaan (Setarakan & Prediksi) — Matching 02:46-03:10
// ---------------------------------------------------------------------------
function EquationBalancerModal({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<'setarakan' | 'prediksi'>('setarakan')
  const [reactants, setReactants] = useState('Fe + O2')
  const [products, setProducts] = useState('Fe2O3')
  const [balancedMsg, setBalancedMsg] = useState('')
  const [copied, setCopied] = useState(false)

  // Predict mode state
  const [predReactants, setPredReactants] = useState('Na + Cl2')
  const [predType, setPredType] = useState<ReactionType>('auto')
  const [predResult, setPredResult] = useState<ReturnType<typeof predictReactionProducts> | null>(null)

  const inspection = inspectEquationBalance(reactants, products)
  const diffRatio =
    inspection.valid && inspection.leftMass + inspection.rightMass > 0
      ? Math.max(-1, Math.min(1, (inspection.rightMass - inspection.leftMass) / Math.max(inspection.leftMass, inspection.rightMass)))
      : 0
  const tiltDeg = inspection.valid ? (inspection.balanced ? 0 : diffRatio * 14) : 0

  const handleAutoBalance = () => {
    const res = balanceChemicalEquation(reactants, products)
    if (res.success) {
      playSuccess()
      setReactants(res.reactants.map((r) => `${r.coef > 1 ? r.coef : ''}${r.formula}`).join(' + '))
      setProducts(res.products.map((p) => `${p.coef > 1 ? p.coef : ''}${p.formula}`).join(' + '))
      setBalancedMsg(res.formattedEquation)
    } else {
      setBalancedMsg(res.error ?? 'Tidak dapat disetarakan.')
    }
  }

  return (
    <ToolModalShell title="Penyeimbang Persamaan" onClose={onClose} headerCenter={
      <div className="flex rounded-full border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setMode('setarakan')}
          className={`rounded-full px-4 py-1.5 transition ${mode === 'setarakan' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
        >
          Setarakan
        </button>
        <button
          type="button"
          onClick={() => setMode('prediksi')}
          className={`rounded-full px-4 py-1.5 transition ${mode === 'prediksi' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
        >
          Prediksi
        </button>
      </div>
    }>
      {mode === 'setarakan' ? (
        <div className="flex flex-1 flex-col justify-between gap-6 p-6">
          {/* Animated Physical Balance Scale SVG */}
          <div className="flex flex-col items-center justify-center py-4">
            <svg viewBox="0 0 420 200" className="h-44 w-full max-w-[420px]" aria-label="Timbangan stoikiometri visual">
              {/* Base & Pillar */}
              <rect x="165" y="176" width="90" height="10" rx="5" fill="#475569" />
              <rect x="204" y="42" width="12" height="136" rx="4" fill="#64748b" />
              <circle cx="210" cy="44" r="9" fill="#0f172a" />

              {/* Tilting Beam */}
              <g
                style={{
                  transformOrigin: '210px 44px',
                  transform: `rotate(${tiltDeg}deg)`,
                  transition: 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <rect x="70" y="40" width="280" height="8" rx="4" fill="#334155" />
                {/* Left Pan */}
                <line x1="92" y1="48" x2="72" y2="112" stroke="#94a3b8" strokeWidth="2" />
                <line x1="92" y1="48" x2="112" y2="112" stroke="#94a3b8" strokeWidth="2" />
                <path d="M56 112 Q92 128 128 112 Z" fill="#0f172a" />
                <text x="92" y="103" textAnchor="middle" className="fill-slate-700 font-mono text-[11px] font-bold">
                  {toSubscriptFormula(reactants || 'Reaktan').slice(0, 16)}
                </text>

                {/* Right Pan */}
                <line x1="328" y1="48" x2="308" y2="112" stroke="#94a3b8" strokeWidth="2" />
                <line x1="328" y1="48" x2="348" y2="112" stroke="#94a3b8" strokeWidth="2" />
                <path d="M292 112 Q328 128 364 112 Z" fill="#0f172a" />
                <text x="328" y="103" textAnchor="middle" className="fill-slate-700 font-mono text-[11px] font-bold">
                  {toSubscriptFormula(products || 'Produk').slice(0, 16)}
                </text>
              </g>
            </svg>
            <p className="text-xs font-medium text-slate-500">
              {inspection.valid
                ? inspection.balanced
                  ? 'Timbangan sejajar — jumlah setiap atom di kiri dan kanan telah setara!'
                  : `Belum setara: ${inspection.mismatches.map((m) => `${m.element} (${m.left} kiri vs ${m.right} kanan)`).join(', ')}`
                : inspection.error}
            </p>
          </div>

          {/* Reactant & Product Inputs */}
          <div className="grid items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <label htmlFor="eq-reactants" className="text-[11px] font-bold tracking-wider text-sky-700 uppercase">
                Reaktan (Sisi Kiri)
              </label>
              <input
                id="eq-reactants"
                type="text"
                value={reactants}
                onChange={(e) => {
                  setReactants(e.target.value)
                  setBalancedMsg('')
                }}
                placeholder="contoh: Fe + O2"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div className="flex justify-center text-slate-400">
              <ArrowRight size={22} />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <label htmlFor="eq-products" className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase">
                Produk (Sisi Kanan)
              </label>
              <input
                id="eq-products"
                type="text"
                value={products}
                onChange={(e) => {
                  setProducts(e.target.value)
                  setBalancedMsg('')
                }}
                placeholder="contoh: Fe2O3"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Actions & Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleAutoBalance}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-slate-800"
              >
                Seimbangkan Otomatis
              </button>
              <button
                type="button"
                onClick={() => {
                  setReactants('')
                  setProducts('')
                  setBalancedMsg('')
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Bersihkan
              </button>
              <button
                type="button"
                onClick={() => {
                  setReactants('C3H8 + O2')
                  setProducts('CO2 + H2O')
                  setBalancedMsg('')
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                Contoh: C₃H₈ + O₂
              </button>
            </div>

            {inspection.valid && inspection.balanced && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-900">
                <Check size={15} className="text-emerald-600" />
                <span className="font-mono">
                  {balancedMsg || `${toSubscriptFormula(reactants)} → ${toSubscriptFormula(products)}`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const txt = balancedMsg || `${toSubscriptFormula(reactants)} → ${toSubscriptFormula(products)}`
                    navigator.clipboard?.writeText(txt).catch(() => {})
                    setCopied(true)
                    setTimeout(() => setCopied(false), 1800)
                  }}
                  aria-label="Salin persamaan setara"
                  className="ml-1 rounded-md p-1 text-emerald-700 hover:bg-emerald-100"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Prediksi Mode matching 02:59 - 03:10 */
        <div className="grid flex-1 gap-6 p-6 md:grid-cols-2">
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <label htmlFor="pred-reactants" className="text-[11px] font-bold tracking-wider text-sky-700 uppercase">
                Reaktan
              </label>
              <input
                id="pred-reactants"
                type="text"
                value={predReactants}
                onChange={(e) => setPredReactants(e.target.value)}
                placeholder="contoh: Na + Cl2"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900"
              />
            </div>

            <div>
              <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                Jenis Reaksi
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['auto', 'Auto-deteksi'],
                    ['sintesis', 'Sintesis'],
                    ['dekomposisi', 'Dekomposisi'],
                    ['penggantian_tunggal', 'Penggantian Tunggal'],
                    ['penggantian_ganda', 'Penggantian Ganda'],
                    ['pembakaran', 'Pembakaran'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPredType(id)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                      predType === id
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPredResult(predictReactionProducts(predReactants, predType))}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                Prediksi Produk
              </button>
              <button
                type="button"
                onClick={() => {
                  setPredReactants('')
                  setPredResult(null)
                }}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Bersihkan
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-slate-200 bg-slate-50/50 p-6">
            {!predResult ? (
              <p className="text-center text-sm text-slate-400">
                Masukkan reaktan lalu tekan <strong>Prediksi Produk</strong> — jenis reaksi akan dideteksi dan disetarakan otomatis.
              </p>
            ) : predResult.success ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-center">
                  <p className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase">
                    Produk Prediksi
                  </p>
                  <p className="mt-1 font-mono text-2xl font-black text-emerald-950">
                    {predResult.predictedProducts}
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-center">
                  <p className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase">
                    Persamaan Setara ({predResult.detectedTypeLabel})
                  </p>
                  <p className="mt-1 font-mono text-xl font-extrabold text-slate-900">
                    {predResult.balancedEquation}
                  </p>
                </div>
                <p className="text-xs leading-relaxed text-slate-600">{predResult.explanation}</p>
              </div>
            ) : (
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-900">
                {predResult.error}
              </p>
            )}
          </div>
        </div>
      )}
    </ToolModalShell>
  )
}

// ---------------------------------------------------------------------------
// Tool 2: Kalkulator Massa Molar (Interactive Digital Scale + Tiket Berat) — Matching 01:55-02:10
// ---------------------------------------------------------------------------
const BLOCK_COLORS = ['#9333ea', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#6366f1']

function MolarMassModal({ onClose }: { onClose: () => void }) {
  const [formula, setFormula] = useState('CaCO3')
  const [showTicket, setShowTicket] = useState(false)
  const result = calculateMolarMass(formula)

  const examples = [
    { f: 'H2O', label: 'Air' },
    { f: 'NaCl', label: 'Garam' },
    { f: 'CO2', label: 'Karbon Dioksida' },
    { f: 'CaCO3', label: 'Batu Kapur' },
    { f: 'C6H12O6', label: 'Glukosa' },
  ]

  return (
    <ToolModalShell title="Kalkulator Massa Molar" onClose={onClose}>
      <div className="grid flex-1 gap-6 p-6 md:grid-cols-2">
        {/* Left Form */}
        <div className="flex flex-col justify-between gap-4">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <div>
              <label htmlFor="molar-input" className="text-[11px] font-bold tracking-wider text-violet-700 uppercase">
                Rumus Kimia
              </label>
              <input
                id="molar-input"
                type="text"
                value={formula}
                onChange={(e) => {
                  setFormula(e.target.value)
                  setShowTicket(false)
                }}
                placeholder="Contoh: H2O, CaCO3, CuSO4, Ca(OH)2"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-mono text-base font-bold text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
              <span className="text-xs font-medium text-slate-500">Pratinjau Rumus</span>
              <span className="font-mono text-xl font-black text-slate-900">
                {result.formattedFormula || '—'}
              </span>
            </div>

            <div
              className={`rounded-xl px-4 py-2.5 text-center text-xs font-semibold ${
                result.valid
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-rose-50 text-rose-800'
              }`}
            >
              {result.valid ? 'Rumus valid — tampak benar' : result.error}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setFormula('')
                  setShowTicket(false)
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Bersihkan
              </button>
              <button
                type="button"
                disabled={!result.valid}
                onClick={() => setShowTicket(true)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-slate-800 disabled:opacity-40"
              >
                <Printer size={15} /> Cetak Tiket Berat
              </button>
            </div>

            <div>
              <p className="mb-1.5 text-[11px] font-bold text-slate-400 uppercase">Contoh Cepat</p>
              <div className="flex flex-wrap gap-1.5">
                {examples.map((ex) => (
                  <button
                    key={ex.f}
                    type="button"
                    onClick={() => {
                      setFormula(ex.f)
                      setShowTicket(false)
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-400"
                  >
                    <span className="font-mono font-bold text-slate-900">{toSubscriptFormula(ex.f)}</span>{' '}
                    <span className="text-slate-400">{ex.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Interactive Analytical Digital Scale + Thermal Paper Ticket */}
        <div className="flex flex-col items-center justify-center rounded-2xl bg-[radial-gradient(circle_at_top,#fef3c7_0%,#f8fafc_65%)] p-6">
          {/* Colored Element Blocks Sitting on Pan */}
          <div className="flex min-h-[56px] items-end justify-center gap-2 pb-1">
            {result.valid &&
              result.breakdown.map((item, idx) => (
                <div
                  key={item.symbol}
                  style={{ backgroundColor: BLOCK_COLORS[idx % BLOCK_COLORS.length] }}
                  className="flex size-11 flex-col items-center justify-center rounded-xl text-white shadow-md transition-transform hover:-translate-y-1"
                >
                  <span className="font-mono text-sm leading-none font-black">{item.symbol}</span>
                  <span className="font-mono text-[9px] opacity-85">×{item.count}</span>
                </div>
              ))}
          </div>

          {/* Digital Scale Body */}
          <div className="w-full max-w-[300px] rounded-2xl border border-slate-300 bg-gradient-to-b from-slate-100 to-slate-200 p-3 shadow-lg">
            <div className="mx-auto mb-2 h-2 w-4/5 rounded-full bg-slate-300" />
            <div className="rounded-xl border-2 border-slate-700 bg-slate-900 px-4 py-3 text-right font-mono text-2xl font-bold text-emerald-300 shadow-inner tabular-nums">
              {result.valid ? result.totalMass.toFixed(3) : '0.000'}{' '}
              <span className="text-xs font-normal text-slate-400">g/mol</span>
            </div>
          </div>

          {/* Thermal Printed Receipt Ticket (TIKET BERAT) */}
          {showTicket && result.valid && (
            <div className="mt-2 w-full max-w-[260px] rounded-b-xl border border-t-0 border-slate-200 bg-white p-4 font-mono text-xs text-slate-800 shadow-md">
              <p className="text-center text-[11px] font-bold tracking-widest text-slate-500">
                TIKET BERAT
              </p>
              <p className="mt-1 border-b border-dashed border-slate-300 pb-2 text-center text-[10px] text-slate-400">
                {result.formattedFormula} · KimyLab Analitik
              </p>
              <div className="my-2.5 space-y-1.5">
                {result.breakdown.map((b) => (
                  <div key={b.symbol} className="flex items-center justify-between tabular-nums">
                    <span>
                      {b.symbol} ×{b.count}{' '}
                      <span className="text-[10px] text-slate-400">({b.percent.toFixed(1)}%)</span>
                    </span>
                    <span className="font-bold">{b.subtotal.toFixed(3)}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-slate-300 pt-2 font-bold text-slate-950 tabular-nums">
                <span>Total</span>
                <span>{result.totalMass.toFixed(3)} g/mol</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolModalShell>
  )
}

// ---------------------------------------------------------------------------
// Tool 3: Tabel Kelarutan — Matching 03:25-03:34
// ---------------------------------------------------------------------------
function SolubilityModal({ onClose }: { onClose: () => void }) {
  const [formula, setFormula] = useState('AgCl')
  const [checked, setChecked] = useState(() => checkCompoundSolubility('AgCl'))

  return (
    <ToolModalShell title="Tabel Kelarutan" onClose={onClose}>
      <div className="grid flex-1 gap-6 p-6 lg:grid-cols-[290px_1fr]">
        {/* Left Checker */}
        <div className="space-y-4">
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <label htmlFor="sol-input" className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              Masukkan Rumus Kimia
            </label>
            <input
              id="sol-input"
              type="text"
              value={formula}
              onChange={(e) => setFormula(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setChecked(checkCompoundSolubility(formula))
              }}
              placeholder="contoh: NaCl, AgCl, BaSO4"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm font-bold text-slate-900"
            />
            <button
              type="button"
              onClick={() => setChecked(checkCompoundSolubility(formula))}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
            >
              Periksa Kelarutan
            </button>
          </div>

          {checked.valid ? (
            <div
              className={`rounded-2xl border p-4 ${
                checked.status === 'larut'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                  : checked.status === 'tidak_larut'
                    ? 'border-rose-200 bg-rose-50 text-rose-950'
                    : 'border-amber-200 bg-amber-50 text-amber-950'
              }`}
            >
              <p className="text-base font-extrabold">{checked.title}</p>
              <p className="mt-1 text-xs leading-relaxed opacity-85">{checked.reason}</p>
            </div>
          ) : (
            <p className="rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">{checked.error}</p>
          )}

          <div className="flex flex-wrap gap-1.5">
            {['AgCl', 'Na2CO3', 'BaSO4', 'KNO3', 'Ca(OH)2', 'PbI2'].map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setFormula(ex)
                  setChecked(checkCompoundSolubility(ex))
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {toSubscriptFormula(ex)}
              </button>
            ))}
          </div>
        </div>

        {/* Right Reference Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Ion</th>
                <th className="px-4 py-3">Aturan Umum</th>
                <th className="px-4 py-3">Pengecualian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SOLUBILITY_RULES.map((row) => {
                const highlighted = checked.valid && checked.matchedRuleId === row.id
                return (
                  <tr key={row.id} className={highlighted ? 'bg-sky-50/70' : ''}>
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm font-bold text-slate-900">{row.ionFormula}</span>{' '}
                      <span className="text-slate-500">{row.ionName}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-md px-2.5 py-1 text-[10px] font-extrabold ${
                          row.generallySoluble
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {row.generallySoluble ? 'LARUT' : 'TIDAK LARUT'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <span className="font-mono">{row.exceptionsText}</span>{' '}
                      {row.exceptionStatus && (
                        <span
                          className={`ml-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            row.exceptionStatus === 'LARUT'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {row.exceptionStatus}
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </ToolModalShell>
  )
}

// ---------------------------------------------------------------------------
// Tool 4: Laboratorium Virtual (2D Water-Particle Physics Beaker Sandbox) — Matching 02:15-02:41
// ---------------------------------------------------------------------------
function VirtualLabModal({ onClose }: { onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [metalIdx, setMetalIdx] = useState(1) // Default Na
  const [waterLevel, setWaterLevel] = useState(55)
  const [heaterOn, setHeaterOn] = useState(false)
  const [dropped, setDropped] = useState(false)
  const [temp, setTemp] = useState(25)
  const [showPicker, setShowPicker] = useState(false)

  const metal = VIRTUAL_LAB_METALS[metalIdx]
  const stateRef = useRef({ metal, waterLevel, heaterOn, dropped })
  stateRef.current = { metal, waterLevel, heaterOn, dropped }

  // Update temperature reactively
  useEffect(() => {
    const id = window.setInterval(() => {
      const target =
        25 +
        (stateRef.current.heaterOn ? 55 : 0) +
        (stateRef.current.dropped ? stateRef.current.metal.tempDelta : 0)
      setTemp((prev) => {
        const next = prev + (target - prev) * 0.14
        return Math.abs(target - next) < 0.2 ? target : next
      })
    }, 180)
    return () => clearInterval(id)
  }, [])

  // Interactive 2D Physics Canvas (water droplets, splashing metal cube, H2 bubbles, flame sparks)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let tick = 0
    let cubeY = 48
    let cubeVy = 0
    const bubbles: Array<{ x: number; y: number; r: number; vy: number; life: number }> = []
    const sparks: Array<{ x: number; y: number; vx: number; vy: number; life: number }> = []

    const draw = () => {
      tick++
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)

      const { metal: m, waterLevel: wl, heaterOn: heat, dropped: isDrop } = stateRef.current
      const bx = w / 2 - 75
      const bw = 150
      const by = 70
      const bh = 180
      const waterH = Math.min(bh - 20, (wl / 100) * (bh - 20))
      const waterTop = by + bh - waterH

      // Bunsen Flame beneath beaker
      if (heat) {
        const flicker = Math.sin(tick * 0.35) * 4
        const grad = ctx.createRadialGradient(w / 2, by + bh + 18, 2, w / 2, by + bh + 16, 26)
        grad.addColorStop(0, '#fef08a')
        grad.addColorStop(0.5, '#f97316')
        grad.addColorStop(1, 'rgba(239,68,68,0)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.ellipse(w / 2, by + bh + 18 + flicker * 0.3, 18, 22 + flicker, 0, 0, Math.PI * 2)
        ctx.fill()
      }

      // Dynamic Water Particle Body
      if (waterH > 4) {
        const waveAmp = isDrop && m.reactivity > 0 ? 3 + m.reactivity * 0.45 : heat ? 2.5 : 1
        ctx.fillStyle = isDrop && m.symbol === 'Ca' ? 'rgba(147, 197, 253, 0.88)' : 'rgba(59, 130, 246, 0.85)'
        ctx.beginPath()
        ctx.moveTo(bx + 6, by + bh - 6)
        ctx.lineTo(bx + 6, waterTop)
        for (let x = bx + 6; x <= bx + bw - 6; x += 10) {
          const wy = waterTop + Math.sin(x * 0.08 + tick * 0.14) * waveAmp
          ctx.lineTo(x, wy)
        }
        ctx.lineTo(bx + bw - 6, by + bh - 6)
        ctx.closePath()
        ctx.fill()

        // Stylized particle blobs inside water
        ctx.fillStyle = 'rgba(96, 165, 250, 0.5)'
        for (let i = 0; i < 16; i++) {
          const px = bx + 16 + ((i * 23 + Math.sin(tick * 0.04 + i) * 7) % (bw - 32))
          const py = waterTop + 12 + ((i * 19 + Math.cos(tick * 0.05 + i) * 5) % Math.max(12, waterH - 22))
          ctx.beginPath()
          ctx.arc(px, py, 5, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // Metal Cube Physics when dropped
      if (isDrop) {
        const targetY = m.reactivity >= 6 ? waterTop - 6 : by + bh - 28
        cubeVy += 0.55
        cubeY += cubeVy
        if (cubeY > targetY) {
          cubeY = targetY
          cubeVy *= -0.35
        }
        const jitterX = m.reactivity >= 6 ? Math.sin(tick * 0.45) * (m.reactivity * 2.4) : 0
        const cx = w / 2 + jitterX
        ctx.fillStyle = m.color
        ctx.strokeStyle = '#475569'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.roundRect(cx - 14, cubeY - 14, 28, 28, 6)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = '#0f172a'
        ctx.font = 'bold 12px monospace'
        ctx.textAlign = 'center'
        ctx.fillText(m.symbol, cx, cubeY + 4)

        // Emit H2 gas bubbles
        const activeRate = m.bubbleRate + (heat && m.symbol === 'Mg' ? 0.8 : 0)
        if (waterH > 10 && Math.random() < activeRate * 0.35) {
          bubbles.push({
            x: cx + (Math.random() - 0.5) * 28,
            y: cubeY,
            r: 2 + Math.random() * 4,
            vy: -1.4 - Math.random() * 1.6,
            life: 1,
          })
        }

        // Emit exothermic flame sparks for Na / K
        if (m.hasFlame && waterH > 10 && Math.random() < 0.45) {
          sparks.push({
            x: cx + (Math.random() - 0.5) * 14,
            y: cubeY - 10,
            vx: (Math.random() - 0.5) * 2.4,
            vy: -2.2 - Math.random() * 2.6,
            life: 1,
          })
        }
      } else {
        cubeY = 42
        cubeVy = 0
      }

      // Update & draw bubbles
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]
        b.y += b.vy
        b.life -= 0.015
        if (b.life <= 0 || b.y < by - 20) {
          bubbles.splice(i, 1)
          continue
        }
        ctx.strokeStyle = `rgba(255,255,255,${b.life * 0.9})`
        ctx.fillStyle = `rgba(224,242,254,${b.life * 0.65})`
        ctx.beginPath()
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }

      // Update & draw sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i]
        sp.x += sp.vx
        sp.y += sp.vy
        sp.life -= 0.04
        if (sp.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        ctx.fillStyle = m.flameColor
        ctx.globalAlpha = sp.life
        ctx.beginPath()
        ctx.arc(sp.x, sp.y, 4 * sp.life + 1.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1
      }

      // Glass Beaker Outline & Graduation Ticks
      ctx.strokeStyle = '#94a3b8'
      ctx.lineWidth = 3.5
      ctx.beginPath()
      ctx.moveTo(bx, by)
      ctx.lineTo(bx, by + bh - 12)
      ctx.quadraticCurveTo(bx, by + bh, bx + 12, by + bh)
      ctx.lineTo(bx + bw - 12, by + bh)
      ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw, by + bh - 12)
      ctx.lineTo(bx + bw, by)
      ctx.stroke()

      // Measurement ticks
      ctx.strokeStyle = '#cbd5e1'
      ctx.lineWidth = 1.5
      for (let t = 1; t <= 4; t++) {
        const ty = by + bh - t * 34
        ctx.beginPath()
        ctx.moveTo(bx + 6, ty)
        ctx.lineTo(bx + 18, ty)
        ctx.stroke()
      }

      // Bunsen Burner Stand
      ctx.fillStyle = '#334155'
      ctx.fillRect(w / 2 - 6, by + bh + 22, 12, 34)
      ctx.fillRect(w / 2 - 22, by + bh + 52, 44, 7)

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <ToolModalShell title="Laboratorium Virtual" onClose={onClose}>
      <div className="relative flex flex-1 flex-col justify-between bg-[#fbfbfa] p-5">
        {/* Top Reaction Equation Banner matching 02:32 */}
        <div className="min-h-[42px] text-center">
          {dropped && (
            <div className="inline-flex flex-col items-center rounded-2xl border border-emerald-200 bg-emerald-50/90 px-5 py-2">
              <p className="font-mono text-sm font-extrabold text-emerald-900">{metal.equation}</p>
              <p className="text-[11px] text-emerald-800">{metal.note}</p>
            </div>
          )}
        </div>

        {/* Middle Stage: Left Thermometer + Center Physics Beaker + Right Draggable Metal Stand */}
        <div className="relative my-auto grid items-center gap-4 md:grid-cols-[110px_1fr_140px]">
          {/* Thermometer */}
          <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
            <div className="relative h-32 w-4 overflow-hidden rounded-full bg-slate-100 p-0.5">
              <div
                className="absolute inset-x-0.5 bottom-0.5 rounded-full transition-all duration-300"
                style={{
                  height: `${Math.min(100, Math.max(12, temp))}%`,
                  backgroundColor: temp > 65 ? '#ef4444' : temp > 40 ? '#f59e0b' : '#3b82f6',
                }}
              />
            </div>
            <p className="mt-2 font-mono text-sm font-extrabold text-slate-900 tabular-nums">
              {Math.round(temp)}°C
            </p>
            <span className="text-[10px] font-semibold text-slate-400">Termometer</span>
          </div>

          {/* Center Beaker Canvas */}
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={360}
              height={320}
              className="max-w-full"
              aria-label="Simulasi gelas kimia reaksi logam dan air"
            />
          </div>

          {/* Wooden Stand with Click-to-Drop Metal Sample Cube */}
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              disabled={dropped}
              onClick={() => setDropped(true)}
              className={`group flex size-16 flex-col items-center justify-center rounded-2xl border-2 border-slate-400 shadow-md transition hover:-translate-y-1 hover:shadow-lg disabled:opacity-35`}
              style={{ backgroundColor: metal.color }}
              title={`Jatuhkan ${metal.name} ke dalam gelas kimia`}
            >
              <span className="font-mono text-lg font-black text-slate-900">{metal.symbol}</span>
              <span className="text-[10px] font-semibold text-slate-700">{metal.name}</span>
            </button>
            <div className="h-3 w-24 rounded-md bg-amber-800/80 shadow-xs" />
            <p className="text-center text-[11px] font-medium text-slate-500">
              {dropped ? `${metal.name} di dalam gelas` : `Klik kubus ${metal.symbol} untuk menjatuhkan`}
            </p>
          </div>
        </div>

        {/* Bottom Dock: Pemanas + Tambahkan Air + Atur Ulang + Elemen */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs">
            <span className="font-bold text-slate-500 uppercase">Pemanas</span>
            <button
              type="button"
              onClick={() => setHeaterOn(false)}
              className={`rounded-lg px-2.5 py-1 font-bold ${!heaterOn ? 'bg-slate-900 text-white' : 'text-slate-500'}`}
            >
              OFF
            </button>
            <button
              type="button"
              onClick={() => setHeaterOn(true)}
              className={`rounded-lg px-2.5 py-1 font-bold ${heaterOn ? 'bg-orange-500 text-white' : 'text-slate-500'}`}
            >
              ON
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setWaterLevel((w) => Math.min(95, w + 18))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              <Plus size={14} /> Tambahkan Air ({waterLevel}%)
            </button>
            <button
              type="button"
              onClick={() => {
                setDropped(false)
                setWaterLevel(55)
                setHeaterOn(false)
                setTemp(25)
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw size={14} /> Atur Ulang
            </button>
            <button
              type="button"
              onClick={() => setShowPicker((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Droplets size={14} /> Elemen: {metal.symbol}
            </button>
          </div>
        </div>

        {/* Metal Picker Bar */}
        {showPicker && (
          <div className="mt-3 flex flex-wrap justify-end gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            {VIRTUAL_LAB_METALS.map((m, idx) => (
              <button
                key={m.symbol}
                type="button"
                onClick={() => {
                  setMetalIdx(idx)
                  setDropped(false)
                  setShowPicker(false)
                }}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  idx === metalIdx
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400'
                }`}
              >
                {m.symbol} · {m.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </ToolModalShell>
  )
}

// ---------------------------------------------------------------------------
// Tool 5: Atlas Orbital SPDF (16 Orbitals + 3D Inspector) — Matching 03:37-04:07
// ---------------------------------------------------------------------------
function SpdfAtlasModal({ onClose }: { onClose: () => void }) {
  const [filter, setFilter] = useState<'all' | 's' | 'p' | 'd' | 'f'>('all')
  const [selected, setSelected] = useState<OrbitalSpec | null>(null)
  const [viewMode, setViewMode] = useState<'transparan' | 'padat' | 'densitas'>('transparan')
  const [nLevel, setNLevel] = useState(2)

  const filtered = SPDF_ORBITALS.filter((o) => filter === 'all' || o.type === filter)

  if (selected) {
    const minN = selected.l + 1
    const safeN = Math.max(minN, nLevel)
    const radialNodes = safeN - selected.l - 1
    const totalNodes = safeN - 1
    const isDark = viewMode === 'densitas'

    // Radial probability curve R(r)^2 * r^2 SVG path
    const curvePts: string[] = []
    for (let i = 0; i <= 60; i++) {
      const r = (i / 60) * 10
      const osc = radialNodes > 0 ? Math.pow(Math.cos(radialNodes * r * 0.65), 2) : 1
      const prob = Math.pow(r, 2 * selected.l + 2) * Math.exp(-r * (1.2 / (1 + radialNodes * 0.35))) * osc
      const y = 52 - Math.min(46, prob * (selected.l === 0 ? 75 : selected.l === 1 ? 18 : 4))
      curvePts.push(`${i === 0 ? 'M' : 'L'} ${(i / 60) * 200} ${y.toFixed(1)}`)
    }

    return (
      <ToolModalShell title={`Atlas Orbital · ${selected.label}`} onClose={onClose}>
        <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
          {/* Left Quantum Specs Card matching 03:48 & 04:01 */}
          <aside className="flex w-full shrink-0 flex-col justify-between border-b border-slate-100 bg-white p-5 md:w-[320px] md:border-r md:border-b-0">
            <div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="mb-3 inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900"
              >
                <ArrowLeft size={14} /> Kembali ke Atlas 16 Orbital
              </button>
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-4xl font-black uppercase text-slate-900">
                  {selected.type}
                </span>
                <span className="font-mono text-lg font-semibold text-slate-500">
                  {selected.label}
                </span>
              </div>

              <div
                className="mt-4 space-y-2 rounded-2xl p-4 text-xs"
                style={{
                  backgroundColor:
                    selected.type === 's'
                      ? '#dfd7f7'
                      : selected.type === 'p'
                        ? '#f0d8d5'
                        : selected.type === 'd'
                          ? '#f4ecd4'
                          : '#d8eee4',
                }}
              >
                {[
                  ['Momentum Sudut l', String(selected.l)],
                  ['Orbital dalam Subkulit', String(selected.orbitalsInSubshell)],
                  ['Orientasi', selected.orientation],
                  ['Bentuk', selected.shape],
                  ['Elektron Maks', `${selected.maxElectrons} e⁻`],
                  ['Simpul Sudut', String(selected.angularNodes)],
                  ['Simpul Radial', String(radialNodes)],
                  ['Total Simpul', String(totalNodes)],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-2 border-b border-black/8 pb-1.5 last:border-none">
                    <span className="text-[10px] font-bold text-slate-700 uppercase">{k}</span>
                    <span className="text-right font-bold text-slate-900">{v}</span>
                  </div>
                ))}

                <div className="pt-2">
                  <p className="text-[10px] font-bold text-slate-700 uppercase">
                    Probabilitas Radial R(r)²
                  </p>
                  <svg viewBox="0 0 200 58" className="mt-1.5 h-14 w-full rounded-lg bg-white/75 p-1">
                    <path d={curvePts.join(' ')} fill="none" stroke={selected.accentColor} strokeWidth="2.2" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <label htmlFor="orbital-n" className="font-mono text-xs font-bold text-slate-700">
                n = {safeN}
              </label>
              <input
                id="orbital-n"
                type="range"
                min={minN}
                max={minN + 3}
                value={safeN}
                onChange={(e) => setNLevel(Number(e.target.value))}
                className="flex-1 accent-slate-900"
              />
            </div>
          </aside>

          {/* Right 3D Orbital Stage */}
          <div className={`relative flex flex-1 flex-col ${isDark ? 'bg-[#06070c]' : 'bg-[#fbfbfa]'}`}>
            <div className="flex-1">
              <SpdfOrbital3D orbital={selected} viewMode={viewMode} nLevel={safeN} />
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center">
              <div
                className={`pointer-events-auto flex items-center gap-1 rounded-full border p-1 shadow-md ${
                  isDark ? 'border-white/15 bg-slate-900/90' : 'border-slate-200 bg-white'
                }`}
              >
                {(
                  [
                    ['transparan', 'Transparan'],
                    ['padat', 'Padat'],
                    ['densitas', 'Massa Jenis'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setViewMode(id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      viewMode === id
                        ? isDark
                          ? 'bg-white text-slate-900'
                          : 'bg-slate-900 text-white'
                        : isDark
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </ToolModalShell>
    )
  }

  return (
    <ToolModalShell
      title="Atlas Orbital SPDF"
      onClose={onClose}
      headerCenter={
        <div className="flex flex-wrap gap-1 rounded-full border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold">
          {(
            [
              ['all', 'Semua'],
              ['s', 'Tipe s'],
              ['p', 'Tipe p'],
              ['d', 'Tipe d'],
              ['f', 'Tipe f'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`rounded-full px-3 py-1 transition ${
                filter === id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      }
    >
      <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((orb) => (
          <button
            key={orb.id}
            type="button"
            onClick={() => {
              setSelected(orb)
              setNLevel(orb.l + 1)
              setViewMode('transparan')
            }}
            className="group relative flex min-h-[126px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-slate-400 hover:shadow-md"
          >
            {/* Soft Orbital Ambient Glow matching 03:39 */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-4 -bottom-4 size-24 rounded-full opacity-30 blur-xl transition group-hover:opacity-50"
              style={{ background: `radial-gradient(circle, ${orb.accentColor}, ${orb.secondaryColor})` }}
            />
            <div>
              <span className="font-mono text-lg font-extrabold text-slate-900">{orb.label}</span>
              <span className="mt-0.5 block font-mono text-[11px] text-slate-400">{orb.subLabel}</span>
            </div>
            <p className="relative z-10 text-xs font-medium text-slate-600">{orb.shape}</p>
          </button>
        ))}
      </div>
    </ToolModalShell>
  )
}

// ---------------------------------------------------------------------------
// Tool 6: Flame Studio (Studio Uji Nyala Ruang Gelap) — Matching 03:16 & 05:48
// ---------------------------------------------------------------------------
function FlameStudioModal({ onClose }: { onClose: () => void }) {
  const [selectedIdx, setSelectedIdx] = useState(6) // Cu2+ emerald-blue
  const [challengeMode, setChallengeMode] = useState(false)
  const [guessStatus, setGuessStatus] = useState<'idle' | 'right' | 'wrong'>('idle')

  const sample = FLAME_SAMPLES[selectedIdx]

  const nextChallenge = () => {
    const next = (selectedIdx + 3) % FLAME_SAMPLES.length
    setSelectedIdx(next)
    setGuessStatus('idle')
  }

  return (
    <ToolModalShell
      title="Studio Uji Nyala"
      onClose={onClose}
      dark
      headerCenter={
        <div className="flex rounded-full border border-white/15 bg-white/10 p-0.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setChallengeMode(false)
              setGuessStatus('idle')
            }}
            className={`rounded-full px-3.5 py-1 transition ${!challengeMode ? 'bg-white text-slate-900' : 'text-slate-300'}`}
          >
            Eksplorasi Nyala
          </button>
          <button
            type="button"
            onClick={() => {
              setChallengeMode(true)
              setGuessStatus('idle')
            }}
            className={`rounded-full px-3.5 py-1 transition ${challengeMode ? 'bg-white text-slate-900' : 'text-slate-300'}`}
          >
            Tantangan Tebak Ion
          </button>
        </div>
      }
    >
      <div className="grid flex-1 gap-6 bg-[#070a12] p-6 text-white lg:grid-cols-[1fr_320px]">
        {/* Darkroom Bunsen Flame & Emission Spectrum */}
        <div className="flex flex-col items-center justify-between rounded-2xl border border-white/10 bg-[#04060b] p-6">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              {challengeMode ? 'Identifikasi Ion Misterius' : `Sampel Garam ${sample.salt}`}
            </p>
            <h3 className="mt-1 text-2xl font-extrabold">
              {challengeMode && guessStatus !== 'right'
                ? `Nyala ${sample.flameLabel}`
                : `${sample.ion} · ${sample.elementName} (${sample.flameLabel})`}
            </h3>
          </div>

          {/* Animated Multi-layer Bunsen Flame */}
          <div className="relative my-6 flex h-56 w-48 flex-col items-center justify-end">
            {/* Outer Ambient Glow */}
            <div
              className="absolute bottom-14 size-44 rounded-full blur-3xl transition-colors duration-500"
              style={{ backgroundColor: sample.glowColor }}
            />
            {/* Outer Colored Flame Teardrop */}
            <div
              className="relative z-10 h-36 w-16 rounded-t-[60%] rounded-b-[45%] transition-colors duration-500"
              style={{
                background: `radial-gradient(ellipse at 50% 75%, ${sample.innerColor} 0%, ${sample.primaryColor} 58%, transparent 100%)`,
                boxShadow: `0 0 38px ${sample.primaryColor}`,
              }}
            >
              {/* Hot Blue Bunsen Inner Cone */}
              <div
                className="absolute bottom-2 left-1/2 h-14 w-6 -translate-x-1/2 rounded-t-full rounded-b-md"
                style={{
                  background: 'linear-gradient(to top, #2563eb, #93c5fd 70%, transparent)',
                }}
              />
            </div>
            {/* Bunsen Metal Nozzle */}
            <div className="z-20 h-16 w-8 rounded-t-sm border border-slate-600 bg-gradient-to-r from-slate-700 via-slate-400 to-slate-700" />
            <div className="z-20 h-3 w-24 rounded-full bg-slate-600" />
          </div>

          {/* Simultaneous Emission Spectrum Strip */}
          <div className="w-full space-y-2">
            <div className="relative h-12 w-full overflow-hidden rounded-xl border border-white/15 bg-black">
              {sample.wavelengths.map((nm) => {
                const pct = Math.max(3, Math.min(97, ((nm - 380) / (750 - 380)) * 100))
                const col = wavelengthToColor(nm)
                return (
                  <span
                    key={nm}
                    style={{
                      left: `${pct}%`,
                      backgroundColor: col,
                      boxShadow: `0 0 12px ${col}`,
                    }}
                    className="absolute inset-y-1 w-1 -translate-x-1/2 rounded-full"
                  />
                )
              })}
            </div>
            <div className="flex justify-between font-mono text-[10px] text-slate-400">
              <span>400 nm</span>
              <span>Panjang gelombang utama: {sample.wavelengths.join(' nm, ')} nm</span>
              <span>750 nm</span>
            </div>
          </div>
        </div>

        {/* Right Sample Selector OR Quiz Panel */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-5">
          {!challengeMode ? (
            <>
              <div>
                <p className="mb-3 text-xs font-bold tracking-wider text-slate-400 uppercase">
                  Pilih Sampel Ion Logam
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {FLAME_SAMPLES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        playBubble()
                        setSelectedIdx(idx)
                      }}
                      className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                        idx === selectedIdx
                          ? 'border-white bg-white/15 text-white'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <span
                        className="size-3.5 shrink-0 rounded-full"
                        style={{ backgroundColor: s.primaryColor, boxShadow: `0 0 8px ${s.primaryColor}` }}
                      />
                      <span className="min-w-0">
                        <span className="block font-mono text-xs font-bold">{s.ion}</span>
                        <span className="block truncate text-[10px] text-slate-400">{s.elementName}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 rounded-xl border border-white/10 bg-black/40 p-3.5 text-xs leading-relaxed text-slate-300">
                <p className="font-bold text-white">Catatan Spektroskopi</p>
                <p className="mt-1">{sample.note}</p>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <p className="text-xs font-bold tracking-wider text-amber-300 uppercase">
                  Tebak Ion dari Warna Nyala
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  Amati warna nyala dan garis spektrum di samping. Ion logam manakah yang sedang dibakar?
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {FLAME_SAMPLES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        const isRight = idx === selectedIdx
                        if (isRight) playSuccess()
                        else playPop()
                        setGuessStatus(isRight ? 'right' : 'wrong')
                      }}
                      className="rounded-xl border border-white/15 bg-white/8 px-3 py-2.5 text-left text-xs font-bold text-white hover:bg-white/15"
                    >
                      {s.ion} · {s.elementName}
                    </button>
                  ))}
                </div>
                {guessStatus !== 'idle' && (
                  <p
                    className={`mt-4 rounded-xl p-3 text-xs font-bold ${
                      guessStatus === 'right'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {guessStatus === 'right'
                      ? `Benar! ${sample.ion} (${sample.elementName}) memancarkan warna ${sample.flameLabel}.`
                      : 'Belum tepat — perhatikan warna nyala dan panjang gelombang spektrumnya, coba lagi!'}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={nextChallenge}
                className="mt-4 w-full rounded-xl bg-white py-2.5 text-xs font-bold text-slate-900 hover:bg-slate-200"
              >
                Sampel Misteri Berikutnya
              </button>
            </div>
          )}
        </div>
      </div>
    </ToolModalShell>
  )
}

// ---------------------------------------------------------------------------
// Shared Clean Modal Shell for Chemistry Tools
// ---------------------------------------------------------------------------
function ToolModalShell({
  title,
  onClose,
  headerCenter,
  dark = false,
  children,
}: {
  title: string
  onClose: () => void
  headerCenter?: React.ReactNode
  dark?: boolean
  children: React.ReactNode
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-2.5 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className={`flex max-h-[92vh] w-full max-w-[1080px] flex-col overflow-hidden rounded-[24px] border shadow-2xl sm:h-[min(90vh,700px)] sm:rounded-[28px] ${
          dark
            ? 'border-white/15 bg-[#070a12] text-white'
            : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        <header
          className={`flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5 ${
            dark ? 'border-white/10' : 'border-slate-100'
          }`}
        >
          <h2 className="text-base font-bold">{title}</h2>
          {headerCenter && <div>{headerCenter}</div>}
          <button
            type="button"
            onClick={onClose}
            aria-label={`Tutup ${title}`}
            className={`grid size-8 place-items-center rounded-full border transition ${
              dark
                ? 'border-white/15 text-white hover:bg-white/10'
                : 'border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <X size={16} />
          </button>
        </header>
        <div className="flex flex-1 flex-col overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main Tools Hub Grid matching 01:43 - 01:53
// ---------------------------------------------------------------------------
export default function ChemistryToolsView({
  initialTool = null,
  onClearInitial,
}: {
  initialTool?: ToolId | null
  onClearInitial?: () => void
}) {
  const [activeTool, setActiveTool] = useState<ToolId | null>(initialTool)

  useEffect(() => {
    if (initialTool) setActiveTool(initialTool)
  }, [initialTool])

  const closeTool = () => {
    playClose()
    setActiveTool(null)
    onClearInitial?.()
  }

  return (
    <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Alat Kimia
        </h1>
        <p className="mt-1.5 text-xs font-semibold tracking-widest text-slate-400 uppercase">
          Alat & Laboratorium Kimia SMA Kelas 10–12
        </p>
      </div>

      {/* 3-Column Bento Grid matching 01:43 */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOOL_CARDS.map(({ id, title, desc, iconBg, icon: Icon, badge }, idx) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              playLaunchChime()
              setActiveTool(id)
            }}
            className={`group relative flex flex-col justify-between rounded-[24px] border border-slate-200/90 bg-white p-6 text-left shadow-2xs transition hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg active:scale-[0.98] ${
              idx >= 3 && idx < 5 ? 'lg:col-span-1' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <span className={`grid size-12 place-items-center rounded-2xl border ${iconBg}`}>
                <Icon size={22} />
              </span>
              <div className="flex items-center gap-2">
                {badge && (
                  <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    {badge}
                  </span>
                )}
                <span className="grid size-8 place-items-center rounded-full border border-slate-200 text-slate-400 transition group-hover:border-slate-900 group-hover:bg-slate-900 group-hover:text-white">
                  <ArrowRight size={14} />
                </span>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="text-lg font-bold tracking-tight text-slate-900">{title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{desc}</p>
            </div>
          </button>
        ))}
      </div>

      {activeTool === 'balancer' && <EquationBalancerModal onClose={closeTool} />}
      {activeTool === 'molar' && <MolarMassModal onClose={closeTool} />}
      {activeTool === 'solubility' && <SolubilityModal onClose={closeTool} />}
      {activeTool === 'virtuallab' && <VirtualLabModal onClose={closeTool} />}
      {activeTool === 'orbital' && <SpdfAtlasModal onClose={closeTool} />}
      {activeTool === 'shapes' && <MoleculeShapesStudio onClose={closeTool} />}
      {activeTool === 'flame' && <FlameStudioModal onClose={closeTool} />}
    </div>
  )
}
