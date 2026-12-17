import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Clock3,
  Crown,
  FlaskConical,
  LogIn,
  UserRoundPlus,
} from 'lucide-react'
import { grades, isGrade, type Grade } from '@/lib/student-options'
import { demoSchool, demoToken, type Trial } from './pitch-data'
import LabIllustration from './LabIllustration'
import AccessForm from './AccessForm'
import s from './pitch.module.css'

type TrialFields = Pick<Trial, 'userName' | 'userEmail' | 'userGrade' | 'userSchool'>
export const cta = `button primary justify-center ${s.cta}`
export const pill =
  'inline-flex items-center gap-1.5 rounded-full border border-(--pitch-rim) bg-(--accent-soft) px-3 py-1.5 text-xs font-extrabold text-(--cyan)'
export const surface = `${s.glass} rounded-[1.65rem]`

export function SchoolForm({
  onSchool,
  initialName = '',
}: {
  onSchool: (school: string, studentName: string) => void
  initialName?: string
}) {
  const [studentName, setStudentName] = useState(initialName)
  const [school, setSchool] = useState('')
  const [token, setToken] = useState('')
  const [error, setError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (studentName.trim().length < 2) {
      setError('Masukkan nama siswa dengan minimal dua karakter.')
      return
    }
    if (school.trim().length < 2 || !/^KIMY-[A-Z0-9-]+$/.test(token.trim())) {
      setError('Masukkan nama sekolah dan token demo dengan awalan KIMY-.')
      return
    }
    onSchool(school.trim(), studentName.trim())
  }
  return (
    <form className="grid gap-3 text-sm" onSubmit={submit}>
      <label className="font-bold">
        Nama Siswa
        <input
          className={s.field}
          value={studentName}
          onChange={(e) => {
            setStudentName(e.target.value)
            setError('')
          }}
          autoComplete="name"
          required
          minLength={2}
          maxLength={80}
          placeholder="Masukkan nama siswa"
        />
      </label>
      <label className="font-bold">
        Nama Sekolah
        <input
          className={s.field}
          value={school}
          onChange={(e) => {
            setSchool(e.target.value)
            setError('')
          }}
          required
          minLength={2}
          maxLength={120}
          placeholder={`Contoh: ${demoSchool}`}
        />
      </label>
      <label className="font-bold">
        Token Sekolah
        <input
          className={`${s.field} font-mono uppercase`}
          value={token}
          onChange={(e) => {
            setToken(e.target.value.toUpperCase())
            setError('')
          }}
          required
          maxLength={100}
          autoComplete="off"
          spellCheck={false}
          placeholder={`Contoh: ${demoToken}`}
        />
      </label>
      {error && (
        <p
          role="alert"
          className="text-sm font-bold text-red-700 in-data-[theme=dark]:text-red-300"
        >
          {error}
        </p>
      )}
      <button className={cta} type="submit">
        Masuk dengan Token Sekolah <ArrowRight size={16} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="text-xs font-extrabold text-(--cyan) hover:underline"
        onClick={() => {
          if (!studentName.trim()) setStudentName('Siswa Demo')
          setSchool(demoSchool)
          setToken(demoToken)
          setError('')
        }}
      >
        Isi Demo Token Sekolah ({demoSchool} · {demoToken})
      </button>
    </form>
  )
}

function TrialForm({ onTrial }: { onTrial: (profile: TrialFields) => void }) {
  const [grade, setGrade] = useState<Grade | ''>('')
  const [error, setError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const userName = String(data.get('name') ?? '').trim()
    const userEmail = String(data.get('email') ?? '')
      .trim()
      .toLowerCase()
    const userSchool = String(data.get('school') ?? '').trim()
    if (!grade || userName.length < 2 || userSchool.length < 2) {
      setError('Lengkapi nama, kelas, dan asal sekolah sebelum memulai.')
      return
    }
    onTrial({ userName, userEmail, userGrade: grade, userSchool })
  }
  return (
    <form className="grid gap-3 text-sm" onSubmit={submit}>
      <label className="font-bold">
        Nama Lengkap
        <input
          className={s.field}
          name="name"
          autoComplete="name"
          required
          minLength={2}
          maxLength={80}
          placeholder="Nama sesuai identitas siswa"
        />
      </label>
      <label className="font-bold">
        Email
        <input
          className={s.field}
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          placeholder="nama@email.id"
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="min-w-0 font-bold">
          Kelas
          <select
            className={s.field}
            required
            value={grade}
            onChange={(e) => setGrade(isGrade(e.target.value) ? e.target.value : '')}
          >
            <option value="" disabled>
              Pilih kelas
            </option>
            {grades.map((g) => (
              <option key={g} value={g}>
                Kelas {g} — Gratis 1 Materi Kelas {g}
              </option>
            ))}
          </select>
        </label>
        <label className="font-bold">
          Asal Sekolah
          <input
            className={s.field}
            name="school"
            autoComplete="organization"
            required
            minLength={2}
            maxLength={120}
            placeholder={`Contoh: ${demoSchool}`}
          />
        </label>
      </div>
      {error && (
        <p role="alert" className="font-bold text-red-700 in-data-[theme=dark]:text-red-300">
          {error}
        </p>
      )}
      <button className={cta} type="submit">
        Mulai Free Trial 3 Hari <ArrowRight size={16} aria-hidden="true" />
      </button>
    </form>
  )
}

export function LoginPitch({
  onTrial,
  onSchool,
}: {
  onTrial: (p: TrialFields) => void
  onSchool: (school: string, studentName: string) => void
}) {
  const [tab, setTab] = useState<'trial' | 'school'>('trial')
  const [account, setAccount] = useState<'profile' | 'login' | null>(null)
  const accessCard = useRef<HTMLElement>(null)
  function showAccount(step: typeof account) {
    setAccount(step)
    accessCard.current?.focus({ preventScroll: true })
    accessCard.current?.scrollIntoView({ block: 'nearest' })
  }
  const tabs = [
    { id: 'trial', label: 'Free Trial', detail: 'Akses siswa', Icon: Clock3 },
    { id: 'school', label: 'PREMIUM', detail: 'Token sekolah', Icon: Crown },
  ] as const
  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const next =
      event.key === 'Home'
        ? 'trial'
        : event.key === 'End'
          ? 'school'
          : tab === 'trial'
            ? 'school'
            : 'trial'
    setTab(next)
    document.getElementById(`pitch-tab-${next}`)?.focus()
  }
  return (
    <div className="mx-auto grid max-w-6xl items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.04fr)] md:grid-rows-[auto_1fr] md:gap-x-8 lg:gap-x-14">
      <div className={`${s.hero} min-w-0 md:col-start-1 md:row-start-1 md:pt-3`}>
        <span className="eyebrow">AKUN SISWA / AKSES STUDIO</span>
        <h1 id="pitch-title" className={`${s.displayTitle} mt-3 w-fit`}>
          <span className="block">MASUK</span> <span className="block">DASHBOARD</span>
        </h1>
        <div className="mt-1 flex w-fit max-w-full items-center gap-4 sm:gap-5">
          <span className={`${s.wordmark} brand-type block w-fit`}>
            Kimy<span className={`${s.wordmarkLab} brand-lab`}>Lab</span>
          </span>
          <span className={`${s.rim} h-px w-10 sm:w-20`} aria-hidden="true" />
        </div>
      </div>
      <section
        ref={accessCard}
        tabIndex={-1}
        className={`${surface} relative min-w-0 scroll-mt-24 rounded-[1.65rem] p-4 sm:p-7 md:col-start-2 md:row-span-2 md:row-start-1`}
        aria-label={account ? 'Akun KimyLab' : 'Pilihan akses Virtual Lab'}
      >
        <div
          className={`${s.rim} pointer-events-none absolute inset-x-8 top-0 h-px`}
          aria-hidden="true"
        />
        {account && (
          <>
            <button
              type="button"
              className="mb-5 inline-flex items-center gap-1.5 rounded-lg text-xs font-extrabold text-(--cyan) hover:underline"
              onClick={() => showAccount(null)}
            >
              <ArrowLeft size={15} aria-hidden="true" /> Kembali ke pilihan akses
            </button>
            <AccessForm key={account} initialStep={account} />
          </>
        )}
        <div hidden={account !== null}>
          <p className="mb-3 font-mono text-[10px] font-bold tracking-[0.17em] text-(--muted)">
            PILIH AKSES LAB
          </p>
          <div role="tablist" aria-label="Pilihan akses" className="mb-5 grid grid-cols-2 gap-2.5">
            {tabs.map(({ id, label, detail, Icon }) => (
              <button
                key={id}
                id={`pitch-tab-${id}`}
                role="tab"
                type="button"
                aria-selected={tab === id}
                aria-controls={`pitch-panel-${id}`}
                tabIndex={tab === id ? 0 : -1}
                onKeyDown={navigate}
                onClick={() => setTab(id)}
                className={`${s.accessTab} ${id === 'trial' ? s.trialPass : s.schoolPass} flex min-h-25 min-w-0 flex-col items-stretch justify-between gap-1.5 rounded-2xl p-2.5 text-left sm:p-3.5`}
              >
                <span className="flex items-center justify-between gap-1">
                  <span className="grid size-7 place-items-center rounded-lg bg-white/45 in-data-[theme=dark]:bg-white/10">
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  {id === 'trial' ? (
                    <span className={`${s.duration} flex items-center gap-1 rounded-lg px-2 py-1`}>
                      <strong className="[font-family:var(--showcase-face)] text-base font-normal leading-none">
                        3
                      </strong>
                      <span className="font-mono text-[9px] font-bold uppercase tracking-wider">
                        Hari
                      </span>
                    </span>
                  ) : (
                    <span
                      className={`${s.schoolStamp} rounded-lg px-2 py-1 font-mono text-[9px] font-bold tracking-wider`}
                    >
                      SEKOLAH
                    </span>
                  )}
                </span>
                <span className="block min-w-0">
                  <span
                    className={`block text-[13px] leading-tight sm:text-base ${
                      id === 'school'
                        ? '[font-family:var(--showcase-face)] font-normal'
                        : 'font-extrabold'
                    }`}
                  >
                    {label}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-(--muted) sm:text-xs">
                    {detail}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <div
            role="tabpanel"
            id="pitch-panel-trial"
            aria-labelledby="pitch-tab-trial"
            hidden={tab !== 'trial'}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <h2 className="font-(--rounded) text-2xl font-black">Kelas Free Trial</h2>
              <span className="rounded-full bg-(--accent-soft) px-2.5 py-1 font-mono text-[10px] font-bold text-(--cyan)">
                1 MATERI SESUAI KELAS
              </span>
            </div>
            <TrialForm onTrial={onTrial} />
          </div>
          <div
            role="tabpanel"
            id="pitch-panel-school"
            aria-labelledby="pitch-tab-school"
            hidden={tab !== 'school'}
          >
            <span className={pill}>
              <Crown size={14} aria-hidden="true" /> Akses institusi · Mode presentasi
            </span>
            <h2 className="mt-2 mb-4 font-(--rounded) text-2xl font-black">Kelas Premium</h2>
            <SchoolForm onSchool={onSchool} />
          </div>
          <div className="mt-5 border-t border-(--pitch-rim) pt-4">
            <p className="mb-2.5 text-xs font-bold text-(--muted)">Akun KimyLab</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className={`button secondary justify-center ${s.createAccount}`}
                onClick={() => showAccount('profile')}
              >
                <UserRoundPlus size={16} aria-hidden="true" /> Buat Akun
              </button>
              <button
                type="button"
                className={`button secondary justify-center ${s.signIn}`}
                onClick={() => showAccount('login')}
              >
                <LogIn size={16} aria-hidden="true" /> Masuk
              </button>
            </div>
          </div>
        </div>
      </section>
      <figure
        className={`${surface} ${s.vignette} min-w-0 overflow-hidden p-4 sm:p-5 md:col-start-1 md:row-start-2`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.14em] text-(--cyan)">
            <FlaskConical size={16} aria-hidden="true" /> STUDIO KIMYLAB
          </span>
          <span className="rounded-full border border-(--pitch-rim) px-2 py-1 font-mono text-[10px] font-bold text-(--muted)">
            WEBXR · 3D / VR / AR
          </span>
        </div>
        <div className="mx-auto max-w-[25rem]">
          <LabIllustration />
        </div>
        <figcaption className="border-t border-(--pitch-rim) pt-3 text-center [font-family:var(--signature-face)] text-[clamp(1.35rem,2.65vw,2rem)] leading-relaxed text-(--cyan)">
          Seru Bereaksi, Aman Berkreasi.
        </figcaption>
      </figure>
    </div>
  )
}
