'use client'

import { lazy, Suspense, useRef, useState } from 'react'
import {
  ArrowRight,
  Atom,
  Droplets,
  Flame,
  FlaskConical,
  LockKeyhole,
  Scale,
  Timer,
} from 'lucide-react'
import { experiments } from './catalog/experiments'
import type { PrecisionMode } from './PrecisionLab'

const PrecisionLab = lazy(() => import('./PrecisionLab'))
const CatalogLab = lazy(() => import('./catalog/Lab'))
const PeriodicStudio = lazy(() => import('./PeriodicStudio'))
const entries = [
  {
    id: 'mix',
    title: 'Campur',
    detail: 'Eksperimen Lab 3D',
    desc: 'Putar gelas kimia, kendalikan buret, dan amati perubahan larutan.',
    icon: FlaskConical,
    color: 'bg-[#d8f4ef] text-[#216765]',
  },
  {
    id: 'flame',
    title: 'Bakar',
    detail: 'Uji Nyala & Pembakaran',
    desc: 'Bandingkan warna nyala sampel pada meja eksperimen virtual.',
    icon: Flame,
    color: 'bg-[#f9e0dc] text-[#8b4539]',
  },
  {
    id: 'periodic',
    title: 'Tabel Periodik',
    detail: 'Unsur dalam 3D',
    desc: 'Putar sampel unsur dalam kubus bening dan pelajari sifatnya.',
    icon: Atom,
    color: 'bg-[#e3def9] text-[#574581]',
  },
  {
    id: 'solubility',
    title: 'Simulasi Kelarutan',
    detail: 'Larutkan Garam',
    desc: 'Atur suhu dan pengadukan untuk membandingkan laju pelarutan.',
    icon: Droplets,
    color: 'bg-[#daeafa] text-[#345d89]',
  },
  {
    id: 'equation',
    title: 'Penyetara Reaksi',
    detail: 'Setarakan Persamaan',
    desc: 'Ubah koefisien dan periksa jumlah atom pada kedua sisi.',
    icon: Scale,
    color: 'bg-[#f6ebd0] text-[#775719]',
  },
  {
    id: 'titration',
    title: 'Game Titrasi',
    detail: 'Tantangan & Misi STEM',
    desc: 'Temukan titik ekuivalen dan raih bintang berdasarkan ketepatan.',
    icon: Timer,
    color: 'bg-[#e5e6fc] text-[#484b8d]',
  },
] as const
type StudioId = (typeof entries)[number]['id']

export default function DashboardSixModules({
  premium,
  openTrial,
  upgrade,
}: {
  premium: boolean
  openTrial?: () => void
  upgrade?: () => void
}) {
  const [active, setActive] = useState<StudioId | null>(null)
  const [locked, setLocked] = useState(false)
  const launcher = useRef<HTMLButtonElement>(null)
  const studio = useRef<HTMLDivElement>(null)
  function back() {
    setActive(null)
    requestAnimationFrame(() => launcher.current?.focus())
  }
  const catalog =
    active === 'flame' || active === 'equation'
      ? experiments.find((entry) => entry.id === active)
      : undefined
  return (
    <section className="mb-6 space-y-4" aria-labelledby="studio-hub-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">KIMYLAB / STUDIO LAB BERSAMA</span>
          <h2
            id="studio-hub-title"
            className="mt-1 font-(--rounded) text-3xl font-black sm:text-4xl"
          >
            Pilih studio eksperimen
          </h2>
        </div>
        <span className="rounded-full border border-(--pitch-rim) bg-(--accent-soft) px-3 py-1.5 font-mono text-[10px] font-bold text-(--cyan)">
          06 STUDIO · KIMIA VIRTUAL
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {entries.map(({ id, title, detail, desc, icon: Icon, color }, index) => {
          const trial = id === 'mix' && Boolean(openTrial) && !premium
          const allowed = trial || premium
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active === id}
              onClick={(event) => {
                launcher.current = event.currentTarget
                if (trial) return openTrial?.()
                if (!allowed) return upgrade ? upgrade() : setLocked(true)
                setActive(id)
                requestAnimationFrame(() => studio.current?.focus())
              }}
              className="group relative grid content-start gap-2 rounded-[1.5rem] border border-(--pitch-rim) bg-(--pitch-glass) p-4 text-left shadow-sm backdrop-blur-xl hover:border-(--cyan) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--cyan) aria-pressed:border-(--cyan) motion-safe:transition-transform motion-safe:hover:-translate-y-1 sm:p-5"
            >
              <span className="flex items-start justify-between gap-2">
                <span
                  className={`grid size-12 place-items-center rounded-2xl shadow-[inset_0_1px_0_#ffffffb0,0_3px_0_#2438581f,0_7px_14px_#24385822] ${color}`}
                >
                  <Icon size={25} strokeWidth={2.3} aria-hidden="true" />
                </span>
                <span className="font-mono text-[10px] font-bold text-(--muted)">
                  STUDIO 0{index + 1}
                </span>
              </span>
              <span className="mt-1 font-(--rounded) text-xl leading-tight font-black">
                {title}
              </span>
              <span className="text-xs font-extrabold text-(--cyan)">{detail}</span>
              <span className="min-h-10 text-sm leading-relaxed text-(--muted)">{desc}</span>
              <span className="mt-1 flex items-center justify-between gap-2 border-t border-(--pitch-rim) pt-3 text-xs font-extrabold text-(--cyan)">
                {trial ? 'Buka modul sesuai kelas' : allowed ? 'Mulai studio' : 'Premium Sekolah'}
                {allowed ? (
                  <ArrowRight size={16} aria-hidden="true" />
                ) : (
                  <LockKeyhole size={15} aria-hidden="true" />
                )}
              </span>
            </button>
          )
        })}
      </div>
      {locked && (
        <p
          role="status"
          className="rounded-2xl border border-(--pitch-rim) bg-(--accent-soft) p-3 text-sm"
        >
          Akses enam studio tersedia di sesi demo Premium Sekolah. Materi akun siswa yang sudah
          tersedia tetap dapat dibuka di bawah.
        </p>
      )}
      {active && premium && (
        <div ref={studio} tabIndex={-1} className="scroll-mt-24">
          <Suspense fallback={<p role="status">Memuat studio…</p>}>
            {active === 'periodic' ? (
              <PeriodicStudio onBack={back} />
            ) : catalog ? (
              <CatalogLab key={catalog.id} experiment={catalog} onBack={back} />
            ) : (
              <PrecisionLab key={active} mode={active as PrecisionMode} onBack={back} />
            )}
          </Suspense>
        </div>
      )}
    </section>
  )
}
