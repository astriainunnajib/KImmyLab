import { useState, type FormEvent } from 'react'
import { ArrowRight, FlaskConical } from 'lucide-react'
import { grades, schoolTypes } from '@/lib/student-options'
import LabIllustration from './LabIllustration'

const input =
  'mt-1.5 block w-full rounded-xl border border-(--border) bg-(--inset) px-3.5 py-2.5 text-(--ink) placeholder:text-(--dim)'
const textLink = 'font-bold text-(--cyan) underline-offset-4 hover:underline'
type Step = 'profile' | 'signup' | 'login' | 'forgot' | 'subscriber'

export default function AccessForm({
  vr,
  initialStep = 'login',
}: {
  vr: boolean
  initialStep?: 'profile' | 'login'
}) {
  const [step, setStep] = useState<Step>(initialStep)
  const [profile, setProfile] = useState({ name: '', grade: '', schoolName: '' })
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  function changeStep(next: Step) {
    setStep(next)
    setError('')
    setNotice('')
  }

  async function request(
    intent: Exclude<Step, 'profile'> | 'send-token',
    details: Record<string, FormDataEntryValue> = {},
  ) {
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const response = await fetch('/api/student-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(intent === 'signup' ? profile : {}),
          ...details,
          email,
          intent,
        }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok || !result)
        setError(result?.message ?? 'Tidak dapat melanjutkan. Coba lagi.')
      else if (result.message) setNotice(result.message)
      else if (result.ok) window.location.reload()
    } catch {
      setError('Koneksi terputus. Coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step === 'profile') {
      if (profile.name.trim().length < 2 || profile.schoolName.trim().length < 2) {
        setError('Nama lengkap dan asal sekolah harus berisi setidaknya dua karakter.')
        return
      }
      changeStep('signup')
    } else {
      void request(step, Object.fromEntries(new FormData(event.currentTarget)))
    }
  }

  const headings = {
    profile: 'Buat akun terdaftar',
    signup: 'Amankan akunmu',
    login: 'Masuk dengan email',
    forgot: 'Lupa kata sandi',
    subscriber: 'Akun pelanggan perorangan',
  }
  const helpers = {
    profile: 'Pendaftaran akun KimyLab terpisah dari mode presentasi.',
    signup: 'Pilih jenis sekolah dan buat kata sandi untuk masuk kembali dengan emailmu.',
    login: 'Gunakan email dan kata sandi akun KimyLab yang sudah terdaftar.',
    forgot: 'Masukkan email akunmu untuk menerima tautan membuat kata sandi baru.',
    subscriber:
      'Khusus pelanggan perorangan yang sudah terdaftar. Gunakan nama terdaftar dan kode sekali pakai dari email.',
  }
  const ctas = {
    profile: 'Lanjutkan pendaftaran',
    signup: 'Buat akun KimyLab',
    login: 'Masuk ke Ruang Siswa',
    forgot: 'Kirim tautan reset',
    subscriber: 'Masuk sebagai pelanggan',
  }

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-7 py-7 md:grid-cols-[1fr_1fr] md:gap-10 md:py-12 lg:gap-16">
      <section className="relative min-w-0 md:pt-8" aria-labelledby="login-title">
        <span className="eyebrow">AKUN SISWA / AKSES STUDIO</span>
        <h1
          id="login-title"
          className="mt-4 font-(--showcase-face) text-[clamp(1.85rem,4vw,3.8rem)] leading-[1.32] tracking-[-0.05em]"
        >
          Masuk ke <span className="brand-lab block">Virtual Lab</span>
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-(--muted) sm:text-base">
          Racik reagen, amati reaksi, dan jelajahi kimia dari ruang belajar virtualmu.
        </p>
        <div className="glass mt-6 overflow-hidden rounded-[1.75rem] bg-[radial-gradient(ellipse_at_20%_0%,var(--hero-aqua-glow),transparent_65%),radial-gradient(ellipse_at_100%_100%,var(--hero-violet-glow),transparent_70%)] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-semibold tracking-widest text-(--muted)">
            <span className="flex items-center gap-2">
              <span className="online-dot" /> STUDIO KIMYLAB
            </span>
            <FlaskConical size={17} className="text-(--cyan)" aria-hidden="true" />
          </div>
          <LabIllustration />
          <p className="border-t border-(--border) pt-3 text-center font-(--signature-face) text-2xl text-(--cyan)">
            Seru bereaksi, aman berkreasi.
          </p>
        </div>
        {vr && (
          <p className="mt-3 text-xs text-(--muted)">Mode VR memerlukan akses XR yang aktif.</p>
        )}
      </section>
      <div className="glass min-w-0 rounded-[1.75rem] p-4 shadow-[0_20px_70px_var(--hero-violet-glow)] sm:p-7">
        <div>
          <h2 className="font-(--rounded) text-2xl font-black">{headings[step]}</h2>
          <p className="mt-1.5 mb-5 text-sm leading-relaxed text-(--muted)">{helpers[step]}</p>
          <form key={step} onSubmit={submit} className="grid gap-3.5 text-sm">
            {step === 'profile' && (
              <label className="font-bold">
                Nama lengkap
                <input
                  className={input}
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={80}
                  value={profile.name}
                  onChange={(event) => setProfile({ ...profile, name: event.target.value })}
                  placeholder="Nama sesuai identitas"
                />
              </label>
            )}
            {step === 'subscriber' && (
              <label className="font-bold">
                Nama terdaftar
                <input
                  className={input}
                  name="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={80}
                />
              </label>
            )}
            {step !== 'signup' && (
              <label className="font-bold">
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
            )}
            {step === 'profile' && (
              <div className="grid grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] gap-3">
                <label className="font-bold">
                  Kelas
                  <select
                    className={input}
                    required
                    value={profile.grade}
                    onChange={(event) => setProfile({ ...profile, grade: event.target.value })}
                  >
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
                <label className="font-bold">
                  Asal sekolah
                  <input
                    className={input}
                    autoComplete="organization"
                    required
                    minLength={2}
                    maxLength={120}
                    value={profile.schoolName}
                    onChange={(event) => setProfile({ ...profile, schoolName: event.target.value })}
                    placeholder="Nama sekolah"
                  />
                </label>
              </div>
            )}
            {step === 'signup' && (
              <label className="font-bold">
                Jenis sekolah
                <select className={input} name="schoolType" defaultValue="" required>
                  <option value="" disabled>
                    Pilih SMA atau SMK
                  </option>
                  {schoolTypes.map((school) => (
                    <option key={school}>{school}</option>
                  ))}
                </select>
              </label>
            )}
            {(step === 'signup' || step === 'login') && (
              <label className="font-bold">
                Kata sandi
                <input
                  className={input}
                  name="password"
                  type="password"
                  autoComplete={step === 'signup' ? 'new-password' : 'current-password'}
                  required
                  minLength={8}
                  maxLength={72}
                  placeholder="Minimal 8 karakter"
                />
              </label>
            )}
            {step === 'subscriber' && (
              <>
                <label className="font-bold">
                  Kode sekali pakai
                  <input
                    className={input}
                    name="token"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6,10}"
                    required
                  />
                </label>
                <button
                  type="button"
                  className={`${textLink} justify-self-start`}
                  disabled={busy}
                  onClick={(event) => {
                    const field = event.currentTarget.form?.elements.namedItem('email')
                    if (field instanceof HTMLInputElement && field.reportValidity())
                      void request('send-token')
                  }}
                >
                  Kirim kode pelanggan
                </button>
              </>
            )}
            {error && (
              <p role="alert" className="rounded-xl border border-red-400/50 p-3">
                {error}
              </p>
            )}
            {notice && (
              <p
                role="status"
                className="rounded-xl border border-(--border) bg-(--accent-soft) p-3"
              >
                {notice}
              </p>
            )}
            <button type="submit" className="button primary justify-center" disabled={busy}>
              {busy ? 'Memproses…' : ctas[step]} <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-(--muted) sm:text-sm">
            {step === 'profile' ? (
              <span>
                Sudah punya akun?{' '}
                <button type="button" className={textLink} onClick={() => changeStep('login')}>
                  Masuk di sini
                </button>
              </span>
            ) : step === 'login' ? (
              <>
                <button
                  type="button"
                  className={textLink}
                  disabled={busy}
                  onClick={() => changeStep('profile')}
                >
                  Buat akun
                </button>
                <button
                  type="button"
                  className={textLink}
                  disabled={busy}
                  onClick={() => changeStep('forgot')}
                >
                  Lupa kata sandi?
                </button>
                <button
                  type="button"
                  className={textLink}
                  disabled={busy}
                  onClick={() => changeStep('subscriber')}
                >
                  Kode pelanggan perorangan
                </button>
              </>
            ) : (
              <button
                type="button"
                className={textLink}
                disabled={busy}
                onClick={() => changeStep(step === 'signup' ? 'profile' : 'login')}
              >
                {step === 'signup' ? 'Kembali ke data profil' : 'Kembali ke masuk'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
