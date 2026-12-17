import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { ArrowRight, Clock3, Crown, FlaskConical } from 'lucide-react'
import { grades, isGrade, type Grade } from '@/lib/student-options'
import { demoSchool, demoToken, type Trial } from './pitch-data'
import LabIllustration from './LabIllustration'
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
  onExisting,
}: {
  onTrial: (p: TrialFields) => void
  onSchool: (school: string, studentName: string) => void
  onExisting: (step: 'profile' | 'login') => void
}) {
  const [tab, setTab] = useState<'trial' | 'school'>('trial')
  const tabs = [
    { id: 'trial', label: 'Free Trial 3 Hari', Icon: Clock3 },
    { id: 'school', label: 'Kelas Pro Premium', Icon: Crown },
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
    <div className="mx-auto grid max-w-7xl items-start gap-6 md:grid-cols-[1.06fr_1fr] lg:gap-12">
      <section aria-labelledby="pitch-title" className="min-w-0 md:pt-4">
        <div className="hero-badge w-fit flex-wrap">
          <span className="online-dot" />
          <span className="hero-badge-note">Akses Studio Virtual Lab</span>
          <strong>
            WebXR <span>(VR + AR)</span>
          </strong>
          <span>Free Trial 3 Hari &amp; Lisensi Sekolah</span>
        </div>
        <span className="eyebrow mt-5">AKUN SISWA / AKSES STUDIO</span>
        <h1
          id="pitch-title"
          className="mt-3 [font-family:var(--signature-face)] text-[clamp(2.6rem,5.4vw,5.25rem)] leading-[1.06] tracking-tight"
        >
          <span className="hero-first ml-3 inline-block">
            <svg className="hero-ink-rays" viewBox="0 0 42 38" fill="none" aria-hidden="true">
              <path
                d="M14 32 4 27M23 23 14 9M35 18 34 4"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
            Masuk ke
          </span>
          <span className={`${s.script} block pb-2`}>Virtual Lab KimyLab.</span>
        </h1>
        <figure className={`${surface} mt-5 overflow-hidden p-4 sm:p-5`}>
          <div className="flex justify-between font-mono text-[10px] font-bold tracking-widest text-(--cyan)">
            FIG. 02 — STUDIO LAB XR <FlaskConical size={16} aria-hidden="true" />
          </div>
          <LabIllustration />
          <figcaption className="border-t border-(--pitch-rim) pt-2 text-center [font-family:var(--signature-face)] text-[clamp(1.55rem,3vw,2.25rem)] text-(--cyan)">
            Seru Bereaksi, Aman Berkreasi.
          </figcaption>
        </figure>
        <div
          className={`${surface} mt-3 grid divide-y divide-(--pitch-rim) text-center text-xs sm:grid-cols-2 sm:divide-x sm:divide-y-0`}
        >
          <div className="p-2.5">
            <strong className="block">Free Trial 3 Hari</strong>
            <span className="text-(--muted)">1 materi sesuai jenjang</span>
          </div>
          <div className="p-2.5">
            <strong className="block">Kelas Pro Premium</strong>
            <span className="text-(--muted)">1 token · semua jenjang &amp; VR/AR</span>
          </div>
        </div>
      </section>
      <section
        className={`${surface} relative overflow-hidden p-4 sm:p-6`}
        aria-label="Masuk ke dashboard"
      >
        <div className={`${s.rim} absolute inset-x-0 top-0 h-1`} aria-hidden="true" />
        <div
          role="tablist"
          aria-label="Pilihan akses"
          className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-(--pitch-rim) bg-(--inset)/60 p-1"
        >
          {tabs.map(({ id, label, Icon }) => (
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
              className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-1 text-xs font-extrabold sm:text-sm ${tab === id ? s.selected : 'text-(--muted)'}`}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <div
          role="tabpanel"
          id="pitch-panel-trial"
          aria-labelledby="pitch-tab-trial"
          hidden={tab !== 'trial'}
        >
          <span className={`${pill} bg-amber-300/15`}>
            Gratis Uji Coba 3 Hari · 1 Materi Sesuai Kelas
          </span>
          <h2 className="mt-2 mb-4 font-(--rounded) text-2xl font-black">Kelas Free Trial</h2>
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
          <h2 className="mt-2 mb-4 font-(--rounded) text-2xl font-black">Kelas Pro Premium</h2>
          <SchoolForm onSchool={onSchool} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2 border-t border-(--pitch-rim) pt-4">
          <button type="button" className="button secondary" onClick={() => onExisting('profile')}>
            Buat Akun
          </button>
          <button type="button" className="button secondary" onClick={() => onExisting('login')}>
            Masuk
          </button>
        </div>
      </section>
    </div>
  )
}
