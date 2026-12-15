'use client'

import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  Beaker,
  FlaskConical,
  Glasses,
  LayoutDashboard,
  LogOut,
  Zap,
} from 'lucide-react'
import Studio from '@/components/kimylab/Studio'
import type { Mode } from '@/components/kimylab/lab-data'
import { grades, schoolTypes, type Grade, type SchoolType } from '@/lib/student-options'

const classes = {
  '10': {
    icon: Atom,
    color: 'bg-cyan-400/15 text-[var(--cyan)]',
    topic: 'Struktur atom & indikator',
    modules: [3, 5],
  },
  '11': {
    icon: Beaker,
    color: 'bg-amber-400/20 text-amber-300 in-data-[theme=light]:text-amber-800',
    topic: 'Titrasi & termokimia',
    modules: [0, 2],
  },
  '12': {
    icon: Zap,
    color: 'bg-violet-400/20 text-violet-300 in-data-[theme=light]:text-violet-800',
    topic: 'Elektrokimia & pengendapan',
    modules: [4, 1],
  },
} satisfies Record<Grade, { icon: typeof Atom; color: string; topic: string; modules: number[] }>

type Profile = { name: string; schoolType: SchoolType; grade: Grade }
const input =
  'mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--inset)] px-3 py-3 text-[var(--ink)]'

function AccountForm({ vr }: { vr: boolean }) {
  const [signup, setSignup] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const form = Object.fromEntries(new FormData(event.currentTarget))
      const response = await fetch('/api/student-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, intent: signup ? 'signup' : 'login' }),
      })
      if (response.ok) {
        window.location.reload()
        return
      }
      const result = await response.json().catch(() => null)
      setError(result?.message ?? 'Tidak dapat melanjutkan. Coba lagi.')
    } catch {
      setError('Koneksi terputus. Coba lagi.')
    }
    setBusy(false)
  }
  return (
    <div className="mx-auto grid w-full max-w-5xl items-start gap-9 py-10 md:grid-cols-2 md:gap-16 md:py-16">
      <div className="md:pt-8">
        <span className="eyebrow">AKUN SISWA / AKSES STUDIO</span>
        <h1 className="mt-4 max-w-md text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
          Masuk ke <span className="brand-lab">Virtual Lab{vr ? ' VR' : ''}</span>
        </h1>
        <p className="mt-4 max-w-sm leading-relaxed text-[var(--muted)]">
          Gunakan akun siswa untuk membuka simulasi, lalu pilih kelas 10, 11, atau 12 di dashboard.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--glass)] px-3 py-2 text-sm text-[var(--cyan)]">
          <Glasses size={18} aria-hidden="true" /> 3D · VR 360° · AR
        </div>
      </div>
      <div className="glass rounded-3xl p-5 sm:p-7">
        <div className="mb-5 flex gap-2" aria-label="Pilihan akun">
          <button
            type="button"
            className={`button ${!signup ? 'primary' : 'secondary'}`}
            aria-pressed={!signup}
            disabled={busy}
            onClick={() => {
              setSignup(false)
              setError('')
            }}
          >
            Masuk
          </button>
          <button
            type="button"
            className={`button ${signup ? 'primary' : 'secondary'}`}
            aria-pressed={signup}
            disabled={busy}
            onClick={() => {
              setSignup(true)
              setError('')
            }}
          >
            Buat akun
          </button>
        </div>
        <form onSubmit={submit} className="grid gap-4 text-sm">
          {signup && (
            <label>
              Nama
              <input
                className={input}
                name="name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={80}
                placeholder="Nama kamu"
              />
            </label>
          )}
          <label>
            Email
            <input
              className={input}
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              placeholder="nama@contoh.id"
            />
          </label>
          <label>
            Kata sandi
            <input
              key={String(signup)}
              className={input}
              name="password"
              type="password"
              autoComplete={signup ? 'new-password' : 'current-password'}
              required
              minLength={8}
              maxLength={72}
              placeholder="Minimal 8 karakter"
            />
          </label>
          {signup && (
            <div className="grid grid-cols-2 gap-3">
              <label>
                SMA atau SMK?
                <select className={input} name="schoolType" defaultValue="" required>
                  <option value="" disabled>
                    Pilih sekolah
                  </option>
                  {schoolTypes.map((school) => (
                    <option key={school}>{school}</option>
                  ))}
                </select>
              </label>
              <label>
                Kelas berapa?
                <select className={input} name="grade" defaultValue="" required>
                  <option value="" disabled>
                    Pilih kelas
                  </option>
                  {grades.map((grade) => (
                    <option key={grade} value={grade}>
                      Kelas {grade}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {error && (
            <p role="alert" className="rounded-lg border border-red-400/40 p-3">
              {error}
            </p>
          )}
          <button type="submit" className="button primary mt-1 justify-center" disabled={busy}>
            {busy ? 'Memproses…' : signup ? 'Buat akun siswa' : 'Masuk ke dashboard'}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  )
}

function StudentLab({
  profile,
  initialMode,
  requestedModule,
}: {
  profile: Profile
  initialMode: Mode
  requestedModule: number | null
}) {
  const requestedGrade =
    requestedModule === null
      ? undefined
      : grades.find((grade) => classes[grade].modules.includes(requestedModule))
  const [grade, setGrade] = useState(requestedGrade ?? profile.grade)
  const [moduleIndex, setModule] = useState(requestedModule ?? classes[grade].modules[0])
  const [logoutError, setLogoutError] = useState(false)
  async function logout() {
    try {
      const response = await fetch('/api/student-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intent: 'logout' }),
      })
      if (response.ok || response.status === 503) {
        window.location.assign('/dashboard')
        return
      }
    } catch {
      /* Keep the sign-out control available for a retry. */
    }
    setLogoutError(true)
  }
  return (
    <div className="grid items-start gap-6 py-8 lg:grid-cols-[190px_minmax(0,1fr)] xl:gap-8">
      <aside className="glass rounded-2xl p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-widest text-[var(--muted)]">
          <LayoutDashboard size={16} aria-hidden="true" /> DASHBOARD
        </div>
        <nav aria-label="Menu dashboard">
          <a
            href="#virtual-lab"
            aria-current="location"
            className="flex items-center gap-2 rounded-xl bg-[var(--accent-soft)] p-3 text-sm font-bold text-[var(--cyan)]"
          >
            <FlaskConical size={19} aria-hidden="true" /> Virtual Lab
          </a>
        </nav>
        <button
          type="button"
          className="mt-4 flex items-center gap-2 px-2 py-1 text-sm text-[var(--muted)] hover:text-[var(--ink)]"
          onClick={logout}
        >
          <LogOut size={16} aria-hidden="true" /> Keluar akun
        </button>
        {logoutError && (
          <p role="alert" className="mt-2 text-xs">
            Gagal keluar. Coba lagi.
          </p>
        )}
      </aside>
      <section id="virtual-lab" className="min-w-0">
        <span className="eyebrow">
          VIRTUAL LAB / {profile.schoolType} KELAS {profile.grade}
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
          Halo, {profile.name}!
        </h1>
        <p className="mt-3 text-[var(--muted)]">
          Pilih kelas untuk membuka modul praktikum di Studio XR.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3" aria-label="Pilihan kelas">
          {grades.map((item) => {
            const { icon: Icon, color, topic, modules } = classes[item]
            return (
              <button
                key={item}
                type="button"
                aria-pressed={grade === item}
                onClick={() => {
                  if (grade !== item) {
                    setGrade(item)
                    setModule(modules[0])
                  }
                }}
                className="glass flex items-start gap-3 rounded-2xl border p-3 text-left hover:border-[var(--border-strong)] aria-pressed:border-[var(--cyan)] sm:flex-col xl:flex-row"
              >
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${color}`}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span>
                  <strong className="block text-lg">Kelas {item}</strong>
                  <span className="block text-xs text-[var(--muted)]">{topic}</span>
                  {item === profile.grade && (
                    <small className="block text-[var(--cyan)]">Kelas profilmu</small>
                  )}
                </span>
              </button>
            )
          })}
        </div>
        <div className="mt-8 mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Studio XR · Kelas {grade}</h2>
          <span className="text-xs text-[var(--muted)]">3D / VR / AR</span>
        </div>
        <Studio
          moduleIndex={moduleIndex}
          choose={setModule}
          initialMode={initialMode}
          moduleChoices={classes[grade].modules}
        />
        <p className="studio-footnote">
          Simulasi edukasi. Akses kamera opsional dan hanya digunakan di perangkatmu.
        </p>
      </section>
    </div>
  )
}

export default function Dashboard({
  profile,
  initialMode,
  requestedModule,
}: {
  profile: Profile | null
  initialMode: Mode
  requestedModule: number | null
}) {
  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,var(--hero-aqua-glow),transparent_55%)] px-4 pb-12 sm:px-7">
      <div className="mx-auto max-w-[1380px]">
        <header className="flex items-center justify-between gap-3 border-b border-[var(--border)] py-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--cyan)]"
          >
            <ArrowLeft size={17} aria-hidden="true" /> Beranda KimyLab
          </Link>
          <span className="font-mono text-[10px] tracking-widest text-[var(--muted)]">
            RUANG SISWA / XR
          </span>
        </header>
        {profile ? (
          <StudentLab
            profile={profile}
            initialMode={initialMode}
            requestedModule={requestedModule}
          />
        ) : (
          <AccountForm vr={initialMode === 'vr'} />
        )}
      </div>
    </main>
  )
}
