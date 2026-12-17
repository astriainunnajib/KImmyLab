'use client'

import { lazy, Suspense, useId, useState, type ReactNode } from 'react'
import {
  ArrowRight,
  Atom,
  Beaker,
  BookOpen,
  Boxes,
  FlaskConical,
  Layers3,
  Leaf,
  Play,
} from 'lucide-react'
import { theories } from '@/components/kimylab/lab-data'
import { xiExperiments } from '@/components/kimylab/catalog/grade-xi'
import { xiiExperiments } from '@/components/kimylab/catalog/grade-xii'

const Lab = lazy(() => import('@/components/kimylab/catalog/Lab'))
const areas = [
  { id: 'labs', name: 'Labs & Games', icon: FlaskConical },
  { id: 'playbooks', name: 'Playbooks', icon: BookOpen },
  { id: 'sandbox', name: 'Sandbox', icon: Atom },
  { id: 'builder', name: 'Lab Builder', icon: Layers3 },
  { id: 'ukm', name: 'Untuk UKM', icon: Leaf },
] as const

const sandboxLabs = [
  ...xiExperiments.filter(({ id }) => ['xi-shape', 'xi-shift'].includes(id)),
  ...xiiExperiments.filter(({ id }) => id === 'xii-polymer'),
]
const productLabs = xiiExperiments.filter(({ id }) => ['xii-organic', 'xii-indicator'].includes(id))
const allLabs = [...sandboxLabs, ...productLabs]
type Experiment = (typeof allLabs)[number]

const darkButton =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#c1efe3] px-4 py-2 text-sm font-extrabold text-[#183c3b] hover:bg-[#d9faf1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a7dcef]'

function LabCards({
  entries,
  play,
}: {
  entries: readonly Experiment[]
  play: (entry: Experiment) => void
}) {
  return (
    <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {entries.map((entry) => (
        <article
          key={entry.id}
          className="flex flex-col items-start gap-3 rounded-2xl border border-[#dddff5] bg-[#f8fbff] p-4 text-[#18223b] motion-safe:transition-transform motion-safe:hover:-translate-y-1"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-[#e1dbfa] text-[#51457a]">
            <Beaker size={20} aria-hidden="true" />
          </span>
          <h3 className="font-(--rounded) text-lg font-black">{entry.title}</h3>
          <p className="text-sm leading-relaxed text-[#455773]">{entry.description}</p>
          <button type="button" onClick={() => play(entry)} className={`mt-auto ${darkButton}`}>
            <Play size={15} aria-hidden="true" /> Mainkan model 3D
          </button>
        </article>
      ))}
    </div>
  )
}

export default function LabWorkspace({ children }: { children: ReactNode }) {
  const id = useId()
  const [active, setActive] = useState(0)
  const [experiment, setExperiment] = useState<Experiment | null>(null)
  const [template, setTemplate] = useState(allLabs[0].id)
  const [note, setNote] = useState('')
  const selected = allLabs.find((entry) => entry.id === template) ?? allLabs[0]
  const area = areas[active].id

  function selectTab(index: number) {
    setActive(index)
    setExperiment(null)
  }

  return (
    <section aria-label="Ruang belajar KimyLab" className="min-w-0 space-y-4">
      <div className="rounded-[1.65rem] border border-[#303b58] bg-[#121b31] p-3 text-[#edf3ff] sm:p-4">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 px-2">
          <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#b9b4ef]">
            KIMYLAB / RUANG BELAJAR
          </p>
          <p className="text-xs text-[#bfcce1]">Seru Bereaksi, Aman Berkreasi bersama KimyLab</p>
        </div>
        <div role="tablist" aria-label="Menu dashboard" className="flex flex-wrap gap-1.5">
          {areas.map(({ name, icon: Icon }, index) => (
            <button
              key={name}
              id={`${id}-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={active === index}
              aria-controls={`${id}-panel`}
              tabIndex={active === index ? 0 : -1}
              onClick={() => selectTab(index)}
              onKeyDown={(event) => {
                if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return
                event.preventDefault()
                const next =
                  event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                      ? areas.length - 1
                      : (index + (event.key === 'ArrowRight' ? 1 : -1) + areas.length) %
                        areas.length
                selectTab(next)
                document.getElementById(`${id}-tab-${next}`)?.focus()
              }}
              className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-xs font-extrabold text-[#d6e0f5] hover:bg-[#293550] focus-visible:outline-2 focus-visible:outline-[#b7dcf6] aria-selected:bg-[#dde1fa] aria-selected:text-[#282c50] sm:px-4 sm:text-sm"
            >
              <Icon size={16} aria-hidden="true" /> {name}
            </button>
          ))}
        </div>
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} tabIndex={0}>
        {area === 'labs' ? (
          children
        ) : experiment ? (
          <Suspense fallback={<p role="status">Memuat laboratorium 3D…</p>}>
            <Lab key={experiment.id} experiment={experiment} onBack={() => setExperiment(null)} />
          </Suspense>
        ) : area === 'playbooks' ? (
          <div className="rounded-[1.65rem] border border-[#d8e2f2] bg-[#f8faff] bg-[linear-gradient(to_right,#e6ebf6_1px,transparent_1px),linear-gradient(to_bottom,#e6ebf6_1px,transparent_1px)] bg-size-[22px_22px] p-5 text-[#223452] sm:p-8">
            <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#5e5283]">
              BUKU KERJA KIMYLAB
            </p>
            <h2 className="mt-2 font-(--rounded) text-3xl font-black sm:text-4xl">Playbooks</h2>
            <p className="mt-2 text-sm text-[#43536f]">
              Baca konsepnya, lalu lihat bagaimana konsep itu bekerja di laboratorium virtual.
            </p>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {theories.map(({ title, text }, index) => (
                <details key={title} className="rounded-2xl border border-[#d8e2f2] bg-white p-4">
                  <summary className="cursor-pointer font-bold">
                    <span className="mr-2 font-mono text-xs text-[#685e91]">0{index + 1}</span>
                    {title}
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-[#43536f]">{text}</p>
                </details>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                selectTab(0)
                document.getElementById(`${id}-tab-0`)?.focus()
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#e5ddfa] px-4 py-2.5 text-sm font-extrabold text-[#403362] hover:bg-[#dcd2f8]"
            >
              Lihat praktikum per kelas <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="rounded-[1.65rem] border border-[#34415d] bg-[#182339] p-5 text-[#edf3ff] sm:p-8">
            <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#b5e2ee]">
              {area === 'builder' ? 'RUANG PERENCANAAN' : 'MODEL 3D DARI KATALOG'}
            </span>
            <h2 className="mt-2 font-(--rounded) text-3xl font-black">{areas[active].name}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#c4d0e5]">
              {area === 'sandbox'
                ? 'Ubah pilihan pada model yang tersedia, amati hasilnya, lalu ulangi tanpa batas percobaan.'
                : area === 'ukm'
                  ? 'Kenali dasar penyabunan dan penggunaan indikator lewat model edukasi. Bukan resep produksi atau pengganti uji mutu.'
                  : 'Pilih model KimyLab sebagai dasar, tulis hipotesis, lalu uji di simulasi. Draf hanya tersedia selama halaman ini terbuka.'}
            </p>
            {area === 'builder' ? (
              <div className="mt-5 grid max-w-xl gap-4">
                <label className="grid gap-2 text-sm font-bold">
                  Model percobaan
                  <select
                    value={template}
                    onChange={(event) => {
                      const entry = allLabs.find(({ id }) => id === event.target.value)
                      if (entry) setTemplate(entry.id)
                    }}
                    className="min-h-10 rounded-xl border border-[#62708d] bg-[#25324c] p-2 text-[#edf3ff]"
                  >
                    {allLabs.map((entry) => (
                      <option key={entry.id} value={entry.id}>
                        {entry.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-bold">
                  Hipotesis
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Jika variabel ini berubah, saya memperkirakan…"
                    className="min-h-24 rounded-xl border border-[#62708d] bg-[#25324c] p-3 text-[#edf3ff] placeholder:text-[#aebcd4]"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setExperiment(selected)}
                  className={`w-fit ${darkButton}`}
                >
                  <Boxes size={16} aria-hidden="true" /> Uji model pilihan
                </button>
              </div>
            ) : (
              <LabCards
                entries={area === 'sandbox' ? sandboxLabs : productLabs}
                play={setExperiment}
              />
            )}
          </div>
        )}
      </div>
    </section>
  )
}
