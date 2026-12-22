'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  Box,
  Clock3,
  Crown,
  FlaskConical,
  Glasses,
  LockKeyhole,
  ScanLine,
  Sparkles,
  X,
} from 'lucide-react'
import Studio from '@/components/kimylab/Studio'
import SectionHeader from '@/components/kimylab/SectionHeader'
import type { Mode } from '@/components/kimylab/lab-data'
import { grades, type Grade } from '@/lib/student-options'
import { LabDisplay } from './LabIllustration'
import EquilibriumGuide from './EquilibriumGuide'
import LabWorkspace from './LabWorkspace'
import DashboardSixModules from '@/components/kimylab/DashboardSixModules'
import XRClassroom from '@/components/kimylab/XRClassroom'
import { LoginPitch, SchoolForm, cta, pill, surface } from './PitchForms'
import {
  canOpen,
  countdown,
  gradeModules,
  lessons,
  readTrial,
  sessionKey,
  trialDuration,
  trialKey,
  type Session,
  type Trial,
} from './pitch-data'
import s from './pitch.module.css'

const modes = [
  { id: '3d', title: '3D Standar', Icon: Box },
  { id: 'vr', title: 'VR 360°', Icon: Glasses },
  { id: 'ar', title: 'AR', Icon: ScanLine },
] as const

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* The current tab still works. */
  }
}

function Upgrade({
  close,
  activate,
  studentName,
}: {
  close: () => void
  activate: (school: string, studentName: string) => void
  studentName?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClose={close}
      className={`${s.dialog} ${surface} fixed inset-0 m-auto max-h-[calc(100dvh_-_2rem)] w-[min(calc(100%_-_2rem),34rem)] overflow-y-auto p-5 text-(--ink) sm:p-6`}
      aria-labelledby="upgrade-title"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <span className={pill}>
            <Crown size={14} aria-hidden="true" /> Demo institusi
          </span>
          <h2 id="upgrade-title" className="mt-2 font-(--rounded) text-2xl font-black">
            Aktifkan Kelas Premium
          </h2>
        </div>
        <button
          type="button"
          aria-label="Tutup modal"
          onClick={close}
          className="rounded-lg p-2 hover:bg-(--accent-soft)"
        >
          <X size={20} />
        </button>
      </div>
      <table className="mb-4 w-full overflow-hidden rounded-xl border-separate border-spacing-0 border border-(--pitch-rim) text-left text-xs leading-relaxed">
        <thead className={s.selected}>
          <tr>
            <th scope="col" className="p-2.5">
              Free Trial 3 Hari
            </th>
            <th scope="col" className="p-2.5">
              Premium — 1 Token untuk Seluruh Sekolah
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="p-2.5">1 materi sesuai kelas</td>
            <td className="p-2.5">12 materi kelas 10–12</td>
          </tr>
          <tr>
            <td className="border-t border-(--pitch-rim) p-2.5">3D standar · 72 jam</td>
            <td className="border-t border-(--pitch-rim) p-2.5">
              3D, VR, AR, dan laporan PDF · tanpa batas uji coba
            </td>
          </tr>
        </tbody>
      </table>
      <SchoolForm onSchool={activate} initialName={studentName} />
    </dialog>
  )
}

function Watermarks() {
  return (
    <div
      aria-hidden="true"
      className={`${s.watermark} pointer-events-none absolute inset-0 overflow-hidden`}
    >
      <svg viewBox="0 0 190 178" className="absolute top-9 left-[-65px] w-46 md:left-0">
        <g fill="none" stroke="currentColor" strokeWidth="1.25">
          <path d="m48 30 28 16v32L48 94 20 78V46Zm56 0 28 16v32l-28 16-28-16V46ZM27 50v24m22-36 21 12m30 38 24-14m0-26-21-12M150 26h18m-9-9v18M118 140h15m-7.5-7.5v15" />
        </g>
        <text x="19" y="120" fill="currentColor" fontSize="12" fontFamily="monospace">
          C₆H₆
        </text>
      </svg>
      <svg viewBox="0 0 210 188" className="absolute top-34 right-[-60px] w-49 lg:right-0">
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <ellipse cx="112" cy="79" rx="66" ry="22" />
          <ellipse cx="112" cy="79" rx="66" ry="22" transform="rotate(60 112 79)" />
          <ellipse cx="112" cy="79" rx="66" ry="22" transform="rotate(120 112 79)" />
          <circle cx="112" cy="79" r="5" />
          <path d="M17 36h14m-7-7v14M174 136h18m-9-9v18" />
        </g>
        <text x="96" y="168" fill="currentColor" fontSize="11" fontFamily="monospace">
          03 / ORBITAL
        </text>
      </svg>
    </div>
  )
}

function Assistant({ index }: { index: number }) {
  const lesson = lessons[index]
  const [selected, select] = useState(-1)
  const cues = [
    { label: 'Apa yang perlu diamati?', answer: lesson.desc },
    { label: 'Bantu pahami konsepnya', answer: lesson.explanation },
    { label: 'Apa persamaan atau konsep utama?', answer: lesson.formula },
  ]
  return (
    <aside className={`${surface} p-4`} aria-label="Asisten KimyLab">
      <h3 className="flex items-center gap-2 font-(--rounded) text-lg font-black">
        <Sparkles size={17} aria-hidden="true" /> Asisten KimyLab
      </h3>
      <p className="mt-1 text-xs text-(--muted)">
        Panduan interaktif berbasis materi. Versi demo ini tidak memakai AI generatif.
      </p>
      <div className="my-3 flex flex-wrap gap-2">
        {cues.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            className={pill}
            aria-pressed={selected === i}
            onClick={() => select(i)}
          >
            {label}
          </button>
        ))}
      </div>
      {selected >= 0 && (
        <p role="status" className="text-sm leading-relaxed">
          {cues[selected].answer}
        </p>
      )}
    </aside>
  )
}

export default function PitchDashboard({
  requestedModule,
  initialMode,
  simulationIndex,
}: {
  requestedModule: number | null
  initialMode: Mode
  simulationIndex?: number
}) {
  const router = useRouter()
  const [session, setSession] = useState<Session | null>(null)
  const [now, setNow] = useState(0)
  const [grade, setGrade] = useState<Grade>('10')
  const [opened, setOpened] = useState<{ index: number; mode: Mode } | null>(null)
  const [upgrade, setUpgrade] = useState(false)
  const [toast, setToast] = useState('')
  const studio = useRef<HTMLDivElement>(null)
  const legacyToPitch = [4, 9, 5, 0, 8, 1]
  const requested = requestedModule === null ? undefined : legacyToPitch[requestedModule]

  useEffect(() => {
    const saved = read(sessionKey)
    const trial = saved === 'trial' ? readTrial(read(trialKey)) : null
    const school =
      saved && typeof saved === 'object' && 'school' in saved && typeof saved.school === 'string'
        ? saved.school
        : null
    setNow(Date.now())
    if (trial) {
      setSession(trial)
      setGrade(trial.userGrade)
    } else if (school) {
      const studentName =
        saved &&
        typeof saved === 'object' &&
        'studentName' in saved &&
        typeof saved.studentName === 'string'
          ? saved.studentName
          : undefined
      setSession({ kind: 'school', school, studentName })
    }
  }, [])
  const trial = session?.kind === 'trial' ? session : null
  const premium = session?.kind === 'school'
  const expired = trial !== null && now >= trial.trialEndTimestamp
  useEffect(() => {
    if (!trial) return
    const tick = () => setNow(Date.now())
    const timer = window.setInterval(tick, 1000)
    window.addEventListener('focus', tick)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', tick)
    }
  }, [trial])
  useEffect(() => {
    if (expired && simulationIndex === undefined) setUpgrade(true)
  }, [expired, simulationIndex])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 5000)
    return () => window.clearTimeout(timer)
  }, [toast])

  function start(fields: Pick<Trial, 'userName' | 'userEmail' | 'userGrade' | 'userSchool'>) {
    const time = Date.now()
    const saved = readTrial(read(trialKey))
    const next: Trial = saved ?? {
      ...fields,
      kind: 'trial',
      trialStartTimestamp: time,
      trialEndTimestamp: time + trialDuration,
    }
    write(trialKey, next)
    write(sessionKey, 'trial')
    setNow(time)
    setGrade(next.userGrade)
    setSession(next)
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (saved)
      setToast('Uji coba di peramban ini dilanjutkan dengan kelas dan masa aktif sebelumnya.')
    if (requested !== undefined && canOpen(next, requested, time) && initialMode === '3d')
      router.push(`/dashboard/simulasi/${requested}`)
    else if (initialMode === 'vr' || (requested !== undefined && !canOpen(next, requested, time)))
      setUpgrade(true)
  }
  function activate(school: string, studentName: string) {
    write(sessionKey, { school, studentName })
    setSession({ kind: 'school', school, studentName })
    setUpgrade(false)
    if (!session) window.scrollTo({ top: 0, behavior: 'instant' })
    if (requested !== undefined && !session) {
      if (initialMode === '3d') router.push(`/dashboard/simulasi/${requested}`)
      else setOpened({ index: requested, mode: initialMode })
      const requestedGrade = grades.find((g) =>
        (gradeModules[g] as readonly number[]).includes(requested),
      )
      if (requestedGrade) setGrade(requestedGrade)
    }
    setToast('Demo Kelas Premium aktif. Semua 12 materi kini terbuka.')
  }
  function simulate() {
    if (!trial) return
    const time = Date.now()
    const startTime = expired ? time : time - trialDuration
    const next = {
      ...trial,
      trialStartTimestamp: startTime,
      trialEndTimestamp: startTime + trialDuration,
    }
    write(trialKey, next)
    setNow(time)
    setOpened(null)
    setSession(next)
  }
  function signOut() {
    write(sessionKey, null)
    setSession(null)
    setOpened(null)
    setUpgrade(false)
    setToast('')
    setGrade('10')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function open(index: number, mode: Mode) {
    if (!session || !canOpen(session, index, Date.now()) || (!premium && mode !== '3d')) {
      setUpgrade(true)
      return
    }
    if (mode === '3d') {
      router.push(`/dashboard/simulasi/${index}`)
      return
    }
    setOpened({ index, mode })
    window.requestAnimationFrame(() => studio.current?.scrollIntoView({ block: 'start' }))
  }
  const remaining = trial ? countdown(trial.trialEndTimestamp, now) : ''
  const current = opened && session && canOpen(session, opened.index, now) ? opened : null

  if (simulationIndex !== undefined) {
    const lesson = lessons[simulationIndex]
    const allowed = session && canOpen(session, simulationIndex, now)
    return (
      <div className={s.shell}>
        <SectionHeader label="KIMYLAB / SIMULASI 3D" />
        <main className="mx-auto min-h-[calc(100svh-68px)] max-w-7xl space-y-5 px-4 py-6 sm:px-8 lg:py-9">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-bold text-(--cyan) hover:underline"
          >
            <ArrowLeft size={16} aria-hidden="true" /> Kembali ke Dashboard
          </Link>
          <header className={`${surface} p-5`}>
            <span className="eyebrow">STUDIO PRAKTIKUM / 3D</span>
            <h1 className="mt-2 font-(--rounded) text-2xl font-black sm:text-3xl">
              {lesson.title}
            </h1>
            <p className="mt-1 text-sm text-(--muted)">{lesson.desc}</p>
          </header>
          {allowed ? (
            <>
              <Studio
                key={`studio-${simulationIndex}`}
                moduleIndex={simulationIndex}
                choose={() => {}}
                initialMode="3d"
                moduleChoices={[simulationIndex]}
                lessonSet={lessons}
                standardOnly={!premium}
                showReport={premium}
                pdfReport={premium}
              />
              {premium && (
                <Assistant key={`assistant-${simulationIndex}`} index={simulationIndex} />
              )}
            </>
          ) : (
            <p role="status" className={`${surface} p-5 text-sm text-(--muted)`}>
              {now === 0
                ? 'Memeriksa akses simulasi…'
                : 'Simulasi ini belum tersedia untuk sesi ini. Kembali ke Dashboard untuk memilih materi yang dapat dibuka.'}
            </p>
          )}
        </main>
      </div>
    )
  }

  return (
    <div className={s.shell}>
      <SectionHeader
        label={session ? 'DASHBOARD / RUANG SISWA' : 'KIMYLAB / AKSES STUDIO'}
        status={
          session && (
            <span className={`${pill} hidden max-w-100 truncate lg:inline-flex`}>
              {premium ? (
                <Crown size={14} aria-hidden="true" />
              ) : (
                <Clock3 size={14} aria-hidden="true" />
              )}
              <span className="truncate">
                {premium
                  ? `Kelas Premium · ${session.school} · Lisensi demo aktif`
                  : `Free Trial 3 Hari · ${trial?.userName} · Kelas ${trial?.userGrade} · ${expired ? 'Berakhir' : remaining}`}
              </span>
            </span>
          )
        }
        action={
          session && (
            <button
              type="button"
              onClick={signOut}
              className="rounded-lg px-2 py-1 text-xs font-extrabold text-(--cyan) hover:underline"
            >
              Keluar / Ganti Akun
            </button>
          )
        }
      />
      <main className="relative min-h-[calc(100svh-68px)] px-4 py-6 sm:px-8 lg:py-9">
        <Watermarks />
        <div className="relative">
          {!session ? (
            <LoginPitch onTrial={start} onSchool={activate} />
          ) : (
            <div className="mx-auto max-w-7xl space-y-6">
              <section
                className={`${surface} relative grid items-center gap-3 overflow-hidden p-5 sm:p-7 md:grid-cols-[1fr_minmax(230px,33%)]`}
                aria-labelledby="student-title"
              >
                <div className={`${s.rim} absolute inset-x-0 top-0 h-1`} aria-hidden="true" />
                <div className="min-w-0">
                  <span className="eyebrow">DASHBOARD / RUANG SISWA</span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className={pill}>
                      {premium ? (
                        <Crown size={14} aria-hidden="true" />
                      ) : (
                        <Clock3 size={14} aria-hidden="true" />
                      )}
                      {premium
                        ? 'Kelas Premium · Lisensi demo aktif'
                        : `Free Trial 3 Hari · Kelas ${trial?.userGrade}`}
                    </span>
                    {trial && (
                      <button
                        type="button"
                        onClick={simulate}
                        className="rounded-lg px-2 text-xs font-bold text-(--cyan) hover:underline"
                      >
                        {expired ? 'Reset Trial 3 Hari' : 'Simulasi Trial Habis'}
                      </button>
                    )}
                  </div>
                  <h1
                    id="student-title"
                    className={`${s.script} mt-3 pb-1 text-[clamp(2.3rem,6vw,4.75rem)] leading-[1.12] wrap-anywhere`}
                  >
                    {premium
                      ? `Selamat datang, ${session.studentName ?? session.school}!`
                      : `Halo, ${trial?.userName}!`}
                  </h1>
                  <p className="mt-1 text-sm font-bold text-(--muted)">
                    {premium
                      ? '12 / 12 materi terbuka · Kelas 10–12 · 3D, VR 360°, dan AR'
                      : expired
                        ? '0 / 12 materi terbuka · Masa uji coba telah berakhir'
                        : `1 / 12 materi terbuka · Khusus 1 materi Kelas ${trial?.userGrade}`}
                  </p>
                  <p className="mt-2 font-mono text-xs font-bold text-(--cyan)">
                    {premium
                      ? 'Akses multi-siswa · 1 token bersama (simulasi)'
                      : `Sisa Free Trial: ${remaining}`}
                  </p>
                  {!premium && (
                    <button
                      type="button"
                      onClick={() => setUpgrade(true)}
                      className={`${cta} mt-4`}
                    >
                      <Sparkles size={16} aria-hidden="true" /> Punya Token Sekolah? Upgrade
                      Sekarang
                    </button>
                  )}
                </div>
                <div className="hidden md:block">
                  <LabDisplay />
                </div>
              </section>
              {expired ? (
                <section className={`${surface} grid justify-items-center gap-3 p-7 text-center`}>
                  <span className={pill}>
                    <LockKeyhole size={15} aria-hidden="true" /> Akses uji coba berakhir
                  </span>
                  <h2 className="font-(--rounded) text-2xl font-black">
                    Masa Free Trial 3 Hari Berakhir
                  </h2>
                  <p className="max-w-lg text-sm text-(--muted)">
                    Lanjutkan demonstrasi dengan token sekolah untuk membuka semua materi dan mode
                    XR.
                  </p>
                  <button className={cta} type="button" onClick={() => setUpgrade(true)}>
                    Masukkan Token Sekolah <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </section>
              ) : (
                <LabWorkspace>
                  <XRClassroom
                    premium={premium}
                    upgrade={() => setUpgrade(true)}
                    openTrial={
                      trial ? () => open(gradeModules[trial.userGrade][0], '3d') : undefined
                    }
                    trialGrade={trial?.userGrade}
                    openXR={() => open(gradeModules[grade][0], 'vr')}
                  />
                  <DashboardSixModules
                    premium={premium}
                    openTrial={
                      trial ? () => open(gradeModules[trial.userGrade][0], '3d') : undefined
                    }
                    upgrade={() => setUpgrade(true)}
                  />
                  <section aria-labelledby="materials-title">
                    <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <span className="eyebrow">STUDIO / PILIH JENJANG</span>
                        <h2
                          id="materials-title"
                          className="mt-1 font-(--rounded) text-2xl font-black"
                        >
                          Jelajahi materi praktikum
                        </h2>
                      </div>
                      <p className="text-xs text-(--muted)">
                        12 materi berpemandu · 6 model simulasi
                      </p>
                    </div>
                    <div
                      role="group"
                      aria-label="Filter jenjang"
                      className="mb-3 grid grid-cols-3 gap-2"
                    >
                      {grades.map((g) => (
                        <button
                          key={g}
                          type="button"
                          aria-pressed={grade === g}
                          onClick={() => {
                            setGrade(g)
                            setOpened(null)
                          }}
                          className={`${s.glass} flex flex-wrap items-center justify-center gap-1.5 rounded-xl p-2.5 text-xs font-extrabold sm:text-sm ${grade === g ? 'outline-2 outline-(--cyan)' : ''}`}
                        >
                          Kelas {g}
                          {!premium && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-(--cyan)">
                              {g === trial?.userGrade ? (
                                '· 1 materi gratis'
                              ) : (
                                <>
                                  <LockKeyhole size={11} aria-hidden="true" /> Terkunci
                                </>
                              )}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      {gradeModules[grade].map((index, order) => {
                        const allowed = canOpen(session, index, now)
                        const lesson = lessons[index]
                        const Icon = lesson.effect === 'orbit' ? Atom : FlaskConical
                        return (
                          <article
                            key={index}
                            className={`${surface} ${s.lessonCard} flex min-w-0 flex-col gap-3 p-4 ${allowed ? 'ring-1 ring-sky-400/45' : ''}`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="grid size-10 place-items-center rounded-xl bg-linear-to-br from-[#d8eee9] to-[#dcd5f2] text-[#203450] shadow-sm">
                                <Icon size={23} strokeWidth={2.6} aria-hidden="true" />
                              </span>
                              <span className="text-right font-mono text-[10px] font-bold text-(--muted)">
                                KELAS {grade}
                                <br />
                                {order < 2 ? 'DASAR' : 'LANJUTAN'}
                              </span>
                            </div>
                            <div>
                              <h3 className="font-(--rounded) text-lg leading-tight font-black">
                                {lesson.title}
                              </h3>
                              <p className="mt-1 text-xs leading-relaxed text-(--muted)">
                                {lesson.desc}
                              </p>
                            </div>
                            <div
                              className="mt-auto flex flex-wrap gap-1"
                              role="group"
                              aria-label={`Mode ${lesson.title}`}
                            >
                              {modes.map(({ id, title, Icon: ModeIcon }) => {
                                const locked = !allowed || (!premium && id !== '3d')
                                return (
                                  <button
                                    key={id}
                                    type="button"
                                    aria-label={`${title}${locked ? ', terkunci' : ''}`}
                                    onClick={() => open(index, id)}
                                    className="inline-flex items-center gap-1 rounded-md border border-(--pitch-rim) px-1.5 py-1 text-[10px] font-bold text-(--cyan) hover:bg-(--accent-soft)"
                                  >
                                    {locked ? (
                                      <LockKeyhole size={11} aria-hidden="true" />
                                    ) : (
                                      <ModeIcon size={11} aria-hidden="true" />
                                    )}
                                    {title}
                                  </button>
                                )
                              })}
                            </div>
                            {allowed ? (
                              <Link href={`/dashboard/simulasi/${index}`} className={cta}>
                                Mulai Simulasi 3D
                                <ArrowRight size={15} aria-hidden="true" />
                              </Link>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setUpgrade(true)}
                                className="button secondary justify-center whitespace-normal"
                              >
                                Buka dengan Token Sekolah
                                <Crown size={15} aria-hidden="true" />
                              </button>
                            )}
                          </article>
                        )
                      })}
                      {grade === '11' && <EquilibriumGuide />}
                    </div>
                  </section>
                  {current && (
                    <section
                      ref={studio}
                      className="scroll-mt-24 space-y-3"
                      aria-label="Studio praktikum"
                    >
                      <h2 className="font-(--rounded) text-2xl font-black">
                        Studio · {lessons[current.index].title}
                      </h2>
                      <Studio
                        key={`studio-${current.index}-${current.mode}`}
                        moduleIndex={current.index}
                        choose={(index) => setOpened({ index, mode: current.mode })}
                        initialMode={current.mode}
                        moduleChoices={[current.index]}
                        lessonSet={lessons}
                        standardOnly={!premium}
                        showReport={premium}
                        pdfReport={premium}
                      />
                      {premium && (
                        <Assistant key={`assistant-${current.index}`} index={current.index} />
                      )}
                    </section>
                  )}
                </LabWorkspace>
              )}
            </div>
          )}
        </div>
        {upgrade && session && (
          <Upgrade
            close={() => setUpgrade(false)}
            activate={activate}
            studentName={trial?.userName}
          />
        )}
        {toast && (
          <p
            role="status"
            className={`${surface} fixed right-4 bottom-4 z-30 max-w-[min(24rem,calc(100%_-_2rem))] p-3 text-sm font-bold motion-safe:animate-[orb-float_2s_ease-in-out_2]`}
          >
            {toast}
          </p>
        )}
      </main>
    </div>
  )
}
