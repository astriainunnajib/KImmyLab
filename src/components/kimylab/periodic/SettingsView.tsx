'use client'

import { useState } from 'react'
import {
  CheckCircle2,
  Flame,
  Info,
  MessageSquare,
  Send,
  Sliders,
  Sparkles,
} from 'lucide-react'
import type { DensityUnit, EnergyUnit, GlobalUnits, TempUnit } from './chemistry-engine'

export interface AnimationPreferences {
  defaultView: 'struktur' | 'orbital' | 'arsip'
  playing: boolean
  speed: number
}

const FEEDBACK_CHIPS = [
  'Data Lebih Banyak',
  'Laporkan Bug',
  'Alat Baru',
  'Antarmuka / Desain',
] as const

const CHANGELOG_ENTRIES = [
  {
    version: 'v2.4 · Terbaru',
    title: 'Studio Uji Nyala & Spektrum Emisi',
    desc: 'Laboratorium uji nyala ruang gelap dengan pembakar Bunsen interaktif, mode tantangan ion, serta spektrum emisi garis (I & II) pada seluruh unsur.',
  },
  {
    version: 'v2.3',
    title: 'Studio Bentuk Molekul (VSEPR) 3D',
    desc: 'Simulator 4 tab lengkap: Model 3D + 7 langkah Pelajaran Terpandu, Molekul Nyata dengan diagram Lewis 2D, tabel Belajar, dan kuis Latihan interaktif.',
  },
  {
    version: 'v2.2',
    title: 'Atlas Orbital SPDF & Lab Virtual',
    desc: 'Eksplorasi 16 orbital s, p, d, f dalam mode Transparan, Padat, dan Massa Jenis lengkap dengan grafik distribusi radial serta simulasi reaksi logam di air.',
  },
  {
    version: 'v2.1',
    title: 'Studio Lembar Kerja & Penyeimbang Persamaan',
    desc: 'Generator lembar kerja penyetaraan & identifikasi jenis reaksi yang siap cetak, plus mode latihan otomatis dan timbangan stoikiometri visual.',
  },
  {
    version: 'v2.0',
    title: 'Tabel 118 Unsur, Arsip Sejarah & 36 Ion',
    desc: 'Kartu detail unsur 4 halaman, linimasa penemuan, serta pustaka 36 ion monoatomik dan poliatomik lengkap dengan animasi 3D Atom → Ion.',
  },
]

export default function SettingsView({
  units,
  onChangeUnits,
  animPrefs,
  onChangeAnimPrefs,
}: {
  units: GlobalUnits
  onChangeUnits: (next: GlobalUnits) => void
  animPrefs: AnimationPreferences
  onChangeAnimPrefs: (next: AnimationPreferences) => void
}) {
  const [selectedChip, setSelectedChip] = useState<string>('Data Lebih Banyak')
  const [feedbackText, setFeedbackText] = useState('')
  const [feedbackSent, setFeedbackSent] = useState(false)

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault()
    if (!feedbackText.trim()) return
    setFeedbackSent(true)
    setFeedbackText('')
  }

  return (
    <div className="mx-auto max-w-[1220px] px-4 py-8 sm:px-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Pengaturan</h1>
        <p className="mt-1 text-xs font-semibold tracking-widest text-slate-400 uppercase">
          Preferensi Tampilan, Animasi Elektron & Satuan Global
        </p>
      </div>

      {/* 3-Column Bento Grid matching 06:13 - 06:17 */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Column 1: Info + Animasi Elektron */}
        <div className="space-y-5">
          <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-sky-50 text-sky-600">
                <Info size={18} />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">Tentang KimyLab Periodik</h2>
                <p className="text-[11px] text-slate-400">Edisi Bahasa Indonesia · 118 Unsur</p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              Studio kimia interaktif yang memadukan Tabel Periodik 118 unsur, 36 ion umum, 7 alat
              kimia SMA, dan ruang belajar mandiri dalam satu antarmuka responsif berbasis WebGL.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-500">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1">Model Bohr & Orbital 3D</span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1">VSEPR Interaktif</span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1">Tersimpan Lokal</span>
            </div>
          </section>

          <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                <Sliders size={18} />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">Animasi Elektron</h2>
                <p className="text-[11px] text-slate-400">Kontrol default jendela detail unsur</p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {/* Default View */}
              <div>
                <label className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Tampilan Default
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
                  {(
                    [
                      ['struktur', 'Struktur'],
                      ['orbital', 'Orbital'],
                      ['arsip', 'Arsip'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onChangeAnimPrefs({ ...animPrefs, defaultView: id })}
                      className={`rounded-lg py-1.5 text-xs font-bold transition ${
                        animPrefs.defaultView === id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Playback Toggle */}
              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
                <div>
                  <div className="text-xs font-bold text-slate-800">Pemutaran Otomatis</div>
                  <div className="text-[11px] text-slate-400">Putar orbit elektron saat dibuka</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={animPrefs.playing}
                  aria-label="Pemutaran otomatis elektron"
                  onClick={() => onChangeAnimPrefs({ ...animPrefs, playing: !animPrefs.playing })}
                  className={`relative h-6 w-11 rounded-full transition ${
                    animPrefs.playing ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-xs transition-transform ${
                      animPrefs.playing ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Speed Slider */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="electron-speed" className="font-bold text-slate-700">
                    Kecepatan Orbit
                  </label>
                  <span className="font-mono font-bold text-indigo-600">
                    {animPrefs.speed.toFixed(1)}×
                  </span>
                </div>
                <input
                  id="electron-speed"
                  type="range"
                  min={0.2}
                  max={2}
                  step={0.1}
                  value={animPrefs.speed}
                  onChange={(e) =>
                    onChangeAnimPrefs({ ...animPrefs, speed: Number(e.target.value) })
                  }
                  className="mt-2 w-full accent-indigo-600"
                />
                <div className="mt-0.5 flex justify-between text-[10px] text-slate-400">
                  <span>0,2× (Lambat)</span>
                  <span>1,0×</span>
                  <span>2,0× (Cepat)</span>
                </div>
              </div>

              {/* Mass Precision */}
              <div>
                <label className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Tampilan Massa Atom
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
                  {(
                    [
                      ['1', '1 Desimal (47,9)'],
                      ['full', 'Presisi Penuh (47,867)'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onChangeUnits({ ...units, massPrecision: id })}
                      className={`rounded-lg px-2 py-1.5 text-[11px] font-bold transition ${
                        units.massPrecision === id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Column 2: Satuan Global + Kirim Saran */}
        <div className="space-y-5">
          <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                <Sparkles size={18} />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">Satuan Global</h2>
                <p className="text-[11px] text-slate-400">
                  Diterapkan langsung ke seluruh kartu data unsur
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {/* Suhu */}
              <div>
                <label className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Suhu (Titik Leleh & Didih)
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
                  {(
                    [
                      ['C', '°C (Celsius)'],
                      ['F', '°F (Fahrenheit)'],
                      ['K', 'K (Kelvin)'],
                    ] as Array<[TempUnit, string]>
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onChangeUnits({ ...units, temp: id })}
                      className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
                        units.temp === id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Massa Jenis */}
              <div>
                <label className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Massa Jenis
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
                  {(
                    [
                      ['g/cm3', 'g/cm³'],
                      ['kg/m3', 'kg/m³'],
                      ['lb/ft3', 'lb/ft³'],
                    ] as Array<[DensityUnit, string]>
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onChangeUnits({ ...units, density: id })}
                      className={`rounded-lg py-1.5 text-xs font-bold transition ${
                        units.density === id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Energi */}
              <div>
                <label className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Energi Ionisasi & Afinitas
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
                  {(
                    [
                      ['kJ/mol', 'kJ/mol'],
                      ['eV', 'eV (Elektronvolt)'],
                    ] as Array<[EnergyUnit, string]>
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onChangeUnits({ ...units, energy: id })}
                      className={`rounded-lg py-1.5 text-xs font-bold transition ${
                        units.energy === id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Kirim Saran */}
          <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-amber-50 text-amber-600">
                <MessageSquare size={18} />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">Kirim Saran</h2>
                <p className="text-[11px] text-slate-400">Bantu kami menyempurnakan KimyLab</p>
              </div>
            </div>

            {feedbackSent ? (
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center">
                <CheckCircle2 size={24} className="mx-auto text-emerald-600" />
                <p className="mt-2 text-xs font-bold text-emerald-900">
                  Terima kasih atas masukanmu!
                </p>
                <p className="mt-0.5 text-[11px] text-emerald-700">
                  Catatan kategori “{selectedChip}” telah dicatat.
                </p>
                <button
                  type="button"
                  onClick={() => setFeedbackSent(false)}
                  className="mt-3 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-emerald-700 shadow-2xs"
                >
                  Kirim saran lain
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitFeedback} className="mt-4 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {FEEDBACK_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setSelectedChip(chip)}
                      className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                        selectedChip === chip
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Tulis ide alat kimia baru, koreksi data, atau saran tampilan…"
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
                >
                  <Send size={13} /> Kirim Masukan
                </button>
              </form>
            )}
          </section>
        </div>

        {/* Column 3: Catatan Pembaruan (Changelog) */}
        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-orange-50 text-orange-600">
              <Flame size={18} />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">Catatan Pembaruan</h2>
              <p className="text-[11px] text-slate-400">Fitur terbaru di KimyLab Periodik</p>
            </div>
          </div>

          <ol className="mt-5 space-y-4 border-l-2 border-slate-100 pl-4">
            {CHANGELOG_ENTRIES.map((item) => (
              <li key={item.version} className="relative">
                <span className="absolute top-1 -left-[21px] size-2.5 rounded-full border-2 border-white bg-indigo-500" />
                <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                  {item.version}
                </span>
                <h3 className="mt-1 text-xs font-extrabold text-slate-900">{item.title}</h3>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{item.desc}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  )
}
