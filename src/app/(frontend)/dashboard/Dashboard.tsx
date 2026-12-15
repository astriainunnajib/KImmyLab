'use client'

import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import {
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
import SectionHeader from '@/components/kimylab/SectionHeader'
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
  const [mode, setMode] = useState<'login' | 'subscriber' | 'signup' | 'forgot'>('login')
  const signup = mode === 'signup'
  const subscriber = mode === 'subscriber'
  const forgot = mode === 'forgot'
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  function changeMode(next: typeof mode) {
    setMode(next)
    setNotice('')
    setError('')
  }
  async function request(intent: string, details: Record<string, FormDataEntryValue> = {}) {
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const response = await fetch('/api/student-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...details, email, intent }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) setError(result?.message ?? 'Tidak dapat melanjutkan. Coba lagi.')
      else if (result?.message) setNotice(result.message)
      else window.location.reload()
    } catch {
      setError('Koneksi terputus. Coba lagi.')
    } finally {
      setBusy(false)
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await request(mode, Object.fromEntries(new FormData(event.currentTarget)))
  }
  return (
    <div className="mx-auto grid w-full max-w-5xl items-start gap-9 py-10 md:grid-cols-2 md:gap-16 md:py-16">
      <div className="md:pt-8">
        <span className="eyebrow">AKUN SISWA / AKSES STUDIO</span>
        <h1 className="mt-5 max-w-md font-(--showcase-face) text-3xl leading-relaxed tracking-tight sm:text-4xl">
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
        <h2 className="mb-4 font-(--rounded) text-2xl font-black">
          {forgot ? 'Lupa kata sandi' : signup ? 'Buat akun siswa' : 'Masuk ke Dashboard'}
        </h2>
        {!forgot && !signup && (
          <div
            role="group"
            aria-label="Cara masuk"
            className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-(--border) bg-(--inset) p-1.5"
          >
            <button
              type="button"
              className={`button ${subscriber ? 'secondary' : 'primary'}`}
              aria-pressed={!subscriber}
              disabled={busy}
              onClick={() => changeMode('login')}
            >
              Akun biasa
            </button>
            <button
              type="button"
              className={`button ${subscriber ? 'primary' : 'secondary'}`}
              aria-pressed={subscriber}
              disabled={busy}
              onClick={() => changeMode('subscriber')}
            >
              Pelanggan
            </button>
          </div>
        )}
        {(forgot || subscriber) && (
          <p className="mb-4 text-sm leading-relaxed text-(--muted)">
            {forgot
              ? 'Masukkan email akunmu untuk menerima tautan membuat kata sandi baru.'
              : 'Masukkan nama yang terdaftar dan token sekali pakai yang dikirim ke email pelanggan.'}
          </p>
        )}
        <form onSubmit={submit} className="grid gap-4 text-sm">
          {(signup || subscriber) && (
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
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              maxLength={254}
              placeholder="nama@contoh.id"
            />
          </label>
          {subscriber && (
            <>
              <label>
                Token pelanggan
                <input
                  className={input}
                  name="token"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  minLength={6}
                  maxLength={10}
                  pattern="[0-9]{6,10}"
                  required
                />
              </label>
              <button
                type="button"
                className="justify-self-start text-sm font-bold text-(--cyan) underline underline-offset-4"
                disabled={busy}
                onClick={(event) => {
                  const emailInput = event.currentTarget.form?.elements.namedItem('email')
                  if (emailInput instanceof HTMLInputElement && emailInput.reportValidity())
                    void request('send-token')
                }}
              >
                Kirim token ke email
              </button>
            </>
          )}
          {!subscriber && !forgot && (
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
          )}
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
          {notice && (
            <p role="status" className="rounded-lg border border-(--border) bg-(--accent-soft) p-3">
              {notice}
            </p>
          )}
          <button type="submit" className="button primary mt-1 justify-center" disabled={busy}>
            {busy
              ? 'Memproses…'
              : signup
                ? 'Buat akun siswa'
                : forgot
                  ? 'Kirim tautan reset'
                  : subscriber
                    ? 'Masuk dengan token'
                    : 'Masuk ke dashboard'}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </form>
        <div className="mt-4 flex flex-wrap justify-between gap-3 text-sm font-bold text-(--cyan)">
          {mode === 'login' && (
            <button type="button" disabled={busy} onClick={() => changeMode('forgot')}>
              Lupa kata sandi?
            </button>
          )}
          {mode === 'login' && (
            <button type="button" disabled={busy} onClick={() => changeMode('signup')}>
              Buat akun
            </button>
          )}
          {(forgot || signup) && (
            <button type="button" disabled={busy} onClick={() => changeMode('login')}>
              Kembali ke masuk
            </button>
          )}
        </div>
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
    <>
      <SectionHeader label="DASHBOARD / RUANG SISWA" />
      <main className="min-h-[calc(100svh-68px)] bg-[var(--hero-glow)] px-4 pb-12 sm:px-7">
        <div className="mx-auto max-w-[1380px]">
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
    </>
  )
}
