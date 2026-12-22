'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, Atom, Beaker, FlaskConical, LogOut, Zap } from 'lucide-react'
import Studio from '@/components/kimylab/Studio'
import SectionHeader from '@/components/kimylab/SectionHeader'
import { modules, type Mode } from '@/components/kimylab/lab-data'
import PitchDashboard from './PitchDashboard'
import { grades, type Grade, type SchoolType } from '@/lib/student-options'
import { LabDisplay } from './LabIllustration'
import EquilibriumGuide from './EquilibriumGuide'
import LabWorkspace from './LabWorkspace'
import DashboardSixModules from '@/components/kimylab/DashboardSixModules'
import s from './pitch.module.css'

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
    topic: 'Kesetimbangan kimia, titrasi & termokimia',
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
  const [moduleIndex, setModule] = useState(requestedModule)
  const moduleChoices = classes[grade].modules
  const activeModule =
    moduleIndex !== null && moduleChoices.includes(moduleIndex) ? moduleIndex : moduleChoices[0]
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
    <div className="mx-auto max-w-6xl space-y-7 py-7 sm:py-10">
      <section
        className={`${s.glass} grid items-start gap-4 rounded-[1.75rem] p-5 sm:grid-cols-[1fr_auto] sm:p-8 lg:grid-cols-[1fr_minmax(0,25%)_auto]`}
      >
        <div className="min-w-0">
          <span className="eyebrow">
            RUANG SISWA / {profile.schoolType} KELAS {profile.grade}
          </span>
          <h1 className="mt-4 font-(--showcase-face) text-[clamp(1.55rem,4vw,3rem)] leading-[1.35] tracking-[-0.04em]">
            Ruang <span className="brand-lab">Siswa</span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed wrap-anywhere text-(--muted) sm:text-base">
            <strong className="text-(--ink)">Halo, {profile.name}!</strong> Pilih kelas dan mulai
            praktikum di Virtual Lab.
          </p>
          <p className="mt-4 font-(--signature-face) text-2xl text-(--cyan)">
            Satu reaksi, satu penemuan.
          </p>
        </div>
        <div className="hidden self-center lg:block">
          <LabDisplay />
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
          <span className="rounded-full border border-(--border) bg-(--glass) px-3 py-1.5 text-xs font-extrabold text-(--cyan)">
            Akun terdaftar
          </span>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-(--muted) hover:text-(--ink)"
            onClick={logout}
          >
            <LogOut size={16} aria-hidden="true" /> Keluar akun
          </button>
          {logoutError && (
            <p role="alert" className="text-xs">
              Gagal keluar. Coba lagi.
            </p>
          )}
        </div>
      </section>
      <LabWorkspace>
        <DashboardSixModules premium={false} />
        <section id="virtual-lab" aria-labelledby="class-title" className="min-w-0">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="eyebrow">PRAKTIKUM / MODUL</span>
              <h2 id="class-title" className="mt-2 font-(--rounded) text-2xl font-black">
                Pilih kelas
              </h2>
            </div>
            <Link
              href="/katalog-percobaan"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-(--cyan) hover:underline"
            >
              Buka katalog percobaan <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3" role="group" aria-label="Pilihan kelas">
            {grades.map((item) => {
              const { icon: Icon, color, topic } = classes[item]
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={grade === item}
                  onClick={() => {
                    if (grade !== item) {
                      setGrade(item)
                      setModule(null)
                    }
                  }}
                  className={`${s.glass} ${s.lessonCard} flex items-start gap-3 rounded-2xl border p-3 text-left hover:border-(--border-strong) aria-pressed:border-(--cyan) sm:flex-col xl:flex-row`}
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
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {classes[grade].modules.map((index) => {
              return (
                <article
                  key={index}
                  className={`${s.glass} ${s.lessonCard} flex items-center gap-3 rounded-2xl p-3.5`}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-(--accent-soft) text-(--cyan)">
                    <FlaskConical size={17} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-(--muted)">{modules[index].topic}</p>
                    <h3 className="text-sm font-extrabold">{modules[index].title}</h3>
                  </div>
                  {activeModule === index ? (
                    <span className="text-xs font-bold text-(--cyan)">Terpilih</span>
                  ) : (
                    <a
                      href="#studio-siswa"
                      onClick={() => setModule(index)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-extrabold text-(--cyan) hover:underline"
                    >
                      Buka <ArrowRight size={14} aria-hidden="true" />
                      <span className="sr-only"> {modules[index].title}</span>
                    </a>
                  )}
                </article>
              )
            })}
          </div>
          {grade === '11' && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <EquilibriumGuide />
            </div>
          )}
          <div id="studio-siswa" className="mt-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="font-(--rounded) text-xl font-black">Studio XR · Kelas {grade}</h2>
              <span className="text-xs text-(--muted)">3D / VR / AR</span>
            </div>
            <Studio
              moduleIndex={activeModule}
              choose={setModule}
              initialMode={initialMode}
              moduleChoices={moduleChoices}
            />
            <p className="studio-footnote">
              Simulasi untuk pembelajaran. Akses kamera opsional dan hanya digunakan di perangkatmu.
            </p>
          </div>
        </section>
      </LabWorkspace>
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
  if (!profile)
    return <PitchDashboard initialMode={initialMode} requestedModule={requestedModule} />
  return (
    <>
      <SectionHeader label="VIRTUAL LAB / RUANG SISWA" />
      <main className={`${s.shell} min-h-[calc(100svh-68px)] px-4 pb-12 sm:px-7`}>
        <div className="mx-auto max-w-[1380px]">
          <StudentLab
            profile={profile}
            initialMode={initialMode}
            requestedModule={requestedModule}
          />
        </div>
      </main>
    </>
  )
}
