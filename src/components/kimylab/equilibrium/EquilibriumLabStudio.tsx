'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  AlertTriangle,
  ArrowLeftRight,
  Atom,
  Award,
  Beaker,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardEdit,
  Download,
  Droplets,
  Eye,
  FileText,
  Flame,
  GraduationCap,
  Info,
  Lock,
  RotateCcw,
  Save,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Thermometer,
  Unlock,
  Wrench,
  XCircle,
} from 'lucide-react'
import KimyBackButton from '@/components/kimylab/KimyBackButton'
import KimyBrandLogo from '@/components/kimylab/KimyBrandLogo'
import KimyTransitionSplash, { KimySoundToggle } from '@/components/kimylab/KimyTransitionSplash'
import {
  playBubble,
  playPop,
  playSuccess,
  playTabSwitch,
} from '@/components/kimylab/kimy-sound'
import {
  BONUS_GOGGLES_PPE,
  CHEMICAL_HAZARD_SYMBOLS,
  EQUILIBRIUM_QUIZ_QUESTIONS,
  EXPERIMENT_1_TUBES,
  EXPERIMENT_2_TUBES,
  LAB_PPE_ITEMS,
  LE_CHATELIER_FACTORS,
  MODULE_CORRECTIONS,
  PDF_DOWNLOADS,
  SAFETY_MINI_QUIZ,
  SHORT_ESSAY_QUESTIONS,
  TRUE_FALSE_QUESTIONS,
  TUBE_VISUAL_STATES,
  evaluateFullEquilibriumQuiz,
  evaluateSafetyMiniQuiz,
  simulateExperiment1Tube,
  simulateExperiment2Tube,
  type Experiment1Tube,
  type Experiment2Tube,
  type HazardIconKey,
  type ShiftDirection,
  type StudentObservationNote,
  type ThermalMode,
  type Tube4CrystalOption,
  type TubeVisualState,
} from './equilibrium-data'
import EquilibriumLab3D from './EquilibriumLab3D'
import EquipmentGuideModal from './EquipmentGuideModal'
import EquilibriumReportView from './EquilibriumReportView'
import MicroscopicIonVisualizer from './MicroscopicIonVisualizer'

const STORAGE_KEY = 'kimylab_eq11_progress_v1'

type StudioTab = 'safety' | 'exp1' | 'exp2' | 'theory'

function HazardPictogram({ kind, code }: { kind: HazardIconKey; code?: string }) {
  return (
    <div className="relative grid size-14 shrink-0 place-items-center rounded-xl border-2 border-slate-800 bg-amber-50/90 text-slate-900 shadow-xs">
      <svg viewBox="0 0 48 48" className="size-10" aria-hidden="true">
        {kind === 'flammable' && (
          <g fill="currentColor">
            <path d="M24 7c3 5.5 7 9 7 15.5a7.5 7.5 0 0 1-15 0c0-3 1.4-6.2 3.2-8.4.4 2.4 1.8 3.6 3.2 4.2-.8-3.8-.5-7.8 1.6-11.3Z" />
            <path d="M24 22c1.8 2.2 3 4.2 3 6.2a3 3 0 1 1-6 0c0-1.6.8-3.4 3-6.2Z" fill="#f59e0b" />
            <rect x="10" y="36" width="28" height="3" rx="1.5" />
          </g>
        )}
        {kind === 'corrosive' && (
          <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 13l7 5-2 3-7-5z" fill="currentColor" />
            <path d="M38 13l-7 5 2 3 7-5z" fill="currentColor" />
            <path d="M16 23v4M32 23v4" />
            <rect x="8" y="32" width="12" height="5" rx="1" fill="currentColor" />
            <path d="M27 34h12c1.5 0 2.5 1 2.5 2.2S40.5 38 39 38H27c-2 0-3-1.4-3-2.5S25 34 27 34Z" fill="currentColor" />
          </g>
        )}
        {kind === 'toxic' && (
          <g fill="currentColor">
            <circle cx="24" cy="18" r="9" />
            <rect x="19" y="24" width="10" height="5" rx="1.5" />
            <circle cx="20.5" cy="17.5" r="2.2" fill="#fffbeb" />
            <circle cx="27.5" cy="17.5" r="2.2" fill="#fffbeb" />
            <path d="M11 38l26-10M11 28l26 10" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        )}
        {(kind === 'irritant' || kind === 'harmful') && (
          <g>
            <path
              d="M12 12l20 20M32 12L12 32"
              stroke="currentColor"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            {code && (
              <text
                x="34"
                y="42"
                fontSize="14"
                fontWeight="900"
                fill="currentColor"
                fontFamily="monospace"
              >
                {code.slice(1)}
              </text>
            )}
          </g>
        )}
        {kind === 'explosive' && (
          <g fill="currentColor" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <circle cx="21" cy="28" r="7.5" />
            <path d="M26 22l5-6M29 27l9-3M27 32l8 4M18 18l-4-7M12 24l-5-2M23 16l2-8" fill="none" />
            <circle cx="34" cy="13" r="1.8" stroke="none" />
            <circle cx="39" cy="21" r="1.6" stroke="none" />
            <circle cx="12" cy="13" r="1.6" stroke="none" />
          </g>
        )}
        {kind === 'radioactive' && (
          <g fill="currentColor">
            <circle cx="24" cy="24" r="3.4" />
            <path d="M24 18a6 6 0 0 1 5.2 3l6.8-4A14 14 0 0 0 24 10v8Z" />
            <path d="M18.8 21a6 6 0 0 1 5.2-3v-8a14 14 0 0 0-12 7l6.8 4Z" />
            <path d="M29.2 27a6 6 0 0 1-10.4 0L12 31a14 14 0 0 0 24 0l-6.8-4Z" />
          </g>
        )}
      </svg>
    </div>
  )
}

function TestTubeVisual({
  id,
  shortLabel,
  state,
  fillPercent,
  selected,
  tested,
  isControl,
  thermal = 'ambient',
  justDropped,
  onClick,
}: {
  id: string
  shortLabel: string
  state: TubeVisualState
  fillPercent: number
  selected: boolean
  tested: boolean
  isControl?: boolean
  thermal?: ThermalMode
  justDropped?: boolean
  onClick: () => void
}) {
  const gradId = `tube-liq-${id}`
  const clipId = `tube-clip-${id}`
  const clampedFill = Math.max(25, Math.min(86, fillPercent))
  const tubeTopY = 26
  const tubeBottomY = 148
  const liquidHeight = ((tubeBottomY - tubeTopY) * clampedFill) / 100
  const liquidY = tubeBottomY - liquidHeight

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`group relative flex flex-col items-center rounded-2xl border p-2.5 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
        selected
          ? 'border-indigo-400 bg-white shadow-md ring-2 ring-indigo-300/60 -translate-y-1'
          : 'border-slate-200/90 bg-white/75 hover:border-sky-300 hover:bg-white hover:-translate-y-0.5'
      }`}
    >
      {/* Top indicator badge */}
      <div className="mb-1 flex h-5 items-center justify-center gap-1">
        {isControl ? (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
            Pembanding
          </span>
        ) : tested ? (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
            <Check size={10} strokeWidth={3} /> Diuji
          </span>
        ) : (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
            Siap diuji
          </span>
        )}
      </div>

      {/* SVG Borosilicate Test Tube */}
      <div className="relative h-40 w-16 sm:h-44 sm:w-[72px]">
        <svg viewBox="0 0 80 176" className="size-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={state.liquidTop} />
              <stop offset="100%" stopColor={state.liquidBottom} />
            </linearGradient>
            <clipPath id={clipId}>
              <path d="M23 26 H57 V126 C57 141 49.5 150 40 150 C30.5 150 23 141 23 126 Z" />
            </clipPath>
          </defs>

          {/* Animated falling droplet from pipette when just triggered */}
          {justDropped && (
            <g className="animate-bounce">
              <path
                d="M40 4 C43 10 44.5 13 44.5 15.5 C44.5 18 42.5 20 40 20 C37.5 20 35.5 18 35.5 15.5 C35.5 13 37 10 40 4 Z"
                fill="#0284c7"
                opacity="0.9"
              />
            </g>
          )}

          {/* Soft ambient glow behind tube */}
          <ellipse cx="40" cy="110" rx="22" ry="38" fill={state.glowColor} />

          {/* Glass body background */}
          <path
            d="M23 26 H57 V126 C57 141 49.5 150 40 150 C30.5 150 23 141 23 126 Z"
            fill="#f8fafc"
            fillOpacity="0.82"
          />

          {/* Liquid fill with smooth transition */}
          <g clipPath={`url(#${clipId})`}>
            <rect
              x="21"
              y={liquidY}
              width="38"
              height={liquidHeight + 8}
              fill={`url(#${gradId})`}
              style={{ transition: 'all 520ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
            {/* Meniscus highlight */}
            <ellipse
              cx="40"
              cy={liquidY}
              rx="17"
              ry="3.2"
              fill={state.meniscusColor}
              fillOpacity="0.88"
              style={{ transition: 'all 520ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />

            {/* Cloudy turbidity overlay (AgSCN/AgCl or Fe(OH)3) */}
            {state.cloudiness > 0 && (
              <rect
                x="21"
                y={liquidY + 3}
                width="38"
                height={liquidHeight + 6}
                fill={state.precipitate === 'white' ? '#ffffff' : '#9a3412'}
                fillOpacity={state.cloudiness * 0.42}
              />
            )}

            {/* White precipitate particles (AgSCN / AgCl) */}
            {state.precipitate === 'white' && (
              <g>
                <ellipse cx="40" cy="145" rx="15" ry="7" fill="#ffffff" fillOpacity="0.95" />
                <circle cx="32" cy="136" r="2.2" fill="#ffffff" opacity="0.9" />
                <circle cx="44" cy="133" r="1.9" fill="#ffffff" opacity="0.85" />
                <circle cx="38" cy="126" r="1.5" fill="#ffffff" opacity="0.8" />
                <circle cx="48" cy="140" r="2.1" fill="#ffffff" opacity="0.92" />
                <circle cx="30" cy="120" r="1.3" fill="#ffffff" opacity="0.72" />
                <circle cx="45" cy="116" r="1.5" fill="#ffffff" opacity="0.7" />
              </g>
            )}

            {/* Red-brown precipitate particles (Fe(OH)3) */}
            {state.precipitate === 'red-brown' && (
              <g>
                <ellipse cx="40" cy="145" rx="15" ry="7.5" fill="#7c2d12" fillOpacity="0.92" />
                <circle cx="33" cy="137" r="2.3" fill="#9a3412" opacity="0.88" />
                <circle cx="45" cy="135" r="2.1" fill="#7c2d12" opacity="0.85" />
                <circle cx="39" cy="129" r="1.7" fill="#b45309" opacity="0.8" />
                <circle cx="47" cy="141" r="2" fill="#7c2d12" opacity="0.9" />
                <circle cx="31" cy="125" r="1.4" fill="#9a3412" opacity="0.7" />
              </g>
            )}
          </g>

          {/* Outer Glass Wall Outline */}
          <path
            d="M23 26 H57 V126 C57 141 49.5 150 40 150 C30.5 150 23 141 23 126 Z"
            fill="none"
            stroke={selected ? '#4f46e5' : '#475569'}
            strokeWidth="2.4"
          />

          {/* Top Flared Glass Lip */}
          <rect
            x="19"
            y="22"
            width="42"
            height="5.5"
            rx="2.75"
            fill="#ffffff"
            stroke={selected ? '#4f46e5' : '#475569'}
            strokeWidth="2"
          />

          {/* Left Specular Glass Highlight */}
          <path
            d="M28.5 34 V124 C28.5 132 31.5 138 35 141"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0.72"
          />

          {/* Volume Graduations */}
          <path
            d="M49 58 H54 M49 78 H54 M49 98 H54 M49 118 H54"
            stroke="#334155"
            strokeOpacity="0.35"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Thermal Indicator Under Tube */}
          {thermal === 'heat' && (
            <g>
              <path
                d="M40 152 C44 158 47 162 47 167 C47 171 43.8 174 40 174 C36.2 174 33 171 33 167 C33 162 36 158 40 152 Z"
                fill="#f97316"
              />
              <path
                d="M40 159 C42.2 162.5 43.5 165 43.5 167.8 C43.5 170 41.9 171.8 40 171.8 C38.1 171.8 36.5 170 36.5 167.8 C36.5 165 37.8 162.5 40 159 Z"
                fill="#38bdf8"
              />
            </g>
          )}
          {thermal === 'ice' && (
            <g>
              <rect
                x="18"
                y="153"
                width="14"
                height="13"
                rx="3"
                fill="#bae6fd"
                stroke="#0284c7"
                strokeWidth="1.4"
                transform="rotate(-8 25 160)"
              />
              <rect
                x="33"
                y="155"
                width="15"
                height="13"
                rx="3"
                fill="#e0f2fe"
                stroke="#0284c7"
                strokeWidth="1.4"
              />
              <rect
                x="49"
                y="153"
                width="13"
                height="13"
                rx="3"
                fill="#bae6fd"
                stroke="#0284c7"
                strokeWidth="1.4"
                transform="rotate(9 55 160)"
              />
            </g>
          )}
        </svg>
      </div>

      {/* Tube Label */}
      <span
        className={`mt-1 font-mono text-xs font-black ${
          selected ? 'text-indigo-700' : 'text-slate-800'
        }`}
      >
        {shortLabel}
      </span>
      <span className="line-clamp-1 text-[10px] font-semibold text-slate-500">
        {tested || isControl ? state.code : 'Belum diuji'}
      </span>
    </button>
  )
}

function ShiftBadge({ direction }: { direction: ShiftDirection }) {
  if (direction === 'Kanan') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap text-rose-800">
        ⟶ Kanan (FeSCN²⁺ ↑)
      </span>
    )
  }
  if (direction === 'Kiri') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap text-amber-900">
        ⟵ Kiri (FeSCN²⁺ ↓)
      </span>
    )
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap text-sky-800">
      ⇌ Setimbang awal
    </span>
  )
}

export default function EquilibriumLabStudio() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<StudioTab>('exp1')
  const [hydrated, setHydrated] = useState(false)

  // Student profile, guided quest mode & equipment guide
  const [studentName, setStudentName] = useState('Siswa Kelas XI')
  const [studentClass, setStudentClass] = useState('XI IPA 1')
  const [guidedMode, setGuidedMode] = useState(false)
  const [equipmentModalOpen, setEquipmentModalOpen] = useState(false)
  const [equipmentGuideDone, setEquipmentGuideDone] = useState(false)
  const [lockNotice, setLockNotice] = useState<string | null>(null)

  // Tab 1: Safety APD checklist + bonus goggles + 3-question K3 mini-check
  const [checkedPpe, setCheckedPpe] = useState<Record<string, boolean>>({
    labjas: true,
    'sarung-tangan': true,
    masker: false,
    sepatu: false,
  })
  const [gogglesChecked, setGogglesChecked] = useState(false)
  const [safetyQuizAnswers, setSafetyQuizAnswers] = useState<Record<string, string>>({})
  const [safetyQuizChecked, setSafetyQuizChecked] = useState(false)
  const [selectedHazard, setSelectedHazard] = useState<HazardIconKey>('corrosive')

  // Tab 2: Percobaan 1 state
  const [exp1SelectedId, setExp1SelectedId] = useState<Experiment1Tube['id']>('a')
  const [exp1Tested, setExp1Tested] = useState<Record<string, boolean>>({ a: true })
  const [exp1DropAnim, setExp1DropAnim] = useState<string | null>(null)
  const [nh3PrecipitateVisible, setNh3PrecipitateVisible] = useState(true)
  const [joveFollowUp, setJoveFollowUp] = useState<'none' | 'add-scn' | 'add-fe'>('none')
  const [showExp1Micro, setShowExp1Micro] = useState(false)
  const [exp1ObsMode, setExp1ObsMode] = useState<'auto' | 'student'>('auto')
  const [exp1StudentNotes, setExp1StudentNotes] = useState<Record<string, StudentObservationNote>>({})
  const [exp1StudentChecked, setExp1StudentChecked] = useState(false)

  // Tab 3: Percobaan 2 state
  const [exp2SelectedId, setExp2SelectedId] = useState<Experiment2Tube['id']>('1')
  const [exp2Tested, setExp2Tested] = useState<Record<string, boolean>>({ '1': true })
  const [exp2DropAnim, setExp2DropAnim] = useState<string | null>(null)
  const [tube4Crystal, setTube4Crystal] = useState<Tube4CrystalOption>('na2hpo4')
  const [topViewCompare, setTopViewCompare] = useState(false)
  const [showExp2Micro, setShowExp2Micro] = useState(false)
  const [exp2ObsMode, setExp2ObsMode] = useState<'auto' | 'student'>('auto')
  const [exp2StudentNotes, setExp2StudentNotes] = useState<Record<string, StudentObservationNote>>({})
  const [exp2StudentChecked, setExp2StudentChecked] = useState(false)

  // Tab 4: Theory Microscopic preview, Full Quiz (10 PG + 5 B/S + 5 Uraian) & Report draft
  const [theoryMicroPreset, setTheoryMicroPreset] = useState<
    'init' | 'right' | 'left' | 'heat' | 'ice' | 'dilute'
  >('init')
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({})
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({})
  const [essayAnswers, setEssayAnswers] = useState<Record<string, string>>({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const [showOfficialAnswers, setShowOfficialAnswers] = useState(false)
  const [reportAnalysis, setReportAnalysis] = useState('')
  const [reportDiscussion, setReportDiscussion] = useState('')
  const [reportConclusion, setReportConclusion] = useState('')

  // Hydrate saved student progress from localStorage on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (typeof parsed.studentName === 'string') setStudentName(parsed.studentName)
        if (typeof parsed.studentClass === 'string') setStudentClass(parsed.studentClass)
        if (typeof parsed.guidedMode === 'boolean') setGuidedMode(parsed.guidedMode)
        if (typeof parsed.equipmentGuideDone === 'boolean')
          setEquipmentGuideDone(parsed.equipmentGuideDone)
        if (parsed.checkedPpe && typeof parsed.checkedPpe === 'object') setCheckedPpe(parsed.checkedPpe)
        if (typeof parsed.gogglesChecked === 'boolean') setGogglesChecked(parsed.gogglesChecked)
        if (parsed.safetyQuizAnswers) setSafetyQuizAnswers(parsed.safetyQuizAnswers)
        if (typeof parsed.safetyQuizChecked === 'boolean')
          setSafetyQuizChecked(parsed.safetyQuizChecked)
        if (parsed.exp1Tested) setExp1Tested(parsed.exp1Tested)
        if (parsed.exp2Tested) setExp2Tested(parsed.exp2Tested)
        if (parsed.exp1StudentNotes) setExp1StudentNotes(parsed.exp1StudentNotes)
        if (parsed.exp2StudentNotes) setExp2StudentNotes(parsed.exp2StudentNotes)
        if (parsed.quizAnswers) setQuizAnswers(parsed.quizAnswers)
        if (parsed.tfAnswers) setTfAnswers(parsed.tfAnswers)
        if (parsed.essayAnswers) setEssayAnswers(parsed.essayAnswers)
        if (typeof parsed.quizSubmitted === 'boolean') setQuizSubmitted(parsed.quizSubmitted)
        if (typeof parsed.reportAnalysis === 'string') setReportAnalysis(parsed.reportAnalysis)
        if (typeof parsed.reportDiscussion === 'string') setReportDiscussion(parsed.reportDiscussion)
        if (typeof parsed.reportConclusion === 'string') setReportConclusion(parsed.reportConclusion)
      }
    } catch {
      // Ignore malformed storage
    }
    setHydrated(true)
  }, [])

  // Auto-save progress to localStorage whenever key state updates
  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          studentName,
          studentClass,
          guidedMode,
          equipmentGuideDone,
          checkedPpe,
          gogglesChecked,
          safetyQuizAnswers,
          safetyQuizChecked,
          exp1Tested,
          exp2Tested,
          exp1StudentNotes,
          exp2StudentNotes,
          quizAnswers,
          tfAnswers,
          essayAnswers,
          quizSubmitted,
          reportAnalysis,
          reportDiscussion,
          reportConclusion,
        }),
      )
    } catch {
      // Ignore storage quota issues
    }
  }, [
    hydrated,
    studentName,
    studentClass,
    guidedMode,
    equipmentGuideDone,
    checkedPpe,
    gogglesChecked,
    safetyQuizAnswers,
    safetyQuizChecked,
    exp1Tested,
    exp2Tested,
    exp1StudentNotes,
    exp2StudentNotes,
    quizAnswers,
    tfAnswers,
    essayAnswers,
    quizSubmitted,
    reportAnalysis,
    reportDiscussion,
    reportConclusion,
  ])

  const ppeCheckedCount = Object.values(checkedPpe).filter(Boolean).length
  const exp1TestedCount = Object.values(exp1Tested).filter(Boolean).length
  const exp2TestedCount = Object.values(exp2Tested).filter(Boolean).length

  const safetyMiniEval = useMemo(
    () => evaluateSafetyMiniQuiz(safetyQuizAnswers),
    [safetyQuizAnswers],
  )
  const fullQuizEval = useMemo(
    () => evaluateFullEquilibriumQuiz(quizAnswers, tfAnswers, essayAnswers),
    [quizAnswers, tfAnswers, essayAnswers],
  )

  const safetyReady = ppeCheckedCount === 4 && safetyMiniEval.passed
  const exp1Done = exp1TestedCount >= EXPERIMENT_1_TUBES.length
  const exp2Done = exp2TestedCount >= EXPERIMENT_2_TUBES.length

  // Overall progress percentage (APD 15% + K3 10% + Alat 10% + Exp1 25% + Exp2 20% + Quiz 20%)
  const overallProgress = Math.min(
    100,
    Math.round(
      (ppeCheckedCount / 4) * 15 +
        (safetyMiniEval.correctCount / SAFETY_MINI_QUIZ.length) * 10 +
        (equipmentGuideDone ? 10 : 0) +
        (exp1TestedCount / EXPERIMENT_1_TUBES.length) * 25 +
        (exp2TestedCount / EXPERIMENT_2_TUBES.length) * 20 +
        (quizSubmitted ? 20 : (Object.keys(quizAnswers).length / EQUILIBRIUM_QUIZ_QUESTIONS.length) * 10),
    ),
  )

  const isTabLocked = (tab: StudioTab): boolean => {
    if (!guidedMode) return false
    if (tab === 'safety') return false
    if (tab === 'exp1') return !safetyReady
    if (tab === 'exp2') return !safetyReady || !exp1Done
    if (tab === 'theory') return !safetyReady || !exp1Done || !exp2Done
    return false
  }

  const updateExp1Note = (tubeId: string, patch: Partial<StudentObservationNote>) => {
    setExp1StudentNotes((prev) => ({
      ...prev,
      [tubeId]: {
        observedColor: prev[tubeId]?.observedColor ?? '',
        precipitate: prev[tubeId]?.precipitate ?? 'Tidak ada',
        shiftDirection: prev[tubeId]?.shiftDirection ?? '',
        note: prev[tubeId]?.note ?? '',
        ...patch,
      },
    }))
  }

  const updateExp2Note = (tubeId: string, patch: Partial<StudentObservationNote>) => {
    setExp2StudentNotes((prev) => ({
      ...prev,
      [tubeId]: {
        observedColor: prev[tubeId]?.observedColor ?? '',
        precipitate: prev[tubeId]?.precipitate ?? 'Tidak ada',
        shiftDirection: prev[tubeId]?.shiftDirection ?? '',
        note: prev[tubeId]?.note ?? '',
        ...patch,
      },
    }))
  }

  const handleBack = () => {
    playPop(0.95)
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

  const switchTab = (tab: StudioTab) => {
    if (isTabLocked(tab)) {
      playPop(0.75)
      if (tab === 'exp1') {
        setLockNotice('Mode Misi aktif: Selesaikan 4 APD & Mini-Cek K3 (3/3) dulu untuk membuka Percobaan 1!')
      } else if (tab === 'exp2') {
        setLockNotice('Mode Misi aktif: Uji semua 8 kondisi Percobaan 1 dulu untuk membuka Percobaan 2!')
      } else {
        setLockNotice('Mode Misi aktif: Selesaikan Percobaan 1 & 2 dulu untuk membuka Kuis & Laporan!')
      }
      window.setTimeout(() => setLockNotice(null), 4000)
      return
    }
    setLockNotice(null)
    playTabSwitch()
    setActiveTab(tab)
  }

  const triggerExp1Test = (tubeId: Experiment1Tube['id']) => {
    playBubble()
    setExp1SelectedId(tubeId)
    setExp1Tested((prev) => ({ ...prev, [tubeId]: true }))
    if (tubeId !== 'd') setJoveFollowUp('none')
    setExp1DropAnim(tubeId)
    window.setTimeout(() => setExp1DropAnim((cur) => (cur === tubeId ? null : cur)), 850)
  }

  const triggerExp2Test = (tubeId: Experiment2Tube['id']) => {
    playBubble()
    setExp2SelectedId(tubeId)
    setExp2Tested((prev) => ({ ...prev, [tubeId]: true }))
    setExp2DropAnim(tubeId)
    window.setTimeout(() => setExp2DropAnim((cur) => (cur === tubeId ? null : cur)), 850)
  }

  const activeExp1Tube =
    EXPERIMENT_1_TUBES.find((t) => t.id === exp1SelectedId) ?? EXPERIMENT_1_TUBES[0]
  const activeExp1Sim = exp1Tested[activeExp1Tube.id]
    ? simulateExperiment1Tube(activeExp1Tube.id, { nh3PrecipitateVisible, joveFollowUp })
    : simulateExperiment1Tube('a')

  const activeExp2Tube =
    EXPERIMENT_2_TUBES.find((t) => t.id === exp2SelectedId) ?? EXPERIMENT_2_TUBES[0]
  const activeExp2Sim = exp2Tested[activeExp2Tube.id]
    ? simulateExperiment2Tube(activeExp2Tube.id, { tube4Crystal })
    : simulateExperiment2Tube('1')

  const activeHazardDetail =
    CHEMICAL_HAZARD_SYMBOLS.find((h) => h.id === selectedHazard) ?? CHEMICAL_HAZARD_SYMBOLS[1]

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-slate-900">
      <KimyTransitionSplash
        studioTitle="Virtual Lab Kesetimbangan Kimia · Kelas 11"
        subtitle="Menyiapkan rak tabung reaksi Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺, reagen, dan pembakar Bunsen…"
        accentColor="#e05a2b"
      />

      {/* Sticky Studio Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 px-4 py-2.5 backdrop-blur-xl print:hidden sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <KimyBackButton onClick={handleBack} ariaLabel="Kembali ke Dashboard" title="Kembali" />
            <KimyBrandLogo href="/" compact onClick={() => playPop(0.95)} />
            <div className="hidden border-l border-slate-200 pl-3 md:block">
              <p className="text-[10px] font-extrabold tracking-wider text-indigo-600 uppercase">
                Virtual Lab Kelas 11
              </p>
              <p className="text-xs font-black text-slate-800">Kesetimbangan Kimia</p>
            </div>
          </div>

          {/* Segmented 4-Tab Navigation */}
          <nav
            aria-label="Navigasi modul kesetimbangan kimia"
            className="flex flex-wrap items-center gap-1 rounded-full border border-slate-200 bg-slate-100/80 p-1"
          >
            {[
              { id: 'safety' as const, label: 'APD & K3', badge: `${ppeCheckedCount}/4` },
              { id: 'exp1' as const, label: 'Percobaan 1', badge: `${exp1TestedCount}/8` },
              { id: 'exp2' as const, label: 'Percobaan 2', badge: `${exp2TestedCount}/5` },
              { id: 'theory' as const, label: 'Teori, Kuis & Laporan' },
            ].map((item) => {
              const active = activeTab === item.id
              const locked = isTabLocked(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition ${
                    active
                      ? 'bg-slate-900 text-white shadow-xs'
                      : locked
                        ? 'text-slate-400 hover:bg-white/60'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  {locked && <Lock size={11} className="text-amber-500" />}
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                        active ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playPop(1.06)
                setEquipmentModalOpen(true)
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                equipmentGuideDone
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-indigo-200 bg-indigo-50/70 text-indigo-800 hover:bg-indigo-100'
              }`}
            >
              <Wrench size={13} />
              <span className="hidden sm:inline">Alat &amp; Bahan</span>
              {equipmentGuideDone && <Check size={12} strokeWidth={3} />}
            </button>
            <a
              href={PDF_DOWNLOADS[0].href}
              download
              onClick={() => playPop(1.05)}
              className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700 lg:inline-flex"
            >
              <Download size={13} /> Modul PDF
            </a>
            <KimySoundToggle />
          </div>
        </div>
      </header>

      {/* Equipment & Reagents Guide Modal */}
      <EquipmentGuideModal
        open={equipmentModalOpen}
        completed={equipmentGuideDone}
        onClose={() => setEquipmentModalOpen(false)}
        onMarkCompleted={() => setEquipmentGuideDone(true)}
      />

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {lockNotice && (
          <div className="mb-4 flex items-center justify-between gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-950 shadow-xs">
            <span className="inline-flex items-center gap-2">
              <Lock size={14} className="shrink-0 text-amber-600" />
              {lockNotice}
            </span>
            <button
              type="button"
              onClick={() => {
                playPop(1.05)
                setGuidedMode(false)
                setLockNotice(null)
              }}
              className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-amber-900 ring-1 ring-amber-300 hover:bg-amber-100"
            >
              Buka Mode Bebas
            </button>
          </div>
        )}

        {/* Compact Equilibrium Reaction Banner + Student Profile & Progress Strip */}
        <section className="mb-6 rounded-3xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-wider text-indigo-600 uppercase">
                Sistem Kesetimbangan Besi(III)–Tiosianat · Kelas XI SMA
              </p>
              <h1 className="mt-0.5 font-(--rounded) text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                Fe³⁺<sub className="text-xs font-semibold text-slate-500">(aq)</sub> + SCN⁻
                <sub className="text-xs font-semibold text-slate-500">(aq)</sub> ⇌ FeSCN²⁺
                <sub className="text-xs font-semibold text-slate-500">(aq)</sub> + kalor
              </h1>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                <strong className="text-amber-700">Fe³⁺</strong> (kuning pucat) +{' '}
                <strong className="text-slate-700">SCN⁻</strong> (tak berwarna) membentuk{' '}
                <strong className="text-rose-700">FeSCN²⁺</strong> (merah darah), bersifat{' '}
                <strong>eksoterm (ΔH &lt; 0)</strong> dengan{' '}
                <span className="font-mono font-bold text-indigo-700">
                  Kc = [FeSCN²⁺]/([Fe³⁺][SCN⁻]) ≈ 113 (20 °C)
                </span>
                .
              </p>
            </div>
            {/* 5 Visual Color Swatches Reference */}
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/90 px-3 py-2">
              <span className="text-[10px] font-extrabold tracking-wide text-slate-500 uppercase">
                Acuan Warna:
              </span>
              {(
                ['state-1', 'state-2', 'state-3-orange', 'state-3', 'state-4', 'state-5'] as const
              ).map((sid) => {
                const st = TUBE_VISUAL_STATES[sid]
                return (
                  <span
                    key={sid}
                    title={`${st.code}: ${st.label}`}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700"
                  >
                    <span
                      className="size-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: st.liquidTop }}
                    />
                    {sid === 'state-3-orange' ? 'Panas' : st.code}
                  </span>
                )
              })}
            </div>
          </div>

          {/* Student Identity, Progress Bar & Mode Bebas / Mode Misi Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 print:hidden">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-indigo-700">
                <GraduationCap size={14} /> Profil:
              </span>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                aria-label="Nama siswa"
                placeholder="Nama Siswa"
                className="w-36 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-800 focus:border-indigo-400 focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                aria-label="Kelas siswa"
                placeholder="XI IPA 1"
                className="w-24 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-800 focus:border-indigo-400 focus:bg-white focus:outline-none"
              />
              <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold text-emerald-700 sm:inline-flex">
                <Save size={11} /> Progres Tersimpan
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Live Progress Bar */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-slate-500">Progres Lab</span>
                <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100 sm:w-32">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 transition-all duration-500"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
                <span className="font-mono text-xs font-black text-indigo-700">
                  {overallProgress}%
                </span>
              </div>

              {/* Mode Bebas (Guru/Eksplorasi) vs Mode Misi Bertahap (Siswa) */}
              <button
                type="button"
                onClick={() => {
                  playPop(1.06)
                  const next = !guidedMode
                  setGuidedMode(next)
                  if (next && !safetyReady) setActiveTab('safety')
                }}
                title="Mode Bebas cocok untuk guru & demo cepat; Mode Misi mengunci tahap berurutan untuk siswa"
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-[11px] font-extrabold transition ${
                  guidedMode
                    ? 'border-indigo-300 bg-indigo-950 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-indigo-50 hover:text-indigo-900'
                }`}
              >
                {guidedMode ? <Lock size={12} className="text-cyan-300" /> : <Unlock size={12} />}
                {guidedMode ? 'Mode Misi Bertahap' : 'Mode Bebas (Guru/Siswa)'}
              </button>
            </div>
          </div>
        </section>

        {/* ===================== TAB 1: APD & KESELAMATAN KERJA ===================== */}
        {activeTab === 'safety' && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Checklist 4 APD */}
              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] font-bold text-emerald-700 uppercase">
                      Persiapan Sebelum Praktikum
                    </p>
                    <h2 className="font-(--rounded) text-xl font-black text-slate-900">
                      Alat Pelindung Diri (APD)
                    </h2>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-extrabold text-emerald-700">
                    {ppeCheckedCount}/4 Siap
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Laboratorium kimia berpotensi menimbulkan bahaya bila praktikan tidak dibekali
                  keselamatan kerja. Centang keempat perlengkapan pribadi wajib sebelum mulai:
                </p>

                <div className="mt-4 space-y-2.5">
                  {LAB_PPE_ITEMS.map((item) => {
                    const checked = Boolean(checkedPpe[item.id])
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          const next = !checked
                          setCheckedPpe((prev) => ({ ...prev, [item.id]: next }))
                          if (next) playPop(1.1)
                          else playPop(0.85)
                        }}
                        aria-pressed={checked}
                        className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                          checked
                            ? 'border-emerald-300 bg-emerald-50/70'
                            : 'border-slate-200 bg-slate-50/60 hover:border-indigo-300 hover:bg-white'
                        }`}
                      >
                        <span
                          className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg border transition ${
                            checked
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-300 bg-white text-transparent'
                          }`}
                        >
                          <Check size={14} strokeWidth={3} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-slate-900">
                            {item.number}. {item.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600">{item.description}</p>
                          <p className="mt-1 text-[11px] font-semibold text-indigo-700">
                            Di praktikum ini: {item.reasonInLab}
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {/* Bonus Recommended PPE: Safety Goggles (PDF §6) */}
                <button
                  type="button"
                  onClick={() => {
                    const next = !gogglesChecked
                    setGogglesChecked(next)
                    playPop(next ? 1.15 : 0.85)
                  }}
                  aria-pressed={gogglesChecked}
                  className={`mt-2.5 flex w-full items-start gap-3 rounded-2xl border border-dashed p-3.5 text-left transition ${
                    gogglesChecked
                      ? 'border-cyan-400 bg-cyan-50/70'
                      : 'border-slate-300 bg-slate-50/50 hover:border-cyan-300 hover:bg-white'
                  }`}
                >
                  <span
                    className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg border transition ${
                      gogglesChecked
                        ? 'border-cyan-600 bg-cyan-600 text-white'
                        : 'border-slate-300 bg-white text-transparent'
                    }`}
                  >
                    <Check size={14} strokeWidth={3} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-slate-900">
                      + Rekomendasi Ekstra: {BONUS_GOGGLES_PPE.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">{BONUS_GOGGLES_PPE.purpose}</p>
                  </div>
                </button>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-900">
                    <ShieldCheck size={18} className="text-indigo-600" />
                    {ppeCheckedCount === 4
                      ? 'Semua APD lengkap! Kamu siap masuk ke Percobaan 1.'
                      : 'Lengkapi 4 APD di atas agar standar K3 terpenuhi.'}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playSuccess()
                      setCheckedPpe({
                        labjas: true,
                        'sarung-tangan': true,
                        masker: true,
                        sepatu: true,
                      })
                      setGogglesChecked(true)
                      if (!guidedMode || safetyMiniEval.passed) {
                        setActiveTab('exp1')
                      }
                    }}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-indigo-700 active:scale-95"
                  >
                    Lanjut ke Percobaan 1 →
                  </button>
                </div>
              </section>

              {/* 7 Simbol Bahan Kimia */}
              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7 sm:p-6">
                <p className="font-mono text-[11px] font-bold text-amber-700 uppercase">
                  Pengenalan Label Botol Reagen (Modul Hal. 4)
                </p>
                <h2 className="font-(--rounded) text-xl font-black text-slate-900">
                  7 Simbol Penting Bahan Kimia
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Klik setiap simbol untuk melihat arti bahaya dan penerapannya pada reagen
                  Kesetimbangan Kimia.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                  {CHEMICAL_HAZARD_SYMBOLS.map((sym) => {
                    const active = selectedHazard === sym.id
                    return (
                      <button
                        key={sym.id}
                        type="button"
                        onClick={() => {
                          playPop(1.05)
                          setSelectedHazard(sym.id)
                        }}
                        className={`flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition ${
                          active
                            ? 'border-amber-400 bg-amber-50/80 shadow-xs ring-2 ring-amber-200'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <HazardPictogram kind={sym.id} code={sym.code} />
                        <div>
                          <span className="block font-mono text-[10px] font-bold text-slate-400">
                            Simbol #{sym.number}
                          </span>
                          <span className="text-xs font-extrabold text-slate-900">{sym.name}</span>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {/* Selected Hazard Detail Box */}
                <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:flex-row sm:items-center">
                  <HazardPictogram kind={activeHazardDetail.id} code={activeHazardDetail.code} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-black text-slate-900">
                      {activeHazardDetail.number}. {activeHazardDetail.name}
                      {activeHazardDetail.code ? ` (${activeHazardDetail.code})` : ''}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {activeHazardDetail.meaning}
                    </p>
                    <p className="mt-1.5 rounded-lg bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-amber-950">
                      Catatan praktikum: {activeHazardDetail.labNote}
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* Evaluasi Singkat K3 (3 Quick Safety Check Questions - PDF §6) */}
            <section className="rounded-3xl border border-emerald-200/80 bg-white p-5 shadow-xs sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] font-bold text-emerald-700 uppercase">
                    Mini-Cek Keselamatan Kerja (Sebelum Masuk Lab)
                  </p>
                  <h2 className="font-(--rounded) text-lg font-black text-slate-900">
                    Evaluasi Singkat K3 ({safetyMiniEval.correctCount}/{safetyMiniEval.totalCount})
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  {safetyMiniEval.passed && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
                      <CheckCircle2 size={14} /> Lulus Cek K3 · Siap Praktikum!
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSafetyQuizChecked(true)
                      if (safetyMiniEval.passed) playSuccess()
                      else playPop(1.05)
                    }}
                    className="rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-extrabold text-white transition hover:bg-emerald-700"
                  >
                    Periksa K3
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {SAFETY_MINI_QUIZ.map((q, idx) => {
                  const chosen = safetyQuizAnswers[q.id]
                  const ok = safetyMiniEval.results[q.id]
                  return (
                    <article
                      key={q.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5"
                    >
                      <p className="font-mono text-[10px] font-bold text-indigo-600 uppercase">
                        Cek K3 #{idx + 1}
                      </p>
                      <p className="mt-1 text-xs font-extrabold text-slate-900">{q.prompt}</p>
                      <div className="mt-2.5 space-y-1.5">
                        {q.options.map((opt) => {
                          const selected = chosen === opt.id
                          const right = safetyQuizChecked && opt.id === q.correctOptionId
                          const wrong = safetyQuizChecked && selected && opt.id !== q.correctOptionId
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                playPop(1.06)
                                setSafetyQuizAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                              }}
                              className={`flex w-full items-start gap-1.5 rounded-xl border p-2 text-left text-[11px] transition ${
                                right
                                  ? 'border-emerald-400 bg-emerald-50 font-bold text-emerald-950'
                                  : wrong
                                    ? 'border-rose-400 bg-rose-50 text-rose-900'
                                    : selected
                                      ? 'border-indigo-400 bg-indigo-50 font-bold text-indigo-950'
                                      : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                              }`}
                            >
                              <span className="font-mono font-black uppercase">{opt.id}.</span>
                              <span>{opt.text}</span>
                            </button>
                          )
                        })}
                      </div>
                      {safetyQuizChecked && (
                        <p
                          className={`mt-2 rounded-lg px-2 py-1 text-[11px] font-semibold ${
                            ok ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'
                          }`}
                        >
                          {q.feedback}
                        </p>
                      )}
                    </article>
                  )
                })}
              </div>
            </section>
          </div>
        )}

        {/* ===================== TAB 2: PERCOBAAN 1 (8 KONDISI) ===================== */}
        {activeTab === 'exp1' && (
          <div className="space-y-6">
            {/* Hero 360° Interactive 3D KimyLab Laboratory Room */}
            <EquilibriumLab3D
              experiment="exp1"
              selectedTubeId={exp1SelectedId}
              testedMap={exp1Tested}
              nh3PrecipitateVisible={nh3PrecipitateVisible}
              joveFollowUp={joveFollowUp}
              tube4Crystal={tube4Crystal}
              onSelectTube={(id) => setExp1SelectedId(id as Experiment1Tube['id'])}
              onTestTube={(id) => triggerExp1Test(id as Experiment1Tube['id'])}
              onTestAll={() => {
                const all: Record<string, boolean> = {}
                for (const t of EXPERIMENT_1_TUBES) all[t.id] = true
                setExp1Tested(all)
              }}
              onResetAll={() => {
                setExp1Tested({ a: true })
                setExp1SelectedId('a')
                setJoveFollowUp('none')
              }}
              onOpenSafetyTab={() => switchTab('safety')}
            />

            {/* Workbench + Inspector */}
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left 7 cols: Interactive Test Tube Rack (a..f + Panas + Dingin) */}
              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] font-bold text-indigo-600 uppercase">
                      Percobaan 1 · Modul Terkoreksi
                    </p>
                    <h2 className="font-(--rounded) text-xl font-black text-slate-900">
                      Faktor yang Mempengaruhi Kesetimbangan Kimia
                    </h2>
                    <p className="mt-1 text-xs text-slate-600">
                      Larutan awal: <strong>8 tetes FeCl₃ 1 M + 8 tetes KSCN 1 M</strong> dalam{' '}
                      <strong>50 mL air</strong>, dibagi ke tabung <strong>a–f</strong> serta uji{' '}
                      <strong>Panas</strong> & <strong>Dingin</strong>.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playPop(1.08)
                        setShowExp1Micro((v) => !v)
                      }}
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                        showExp1Micro
                          ? 'border-cyan-400 bg-indigo-950 text-cyan-200'
                          : 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                      }`}
                    >
                      <Atom size={13} /> {showExp1Micro ? 'Tutup Ion Mikroskopis' : 'Lihat Ion Mikroskopis'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSuccess()
                        const all: Record<string, boolean> = {}
                        for (const t of EXPERIMENT_1_TUBES) all[t.id] = true
                        setExp1Tested(all)
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-indigo-700 active:scale-95"
                    >
                      <Sparkles size={13} /> Uji Semua
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playPop(0.85)
                        setExp1Tested({ a: true })
                        setExp1SelectedId('a')
                        setJoveFollowUp('none')
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
                    >
                      <RotateCcw size={13} /> Reset
                    </button>
                  </div>
                </div>

                {showExp1Micro && (
                  <div className="mt-4">
                    <MicroscopicIonVisualizer
                      tubeLabel={`${activeExp1Tube.label} (${activeExp1Tube.treatment})`}
                      visualState={activeExp1Sim.visualState}
                      shiftDirection={activeExp1Sim.shiftDirection}
                      thermal={exp1Tested[activeExp1Tube.id] ? activeExp1Tube.thermal : 'ambient'}
                      fillPercent={activeExp1Sim.volumeFillPercent}
                      tested={Boolean(exp1Tested[activeExp1Tube.id])}
                    />
                  </div>
                )}

                {/* Test Tube Rack */}
                <div className="mt-5 rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50 via-white to-slate-100/90 p-3.5">
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {EXPERIMENT_1_TUBES.map((tube) => {
                      const isTested = Boolean(exp1Tested[tube.id])
                      const sim = isTested
                        ? simulateExperiment1Tube(tube.id, {
                            nh3PrecipitateVisible,
                            joveFollowUp: tube.id === 'd' ? joveFollowUp : 'none',
                          })
                        : simulateExperiment1Tube('a')
                      return (
                        <TestTubeVisual
                          key={tube.id}
                          id={`exp1-${tube.id}`}
                          shortLabel={tube.shortLabel}
                          state={sim.visualState}
                          fillPercent={sim.volumeFillPercent}
                          selected={exp1SelectedId === tube.id}
                          tested={isTested}
                          isControl={tube.isControl}
                          thermal={isTested ? tube.thermal : 'ambient'}
                          justDropped={exp1DropAnim === tube.id}
                          onClick={() => {
                            playPop(1.04)
                            setExp1SelectedId(tube.id)
                          }}
                        />
                      )
                    })}
                  </div>
                  {/* Wooden/Acrylic Lab Rack Base Bar */}
                  <div className="mt-3 h-2.5 rounded-full bg-gradient-to-r from-slate-300 via-slate-200 to-slate-300 shadow-inner" />
                  <p className="mt-2 text-center text-[11px] font-semibold text-slate-500">
                    Klik tabung mana saja di rak, lalu tekan tombol perlakuan di panel kanan untuk
                    meneteskan reagen atau mengubah suhu.
                  </p>
                </div>

                {/* Kesimpulan Suhu & Pola Pergeseran (Exact PDF 2 p. 2) */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-extrabold text-orange-900">
                      <Thermometer size={14} /> Kesimpulan Suhu (Eksoterm)
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-orange-950/90">
                      Pembentukan <strong>FeSCN²⁺ bersifat eksoterm (ΔH negatif)</strong>:{' '}
                      <span className="font-mono font-bold">
                        Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺ + kalor
                      </span>
                      . Pemanasan menggeser ke kiri (endoterm), pendinginan ke kanan (eksoterm).
                    </p>
                  </div>
                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-900">
                      <ArrowLeftRight size={14} /> Pola Pergeseran
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-indigo-950/90">
                      Zat yang <strong>ditambahkan</strong> akan dikurangi sistem (geser{' '}
                      <strong>menjauhi</strong> zat itu). Zat yang <strong>dikurangi</strong>{' '}
                      (diikat/diendapkan) akan dilengkapi lagi (geser <strong>mendekatinya</strong>).
                    </p>
                  </div>
                </div>
              </section>

              {/* Right 5 cols: Active Tube Control & Scientific Analysis */}
              <section className="flex flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 sm:p-6">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-600">
                      {activeExp1Tube.label}
                    </span>
                    <h3 className="mt-1.5 font-(--rounded) text-lg font-black text-slate-900">
                      {activeExp1Tube.treatment}
                    </h3>
                  </div>
                  {exp1Tested[activeExp1Tube.id] && (
                    <ShiftBadge direction={activeExp1Sim.shiftDirection} />
                  )}
                </div>

                {/* Primary Interactive Action Button */}
                <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5">
                  <p className="text-[11px] font-bold text-slate-500 uppercase">Aksi Perlakuan</p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-700">
                    {activeExp1Tube.reagentAdded}
                  </p>
                  <button
                    type="button"
                    onClick={() => triggerExp1Test(activeExp1Tube.id)}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
                  >
                    {activeExp1Tube.thermal === 'heat' ? (
                      <Flame size={16} />
                    ) : activeExp1Tube.thermal === 'ice' ? (
                      <Snowflake size={16} />
                    ) : (
                      <Droplets size={16} />
                    )}
                    {exp1Tested[activeExp1Tube.id]
                      ? `Ulangi: ${activeExp1Tube.actionButtonLabel}`
                      : activeExp1Tube.actionButtonLabel}
                  </button>

                  {/* Optional NH3 precipitate toggle (PDF 2 p. 8 State 5 vs State 3) */}
                  {activeExp1Tube.id === 'f' && exp1Tested.f && (
                    <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs">
                      <span className="font-bold text-amber-950">
                        Tampilkan endapan Fe(OH)₃ (State 5):
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          playPop(1.08)
                          setNh3PrecipitateVisible((v) => !v)
                        }}
                        className="rounded-lg bg-white px-2.5 py-1 font-extrabold text-amber-900 shadow-2xs ring-1 ring-amber-300"
                      >
                        {nh3PrecipitateVisible ? 'Aktif (State 5)' : 'Pudar saja (State 3)'}
                      </button>
                    </div>
                  )}

                  {/* Bonus JoVE verification experiment on Tube d (PDF 2 p. 6) */}
                  {activeExp1Tube.supportsJoveTest && exp1Tested.d && (
                    <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50/80 p-3">
                      <p className="text-[11px] font-extrabold text-sky-900">
                        Uji Pembuktian JoVE (Ion apa yang habis diendapkan Ag⁺?):
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            playBubble()
                            setJoveFollowUp('add-scn')
                          }}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                            joveFollowUp === 'add-scn'
                              ? 'bg-rose-600 text-white'
                              : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-rose-50'
                          }`}
                        >
                          + Tambah SCN⁻
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playBubble()
                            setJoveFollowUp('add-fe')
                          }}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                            joveFollowUp === 'add-fe'
                              ? 'bg-slate-800 text-white'
                              : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          + Tambah Fe³⁺
                        </button>
                        {joveFollowUp !== 'none' && (
                          <button
                            type="button"
                            onClick={() => {
                              playPop(0.9)
                              setJoveFollowUp('none')
                            }}
                            className="rounded-lg px-2 py-1 text-[11px] font-bold text-slate-500 hover:text-slate-800"
                          >
                            Kembali ke AgNO₃
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Live Comparison with Control Tube a */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
                    <p className="text-[10px] font-extrabold text-slate-500 uppercase">
                      Pembanding (Tabung a)
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <span
                        className="size-6 shrink-0 rounded-full border border-black/15 shadow-inner"
                        style={{ backgroundColor: TUBE_VISUAL_STATES['state-1'].liquidTop }}
                      />
                      <span className="text-xs font-bold text-slate-800">Oranye kemerahan</span>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-3">
                    <p className="text-[10px] font-extrabold text-indigo-600 uppercase">
                      Hasil {activeExp1Tube.label}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <span
                        className="size-6 shrink-0 rounded-full border border-black/15 shadow-inner"
                        style={{ backgroundColor: activeExp1Sim.visualState.liquidTop }}
                      />
                      <span className="text-xs font-bold text-slate-900">
                        {exp1Tested[activeExp1Tube.id]
                          ? activeExp1Sim.observedColor
                          : 'Belum diteteskan'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* [FeSCN2+] Relative Intensity Gauge */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                    <span>Intensitas Kompleks Merah [FeSCN²⁺]</span>
                    <span className="font-mono text-indigo-700">
                      {activeExp1Sim.visualState.relativeIntensity}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${activeExp1Sim.visualState.relativeIntensity}%`,
                        backgroundColor: activeExp1Sim.visualState.liquidTop,
                      }}
                    />
                  </div>
                </div>

                {/* Student Feedback & Reaction Detail */}
                <div className="mt-4 flex-1 space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-indigo-700 uppercase">
                      Umpan Balik KimyLab ({activeExp1Sim.visualState.code})
                    </span>
                    {activeExp1Sim.visualState.precipitateLabel && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                        {activeExp1Sim.visualState.precipitateLabel}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-extrabold text-slate-900">
                    {activeExp1Sim.visualState.studentFeedback}
                  </p>
                  <div className="rounded-xl bg-slate-900 px-3 py-2 font-mono text-xs font-semibold text-sky-200">
                    {activeExp1Tube.reactionEquation}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {activeExp1Sim.isVariantNote
                      ? activeExp1Sim.conclusion
                      : activeExp1Tube.detailedExplanation}
                  </p>
                </div>
              </section>
            </div>

            {/* Observation Table Percobaan 1: Auto Module Key + Student Mandiri Mode (PDF §13) */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-(--rounded) text-lg font-black text-slate-900">
                    Tabel Hasil Pengamatan — Percobaan 1
                  </h3>
                  <p className="text-xs text-slate-500">
                    {exp1ObsMode === 'student'
                      ? 'Mode Catat Mandiri: tuliskan hasil pengamatanmu sendiri tanpa bocoran, lalu cek kebenarannya!'
                      : 'Terisi otomatis sesuai modul hasil praktikum saat kamu menguji setiap tabung.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-extrabold">
                    <button
                      type="button"
                      onClick={() => {
                        playPop(1.04)
                        setExp1ObsMode('auto')
                      }}
                      className={`rounded-lg px-2.5 py-1 transition ${
                        exp1ObsMode === 'auto' ? 'bg-white text-indigo-800 shadow-2xs' : 'text-slate-600'
                      }`}
                    >
                      Kunci Modul
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playPop(1.04)
                        setExp1ObsMode('student')
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                        exp1ObsMode === 'student'
                          ? 'bg-indigo-700 text-white shadow-2xs'
                          : 'text-slate-600'
                      }`}
                    >
                      <ClipboardEdit size={12} /> Catat Mandiri
                    </button>
                  </div>
                  {exp1ObsMode === 'student' && (
                    <button
                      type="button"
                      onClick={() => {
                        playSuccess()
                        setExp1StudentChecked((v) => !v)
                      }}
                      className="rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                    >
                      {exp1StudentChecked ? 'Sembunyikan Cek' : 'Cek Catatan Saya'}
                    </button>
                  )}
                  <span className="rounded-full bg-indigo-50 px-3 py-1 font-mono text-xs font-extrabold text-indigo-700">
                    {exp1TestedCount} / {EXPERIMENT_1_TUBES.length} tabung
                  </span>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold text-slate-600 uppercase">
                      <th className="rounded-tl-xl px-3 py-2.5">Tabung</th>
                      <th className="px-3 py-2.5">Perlakuan</th>
                      <th className="px-3 py-2.5">Warna yang Diamati</th>
                      <th className="px-3 py-2.5">Arah Geser</th>
                      <th className="rounded-tr-xl px-3 py-2.5">
                        {exp1ObsMode === 'student' ? 'Endapan & Catatan Siswa' : 'Reaksi / Penjelasan'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {EXPERIMENT_1_TUBES.map((tube) => {
                      const tested = Boolean(exp1Tested[tube.id])
                      const st = TUBE_VISUAL_STATES[tube.visualState]
                      const note = exp1StudentNotes[tube.id]
                      const shiftMatches = note?.shiftDirection === tube.shiftDirection
                      return (
                        <tr
                          key={tube.id}
                          onClick={() => {
                            if (exp1ObsMode === 'auto') {
                              playPop(1.0)
                              setExp1SelectedId(tube.id)
                            }
                          }}
                          className={`transition ${
                            exp1SelectedId === tube.id ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                          } ${exp1ObsMode === 'auto' ? 'cursor-pointer' : ''}`}
                        >
                          <td className="px-3 py-2.5 font-mono font-black text-slate-900">
                            {tube.shortLabel}
                          </td>
                          <td className="px-3 py-2.5 font-semibold text-slate-700">
                            {tube.treatment}
                          </td>
                          <td className="px-3 py-2.5">
                            {exp1ObsMode === 'student' ? (
                              <input
                                type="text"
                                value={note?.observedColor ?? ''}
                                onChange={(e) =>
                                  updateExp1Note(tube.id, { observedColor: e.target.value })
                                }
                                placeholder="Misal: Merah lebih pekat"
                                aria-label={`Warna pengamatan ${tube.label}`}
                                className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs focus:border-indigo-400 focus:outline-none"
                              />
                            ) : tested ? (
                              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                                <span
                                  className="size-3 shrink-0 rounded-full border border-black/15"
                                  style={{ backgroundColor: st.liquidTop }}
                                />
                                {tube.observedColor}
                              </span>
                            ) : (
                              <span className="italic text-slate-400">Belum diuji</span>
                            )}
                          </td>
                          <td className="px-3 py-2.5">
                            {exp1ObsMode === 'student' ? (
                              <div className="flex items-center gap-1.5">
                                <select
                                  value={note?.shiftDirection ?? ''}
                                  onChange={(e) =>
                                    updateExp1Note(tube.id, {
                                      shiftDirection: e.target.value as '' | ShiftDirection,
                                    })
                                  }
                                  aria-label={`Arah pergeseran ${tube.label}`}
                                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold focus:border-indigo-400 focus:outline-none"
                                >
                                  <option value="">Pilih arah...</option>
                                  <option value="Setimbang awal">Setimbang awal</option>
                                  <option value="Kanan">Kanan (FeSCN²⁺ ↑)</option>
                                  <option value="Kiri">Kiri (FeSCN²⁺ ↓)</option>
                                </select>
                                {exp1StudentChecked && note?.shiftDirection && (
                                  shiftMatches ? (
                                    <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
                                  ) : (
                                    <span className="text-[10px] font-extrabold text-rose-600">
                                      Kunci: {tube.shiftDirection}
                                    </span>
                                  )
                                )}
                              </div>
                            ) : tested ? (
                              <ShiftBadge direction={tube.shiftDirection} />
                            ) : (
                              <span className="text-slate-300">—</span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">
                            {exp1ObsMode === 'student' ? (
                              <select
                                value={note?.precipitate ?? 'Tidak ada'}
                                onChange={(e) =>
                                  updateExp1Note(tube.id, {
                                    precipitate: e.target.value as StudentObservationNote['precipitate'],
                                  })
                                }
                                aria-label={`Endapan ${tube.label}`}
                                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs focus:border-indigo-400 focus:outline-none"
                              >
                                <option value="Tidak ada">Tidak ada endapan</option>
                                <option value="Endapan putih">Endapan putih (AgSCN↓/AgCl↓)</option>
                                <option value="Endapan cokelat kemerahan">
                                  Endapan cokelat kemerahan Fe(OH)₃↓
                                </option>
                              </select>
                            ) : tested ? (
                              tube.reactionSummary
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ===================== TAB 3: PERCOBAAN 2 (5 TABUNG + VOLUME) ===================== */}
        {activeTab === 'exp2' && (
          <div className="space-y-6">
            {/* Hero 360° Interactive 3D KimyLab Laboratory Room */}
            <EquilibriumLab3D
              experiment="exp2"
              selectedTubeId={exp2SelectedId}
              testedMap={exp2Tested}
              nh3PrecipitateVisible={nh3PrecipitateVisible}
              joveFollowUp={joveFollowUp}
              tube4Crystal={tube4Crystal}
              onSelectTube={(id) => setExp2SelectedId(id as Experiment2Tube['id'])}
              onTestTube={(id) => triggerExp2Test(id as Experiment2Tube['id'])}
              onTestAll={() => {
                const all: Record<string, boolean> = {}
                for (const t of EXPERIMENT_2_TUBES) all[t.id] = true
                setExp2Tested(all)
              }}
              onResetAll={() => {
                setExp2Tested({ '1': true })
                setExp2SelectedId('1')
                setTopViewCompare(false)
              }}
              onOpenSafetyTab={() => switchTab('safety')}
            />

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left 7 cols: 5-Tube Rack + Top-Down Optical Comparison */}
              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] font-bold text-indigo-600 uppercase">
                      Percobaan 2 · Konsentrasi & Volume
                    </p>
                    <h2 className="font-(--rounded) text-xl font-black text-slate-900">
                      Pergeseran Kesetimbangan (5 Tabung)
                    </h2>
                    <p className="mt-1 text-xs text-slate-600">
                      Larutan awal: <strong>50 mL akuades + 3 tetes KSCN 1 M + 3 tetes FeCl₃ 1 M</strong>,
                      diaduk sampai warna tetap, lalu dibagi sama banyak ke <strong>5 tabung</strong>.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playPop(1.08)
                        setShowExp2Micro((v) => !v)
                      }}
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                        showExp2Micro
                          ? 'border-cyan-400 bg-indigo-950 text-cyan-200'
                          : 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                      }`}
                    >
                      <Atom size={13} /> {showExp2Micro ? 'Tutup Ion Mikroskopis' : 'Lihat Ion Mikroskopis'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSuccess()
                        const all: Record<string, boolean> = {}
                        for (const t of EXPERIMENT_2_TUBES) all[t.id] = true
                        setExp2Tested(all)
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-indigo-700"
                    >
                      <Sparkles size={13} /> Uji Semua
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playPop(0.85)
                        setExp2Tested({ '1': true })
                        setExp2SelectedId('1')
                        setTopViewCompare(false)
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
                    >
                      <RotateCcw size={13} /> Reset
                    </button>
                  </div>
                </div>

                {showExp2Micro && (
                  <div className="mt-4">
                    <MicroscopicIonVisualizer
                      tubeLabel={`${activeExp2Tube.label} (${activeExp2Tube.treatment})`}
                      visualState={activeExp2Sim.visualState}
                      shiftDirection={activeExp2Sim.shiftDirection}
                      fillPercent={activeExp2Sim.volumeFillPercent}
                      tested={Boolean(exp2Tested[activeExp2Tube.id])}
                    />
                  </div>
                )}

                {/* 5-Tube Interactive Rack */}
                <div className="mt-5 rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50 via-white to-slate-100/90 p-3.5">
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                    {EXPERIMENT_2_TUBES.map((tube) => {
                      const isTested = Boolean(exp2Tested[tube.id])
                      const sim = isTested
                        ? simulateExperiment2Tube(tube.id, { tube4Crystal })
                        : simulateExperiment2Tube('1')
                      return (
                        <TestTubeVisual
                          key={tube.id}
                          id={`exp2-${tube.id}`}
                          shortLabel={`Tabung ${tube.shortLabel}`}
                          state={sim.visualState}
                          fillPercent={sim.volumeFillPercent}
                          selected={exp2SelectedId === tube.id}
                          tested={isTested}
                          isControl={tube.isControl}
                          justDropped={exp2DropAnim === tube.id}
                          onClick={() => {
                            playPop(1.04)
                            setExp2SelectedId(tube.id)
                          }}
                        />
                      )
                    })}
                  </div>
                  <div className="mt-3 h-2.5 rounded-full bg-gradient-to-r from-slate-300 via-slate-200 to-slate-300 shadow-inner" />

                  {/* Top-Down Optical Comparison Feature (Procedure Step f) */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-200 bg-sky-50/75 p-3">
                    <div className="text-xs text-sky-950">
                      <strong>Langkah 5 (Modul):</strong> Bandingkan warna Tabung 5 (+ 5 mL
                      akuades) dengan Tabung 1 <strong>dilihat dari atas</strong>.
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        playPop(1.1)
                        setExp2Tested((prev) => ({ ...prev, '5': true }))
                        setTopViewCompare((v) => !v)
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                        topViewCompare
                          ? 'bg-sky-700 text-white'
                          : 'bg-white text-sky-800 ring-1 ring-sky-300 hover:bg-sky-100'
                      }`}
                    >
                      <Eye size={14} /> {topViewCompare ? 'Tutup Tampak Atas' : 'Lihat dari Atas'}
                    </button>
                  </div>

                  {topViewCompare && (
                    <div className="mt-3 grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-white p-4">
                      <div className="flex flex-col items-center text-center">
                        <div className="grid size-24 place-items-center rounded-full border-4 border-slate-300 bg-slate-100 shadow-inner">
                          <div
                            className="size-16 rounded-full border border-white/60 shadow-inner"
                            style={{
                              backgroundColor: TUBE_VISUAL_STATES['state-1'].topViewColor,
                            }}
                          />
                        </div>
                        <p className="mt-2 text-xs font-black text-slate-900">
                          Tabung 1 (Pembanding)
                        </p>
                        <p className="text-[11px] text-slate-500">Oranye kemerahan (volume awal)</p>
                      </div>
                      <div className="flex flex-col items-center text-center">
                        <div className="grid size-24 place-items-center rounded-full border-4 border-sky-400 bg-slate-100 shadow-inner">
                          <div
                            className="size-16 rounded-full border border-white/60 shadow-inner"
                            style={{
                              backgroundColor: TUBE_VISUAL_STATES['state-3'].topViewColor,
                            }}
                          />
                        </div>
                        <p className="mt-2 text-xs font-black text-slate-900">
                          Tabung 5 (+ 5 mL akuades)
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Tetap lebih pucat → Q naik di atas K, geser ke kiri (2 ion vs 1 ion)
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Alat & Bahan Percobaan 2 (Corrected with units mL) */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs">
                    <p className="font-extrabold text-slate-900">Alat (Terkoreksi)</p>
                    <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-slate-600">
                      <li>Tabung reaksi sedang (7 buah) & Rak tabung (1 buah)</li>
                      <li>Pipet tetes (2 buah) & Pengaduk</li>
                      <li>Gelas kimia 150 mL (2 buah) & Silinder ukur 100 mL (1 buah)</li>
                    </ul>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs">
                    <p className="font-extrabold text-slate-900">Bahan (Terkoreksi)</p>
                    <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-slate-600">
                      <li>Larutan FeCl₃ 1 M (5 mL) & Larutan KSCN 1 M (5 mL)</li>
                      <li>Kristal Na₂HPO₄ (3 butir, asumsi modul terkoreksi)</li>
                      <li>Akuades (200 mL; 50 mL untuk larutan awal)</li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Right 5 cols: Active Tube Control for Percobaan 2 */}
              <section className="flex flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 sm:p-6">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-600">
                      {activeExp2Tube.label}
                    </span>
                    <h3 className="mt-1.5 font-(--rounded) text-lg font-black text-slate-900">
                      {activeExp2Tube.treatment}
                    </h3>
                  </div>
                  {exp2Tested[activeExp2Tube.id] && (
                    <ShiftBadge direction={activeExp2Sim.shiftDirection} />
                  )}
                </div>

                <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5">
                  <p className="text-[11px] font-bold text-slate-500 uppercase">Arti Perlakuan</p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-700">
                    {activeExp2Tube.meaningOfTreatment}
                  </p>
                  <button
                    type="button"
                    onClick={() => triggerExp2Test(activeExp2Tube.id)}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
                  >
                    <Beaker size={16} />
                    {exp2Tested[activeExp2Tube.id]
                      ? `Ulangi: ${activeExp2Tube.actionButtonLabel}`
                      : activeExp2Tube.actionButtonLabel}
                  </button>

                  {/* Crystal Assumption Toggle on Tube 4 (PDF 2 p. 2 note) */}
                  {activeExp2Tube.id === '4' && (
                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/80 p-3">
                      <p className="text-[11px] font-extrabold text-amber-950">
                        Catatan Jenis Kristal Tabung 4 (Modul asli tidak menyebutkan):
                      </p>
                      <div className="mt-2 grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            playBubble()
                            setTube4Crystal('na2hpo4')
                            setExp2Tested((p) => ({ ...p, '4': true }))
                          }}
                          className={`rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold transition ${
                            tube4Crystal === 'na2hpo4'
                              ? 'bg-amber-700 text-white'
                              : 'bg-white text-slate-700 ring-1 ring-amber-300'
                          }`}
                        >
                          Na₂HPO₄ (Asumsi Utama)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playBubble()
                            setTube4Crystal('kscn')
                            setExp2Tested((p) => ({ ...p, '4': true }))
                          }}
                          className={`rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold transition ${
                            tube4Crystal === 'kscn'
                              ? 'bg-rose-700 text-white'
                              : 'bg-white text-slate-700 ring-1 ring-rose-300'
                          }`}
                        >
                          Jika Kristal KSCN
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Comparison with Tube 1 */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
                    <p className="text-[10px] font-extrabold text-slate-500 uppercase">
                      Pembanding (Tabung 1)
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <span
                        className="size-6 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: TUBE_VISUAL_STATES['state-1'].liquidTop }}
                      />
                      <span className="text-xs font-bold text-slate-800">Oranye kemerahan</span>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-3">
                    <p className="text-[10px] font-extrabold text-indigo-600 uppercase">
                      Dibanding Tabung 1
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <span
                        className="size-6 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: activeExp2Sim.visualState.liquidTop }}
                      />
                      <span className="text-xs font-bold text-slate-900">
                        {exp2Tested[activeExp2Tube.id]
                          ? activeExp2Sim.observedColor
                          : 'Belum diuji'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Reaction Quotient Q Explanation Box */}
                <div className="mt-4 flex-1 space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <span className="text-[11px] font-extrabold text-indigo-700 uppercase">
                    Kesimpulan & Pembahasan ({activeExp2Sim.visualState.code})
                  </span>
                  <p className="text-sm font-extrabold text-slate-900">
                    {activeExp2Sim.conclusion}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {activeExp2Sim.isVariantNote
                      ? activeExp2Sim.conclusion
                      : activeExp2Tube.detailedExplanation}
                  </p>
                </div>
              </section>
            </div>

            {/* Observation Table Percobaan 2: Auto Module Key + Student Mandiri Mode */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-(--rounded) text-lg font-black text-slate-900">
                    Tabel Hasil Pengamatan — Percobaan 2
                  </h3>
                  <p className="text-xs text-slate-500">
                    {exp2ObsMode === 'student'
                      ? 'Mode Catat Mandiri: catat perbandingan warna terhadap Tabung 1 & arah pergeseranmu sendiri.'
                      : 'Terisi otomatis sesuai modul hasil praktikum saat kamu menguji setiap tabung.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-extrabold">
                    <button
                      type="button"
                      onClick={() => {
                        playPop(1.04)
                        setExp2ObsMode('auto')
                      }}
                      className={`rounded-lg px-2.5 py-1 transition ${
                        exp2ObsMode === 'auto' ? 'bg-white text-indigo-800 shadow-2xs' : 'text-slate-600'
                      }`}
                    >
                      Kunci Modul
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playPop(1.04)
                        setExp2ObsMode('student')
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                        exp2ObsMode === 'student'
                          ? 'bg-indigo-700 text-white shadow-2xs'
                          : 'text-slate-600'
                      }`}
                    >
                      <ClipboardEdit size={12} /> Catat Mandiri
                    </button>
                  </div>
                  {exp2ObsMode === 'student' && (
                    <button
                      type="button"
                      onClick={() => {
                        playSuccess()
                        setExp2StudentChecked((v) => !v)
                      }}
                      className="rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                    >
                      {exp2StudentChecked ? 'Sembunyikan Cek' : 'Cek Catatan Saya'}
                    </button>
                  )}
                </div>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold text-slate-600 uppercase">
                      <th className="rounded-tl-xl px-3 py-2.5">Tabung</th>
                      <th className="px-3 py-2.5">Perlakuan</th>
                      <th className="px-3 py-2.5">Warna Dibanding Tabung 1</th>
                      <th className="px-3 py-2.5">Arah Geser</th>
                      <th className="rounded-tr-xl px-3 py-2.5">
                        {exp2ObsMode === 'student' ? 'Catatan Siswa' : 'Kesimpulan'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {EXPERIMENT_2_TUBES.map((tube) => {
                      const tested = Boolean(exp2Tested[tube.id])
                      const sim = simulateExperiment2Tube(tube.id, { tube4Crystal })
                      const note = exp2StudentNotes[tube.id]
                      const shiftMatches = note?.shiftDirection === sim.shiftDirection
                      return (
                        <tr
                          key={tube.id}
                          onClick={() => {
                            if (exp2ObsMode === 'auto') {
                              playPop(1.0)
                              setExp2SelectedId(tube.id)
                            }
                          }}
                          className={`transition ${
                            exp2SelectedId === tube.id ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                          } ${exp2ObsMode === 'auto' ? 'cursor-pointer' : ''}`}
                        >
                          <td className="px-3 py-2.5 font-mono font-black text-slate-900">
                            {tube.shortLabel}
                          </td>
                          <td className="px-3 py-2.5 font-semibold text-slate-700">
                            {tube.id === '4' && tube4Crystal === 'kscn'
                              ? '+ 2 butir kristal KSCN (uji alternatif)'
                              : tube.treatment}
                          </td>
                          <td className="px-3 py-2.5">
                            {exp2ObsMode === 'student' ? (
                              <input
                                type="text"
                                value={note?.observedColor ?? ''}
                                onChange={(e) =>
                                  updateExp2Note(tube.id, { observedColor: e.target.value })
                                }
                                placeholder="Misal: Lebih merah / lebih pucat"
                                aria-label={`Warna pengamatan ${tube.label}`}
                                className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs focus:border-indigo-400 focus:outline-none"
                              />
                            ) : tested ? (
                              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                                <span
                                  className="size-3 shrink-0 rounded-full border border-black/15"
                                  style={{ backgroundColor: sim.visualState.liquidTop }}
                                />
                                {sim.observedColor}
                              </span>
                            ) : (
                              <span className="italic text-slate-400">Belum diuji</span>
                            )}
                          </td>
                          <td className="px-3 py-2.5">
                            {exp2ObsMode === 'student' ? (
                              <div className="flex items-center gap-1.5">
                                <select
                                  value={note?.shiftDirection ?? ''}
                                  onChange={(e) =>
                                    updateExp2Note(tube.id, {
                                      shiftDirection: e.target.value as '' | ShiftDirection,
                                    })
                                  }
                                  aria-label={`Arah pergeseran ${tube.label}`}
                                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold focus:border-indigo-400 focus:outline-none"
                                >
                                  <option value="">Pilih arah...</option>
                                  <option value="Setimbang awal">Setimbang awal</option>
                                  <option value="Kanan">Kanan (FeSCN²⁺ ↑)</option>
                                  <option value="Kiri">Kiri (FeSCN²⁺ ↓)</option>
                                </select>
                                {exp2StudentChecked && note?.shiftDirection && (
                                  shiftMatches ? (
                                    <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
                                  ) : (
                                    <span className="text-[10px] font-extrabold text-rose-600">
                                      Kunci: {sim.shiftDirection}
                                    </span>
                                  )
                                )}
                              </div>
                            ) : tested ? (
                              <ShiftBadge direction={sim.shiftDirection} />
                            ) : (
                              <span className="text-slate-300">—</span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">
                            {exp2ObsMode === 'student' ? (
                              <input
                                type="text"
                                value={note?.note ?? ''}
                                onChange={(e) => updateExp2Note(tube.id, { note: e.target.value })}
                                placeholder="Alasan singkat..."
                                aria-label={`Catatan ${tube.label}`}
                                className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs focus:border-indigo-400 focus:outline-none"
                              />
                            ) : tested ? (
                              sim.conclusion
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ===================== TAB 4: TEORI, KOREKSI, KUIS & LAPORAN ===================== */}
        {activeTab === 'theory' && (
          <div className="space-y-6">
            {/* 1. Asas Le Chatelier Table (7 Rows) + Key Notes */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] font-bold text-indigo-600 uppercase">
                    Bagian 3 · Dasar Teori
                  </p>
                  <h2 className="font-(--rounded) text-xl font-black text-slate-900">
                    Asas Le Châtelier (1888) & Faktor Pergeseran Kesetimbangan
                  </h2>
                  <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600">
                    Henri-Louis Le Châtelier (1888) menyatakan bahwa perubahan suhu, tekanan, atau
                    konsentrasi pada sistem setimbang akan dilawan oleh perubahan komposisi
                    kesetimbangan. Sistem tidak menghilangkan gangguan, hanya mengurangi pengaruhnya.
                  </p>
                </div>
                <span className="rounded-2xl bg-indigo-50 px-3 py-2 font-mono text-xs font-extrabold text-indigo-800">
                  Hanya perubahan SUHU yang mengubah nilai K
                </span>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold text-slate-600 uppercase">
                      <th className="rounded-tl-xl px-3 py-2.5">Faktor</th>
                      <th className="px-3 py-2.5">Gangguan</th>
                      <th className="px-3 py-2.5">Arah Pergeseran</th>
                      <th className="rounded-tr-xl px-3 py-2.5">Pengaruh pada Nilai K</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {LE_CHATELIER_FACTORS.map((row, idx) => (
                      <tr key={`lc-${idx}`} className="hover:bg-slate-50/80">
                        <td className="px-3 py-2.5 font-extrabold text-slate-900">{row.factor}</td>
                        <td className="px-3 py-2.5 font-semibold text-slate-700">
                          {row.disturbance}
                        </td>
                        <td className="px-3 py-2.5 text-slate-700">{row.shiftDirection}</td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                              row.effectOnK === 'Berubah'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {row.effectOnK}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs">
                  <p className="flex items-center gap-1.5 font-extrabold text-amber-950">
                    <AlertTriangle size={14} /> Mengapa tekanan tidak berpengaruh di percobaan ini?
                  </p>
                  <p className="mt-1 leading-relaxed text-amber-950/90">
                    Tekanan hanya menggeser kesetimbangan yang melibatkan gas. Ion Fe³⁺, SCN⁻, dan
                    FeSCN²⁺ semuanya berada dalam larutan (aq), jadi istilah “penambahan tekanan” di
                    modul asli sebaiknya diganti “penambahan reagen” atau “gangguan”.
                  </p>
                </div>
                <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5 text-xs">
                  <p className="flex items-center gap-1.5 font-extrabold text-rose-950">
                    <Info size={14} /> Warna sebagai indikator konsentrasi
                  </p>
                  <p className="mt-1 leading-relaxed text-rose-950/90">
                    Intensitas warna merah berbanding lurus dengan jumlah kompleks FeSCN²⁺ dalam
                    larutan. Warna makin pekat berarti FeSCN²⁺ bertambah (geser ke kanan); warna
                    memudar berarti FeSCN²⁺ berkurang (geser ke kiri).
                  </p>
                </div>
              </div>
              {/* Interactive Microscopic Ion Playground inside Theory Section (PDF §7) */}
              <div className="mt-5">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-slate-800">
                    Simulasi Partikel Mikroskopis (Klik gangguan untuk melihat perilaku ion):
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'init', label: 'Setimbang Awal' },
                        { id: 'right', label: '+FeCl₃ / KSCN (Kanan)' },
                        { id: 'left', label: '+AgNO₃ / Na₂HPO₄ (Kiri)' },
                        { id: 'heat', label: 'Dipanaskan' },
                        { id: 'ice', label: 'Didinginkan Es' },
                        { id: 'dilute', label: 'Diencerkan (+5 mL)' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          playPop(1.05)
                          setTheoryMicroPreset(opt.id)
                        }}
                        className={`rounded-xl px-2.5 py-1 text-[11px] font-extrabold transition ${
                          theoryMicroPreset === opt.id
                            ? 'bg-indigo-950 text-cyan-200'
                            : 'bg-slate-100 text-slate-700 hover:bg-indigo-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <MicroscopicIonVisualizer
                  tubeLabel={
                    theoryMicroPreset === 'init'
                      ? 'Kesetimbangan Awal (State 1)'
                      : theoryMicroPreset === 'right'
                        ? 'Penambahan Reaktan → Geser Kanan'
                        : theoryMicroPreset === 'left'
                          ? 'Pengendapan / Pengikatan Ion → Geser Kiri'
                          : theoryMicroPreset === 'heat'
                            ? 'Pemanasan → Geser Kiri (Endoterm)'
                            : theoryMicroPreset === 'ice'
                              ? 'Pendinginan Es → Geser Kanan (Eksoterm)'
                              : 'Pengenceran +5 mL H₂O → Geser Kiri'
                  }
                  visualState={
                    theoryMicroPreset === 'right' || theoryMicroPreset === 'ice'
                      ? TUBE_VISUAL_STATES['state-2']
                      : theoryMicroPreset === 'left'
                        ? TUBE_VISUAL_STATES['state-4']
                        : theoryMicroPreset === 'heat'
                          ? TUBE_VISUAL_STATES['state-3-orange']
                          : theoryMicroPreset === 'dilute'
                            ? TUBE_VISUAL_STATES['state-3']
                            : TUBE_VISUAL_STATES['state-1']
                  }
                  shiftDirection={
                    theoryMicroPreset === 'init'
                      ? 'Setimbang awal'
                      : theoryMicroPreset === 'right' || theoryMicroPreset === 'ice'
                        ? 'Kanan'
                        : 'Kiri'
                  }
                  thermal={
                    theoryMicroPreset === 'heat'
                      ? 'heat'
                      : theoryMicroPreset === 'ice'
                        ? 'ice'
                        : 'ambient'
                  }
                  fillPercent={theoryMicroPreset === 'dilute' ? 82 : 52}
                  tested
                />
              </div>
            </section>

            {/* 2. Complete Evaluation Quiz: 10 PG + 5 Benar/Salah + 5 Uraian Singkat (PDF §14) */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] font-bold text-indigo-600 uppercase">
                    Evaluasi Lengkap · 10 Pilihan Ganda + 5 Benar/Salah + 5 Uraian Singkat
                  </p>
                  <h2 className="font-(--rounded) text-xl font-black text-slate-900">
                    Kuis Pemahaman &amp; Kunci Jawaban Modul
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playPop(1.05)
                      setShowOfficialAnswers((v) => !v)
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100"
                  >
                    <BookOpen size={14} />
                    {showOfficialAnswers ? 'Sembunyikan Kunci Modul' : 'Lihat Kunci Jawaban Modul'}
                  </button>
                  {quizSubmitted && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800">
                      <Award size={14} /> Skor Objektif: {fullQuizEval.objectiveCorrect}/
                      {fullQuizEval.objectiveTotal} ({fullQuizEval.objectivePercentage}%)
                    </span>
                  )}
                </div>
              </div>

              {/* A. 10 Pilihan Ganda */}
              <div className="mt-5">
                <h3 className="font-mono text-xs font-black tracking-wide text-indigo-700 uppercase">
                  Bagian A · 10 Soal Pilihan Ganda ({Object.keys(quizAnswers).length}/
                  {EQUILIBRIUM_QUIZ_QUESTIONS.length} terjawab)
                </h3>
                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  {EQUILIBRIUM_QUIZ_QUESTIONS.map((q, qIdx) => {
                    const chosen = quizAnswers[q.id]
                    const isCorrect = fullQuizEval.mcResults[q.id]
                    return (
                      <article
                        key={q.id}
                        className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-bold text-indigo-600 uppercase">
                            PG {qIdx + 1} · {q.sourceTag}
                          </span>
                          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-500 ring-1 ring-slate-200">
                            {q.topic}
                          </span>
                        </div>
                        <h4 className="mt-1.5 text-sm font-extrabold text-slate-900">{q.prompt}</h4>

                        <div className="mt-3 space-y-2">
                          {q.options.map((opt) => {
                            const selected = chosen === opt.id
                            const showRight =
                              (quizSubmitted || showOfficialAnswers) &&
                              opt.id === q.correctOptionId
                            const showWrong =
                              quizSubmitted && selected && opt.id !== q.correctOptionId
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => {
                                  playPop(1.05)
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                                }}
                                className={`flex w-full items-start gap-2 rounded-xl border p-2.5 text-left text-xs transition ${
                                  showRight
                                    ? 'border-emerald-400 bg-emerald-50 font-bold text-emerald-950'
                                    : showWrong
                                      ? 'border-rose-400 bg-rose-50 text-rose-950'
                                      : selected
                                        ? 'border-indigo-400 bg-indigo-50 font-bold text-indigo-950'
                                        : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                                }`}
                              >
                                <span className="mt-0.5 font-mono font-black uppercase">
                                  {opt.id}.
                                </span>
                                <span className="flex-1 leading-relaxed">{opt.text}</span>
                                {showRight && (
                                  <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
                                )}
                                {showWrong && (
                                  <XCircle size={15} className="shrink-0 text-rose-600" />
                                )}
                              </button>
                            )
                          })}
                        </div>

                        {(quizSubmitted || showOfficialAnswers) && (
                          <div
                            className={`mt-3 rounded-xl border p-2.5 text-xs ${
                              !quizSubmitted || isCorrect
                                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                                : 'border-amber-200 bg-amber-50/70 text-amber-950'
                            }`}
                          >
                            <strong>Jawaban resmi modul:</strong> {q.officialAnswer}
                          </div>
                        )}
                      </article>
                    )
                  })}
                </div>
              </div>

              {/* B. 5 Soal Benar / Salah */}
              <div className="mt-7 border-t border-slate-200 pt-5">
                <h3 className="font-mono text-xs font-black tracking-wide text-cyan-700 uppercase">
                  Bagian B · 5 Soal Benar / Salah ({Object.keys(tfAnswers).length}/
                  {TRUE_FALSE_QUESTIONS.length} terjawab)
                </h3>
                <div className="mt-3 space-y-2.5">
                  {TRUE_FALSE_QUESTIONS.map((tf, idx) => {
                    const chosen = tfAnswers[tf.id]
                    const isRight = fullQuizEval.tfResults[tf.id]
                    return (
                      <div
                        key={tf.id}
                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5"
                      >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <div className="min-w-0 flex-1">
                            <span className="font-mono text-[10px] font-bold text-cyan-700 uppercase">
                              B/S {idx + 1} · {tf.topic}
                            </span>
                            <p className="mt-0.5 text-xs font-extrabold text-slate-900">
                              {tf.statement}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            {[true, false].map((val) => {
                              const selected = chosen === val
                              const showCorrect =
                                (quizSubmitted || showOfficialAnswers) && tf.isTrue === val
                              const showWrong = quizSubmitted && selected && tf.isTrue !== val
                              return (
                                <button
                                  key={String(val)}
                                  type="button"
                                  onClick={() => {
                                    playPop(1.06)
                                    setTfAnswers((prev) => ({ ...prev, [tf.id]: val }))
                                  }}
                                  className={`rounded-xl border px-3.5 py-1.5 text-xs font-extrabold transition ${
                                    showCorrect
                                      ? 'border-emerald-500 bg-emerald-600 text-white'
                                      : showWrong
                                        ? 'border-rose-400 bg-rose-100 text-rose-800'
                                        : selected
                                          ? 'border-indigo-500 bg-indigo-600 text-white'
                                          : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                                  }`}
                                >
                                  {val ? 'Benar' : 'Salah'}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                        {(quizSubmitted || showOfficialAnswers) && (
                          <p
                            className={`mt-2 rounded-xl px-3 py-1.5 text-xs ${
                              !quizSubmitted || isRight
                                ? 'bg-emerald-50 text-emerald-900'
                                : 'bg-amber-50 text-amber-950'
                            }`}
                          >
                            {tf.explanation}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* C. 5 Soal Uraian Singkat */}
              <div className="mt-7 border-t border-slate-200 pt-5">
                <h3 className="font-mono text-xs font-black tracking-wide text-purple-700 uppercase">
                  Bagian C · 5 Soal Uraian Singkat ({fullQuizEval.essayAnsweredCount}/
                  {SHORT_ESSAY_QUESTIONS.length} diisi)
                </h3>
                <div className="mt-3 grid gap-3.5 md:grid-cols-2">
                  {SHORT_ESSAY_QUESTIONS.map((es, idx) => {
                    const hits = fullQuizEval.essayKeywordHits[es.id] ?? 0
                    return (
                      <div
                        key={es.id}
                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-bold text-purple-700 uppercase">
                            Uraian {idx + 1} · {es.topic}
                          </span>
                          {(quizSubmitted || showOfficialAnswers) && (
                            <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-extrabold text-purple-800">
                              Kata kunci: {hits}/{es.keywords.length}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs font-extrabold text-slate-900">{es.prompt}</p>
                        <textarea
                          value={essayAnswers[es.id] ?? ''}
                          onChange={(e) =>
                            setEssayAnswers((prev) => ({ ...prev, [es.id]: e.target.value }))
                          }
                          rows={3}
                          placeholder="Tuliskan penjelasanmu secara singkat dan jelas..."
                          aria-label={`Jawaban uraian ${idx + 1}`}
                          className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-800 focus:border-indigo-400 focus:outline-none"
                        />
                        {(quizSubmitted || showOfficialAnswers) && (
                          <div className="mt-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-2.5 text-[11px] leading-relaxed text-indigo-950">
                            <strong>Pedoman Jawaban:</strong> {es.sampleRubric}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Automated Score + Personalized Topic Recommendations */}
              {quizSubmitted && (
                <div className="mt-5 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-cyan-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-black text-slate-900">
                      Hasil Evaluasi: {fullQuizEval.objectiveCorrect}/{fullQuizEval.objectiveTotal}{' '}
                      ({fullQuizEval.objectivePercentage}%) · PG {fullQuizEval.mcCorrect}/
                      {fullQuizEval.mcTotal} · B/S {fullQuizEval.tfCorrect}/{fullQuizEval.tfTotal}
                    </p>
                    <span className="rounded-full bg-indigo-600 px-3 py-0.5 text-[11px] font-extrabold text-white">
                      Uraian terisi: {fullQuizEval.essayAnsweredCount}/{fullQuizEval.essayTotal}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-extrabold text-indigo-800">Rekomendasi Materi:</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-700">
                    {fullQuizEval.recommendations.map((rec, i) => (
                      <li key={`rec-${i}`}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Objektif terjawab {Object.keys(quizAnswers).length + Object.keys(tfAnswers).length}{' '}
                  dari {EQUILIBRIUM_QUIZ_QUESTIONS.length + TRUE_FALSE_QUESTIONS.length} soal.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playPop(0.9)
                      setQuizAnswers({})
                      setTfAnswers({})
                      setEssayAnswers({})
                      setQuizSubmitted(false)
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Ulangi Kuis
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuizSubmitted(true)
                      if (fullQuizEval.objectivePercentage >= 80) {
                        playSuccess()
                      } else {
                        playPop(1.1)
                      }
                    }}
                    className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-extrabold text-white transition hover:bg-indigo-700 active:scale-95"
                  >
                    Periksa Semua Jawaban
                  </button>
                </div>
              </div>
            </section>

            {/* 3. 6 Koreksi dari Modul Asli (PDF 2 pp. 4–5) */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <p className="font-mono text-[11px] font-bold text-amber-700 uppercase">
                Bagian 2 · Audit Kualitas Modul
              </p>
              <h2 className="font-(--rounded) text-xl font-black text-slate-900">
                6 Koreksi dari Modul Praktikum Asli
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Modul asli memuat 6 kesalahan penulisan yang telah diperbaiki dalam Virtual Lab
                KimyLab ini:
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold text-slate-600 uppercase">
                      <th className="rounded-tl-xl px-3 py-2">No</th>
                      <th className="px-3 py-2">Bagian Modul</th>
                      <th className="px-3 py-2">Masalah di Modul Asli</th>
                      <th className="rounded-tr-xl px-3 py-2">Perbaikan di KimyLab</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {MODULE_CORRECTIONS.map((row) => (
                      <tr key={row.no}>
                        <td className="px-3 py-2.5 font-mono font-bold text-slate-500">{row.no}</td>
                        <td className="px-3 py-2.5 font-extrabold text-slate-900">{row.section}</td>
                        <td className="px-3 py-2.5 text-rose-700">{row.issue}</td>
                        <td className="px-3 py-2.5 font-semibold text-emerald-800">{row.fix}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 4. Upgraded Interactive Digital Lab Report with Visual Flowchart (PDF §15) */}
            <EquilibriumReportView
              studentName={studentName}
              studentClass={studentClass}
              exp1Tested={exp1Tested}
              exp2Tested={exp2Tested}
              exp1Notes={exp1StudentNotes}
              exp2Notes={exp2StudentNotes}
              nh3PrecipitateVisible={nh3PrecipitateVisible}
              tube4Crystal={tube4Crystal}
              quizEval={fullQuizEval}
              quizSubmitted={quizSubmitted}
              analysisText={reportAnalysis}
              discussionText={reportDiscussion}
              conclusionText={reportConclusion}
              onChangeAnalysis={setReportAnalysis}
              onChangeDiscussion={setReportDiscussion}
              onChangeConclusion={setReportConclusion}
            />

            {/* 5. Original PDF Downloads */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs print:hidden sm:p-6">
              <p className="font-mono text-[11px] font-bold text-indigo-600 uppercase">
                Dokumen Modul Resmi
              </p>
              <h2 className="font-(--rounded) text-lg font-black text-slate-900">
                Unduh Modul Praktikum PDF
              </h2>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {PDF_DOWNLOADS.map((doc) => (
                  <a
                    key={doc.href}
                    href={doc.href}
                    download
                    onClick={() => playPop(1.05)}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-extrabold text-slate-800 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-900"
                  >
                    <span className="inline-flex items-center gap-2">
                      <FileText size={15} className="text-indigo-600" />
                      {doc.label}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-indigo-700 shadow-2xs">
                      <Download size={11} /> {doc.badge}
                    </span>
                  </a>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  )
}
