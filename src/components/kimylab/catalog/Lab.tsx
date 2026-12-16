import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Box, ClipboardList, RotateCcw, RotateCw } from 'lucide-react'
import Workbench from './Workbench'
import { atoms, flames, ratios, type Experiment } from './experiments'
import type { XIExperiment } from './grade-xi'
import type { XIIExperiment } from './grade-xii'

const control =
  'min-h-10 rounded-lg border px-3 py-2 text-sm font-semibold transition hover:border-(--cyan) focus-visible:outline-2 focus-visible:outline-(--cyan)'

export default function Lab({
  experiment,
  onBack,
}: {
  experiment: Experiment | XIExperiment | XIIExperiment
  onBack: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus()
  }, [])
  const [choice, setChoice] = useState(0)
  const [phase, setPhase] = useState(0)
  const [angle, setAngle] = useState(0.55)
  const [coefficients, setCoefficients] = useState([1, 1, 1])
  const [observed, setObserved] = useState<number[]>([])
  const station = 'presets' in experiment ? experiment : null
  const [hydrogen, oxygen, water] = coefficients
  const atom = atoms[choice]
  const sample = flames[choice]
  const ratio = ratios[choice]
  const outcomes = {
    atom: [
      atom &&
        `${atom.protons} proton · ${atom.neutrons} neutron · ${atom.shells.reduce((sum, n) => sum + n, 0)} elektron`,
      atom &&
        `Nomor atom ${atom.protons}. Nomor massa ${atom.protons + atom.neutrons}. Muatan ${atom.charge}. Kulit elektron: ${atom.shells.join('–')}. Model ini tidak menunjukkan lintasan elektron yang sebenarnya.`,
    ],
    flame: [
      sample && `${sample.sample} · ${sample.name}`,
      'Pemanasan memindahkan elektron ke tingkat energi lebih tinggi. Cahaya yang tampak dipancarkan saat elektron kembali ke tingkat energi yang lebih rendah. Warna virtual adalah pendekatan.',
    ],
    magnesium: [
      ['Pita Mg: 2,43 g', 'Terlihat cahaya putih dan terbentuk residu putih', 'Produk MgO: 4,03 g'][
        phase
      ],
      [
        'Neraca sudah ditara. Catat massa awal, lalu jalankan pemanasan virtual.',
        'Model menganggap magnesium bereaksi sempurna dengan oksigen: 2Mg + O₂ → 2MgO.',
        'Oksigen dari udara menyumbang sekitar 1,60 g. Nilai ini adalah model ideal, bukan hasil pengukuran aktual.',
      ][phase],
    ],
    mass: [
      phase === 0
        ? 'Massa sebelum reaksi: 200,0 g'
        : `Massa sesudah reaksi: ${choice === 0 ? '200,0' : '198,0'} g`,
      phase === 0
        ? 'Catat massa awal yang ditampilkan. Jalankan reaksi, lalu bandingkan kedua kondisi.'
        : choice === 0
          ? 'Balon mengembang. CO₂ tertahan dan tetap ikut ditimbang, jadi massa sistem tetap.'
          : 'Pada kondisi terbuka, sekitar 2,0 g CO₂ dalam model lepas ke udara. Massa yang terbaca turun, tetapi massa total termasuk gas tetap kekal.',
    ],
    equation: [
      hydrogen === water && oxygen * 2 === water
        ? 'Persamaan sudah setara'
        : 'Jumlah atom belum sama',
      `Reaktan: H = ${hydrogen * 2}, O = ${oxygen * 2}. Produk: H = ${water * 2}, O = ${water}. Carilah koefisien bilangan bulat terkecil.`,
    ],
    ratio: [ratio?.result, ratio?.note],
    green: [
      choice === 0
        ? '10 gelas sekali pakai menjadi sampah'
        : '0 gelas sekali pakai dalam skenario isi ulang',
      choice === 0
        ? 'Setiap porsi memakai gelas baru. Coba stasiun isi ulang untuk membandingkan pencegahan sampah.'
        : 'Gelas digunakan kembali, sehingga sampah dicegah sejak awal. Angka ini hanya menghitung gelas sekali pakai; pencucian tetap membutuhkan air dan energi.',
    ],
  }
  const outcome =
    'presets' in experiment
      ? phase
        ? [
            experiment.presets[choice].result,
            [experiment.presets[choice].note, experiment.explanation].filter(Boolean).join(' '),
          ]
        : ['Belum dijalankan', 'Pilih kondisi, buat prediksi, lalu jalankan simulasi.']
      : outcomes[experiment.id]

  function choices(labels: string[], label: string) {
    return (
      <fieldset>
        <legend className="mb-2 text-xs font-semibold text-(--muted)">{label}</legend>
        <div className="flex flex-wrap gap-2">
          {labels.map((item, index) => (
            <button
              key={item}
              type="button"
              aria-pressed={choice === index}
              className={`${control} ${choice === index ? 'border-(--cyan) bg-(--accent-soft) text-(--cyan)' : 'border-(--border)'}`}
              onClick={() => {
                setChoice(index)
                setPhase(0)
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </fieldset>
    )
  }

  return (
    <section aria-labelledby="lab-title" className="grid gap-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex w-fit items-center gap-2 rounded-lg py-2 text-sm font-bold text-(--cyan)"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Kembali ke katalog
      </button>
      <div>
        <div className="mb-2 font-mono text-xs tracking-wide text-(--cyan)">
          {experiment.kind} · {experiment.source}
        </div>
        <h2
          ref={heading}
          tabIndex={-1}
          id="lab-title"
          className="font-(--rounded) text-3xl font-black sm:text-4xl"
        >
          {experiment.title}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-(--muted)">{experiment.goal}</p>
      </div>
      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
        <div className="relative isolate min-h-72 overflow-hidden rounded-2xl border border-[#304b76] bg-[radial-gradient(ellipse_at_44%_25%,#263968_0%,#111e3b_54%,#080f22_100%)] sm:min-h-95">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-30 [background-image:radial-gradient(#91b1ef_1px,transparent_1px)] [background-size:20px_20px]"
          />
          <Workbench
            id={experiment.id}
            choice={choice}
            phase={phase}
            coefficients={coefficients}
            angle={angle}
          />
          <p className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 rounded-md border border-cyan-200/25 bg-[#09172b]/90 px-2.5 py-1.5 font-mono text-[10px] tracking-wider text-cyan-100">
            <Box size={13} aria-hidden="true" /> MEJA LAB 3D
          </p>
          <div className="absolute right-4 bottom-4 flex gap-2">
            <button
              type="button"
              aria-label="Putar kamera ke kiri"
              className={`${control} border-slate-600 bg-slate-950/80 text-cyan-100`}
              onClick={() => setAngle((value) => value - Math.PI / 6)}
            >
              <RotateCcw size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Putar kamera ke kanan"
              className={`${control} border-slate-600 bg-slate-950/80 text-cyan-100`}
              onClick={() => setAngle((value) => value + Math.PI / 6)}
            >
              <RotateCw size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="grid content-start gap-4 rounded-2xl border border-(--border) bg-(--glass) p-4 sm:p-5">
          <p className="text-xs leading-relaxed text-(--muted)">
            <strong className="text-(--ink)">Alat virtual:</strong> {experiment.tools}
          </p>
          {station && (
            <>
              {choices(
                station.presets.map((preset) => preset.label),
                station.variable,
              )}
              <button
                type="button"
                className="button primary justify-self-start whitespace-normal"
                onClick={() => {
                  setPhase(phase ? 0 : 1)
                  if (!phase)
                    setObserved((current) =>
                      current.includes(choice) ? current : [...current, choice],
                    )
                }}
              >
                {phase ? 'Ulangi kondisi' : 'Jalankan simulasi'}
              </button>
            </>
          )}
          {experiment.id === 'atom' &&
            choices(
              atoms.map((item) => item.label),
              'Pilih model atom',
            )}
          {experiment.id === 'flame' &&
            choices(
              flames.map((item) => item.sample),
              'Pilih sampel virtual',
            )}
          {experiment.id === 'ratio' &&
            choices(
              ratios.map((item) => item.law),
              'Pilih hukum yang dibandingkan',
            )}
          {experiment.id === 'green' &&
            choices(['Gelas sekali pakai', 'Stasiun isi ulang'], 'Pilih skenario kantin')}
          {experiment.id === 'magnesium' && (
            <button
              type="button"
              className="button primary justify-self-start whitespace-normal"
              onClick={() => setPhase((value) => (value + 1) % 3)}
            >
              {['Jalankan pemanasan virtual', 'Timbang produk', 'Ulangi percobaan'][phase]}
            </button>
          )}
          {experiment.id === 'mass' && (
            <>
              {choices(['Sistem tertutup', 'Sistem terbuka'], 'Pilih kondisi percobaan')}
              <button
                type="button"
                className="button primary justify-self-start"
                onClick={() => setPhase((value) => 1 - value)}
              >
                {phase ? 'Ulangi penimbangan' : 'Jalankan reaksi virtual'}
              </button>
            </>
          )}
          {experiment.id === 'equation' && (
            <fieldset>
              <legend className="mb-2 text-xs font-semibold text-(--muted)">
                Koefisien reaksi
              </legend>
              <div className="flex flex-wrap gap-3">
                {['H₂', 'O₂', 'H₂O'].map((formula, index) => (
                  <label key={formula} className="flex items-center gap-2 text-sm font-bold">
                    <select
                      className={`${control} border-(--border) bg-(--inset)`}
                      aria-label={`Koefisien ${formula}`}
                      value={coefficients[index]}
                      onChange={(event) => {
                        const value = Number(event.target.value)
                        setCoefficients((current) =>
                          current.map((old, i) => (i === index ? value : old)),
                        )
                      }}
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                    {formula}
                    {index < 2 && (
                      <span aria-hidden="true" className="text-(--muted)">
                        {index === 0 ? '+' : '→'}
                      </span>
                    )}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <div
            aria-live="polite"
            className="rounded-xl border border-(--border) bg-(--inset) p-3.5"
          >
            <p className="mb-2 flex items-center gap-2 font-mono text-[10px] tracking-wider text-(--cyan)">
              <ClipboardList size={14} aria-hidden="true" /> HASIL PENGAMATAN
            </p>
            <p className="text-sm font-extrabold">{outcome[0]}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-(--muted)">{outcome[1]}</p>
          </div>
          {station && observed.length > 0 && (
            <div className="border-t border-(--border) pt-3">
              <p className="mb-2 font-mono text-[10px] tracking-wider text-(--cyan)">
                CATATAN PERBANDINGAN
              </p>
              <dl className="grid gap-2 text-xs leading-relaxed">
                {observed.map((index) => (
                  <div key={index}>
                    <dt className="font-bold">{station.presets[index].label}</dt>
                    <dd className="text-(--muted)">{station.presets[index].result}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
      <p className="text-xs leading-relaxed text-(--muted)">
        Untuk pembelajaran virtual. Model, warna, dan data ilustrasi bukan panduan melakukan
        percobaan fisik.
      </p>
    </section>
  )
}
