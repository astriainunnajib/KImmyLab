'use client'

import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  FlaskConical,
  Gem,
  Pause,
  Play,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react'
import {
  formatDensity,
  formatEnergy,
  formatMass,
  formatTemp,
  type GlobalUnits,
} from './chemistry-engine'
import {
  CATEGORY_META,
  ELEMENT_BY_Z,
  wavelengthToColor,
  type ElementData,
  type SpectralLine,
} from './elements-data'
import { BohrAtom3D, ElementOrbital3D } from './Visualizers3D'
import { playClose, playElementNote, playTabSwitch } from '../kimy-sound'

type StageView = 'struktur' | 'orbital' | 'arsip' | 'spektrum'
type ArchiveSubView = null | 'asal' | 'sains' | 'sejarah' | 'kegunaan'

const SHELL_LETTERS = ['K', 'L', 'M', 'N', 'O', 'P', 'Q']
const SHELL_CAPS = [2, 8, 18, 32, 32, 18, 8]

export default function ElementDetailModal({
  element,
  units,
  defaultView = 'struktur',
  defaultPlaying = true,
  animationSpeed = 1,
  onClose,
  onSelectElement,
}: {
  element: ElementData
  units: GlobalUnits
  defaultView?: 'struktur' | 'orbital' | 'arsip'
  defaultPlaying?: boolean
  animationSpeed?: number
  onClose: () => void
  onSelectElement: (next: ElementData) => void
}) {
  const [stageView, setStageView] = useState<StageView>(defaultView)
  const [cardPage, setCardPage] = useState(0) // 0..3 matching the 4-dot carousel in reference video
  const [playing, setPlaying] = useState(defaultPlaying)
  const [orbitalMode, setOrbitalMode] = useState<'densitas' | 'orbital' | 'kulit'>('orbital')
  const [activeShell, setActiveShell] = useState<number | null>(null)
  const [archiveSub, setArchiveSub] = useState<ArchiveSubView>(null)
  const [timelineIdx, setTimelineIdx] = useState(0)
  const [spectrumFilter, setSpectrumFilter] = useState<'all' | 'I' | 'II'>('all')
  const [hoveredLine, setHoveredLine] = useState<SpectralLine | null>(null)

  useEffect(() => {
    setArchiveSub(null)
    setTimelineIdx(0)
    setActiveShell(null)
    setHoveredLine(null)
  }, [element.z])

  const handleClose = () => {
    playClose()
    onClose()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (archiveSub) setArchiveSub(null)
        else handleClose()
      } else if (e.key === 'ArrowLeft' && !archiveSub) {
        const prev = ELEMENT_BY_Z[element.z > 1 ? element.z - 1 : 118]
        if (prev) {
          playElementNote(prev.gridCol)
          onSelectElement(prev)
        }
      } else if (e.key === 'ArrowRight' && !archiveSub) {
        const next = ELEMENT_BY_Z[element.z < 118 ? element.z + 1 : 1]
        if (next) {
          playElementNote(next.gridCol)
          onSelectElement(next)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [element.z, archiveSub, onClose, onSelectElement])

  const cat = CATEGORY_META[element.category]
  const protons = element.z
  const neutrons = Math.max(0, element.massNumber - element.z)
  const filteredSpectrum = element.spectrum.filter(
    (line) => spectrumFilter === 'all' || line.stage === spectrumFilter,
  )
  const activeSpecLine = hoveredLine ?? filteredSpectrum[0] ?? null
  const isDarkStage = stageView === 'orbital' || stageView === 'spektrum'

  const goPrevEl = () => {
    const prev = ELEMENT_BY_Z[element.z > 1 ? element.z - 1 : 118]
    if (prev) {
      playElementNote(prev.gridCol)
      onSelectElement(prev)
    }
  }
  const goNextEl = () => {
    const next = ELEMENT_BY_Z[element.z < 118 ? element.z + 1 : 1]
    if (next) {
      playElementNote(next.gridCol)
      onSelectElement(next)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="element-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
    >
      {/* Left / Right quick navigation arrows outside modal like Zperiod */}
      <button
        type="button"
        onClick={goPrevEl}
        aria-label="Unsur sebelumnya"
        className="mr-2 hidden size-10 shrink-0 place-items-center rounded-full bg-white/95 text-slate-700 shadow-md transition hover:scale-105 hover:bg-white lg:grid"
      >
        <ChevronLeft size={20} />
      </button>

      <div className="relative flex h-[min(90vh,700px)] w-full max-w-[1140px] flex-col overflow-hidden rounded-[28px] border border-slate-200/90 bg-white text-slate-900 shadow-2xl md:flex-row">
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Tutup detail unsur"
          className={`absolute top-4 right-4 z-30 grid size-9 place-items-center rounded-full border transition ${
            isDarkStage
              ? 'border-white/15 bg-white/10 text-white hover:bg-white/20'
              : 'border-slate-200 bg-white/90 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <X size={18} />
        </button>

        {/* FULL-WIDTH TIMELINE SUB-VIEW (Matching 00:37-00:42 in reference video!) */}
        {stageView === 'arsip' && archiveSub === 'sejarah' ? (
          <div className="relative flex size-full flex-col justify-between bg-[#fbfbfa] p-6 sm:p-10">
            <button
              type="button"
              onClick={() => setArchiveSub(null)}
              aria-label="Kembali ke Arsip"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
            >
              <ArrowLeft size={15} /> Kembali ke Arsip
            </button>

            <div className="mx-auto my-auto flex w-full max-w-3xl flex-col items-center text-center">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Linimasa penemuan {element.name}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-500">
                Tonggak sejarah utama perjalanan {element.name} ({element.symbol}) dari penemuan awal hingga perannya dalam sains modern.
              </p>

              {/* 3D Stacked Interactive History Cards */}
              <div className="mt-8 flex w-full items-center justify-center gap-4 overflow-x-auto py-3">
                {element.archive.timeline.map((item, idx) => {
                  const isCurrent = idx === timelineIdx
                  return (
                    <button
                      key={`${item.year}-${idx}`}
                      type="button"
                      onClick={() => setTimelineIdx(idx)}
                      className={`flex min-h-[230px] w-[260px] shrink-0 flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                        isCurrent
                          ? 'scale-100 border-slate-800 bg-slate-900 text-white shadow-xl'
                          : 'scale-95 border-slate-200 bg-white text-slate-700 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold tracking-wider opacity-75">
                          {item.year}
                        </span>
                        <Clock size={16} className="opacity-60" />
                      </div>
                      <div className="mt-4">
                        <h3 className="text-base leading-snug font-bold">{item.title}</h3>
                        <p className={`mt-2 text-xs leading-relaxed ${isCurrent ? 'text-slate-300' : 'text-slate-500'}`}>
                          {item.desc}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Scrubber bar matching reference video */}
              <div className="mt-6 w-full max-w-lg">
                <div className="flex items-center justify-between gap-2">
                  {element.archive.timeline.map((item, idx) => (
                    <button
                      key={item.year}
                      type="button"
                      onClick={() => setTimelineIdx(idx)}
                      className={`flex-1 rounded-full py-1.5 font-mono text-xs font-semibold transition ${
                        idx === timelineIdx
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-200/80 text-slate-600 hover:bg-slate-300'
                      }`}
                    >
                      {item.year}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div />
          </div>
        ) : (
          <>
            {/* LEFT PANEL (310px): Header + Context-Aware Info Carousel OR Orbital Shell Controls */}
            <aside className="flex w-full shrink-0 flex-col border-b border-slate-100 bg-white p-5 md:w-[320px] md:border-r md:border-b-0">
              {/* Element Header matching 00:11 (MassNumber / AtomicNumber + Symbol + Name) */}
              <div className="flex items-center gap-3.5 pb-4">
                <div className="flex items-center gap-1.5">
                  <div className="flex flex-col items-end font-mono text-xs leading-tight font-bold text-slate-500 tabular-nums">
                    <span>{element.massNumber}</span>
                    <span className="text-slate-900">{element.z}</span>
                  </div>
                  <span className="text-4xl leading-none font-extrabold tracking-tight text-slate-900">
                    {element.symbol}
                  </span>
                </div>
                <div className="min-w-0">
                  <h2 id="element-modal-title" className="truncate text-lg font-bold text-slate-900">
                    {element.name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {cat.label} · Blok {element.block}
                  </p>
                </div>
              </div>

              {/* Dynamic Left Content: Orbital controls when in Orbital tab, otherwise 4-page swipeable cards */}
              {stageView === 'orbital' ? (
                <div className="flex flex-1 flex-col justify-between gap-4 overflow-y-auto pr-1">
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      Konfigurasi Elektron
                    </p>
                    <p className="mt-1 font-mono text-base font-bold text-slate-900">
                      {element.config}
                    </p>

                    {/* Mode Toggles: Densitas | Orbital | Kulit (matching 00:22) */}
                    <p className="mt-4 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      Tampilan
                    </p>
                    <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
                      {(
                        [
                          ['densitas', 'Densitas'],
                          ['orbital', 'Orbital'],
                          ['kulit', 'Kulit'],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setOrbitalMode(id)}
                          className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                            orbitalMode === id
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    {/* Interactive Shell Selector Chips: K, L, M, N... */}
                    <div className="mt-4 flex items-center justify-between">
                      <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                        Kulit Elektron
                      </p>
                      {activeShell !== null && (
                        <button
                          type="button"
                          onClick={() => setActiveShell(null)}
                          className="text-[11px] font-semibold text-sky-600 hover:underline"
                        >
                          Tampilkan semua
                        </button>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {element.shells.map((_, idx) => (
                        <button
                          key={SHELL_LETTERS[idx]}
                          type="button"
                          onClick={() => setActiveShell(activeShell === idx ? null : idx)}
                          className={`grid size-9 place-items-center rounded-xl border text-xs font-bold transition ${
                            activeShell === idx
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                          }`}
                        >
                          {SHELL_LETTERS[idx]}
                        </button>
                      ))}
                    </div>

                    {/* Shell Electron Distribution Bars */}
                    <div className="mt-4 space-y-2.5">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>Distribusi elektron per kulit</span>
                        <span className="font-mono font-bold text-slate-800">{element.z} e⁻</span>
                      </div>
                      {element.shells.map((cnt, idx) => {
                        const cap = SHELL_CAPS[idx] ?? 32
                        const pct = Math.min(100, (cnt / cap) * 100)
                        return (
                          <div key={SHELL_LETTERS[idx]} className="space-y-1">
                            <div className="flex items-center justify-between text-xs font-semibold">
                              <span className="text-slate-700">{SHELL_LETTERS[idx]}</span>
                              <span className="font-mono text-slate-500 tabular-nums">
                                {cnt}/{cap}
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-slate-800 transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-500">
                    Awan probabilitas menunjukkan daerah kebolehjadian menemukan elektron; area lebih terang berarti kerapatan elektron lebih tinggi.
                  </p>
                </div>
              ) : (
                <div className="flex flex-1 flex-col justify-between gap-3 overflow-hidden">
                  {/* 4-Page Info Card matching 00:11, 01:12, 01:14, 01:16 */}
                  <div className="flex-1 overflow-y-auto pr-0.5">
                    {cardPage === 0 && (
                      <div className="space-y-4 rounded-2xl bg-[#dce6f5] p-4 text-slate-900">
                        <div className="space-y-2.5 text-xs">
                          <div className="flex items-center justify-between border-b border-slate-900/10 pb-2">
                            <span className="font-semibold text-slate-600 uppercase">Tipe</span>
                            <span className="font-bold">{cat.label}</span>
                          </div>
                          <div className="flex items-center justify-between border-b border-slate-900/10 pb-2">
                            <span className="font-semibold text-slate-600 uppercase">Golongan / Periode</span>
                            <span className="font-mono font-bold tabular-nums">
                              {element.group} / {element.period}
                            </span>
                          </div>
                          <div className="flex items-center justify-between border-b border-slate-900/10 pb-2">
                            <span className="font-semibold text-slate-600 uppercase">Fase pada STP</span>
                            <span className="font-bold">{element.phase}</span>
                          </div>
                          <div className="flex items-center justify-between pb-1">
                            <span className="font-semibold text-slate-600 uppercase">Blok Elektron</span>
                            <span className="font-mono font-bold">{element.block}</span>
                          </div>
                        </div>

                        <div className="rounded-xl bg-white/75 p-3">
                          <p className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                            Ion Umum
                          </p>
                          {element.commonIons.length > 0 ? (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {element.commonIons.map((ion) => (
                                <span
                                  key={ion}
                                  className="rounded-lg bg-slate-900/8 px-2.5 py-1 font-mono text-xs font-bold text-slate-800"
                                >
                                  {ion}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="mt-1.5 text-xs font-medium text-slate-500">
                              Tidak ada ion umum
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {cardPage === 1 && (
                      <div className="space-y-3.5 rounded-2xl bg-[#d7e8f7] p-4 text-slate-900">
                        <div className="space-y-2 text-xs">
                          <div className="flex items-center justify-between border-b border-slate-900/10 pb-2">
                            <span className="font-semibold text-slate-600 uppercase">Massa Atom</span>
                            <span className="font-mono font-bold tabular-nums">
                              {formatMass(element.mass, units.massPrecision)} u
                            </span>
                          </div>
                          <div className="flex items-center justify-between border-b border-slate-900/10 pb-2">
                            <span className="font-semibold text-slate-600 uppercase">Konfigurasi</span>
                            <span className="font-mono font-bold">{element.config}</span>
                          </div>
                          <div className="flex items-center justify-between border-b border-slate-900/10 pb-2">
                            <span className="font-semibold text-slate-600 uppercase">Elektron Valensi</span>
                            <span className="font-mono font-bold">{element.valence}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 rounded-xl bg-white/70 p-2.5 text-center">
                          <div>
                            <p className="font-mono text-base font-extrabold text-slate-900 tabular-nums">
                              {protons}
                            </p>
                            <p className="text-[10px] font-semibold text-slate-500">Proton</p>
                          </div>
                          <div>
                            <p className="font-mono text-base font-extrabold text-slate-900 tabular-nums">
                              {neutrons}
                            </p>
                            <p className="text-[10px] font-semibold text-slate-500">Neutron</p>
                          </div>
                          <div>
                            <p className="font-mono text-base font-extrabold text-slate-900 tabular-nums">
                              {protons}
                            </p>
                            <p className="text-[10px] font-semibold text-slate-500">Elektron</p>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <p className="text-[10px] font-bold tracking-wider text-slate-600 uppercase">
                            Isotop Utama
                          </p>
                          {element.isotopes.map((iso) => (
                            <div
                              key={iso.massNumber}
                              className="flex items-center justify-between rounded-lg bg-white/75 px-2.5 py-1.5 text-xs"
                            >
                              <span className="font-mono font-bold text-slate-800">
                                {iso.massNumber}
                                {element.symbol}
                              </span>
                              <span className="font-mono text-slate-600 tabular-nums">
                                {iso.abundance}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {cardPage === 2 && (
                      <div className="space-y-3 rounded-2xl bg-[#d6eee8] p-4 text-slate-900">
                        <div className="rounded-xl bg-white/75 p-2.5">
                          <p className="text-[10px] font-bold tracking-wider text-slate-600 uppercase">
                            Bilangan Oksidasi
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {element.oxidationStates.map((ox) => {
                              const isCommon = element.commonOxidation.includes(ox)
                              return (
                                <span
                                  key={ox}
                                  className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold ${
                                    isCommon
                                      ? 'bg-emerald-700 text-white'
                                      : 'bg-emerald-900/10 text-emerald-950'
                                  }`}
                                >
                                  {ox > 0 ? `+${ox}` : ox}
                                </span>
                              )
                            })}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-white/75 p-3 text-xs">
                          <div>
                            <p className="text-[10px] font-semibold text-slate-500 uppercase">
                              Ionisasi Ke-1
                            </p>
                            <p className="mt-0.5 font-mono font-bold tabular-nums">
                              {formatEnergy(element.ionizationEnergy, units.energy)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-500 uppercase">
                              Afinitas Elektron
                            </p>
                            <p className="mt-0.5 font-mono font-bold tabular-nums">
                              {formatEnergy(element.electronAffinity, units.energy)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-500 uppercase">
                              Elektronegativitas
                            </p>
                            <p className="mt-0.5 font-mono font-bold tabular-nums">
                              {element.electronegativity !== null
                                ? `${String(element.electronegativity).replace('.', ',')} Pauling`
                                : '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-500 uppercase">
                              Massa Jenis
                            </p>
                            <p className="mt-0.5 font-mono font-bold tabular-nums">
                              {formatDensity(element.density, units.density)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-500 uppercase">
                              Titik Leleh
                            </p>
                            <p className="mt-0.5 font-mono font-bold tabular-nums">
                              {formatTemp(element.meltingPoint, units.temp)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-500 uppercase">
                              Titik Didih
                            </p>
                            <p className="mt-0.5 font-mono font-bold tabular-nums">
                              {formatTemp(element.boilingPoint, units.temp)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-500 uppercase">
                              Jari-jari Atom
                            </p>
                            <p className="mt-0.5 font-mono font-bold tabular-nums">
                              {element.atomicRadius !== null ? `${element.atomicRadius} pm` : '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-500 uppercase">
                              Kalor Jenis
                            </p>
                            <p className="mt-0.5 font-mono font-bold tabular-nums">
                              {element.specificHeat !== null
                                ? `${String(element.specificHeat).replace('.', ',')} J/(g·°C)`
                                : '—'}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {cardPage === 3 && (
                      <div className="space-y-3 rounded-2xl bg-[#efe3cf] p-4 text-slate-900">
                        <div className="space-y-2 text-xs">
                          <div className="flex items-center justify-between border-b border-amber-950/10 pb-2">
                            <span className="font-semibold text-amber-950/70 uppercase">
                              Tahun Penemuan
                            </span>
                            <span className="font-mono font-bold">{element.year}</span>
                          </div>
                          <div className="border-b border-amber-950/10 pb-2">
                            <span className="block font-semibold text-amber-950/70 uppercase">
                              Ditemukan Oleh
                            </span>
                            <span className="mt-0.5 block font-bold">{element.discoverer}</span>
                          </div>
                          <div>
                            <span className="block font-semibold text-amber-950/70 uppercase">
                              Asal Nama
                            </span>
                            <span className="mt-0.5 block font-medium text-amber-950/90">
                              {element.namedBy}
                            </span>
                          </div>
                        </div>

                        <div className="rounded-xl bg-emerald-100/80 p-3 text-xs text-emerald-950">
                          <p className="text-[10px] font-bold tracking-wider text-emerald-800 uppercase">
                            Keunggulan & Ciri Utama
                          </p>
                          <p className="mt-1 leading-relaxed font-medium">{element.highlight}</p>
                        </div>

                        <div className="rounded-xl bg-white/80 p-3 text-xs text-slate-800">
                          <p className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                            Kegunaan Umum
                          </p>
                          <p className="mt-1 leading-relaxed font-medium">{element.uses}</p>
                        </div>

                        <div className="rounded-xl bg-rose-100/85 p-3 text-xs text-rose-950">
                          <p className="text-[10px] font-bold tracking-wider text-rose-700 uppercase">
                            Keamanan & Toksisitas
                          </p>
                          <p className="mt-1 leading-relaxed font-medium">{element.safety}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 4-Dot Carousel Navigation matching video */}
                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setCardPage((p) => (p + 3) % 4)}
                      aria-label="Kartu info sebelumnya"
                      className="grid size-8 place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <div className="flex items-center gap-2" role="tablist" aria-label="Halaman informasi unsur">
                      {['Ringkasan', 'Atom & Isotop', 'Sifat Fisika', 'Sejarah & Guna'].map(
                        (label, i) => (
                          <button
                            key={label}
                            type="button"
                            role="tab"
                            aria-selected={cardPage === i}
                            aria-label={label}
                            onClick={() => setCardPage(i)}
                            className={`h-2 rounded-full transition-all ${
                              cardPage === i ? 'w-5 bg-slate-800' : 'w-2 bg-slate-300 hover:bg-slate-400'
                            }`}
                          />
                        ),
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setCardPage((p) => (p + 1) % 4)}
                      aria-label="Kartu info berikutnya"
                      className="grid size-8 place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              )}
            </aside>

            {/* RIGHT INTERACTIVE STAGE */}
            <div
              className={`relative flex flex-1 flex-col overflow-hidden ${
                isDarkStage ? 'bg-[#050911] text-white' : 'bg-[#fbfbfa] text-slate-900'
              }`}
            >
              {/* Stage Content */}
              <div className="relative flex-1 overflow-hidden">
                {stageView === 'struktur' && (
                  <BohrAtom3D
                    z={element.z}
                    shells={element.shells}
                    playing={playing}
                    speed={animationSpeed}
                  />
                )}

                {stageView === 'orbital' && (
                  <ElementOrbital3D
                    z={element.z}
                    shells={element.shells}
                    mode={orbitalMode}
                    activeShellIndex={activeShell}
                    playing={playing}
                    speed={animationSpeed}
                  />
                )}

                {stageView === 'arsip' && (
                  <div className="flex size-full flex-col items-center justify-center p-6 pb-20">
                    {archiveSub === null ? (
                      /* 5-Medallion Visual Archive Hub matching 00:12 & 00:35 */
                      <div className="relative grid h-[380px] w-full max-w-[520px] place-items-center">
                        {/* Top-Left: Asal / Mineral */}
                        <button
                          type="button"
                          onClick={() => setArchiveSub('asal')}
                          className="group absolute top-2 left-6 flex size-28 flex-col items-center justify-center rounded-full border border-amber-200 bg-gradient-to-br from-amber-100 via-orange-100 to-amber-200 text-amber-950 shadow-md transition hover:scale-105 sm:left-12 sm:size-32"
                        >
                          <Gem size={26} className="mb-1 text-amber-700" />
                          <span className="text-xs font-bold">Asal & Mineral</span>
                        </button>

                        {/* Top-Right: Sains */}
                        <button
                          type="button"
                          onClick={() => setArchiveSub('sains')}
                          className="group absolute top-2 right-6 flex size-28 flex-col items-center justify-center rounded-full border border-sky-200 bg-gradient-to-br from-sky-100 via-indigo-100 to-cyan-100 text-sky-950 shadow-md transition hover:scale-105 sm:right-12 sm:size-32"
                        >
                          <FlaskConical size={26} className="mb-1 text-sky-700" />
                          <span className="text-xs font-bold">Sains</span>
                        </button>

                        {/* Center Focal Disc: Potret Spesimen */}
                        <div
                          className="z-10 flex size-40 flex-col items-center justify-center rounded-full border-4 border-white shadow-xl sm:size-44"
                          style={{
                            background: `radial-gradient(circle at 35% 30%, #ffffff, ${cat.bg} 45%, ${cat.border} 100%)`,
                          }}
                        >
                          <span className="font-mono text-xs font-bold text-slate-600">
                            Z = {element.z}
                          </span>
                          <span className="text-5xl font-black tracking-tight text-slate-900">
                            {element.symbol}
                          </span>
                          <span className="mt-1 rounded-full bg-slate-900/10 px-2.5 py-0.5 text-[11px] font-bold text-slate-800">
                            Potret · {element.phase}
                          </span>
                        </div>

                        {/* Bottom-Left: Sejarah (Opens Full Discovery Timeline) */}
                        <button
                          type="button"
                          onClick={() => setArchiveSub('sejarah')}
                          className="group absolute bottom-2 left-6 flex size-28 flex-col items-center justify-center rounded-full border border-slate-300 bg-gradient-to-br from-slate-800 to-slate-900 text-white shadow-md transition hover:scale-105 sm:left-12 sm:size-32"
                        >
                          <Clock size={26} className="mb-1 text-amber-300" />
                          <span className="text-xs font-bold">Sejarah</span>
                        </button>

                        {/* Bottom-Right: Kegunaan & Keselamatan */}
                        <button
                          type="button"
                          onClick={() => setArchiveSub('kegunaan')}
                          className="group absolute right-6 bottom-2 flex size-28 flex-col items-center justify-center rounded-full border border-emerald-200 bg-gradient-to-br from-emerald-100 via-teal-100 to-emerald-200 text-emerald-950 shadow-md transition hover:scale-105 sm:right-12 sm:size-32"
                        >
                          <Wrench size={26} className="mb-1 text-emerald-700" />
                          <span className="text-xs font-bold">Kegunaan</span>
                        </button>
                      </div>
                    ) : (
                      /* Archive Sub-Detail Card matching 00:44, 00:49, 00:52 */
                      <div className="w-full max-w-xl space-y-4">
                        <button
                          type="button"
                          onClick={() => setArchiveSub(null)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          <ArrowLeft size={14} /> Kembali ke Arsip
                        </button>

                        {archiveSub === 'asal' && (
                          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
                            <div
                              className="grid size-24 shrink-0 place-items-center rounded-2xl"
                              style={{ background: cat.bg, color: cat.text }}
                            >
                              <Gem size={38} />
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-slate-900">
                                {element.archive.originTitle}
                              </h3>
                              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                {element.archive.originDesc}
                              </p>
                            </div>
                          </div>
                        )}

                        {archiveSub === 'sains' && (
                          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
                            <div className="grid size-24 shrink-0 place-items-center rounded-2xl bg-sky-100 text-sky-700">
                              <Sparkles size={38} />
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-slate-900">
                                {element.archive.scienceTitle}
                              </h3>
                              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                {element.archive.scienceDesc}
                              </p>
                            </div>
                          </div>
                        )}

                        {archiveSub === 'kegunaan' && (
                          <div className="space-y-3">
                            <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
                              <div className="grid size-20 shrink-0 place-items-center rounded-2xl bg-emerald-100 text-emerald-700">
                                <Wrench size={32} />
                              </div>
                              <div>
                                <h3 className="text-base font-bold text-slate-900">
                                  {element.archive.usesTitle}
                                </h3>
                                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                                  {element.archive.usesDesc}
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-col gap-4 rounded-2xl border border-rose-200 bg-rose-50/70 p-5 shadow-sm sm:flex-row sm:items-center">
                              <div className="grid size-20 shrink-0 place-items-center rounded-2xl bg-rose-100 text-rose-700">
                                <AlertTriangle size={32} />
                              </div>
                              <div>
                                <h3 className="text-base font-bold text-rose-950">
                                  {element.archive.hazardTitle}
                                </h3>
                                <p className="mt-1 text-sm leading-relaxed text-rose-900/80">
                                  {element.archive.hazardDesc}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {stageView === 'spektrum' && (
                  /* Atomic Emission Spectrum matching 00:56 - 01:19 */
                  <div className="flex size-full flex-col justify-between p-6 pb-20">
                    <div className="flex flex-wrap items-start justify-between gap-4 pr-10">
                      <div>
                        {activeSpecLine ? (
                          <>
                            <p className="font-mono text-2xl font-bold text-white tabular-nums">
                              {activeSpecLine.nm.toFixed(2).replace('.', ',')} nm
                            </p>
                            <p className="text-xs text-slate-400">
                              {element.symbol} {activeSpecLine.stage} · intensitas relatif{' '}
                              {activeSpecLine.intensity}
                            </p>
                          </>
                        ) : (
                          <p className="text-sm text-slate-400">
                            Tidak ada garis spektrum tampak pada tingkat ionisasi ini.
                          </p>
                        )}
                      </div>

                      {/* Filter Semua / I / II */}
                      <div className="flex items-center gap-1 rounded-full border border-white/15 bg-white/8 p-1">
                        {(
                          [
                            ['all', 'Semua'],
                            ['I', 'I'],
                            ['II', 'II'],
                          ] as const
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              setSpectrumFilter(id)
                              setHoveredLine(null)
                            }}
                            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                              spectrumFilter === id
                                ? 'bg-white text-slate-900'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Glowing Vertical Emission Lines */}
                    <div className="relative my-6 flex-1 rounded-2xl border border-white/10 bg-black/80 px-4">
                      {filteredSpectrum.map((line, i) => {
                        const pct = Math.max(2, Math.min(98, ((line.nm - 380) / (750 - 380)) * 100))
                        const color = wavelengthToColor(line.nm)
                        const isSelected = activeSpecLine === line
                        return (
                          <button
                            key={`${line.nm}-${i}`}
                            type="button"
                            aria-label={`Garis spektrum ${line.nm} nm`}
                            onMouseEnter={() => setHoveredLine(line)}
                            onClick={() => setHoveredLine(line)}
                            style={{ left: `${pct}%` }}
                            className="group absolute inset-y-4 w-4 -translate-x-1/2 cursor-pointer focus:outline-none"
                          >
                            <span
                              className="mx-auto block h-full rounded-full transition-all"
                              style={{
                                width: isSelected ? '4px' : '2.5px',
                                backgroundColor: color,
                                opacity: 0.35 + (line.intensity / 1000) * 0.65,
                                boxShadow: `0 0 ${isSelected ? 18 : 10}px ${color}`,
                              }}
                            />
                          </button>
                        )
                      })}
                    </div>

                    {/* Wavelength Axis 400..750 nm */}
                    <div className="flex items-center justify-between border-t border-white/15 pt-2 font-mono text-[11px] text-slate-400 tabular-nums">
                      <span>400</span>
                      <span>450</span>
                      <span>500</span>
                      <span>550</span>
                      <span>600</span>
                      <span>650</span>
                      <span>700</span>
                      <span>750 nm</span>
                    </div>
                  </div>
                )}
              </div>

              {/* BOTTOM FLOATING STAGE BAR (Play/Pause + Struktur | Orbital | Arsip | Spektrum) */}
              <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex items-center justify-center gap-3 px-4">
                {(stageView === 'struktur' || stageView === 'orbital') && (
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? 'Jeda animasi elektron' : 'Putar animasi elektron'}
                    className={`pointer-events-auto grid size-10 place-items-center rounded-full border shadow-md transition ${
                      isDarkStage
                        ? 'border-white/15 bg-slate-900/90 text-white hover:bg-slate-800'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {playing ? <Pause size={15} /> : <Play size={15} />}
                  </button>
                )}

                <div
                  role="tablist"
                  aria-label="Mode visualisasi unsur"
                  className={`pointer-events-auto flex items-center gap-1 rounded-full border p-1 shadow-lg ${
                    isDarkStage
                      ? 'border-white/15 bg-slate-900/90'
                      : 'border-slate-200/90 bg-white/95'
                  }`}
                >
                  {(
                    [
                      ['struktur', 'Struktur'],
                      ['orbital', 'Orbital'],
                      ['arsip', 'Arsip'],
                      ['spektrum', 'Spektrum'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={stageView === id}
                      onClick={() => {
                        playTabSwitch()
                        setStageView(id)
                        setArchiveSub(null)
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition sm:px-4 ${
                        stageView === id
                          ? isDarkStage
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'bg-slate-900 text-white shadow-xs'
                          : isDarkStage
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
          </>
        )}
      </div>

      <button
        type="button"
        onClick={goNextEl}
        aria-label="Unsur berikutnya"
        className="ml-2 hidden size-10 shrink-0 place-items-center rounded-full bg-white/95 text-slate-700 shadow-md transition hover:scale-105 hover:bg-white lg:grid"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  )
}
