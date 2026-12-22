'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Atom,
  BookOpen,
  ChevronDown,
  ClipboardList,
  Flame,
  Layers,
  LayoutGrid,
  Search,
  Settings,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react'
import KimyBackButton from '../KimyBackButton'
import KimyBrandLogo from '../KimyBrandLogo'
import KimyTransitionSplash, { KimySoundToggle } from '../KimyTransitionSplash'
import {
  playElementNote,
  playLaunchChime,
  playPop,
  playTabSwitch,
} from '../kimy-sound'
import {
  DEFAULT_UNITS,
  formatMass,
  type GlobalUnits,
} from './chemistry-engine'
import ChemistryToolsView, { type ToolId } from './ChemistryToolsView'
import ElementDetailModal from './ElementDetailModal'
import {
  CATEGORY_META,
  ELEMENTS,
  type ElementCategory,
  type ElementData,
} from './elements-data'
import { IONS_DATA } from './ions-and-vsepr-data'
import IonsView from './IonsView'
import LearningSpaceView, { type LearningSubView } from './LearningSpaceView'
import SettingsView, { type AnimationPreferences } from './SettingsView'

type MainTab = 'tabel' | 'ion' | 'alat' | 'ruang-belajar' | 'pengaturan'
type ColorMode = 'kategori' | 'wujud' | 'blok' | 'elektronegativitas' | 'jari-jari'
type TableDensity = 'ringkas' | 'standar' | 'lengkap'

const SETTINGS_STORAGE_KEY = 'kimylab_periodik_settings_v1'

const CATEGORY_ORDER: ElementCategory[] = [
  'logam-alkali',
  'logam-alkali-tanah',
  'logam-transisi',
  'pasca-transisi',
  'metaloid',
  'nonlogam',
  'halogen',
  'gas-mulia',
  'lantanida',
  'aktinida',
]

const PHASE_STYLES: Record<ElementData['phase'], { bg: string; border: string; text: string }> = {
  Padat: { bg: '#e8edf5', border: '#c7d2e3', text: '#243652' },
  Cair: { bg: '#dbeefa', border: '#9fd0f0', text: '#164d75' },
  Gas: { bg: '#fef2d6', border: '#f0cf84', text: '#7d540d' },
}

const BLOCK_STYLES: Record<ElementData['block'], { bg: string; border: string; text: string }> = {
  s: { bg: '#fde2e4', border: '#f5bcc2', text: '#882433' },
  p: { bg: '#e1f6d7', border: '#b8e2a6', text: '#29601d' },
  d: { bg: '#fef6d0', border: '#eedc8c', text: '#6e5712' },
  f: { bg: '#ecdefa', border: '#cfaef0', text: '#58298a' },
}

const SEARCH_TOOLS: Array<{ id: ToolId; title: string; subtitle: string }> = [
  { id: 'balancer', title: 'Penyeimbang Persamaan', subtitle: 'Setarakan & prediksi reaksi kimia' },
  { id: 'molar', title: 'Massa Molar', subtitle: 'Timbangan massa molekul & cetak tiket' },
  { id: 'solubility', title: 'Tabel Kelarutan', subtitle: '8 aturan & pemeriksa senyawa ionik' },
  { id: 'virtuallab', title: 'Laboratorium Virtual', subtitle: 'Simulasi reaksi logam dalam air' },
  { id: 'orbital', title: 'Atlas Orbital SPDF', subtitle: '16 orbital kuantum 3D & grafik radial' },
  { id: 'shapes', title: 'Bentuk Molekul (VSEPR)', subtitle: 'Geometri 3D, Lewis, kuis & panduan' },
  { id: 'flame', title: 'Studio Uji Nyala', subtitle: 'Ruang gelap Bunsen & spektrum ion' },
]

function getHeatColor(
  value: number | null,
  min: number,
  max: number,
  hue: 'indigo' | 'teal',
): { bg: string; border: string; text: string } {
  if (value === null) {
    return { bg: '#f1f5f9', border: '#e2e8f0', text: '#64748b' }
  }
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)))
  if (hue === 'indigo') {
    const light = Math.round(95 - t * 38)
    const borderLight = Math.max(35, light - 12)
    return {
      bg: `hsl(238 82% ${light}%)`,
      border: `hsl(238 72% ${borderLight}%)`,
      text: t > 0.62 ? '#ffffff' : '#1e1b4b',
    }
  }
  const light = Math.round(95 - t * 38)
  const borderLight = Math.max(35, light - 12)
  return {
    bg: `hsl(173 68% ${light}%)`,
    border: `hsl(173 60% ${borderLight}%)`,
    text: t > 0.62 ? '#ffffff' : '#134e4a',
  }
}

export default function ZPeriodStudio({
  embedded = false,
  onBack,
}: {
  embedded?: boolean
  onBack?: () => void
}) {
  const [activeTab, setActiveTab] = useState<MainTab>('tabel')
  const [learningSubView, setLearningSubView] = useState<LearningSubView>('lembar-kerja')
  const [learnMenuOpen, setLearnMenuOpen] = useState(false)
  const [pendingTool, setPendingTool] = useState<ToolId | null>(null)

  // Periodic table state
  const [selectedElement, setSelectedElement] = useState<ElementData | null>(null)
  const [hoveredElement, setHoveredElement] = useState<ElementData | null>(null)
  const [colorMode, setColorMode] = useState<ColorMode>('kategori')
  const [activeCategory, setActiveCategory] = useState<ElementCategory | null>(null)
  const [activePhase, setActivePhase] = useState<ElementData['phase'] | null>(null)
  const [activeBlock, setActiveBlock] = useState<ElementData['block'] | null>(null)
  const [tableDensity, setTableDensity] = useState<TableDensity>('standar')
  const [layoutMenuOpen, setLayoutMenuOpen] = useState(false)

  // Search modal state
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Global settings persisted in localStorage
  const [units, setUnits] = useState<GlobalUnits>(DEFAULT_UNITS)
  const [animPrefs, setAnimPrefs] = useState<AnimationPreferences>({
    defaultView: 'struktur',
    playing: true,
    speed: 1,
  })

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.units) setUnits({ ...DEFAULT_UNITS, ...parsed.units })
        if (parsed.animPrefs) setAnimPrefs((prev) => ({ ...prev, ...parsed.animPrefs }))
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  const updateUnits = (next: GlobalUnits) => {
    setUnits(next)
    try {
      window.localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({ units: next, animPrefs }),
      )
    } catch {
      // ignore
    }
  }

  const updateAnimPrefs = (next: AnimationPreferences) => {
    setAnimPrefs(next)
    try {
      window.localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({ units, animPrefs: next }),
      )
    } catch {
      // ignore
    }
  }

  // Keyboard shortcuts: Cmd/Ctrl+K for search, Escape to close dropdowns/search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      } else if (e.key === 'Escape') {
        setSearchOpen(false)
        setLearnMenuOpen(false)
        setLayoutMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (searchOpen) {
      requestAnimationFrame(() => searchInputRef.current?.focus())
    }
  }, [searchOpen])

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) {
      return {
        elements: ELEMENTS.filter((e) => [1, 6, 8, 11, 22, 26, 29, 79].includes(e.z)),
        ions: IONS_DATA.slice(0, 6),
        tools: SEARCH_TOOLS.slice(0, 4),
      }
    }
    return {
      elements: ELEMENTS.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.symbol.toLowerCase().includes(q) ||
          String(e.z) === q ||
          CATEGORY_META[e.category].label.toLowerCase().includes(q),
      ).slice(0, 8),
      ions: IONS_DATA.filter(
        (ion) =>
          ion.name.toLowerCase().includes(q) ||
          ion.formula.toLowerCase().includes(q) ||
          ion.id.toLowerCase().includes(q),
      ).slice(0, 6),
      tools: SEARCH_TOOLS.filter(
        (t) => t.title.toLowerCase().includes(q) || t.subtitle.toLowerCase().includes(q),
      ),
    }
  }, [searchQuery])

  const openToolDirectly = (tool: ToolId) => {
    playLaunchChime()
    setActiveTab('alat')
    setPendingTool(tool)
    setLearnMenuOpen(false)
    setSearchOpen(false)
  }

  const getTileStyle = (el: ElementData) => {
    if (colorMode === 'wujud') return PHASE_STYLES[el.phase]
    if (colorMode === 'blok') return BLOCK_STYLES[el.block]
    if (colorMode === 'elektronegativitas') return getHeatColor(el.electronegativity, 0.7, 4.0, 'indigo')
    if (colorMode === 'jari-jari') return getHeatColor(el.atomicRadius, 30, 265, 'teal')
    const meta = CATEGORY_META[el.category]
    return { bg: meta.bg, border: meta.border, text: meta.text }
  }

  const isDimmed = (el: ElementData): boolean => {
    if (colorMode === 'kategori' && activeCategory && el.category !== activeCategory) return true
    if (colorMode === 'wujud' && activePhase && el.phase !== activePhase) return true
    if (colorMode === 'blok' && activeBlock && el.block !== activeBlock) return true
    return false
  }

  const getSecondaryReadout = (el: ElementData): string => {
    if (colorMode === 'elektronegativitas') {
      return el.electronegativity !== null ? String(el.electronegativity).replace('.', ',') : '—'
    }
    if (colorMode === 'jari-jari') {
      return el.atomicRadius !== null ? `${el.atomicRadius} pm` : '—'
    }
    if (colorMode === 'wujud') return el.phase
    if (colorMode === 'blok') return `Blok ${el.block}`
    return formatMass(el.mass, units.massPrecision)
  }

  const resetFilters = () => {
    setActiveCategory(null)
    setActivePhase(null)
    setActiveBlock(null)
  }

  const router = useRouter()

  const handleBack = () => {
    playPop(0.95)
    if (onBack) {
      onBack()
      return
    }
    const hasSameOriginReferrer =
      typeof document !== 'undefined' &&
      typeof window !== 'undefined' &&
      document.referrer.startsWith(window.location.origin) &&
      window.history.length > 1
    if (hasSameOriginReferrer) {
      router.back()
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <div
      className={`min-h-screen bg-[#f8fafc] text-slate-900 ${
        embedded ? 'rounded-[28px] border border-slate-200/90 shadow-sm' : ''
      }`}
    >
      {!embedded && (
        <KimyTransitionSplash
          studioTitle="Tabel Periodik Interaktif"
          subtitle="Menyiapkan 118 unsur, model 3D, 36 ion & 7 alat kimia…"
          accentColor="#6366f1"
        />
      )}
      {/* Floating Segmented Top Bar matching Zperiod reference */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-[#f8fafc]/95 px-3 py-3 print:hidden sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          {/* Left: Cute 3D Glassmorphism Back (<) button + Canonical KimyLab Brand */}
          <div className="flex items-center gap-2.5">
            <KimyBackButton onClick={handleBack} ariaLabel="Kembali" title="Kembali" />
            <KimyBrandLogo href="/" compact onClick={() => playPop(0.95)} />
            <span className="hidden text-xs font-bold tracking-tight text-slate-400 lg:inline">
              · Tabel Periodik
            </span>
          </div>

          {/* Center: Floating 5-Tab Segmented Pill */}
          <nav
            aria-label="Navigasi Studio Periodik"
            className="relative flex max-w-full flex-nowrap items-center gap-0.5 rounded-full border border-slate-200/90 bg-white p-1 shadow-xs sm:gap-1"
          >
            <button
              type="button"
              onClick={() => {
                playTabSwitch()
                setActiveTab('tabel')
                setLearnMenuOpen(false)
              }}
              className={`rounded-full px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap transition active:scale-95 sm:px-4 sm:text-xs ${
                activeTab === 'tabel'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              Tabel
            </button>

            <button
              type="button"
              onClick={() => {
                playTabSwitch()
                setActiveTab('ion')
                setLearnMenuOpen(false)
              }}
              className={`rounded-full px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap transition active:scale-95 sm:px-4 sm:text-xs ${
                activeTab === 'ion'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              Ion
            </button>

            <button
              type="button"
              onClick={() => {
                playTabSwitch()
                setActiveTab('alat')
                setLearnMenuOpen(false)
              }}
              className={`rounded-full px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap transition active:scale-95 sm:px-4 sm:text-xs ${
                activeTab === 'alat'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              Alat
            </button>

            {/* Ruang Belajar Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={learnMenuOpen}
                onClick={() => {
                  playPop(1.05)
                  setLearnMenuOpen((o) => !o)
                }}
                className={`inline-flex items-center gap-0.5 rounded-full px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap transition active:scale-95 sm:gap-1 sm:px-4 sm:text-xs ${
                  activeTab === 'ruang-belajar'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Ruang Belajar
                <ChevronDown
                  size={12}
                  className={`transition-transform ${learnMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {learnMenuOpen && (
                <div className="absolute top-[calc(100%+8px)] left-1/2 z-40 w-56 -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  {(
                    [
                      [
                        'jalur',
                        'Jalur Belajar',
                        'Kurikulum kimia bertahap',
                        BookOpen,
                      ],
                      [
                        'tinjauan',
                        'Tinjauan',
                        'Kartu kilas unsur & ion',
                        Layers,
                      ],
                      [
                        'lembar-kerja',
                        'Studio Lembar Kerja',
                        'Generator soal siap cetak',
                        ClipboardList,
                      ],
                    ] as const
                  ).map(([id, title, desc, Icon]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setLearningSubView(id)
                        setActiveTab('ruang-belajar')
                        setLearnMenuOpen(false)
                      }}
                      className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left transition ${
                        activeTab === 'ruang-belajar' && learningSubView === id
                          ? 'bg-slate-100 text-slate-900'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Icon size={15} className="mt-0.5 shrink-0 text-indigo-600" />
                      <span>
                        <span className="block text-xs font-bold">{title}</span>
                        <span className="block text-[10px] text-slate-400">{desc}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                playTabSwitch()
                setActiveTab('pengaturan')
                setLearnMenuOpen(false)
              }}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap transition active:scale-95 sm:px-4 sm:text-xs ${
                activeTab === 'pengaturan'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Settings size={13} className="hidden sm:inline" />
              Pengaturan
            </button>
          </nav>

          {/* Right: Sound Toggle + Search Button */}
          <div className="flex items-center gap-2">
            <KimySoundToggle />
            <button
              type="button"
              onClick={() => {
                playPop(1.1)
                setSearchOpen(true)
              }}
              aria-label="Cari unsur, ion, atau alat kimia"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-500 shadow-2xs transition hover:border-slate-300 hover:text-slate-900 active:scale-95"
            >
              <Search size={14} />
              <span className="hidden sm:inline">Cari unsur…</span>
              <kbd className="hidden rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 md:inline">
                Ctrl K
              </kbd>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="pb-12">
        {activeTab === 'tabel' && (
          <div className="mx-auto max-w-[1440px] px-3 pt-4 sm:px-6">
            {/* Scrollable 18-Column Periodic Table Container */}
            <div className="overflow-x-auto pb-3">
              <div
                className="relative grid min-w-[1060px] gap-[5px]"
                style={{
                  gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
                  gridTemplateRows: 'repeat(7, auto) 14px repeat(2, auto)',
                }}
              >
                {/* Floating Legend & Property Filter Card in Group 3-12, Period 1-3 */}
                <div
                  style={{ gridColumn: '3 / 13', gridRow: '1 / 4' }}
                  className="z-10 my-auto flex flex-col justify-center gap-3 rounded-[20px] border border-slate-200/80 bg-white/95 px-4 py-3.5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <label htmlFor="color-mode-select" className="sr-only">
                        Mode pewarnaan tabel periodik
                      </label>
                      <select
                        id="color-mode-select"
                        value={colorMode}
                        onChange={(e) => {
                          setColorMode(e.target.value as ColorMode)
                          resetFilters()
                        }}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-800 focus:border-indigo-400 focus:outline-none"
                      >
                        <option value="kategori">Kategori Unsur</option>
                        <option value="wujud">Wujud pada STP</option>
                        <option value="blok">Blok Orbital (s, p, d, f)</option>
                        <option value="elektronegativitas">Elektronegativitas (Pauling)</option>
                        <option value="jari-jari">Jari-jari Atom (pm)</option>
                      </select>
                      {(activeCategory || activePhase || activeBlock) && (
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-200"
                        >
                          Reset Filter
                        </button>
                      )}
                    </div>

                    {/* Live Hovered Element Inspector Pill */}
                    {hoveredElement ? (
                      <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-2.5 py-1 text-[11px]">
                        <span className="font-mono font-black text-indigo-600">
                          {hoveredElement.z} · {hoveredElement.symbol}
                        </span>
                        <span className="font-bold text-slate-800">{hoveredElement.name}</span>
                        <span className="text-slate-400">
                          {formatMass(hoveredElement.mass, units.massPrecision)} u
                        </span>
                      </div>
                    ) : (
                      <span className="text-[11px] font-medium text-slate-400">
                        Klik unsur untuk membuka detail 3D & spektrum
                      </span>
                    )}
                  </div>

                  {/* Dynamic Legend Body */}
                  {colorMode === 'kategori' && (
                    <div className="mt-2.5 grid grid-cols-5 gap-1.5">
                      {CATEGORY_ORDER.map((catId) => {
                        const meta = CATEGORY_META[catId]
                        const isSelected = activeCategory === catId
                        return (
                          <button
                            key={catId}
                            type="button"
                            onClick={() =>
                              setActiveCategory((prev) => (prev === catId ? null : catId))
                            }
                            aria-pressed={isSelected}
                            className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 text-left text-[10px] font-bold transition ${
                              isSelected
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : 'border-transparent bg-slate-50/90 text-slate-700 hover:border-slate-200'
                            }`}
                          >
                            <span
                              className="size-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: meta.dot }}
                            />
                            <span className="truncate">{meta.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  )}

                  {colorMode === 'wujud' && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {(['Padat', 'Cair', 'Gas'] as const).map((ph) => {
                        const st = PHASE_STYLES[ph]
                        const active = activePhase === ph
                        return (
                          <button
                            key={ph}
                            type="button"
                            onClick={() => setActivePhase((p) => (p === ph ? null : ph))}
                            style={
                              active
                                ? undefined
                                : { backgroundColor: st.bg, borderColor: st.border, color: st.text }
                            }
                            className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
                              active ? 'border-slate-900 bg-slate-900 text-white' : ''
                            }`}
                          >
                            {ph}
                          </button>
                        )
                      })}
                      <span className="ml-auto text-[11px] text-slate-400">
                        Kondisi standar (25 °C, 1 atm)
                      </span>
                    </div>
                  )}

                  {colorMode === 'blok' && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {(['s', 'p', 'd', 'f'] as const).map((blk) => {
                        const st = BLOCK_STYLES[blk]
                        const active = activeBlock === blk
                        return (
                          <button
                            key={blk}
                            type="button"
                            onClick={() => setActiveBlock((b) => (b === blk ? null : blk))}
                            style={
                              active
                                ? undefined
                                : { backgroundColor: st.bg, borderColor: st.border, color: st.text }
                            }
                            className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
                              active ? 'border-slate-900 bg-slate-900 text-white' : ''
                            }`}
                          >
                            Blok {blk}
                          </button>
                        )
                      })}
                      <span className="ml-auto text-[11px] text-slate-400">
                        Subkulit valensi tertinggi
                      </span>
                    </div>
                  )}

                  {(colorMode === 'elektronegativitas' || colorMode === 'jari-jari') && (
                    <div className="mt-3 flex items-center gap-3">
                      <span className="text-[11px] font-bold text-slate-500">
                        {colorMode === 'elektronegativitas' ? 'Rendah (0,7)' : 'Kecil (31 pm)'}
                      </span>
                      <div
                        className="h-3 flex-1 rounded-full"
                        style={{
                          background:
                            colorMode === 'elektronegativitas'
                              ? 'linear-gradient(90deg, hsl(238 82% 95%), hsl(238 82% 57%))'
                              : 'linear-gradient(90deg, hsl(173 68% 95%), hsl(173 68% 57%))',
                        }}
                      />
                      <span className="text-[11px] font-bold text-slate-500">
                        {colorMode === 'elektronegativitas' ? 'Tinggi (3,98)' : 'Besar (265 pm)'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Lanthanide & Actinide Group 3 Placeholder Indicators */}
                <button
                  type="button"
                  onClick={() => {
                    setColorMode('kategori')
                    setActiveCategory((prev) => (prev === 'lantanida' ? null : 'lantanida'))
                  }}
                  style={{
                    gridColumn: 3,
                    gridRow: 6,
                    backgroundColor: CATEGORY_META.lantanida.bg,
                    borderColor: CATEGORY_META.lantanida.border,
                    color: CATEGORY_META.lantanida.text,
                  }}
                  className="flex flex-col items-center justify-center rounded-xl border p-1 text-center opacity-85 transition hover:opacity-100"
                >
                  <span className="font-mono text-[9px] font-bold">57–71</span>
                  <span className="text-[10px] font-extrabold">La–Lu</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setColorMode('kategori')
                    setActiveCategory((prev) => (prev === 'aktinida' ? null : 'aktinida'))
                  }}
                  style={{
                    gridColumn: 3,
                    gridRow: 7,
                    backgroundColor: CATEGORY_META.aktinida.bg,
                    borderColor: CATEGORY_META.aktinida.border,
                    color: CATEGORY_META.aktinida.text,
                  }}
                  className="flex flex-col items-center justify-center rounded-xl border p-1 text-center opacity-85 transition hover:opacity-100"
                >
                  <span className="font-mono text-[9px] font-bold">89–103</span>
                  <span className="text-[10px] font-extrabold">Ac–Lr</span>
                </button>

                {/* All 118 Elements */}
                {ELEMENTS.map((el) => {
                  const style = getTileStyle(el)
                  const dimmed = isDimmed(el)
                  return (
                    <button
                      key={el.z}
                      type="button"
                      onClick={() => {
                        playElementNote(el.gridCol)
                        setSelectedElement(el)
                      }}
                      onMouseEnter={() => setHoveredElement(el)}
                      onFocus={() => setHoveredElement(el)}
                      aria-label={`${el.z} ${el.name} (${el.symbol})`}
                      style={{
                        gridColumn: el.gridCol,
                        gridRow: el.gridRow,
                        backgroundColor: style.bg,
                        borderColor: style.border,
                        color: style.text,
                      }}
                      className={`group relative flex flex-col justify-between rounded-[11px] border text-left transition duration-150 hover:z-20 hover:-translate-y-0.5 hover:shadow-md active:scale-95 focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        tableDensity === 'ringkas'
                          ? 'min-h-[48px] px-1.5 py-1'
                          : tableDensity === 'lengkap'
                            ? 'min-h-[70px] px-1.5 py-1.5'
                            : 'min-h-[58px] px-1.5 py-1'
                      } ${dimmed ? 'opacity-20' : 'opacity-100'}`}
                    >
                      <div className="flex items-center justify-between text-[9px] leading-none font-bold opacity-75">
                        <span className="font-mono">{el.z}</span>
                        {tableDensity === 'lengkap' && (
                          <span className="font-mono text-[8px]">{el.valence}e</span>
                        )}
                      </div>
                      <div className="text-center font-sans text-[15px] leading-tight font-black tracking-tight">
                        {el.symbol}
                      </div>
                      {tableDensity !== 'ringkas' && (
                        <div className="truncate text-center text-[8.5px] leading-tight font-semibold opacity-85">
                          {el.name}
                        </div>
                      )}
                      {tableDensity === 'lengkap' && (
                        <div className="truncate text-center font-mono text-[8px] leading-none opacity-70">
                          {getSecondaryReadout(el)}
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Bottom Utility Row matching 00:05 - 00:10 */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLayoutMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-2xs transition hover:bg-slate-50"
                >
                  <LayoutGrid size={13} /> Sesuaikan Tata Letak
                </button>

                {layoutMenuOpen && (
                  <div className="absolute bottom-[calc(100%+8px)] left-0 z-30 w-52 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                    {(
                      [
                        ['ringkas', 'Ringkas', 'Nomor atom & simbol saja'],
                        ['standar', 'Standar', 'Nomor, simbol & nama unsur'],
                        ['lengkap', 'Lengkap', 'Tambahkan massa & valensi'],
                      ] as const
                    ).map(([id, title, desc]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setTableDensity(id)
                          setLayoutMenuOpen(false)
                        }}
                        className={`block w-full rounded-xl px-3 py-2 text-left transition ${
                          tableDensity === id
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="block text-xs font-bold">{title}</span>
                        <span
                          className={`block text-[10px] ${
                            tableDensity === id ? 'text-slate-300' : 'text-slate-400'
                          }`}
                        >
                          {desc}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => openToolDirectly('flame')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-bold text-orange-700 shadow-2xs transition hover:bg-orange-100"
                >
                  <Flame size={13} /> Studio Nyala
                </button>

                <button
                  type="button"
                  onClick={() => openToolDirectly('shapes')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-bold text-indigo-700 shadow-2xs transition hover:bg-indigo-100"
                >
                  <Sparkles size={13} /> Bentuk Molekul 3D
                </button>
              </div>

              <p className="text-[11px] font-medium text-slate-400">
                118 Unsur IUPAC · Satuan aktif: {units.temp === 'C' ? '°C' : units.temp === 'F' ? '°F' : 'K'} ·{' '}
                {units.density === 'g/cm3' ? 'g/cm³' : units.density === 'kg/m3' ? 'kg/m³' : 'lb/ft³'} ·{' '}
                {units.energy}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'ion' && <IonsView />}

        {activeTab === 'alat' && (
          <ChemistryToolsView
            initialTool={pendingTool}
            onClearInitial={() => setPendingTool(null)}
          />
        )}

        {activeTab === 'ruang-belajar' && (
          <LearningSpaceView
            subView={learningSubView}
            onChangeSubView={setLearningSubView}
            onJumpToStudio={(tab, tool) => {
              setActiveTab(tab)
              if (tool) setPendingTool(tool)
            }}
          />
        )}

        {activeTab === 'pengaturan' && (
          <SettingsView
            units={units}
            onChangeUnits={updateUnits}
            animPrefs={animPrefs}
            onChangeAnimPrefs={updateAnimPrefs}
          />
        )}
      </main>

      {/* Element Detail Modal */}
      {selectedElement && (
        <ElementDetailModal
          element={selectedElement}
          units={units}
          defaultView={animPrefs.defaultView}
          defaultPlaying={animPrefs.playing}
          animationSpeed={animPrefs.speed}
          onClose={() => setSelectedElement(null)}
          onSelectElement={(next) => setSelectedElement(next)}
        />
      )}

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pencarian cepat KimyLab Periodik"
          onClick={() => setSearchOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/45 p-4 pt-16"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
              <Search size={17} className="text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari unsur (misal: Titanium, Fe, 79), ion (SO4), atau alat…"
                className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Tutup pencarian"
                className="grid size-7 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={15} />
              </button>
            </div>

            <div className="max-h-[65vh] space-y-5 overflow-y-auto p-4">
              {searchResults.elements.length > 0 && (
                <div>
                  <h3 className="mb-2 px-1 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                    Unsur Kimia
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {searchResults.elements.map((el) => {
                      const meta = CATEGORY_META[el.category]
                      return (
                        <button
                          key={el.z}
                          type="button"
                          onClick={() => {
                            setActiveTab('tabel')
                            setSelectedElement(el)
                            setSearchOpen(false)
                          }}
                          className="flex items-center gap-2.5 rounded-xl border border-slate-100 p-2 text-left transition hover:border-slate-300 hover:bg-slate-50"
                        >
                          <span
                            style={{
                              backgroundColor: meta.bg,
                              borderColor: meta.border,
                              color: meta.text,
                            }}
                            className="grid size-9 shrink-0 place-items-center rounded-lg border font-mono text-sm font-black"
                          >
                            {el.symbol}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-bold text-slate-900">
                              {el.z} · {el.name}
                            </span>
                            <span className="block truncate text-[10px] text-slate-400">
                              {meta.label}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {searchResults.ions.length > 0 && (
                <div>
                  <h3 className="mb-2 px-1 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                    Ion Umum
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {searchResults.ions.map((ion) => (
                      <button
                        key={ion.id}
                        type="button"
                        onClick={() => {
                          setActiveTab('ion')
                          setSearchOpen(false)
                        }}
                        style={{
                          backgroundColor: ion.colorBg,
                          borderColor: ion.colorBorder,
                          color: ion.colorText,
                        }}
                        className="rounded-xl border px-3 py-1.5 text-xs font-bold transition hover:opacity-90"
                      >
                        <span className="font-mono">{ion.formula}</span> · {ion.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.tools.length > 0 && (
                <div>
                  <h3 className="mb-2 px-1 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                    Alat Kimia
                  </h3>
                  <div className="space-y-1.5">
                    {searchResults.tools.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => openToolDirectly(t.id)}
                        className="flex w-full items-center justify-between rounded-xl border border-slate-100 px-3 py-2 text-left transition hover:border-slate-300 hover:bg-slate-50"
                      >
                        <span className="flex items-center gap-2.5">
                          <Wrench size={14} className="text-indigo-600" />
                          <span>
                            <span className="block text-xs font-bold text-slate-900">
                              {t.title}
                            </span>
                            <span className="block text-[10px] text-slate-400">{t.subtitle}</span>
                          </span>
                        </span>
                        <span className="text-[10px] font-bold text-indigo-600">Buka →</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.elements.length === 0 &&
                searchResults.ions.length === 0 &&
                searchResults.tools.length === 0 && (
                  <p className="py-8 text-center text-xs text-slate-400">
                    Tidak ada hasil untuk “{searchQuery}”. Coba simbol unsur seperti “Ti” atau “Fe”.
                  </p>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
