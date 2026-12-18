'use client'
import { lazy, Suspense, useEffect, useState, useRef } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  FlaskConical,
  RotateCcw,
  Star,
  LockKeyhole,
  Volume2,
  X,
} from 'lucide-react'
import { books, stations, value, type StationId, type Run } from '@/data/classroom'
import { useStationEngineStore } from '@/store/useStationEngineStore'
const Scene = lazy(() => import('@/scene3d/classroom/ClassroomScene'))
const surface =
  'rounded-2xl border border-(--pitch-rim) bg-(--pitch-glass) shadow-sm backdrop-blur-xl'
const button =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-(--pitch-rim) px-3 py-2 text-sm font-bold hover:bg-(--accent-soft) focus-visible:outline-2 focus-visible:outline-(--cyan) aria-pressed:bg-(--accent-soft) aria-pressed:text-(--cyan) disabled:opacity-50'
const primary =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#12687b] px-4 py-2 text-sm font-extrabold text-white hover:bg-[#12596b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--cyan)'
const fmt = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })
const lines = ['#2e90be', '#d87435', '#1b9c77']
const order: StationId[] = ['mass', 'rate', 'heat', 'atom']
function Graph({ run, p }: { run: Run; p: number }) {
  const [min, max] = run.domain
  return (
    <figure className={`${surface} p-4`}>
      <figcaption className="mb-2 text-sm font-extrabold">
        {run.label} · {run.unit}
      </figcaption>
      <svg
        viewBox="0 0 320 126"
        role="img"
        aria-label={`Grafik ${run.label}, ${run.unit} terhadap waktu`}
        className="w-full"
      >
        <path d="M31 12V102H305" fill="none" stroke="currentColor" opacity=".45" />
        <g fontSize="9" fill="currentColor">
          <text x="2" y="16">
            {max}
          </text>
          <text x="2" y="104">
            {min}
          </text>
          <text x="30" y="118">
            0
          </text>
          <text x="259" y="118">
            Waktu · 5 dtk
          </text>
        </g>
        {run.lines.map((l, i) => (
          <polyline
            key={l[0]}
            points={Array.from({ length: 37 }, (_, n) => {
              const t = (n / 36) * p
              return `${31 + t * 274},${102 - ((value(l, t) - min) / (max - min)) * 90}`
            }).join(' ')}
            stroke={lines[i]}
            strokeWidth="3"
            fill="none"
            strokeLinejoin="round"
          />
        ))}
      </svg>
      <ul className="flex flex-wrap gap-2 text-xs">
        {run.lines.map((l, i) => (
          <li className="flex items-center gap-1.5" key={l[0]}>
            <span
              aria-hidden
              className="size-2 rounded-full"
              style={{ backgroundColor: lines[i] }}
            />
            {l[0]}:{' '}
            <b>
              {fmt.format(value(l, p))} {run.unit}
            </b>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-(--muted)">
        Data ilustratif. Bukan hasil pengukuran laboratorium.
      </p>
    </figure>
  )
}
function Reader({ book, onClose }: { book: (typeof books)[number]; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [page, setPage] = useState(0)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      className="m-auto w-[min(91vw,36rem)] rounded-3xl border border-[#55748c] bg-[#102131] p-6 text-white backdrop:bg-slate-950/70"
    >
      <div className="flex justify-between gap-3">
        <p className="text-xs font-bold tracking-widest text-cyan-200">BAB POP-UP · {book.level}</p>
        <button aria-label="Tutup bacaan" type="button" onClick={() => dialog.current?.close()}>
          <X size={20} />
        </button>
      </div>
      <h3 className="mt-2 text-2xl font-black">{book.title}</h3>
      <div className="my-5 rounded-xl bg-white/10 p-5">
        <BookOpen aria-hidden className="mb-3 text-cyan-200" />
        <p>{book.pages[page]}</p>
      </div>
      <div className="flex items-center justify-between">
        <button
          type="button"
          className={button}
          disabled={page === 0}
          onClick={() => setPage(page - 1)}
        >
          Sebelumnya
        </button>
        <span className="text-sm">
          {page + 1} / {book.pages.length}
        </span>
        <button
          type="button"
          className={button}
          disabled={page === book.pages.length - 1}
          onClick={() => setPage(page + 1)}
        >
          Berikutnya
        </button>
      </div>
    </dialog>
  )
}
function Video({ onStatus }: { onStatus: (status: string) => void }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    let alive = true
    let feed: MediaStream | undefined
    async function start() {
      try {
        feed = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        })
        if (!alive) {
          feed.getTracks().forEach((t) => t.stop())
          return
        }
        if (ref.current) ref.current.srcObject = feed
        onStatus('Kamera aktif · tanpa pelacakan permukaan')
      } catch {
        if (alive) onStatus('Kamera tidak tersedia. Menampilkan meja virtual.')
      }
    }
    void start()
    return () => {
      alive = false
      feed?.getTracks().forEach((t) => t.stop())
    }
  }, [onStatus])
  return (
    <video
      ref={ref}
      autoPlay
      muted
      playsInline
      className="absolute inset-0 size-full object-cover"
      aria-label="Tampilan kamera perangkat"
    />
  )
}
export default function XRClassroom({
  premium,
  upgrade,
  openTrial,
  trialGrade,
  openXR,
}: {
  premium: boolean
  upgrade: () => void
  openTrial?: () => void
  trialGrade?: string
  openXR: () => void
}) {
  const [show, setShow] = useState(false),
    [bookIndex, setBook] = useState(2),
    [reader, setReader] = useState(false),
    [entered, setEntered] = useState(false),
    [audio, setAudio] = useState(false),
    [hint, setHint] = useState(false),
    [inspect, setInspect] = useState(false),
    [camera, setCamera] = useState(false),
    [status, setStatus] = useState(''),
    [revision, setRevision] = useState(0),
    [progress, setProgress] = useState(0)
  const store = useStationEngineStore()
  const book = books[bookIndex]
  const station = stations[store.id]
  const step = station.steps[store.index]
  const done = !step
  const lab = entered && premium
  const target = step?.kind === 'action' && !store.pending ? step.target : -1
  const subtitle = store.pending
    ? 'Amati perubahan pada grafik.'
    : (store.evidence ?? step?.text ?? station.summary)
  useEffect(() => {
    if (!lab || !store.pending) return
    const start = performance.now()
    const timer = window.setInterval(() => {
      const p = Math.min(1, (performance.now() - start) / 5000)
      setProgress(p)
      if (p === 1) {
        window.clearInterval(timer)
        store.settle()
      }
    }, 45)
    return () => window.clearInterval(timer)
  }, [lab, store.pending, store.settle])
  useEffect(() => {
    if (!show || !lab || !audio || !('speechSynthesis' in window)) return
    const u = new SpeechSynthesisUtterance(subtitle)
    u.lang = 'id-ID'
    const voice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase() === 'id-id')
    if (voice) u.voice = voice
    speechSynthesis.speak(u)
    return () => speechSynthesis.cancel()
  }, [show, lab, audio, subtitle])
  function launch(id: StationId) {
    if (!premium) {
      upgrade()
      return
    }
    store.start(id)
    setEntered(true)
    setInspect(false)
    setHint(false)
    setProgress(0)
  }
  function activate(n: number) {
    if (!lab || target < 0) return
    if (target === n) {
      setHint(false)
      setProgress(0)
    }
    store.activate(n)
  }
  function lobby() {
    setEntered(false)
    setCamera(false)
    setStatus('')
    setInspect(false)
  }
  const trialBook =
    (bookIndex === 1 && trialGrade === '10') || (bookIndex === 2 && trialGrade === '11')
  const readable = premium || bookIndex === 0 || trialBook
  const ids: readonly StationId[] = book.ids
  return (
    <section className={`${surface} mb-6 overflow-hidden`} aria-label="Lobi Kelas 3D KimyLab">
      <header className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
        <div>
          <p className="eyebrow">KIMYLAB / RUANG BELAJAR XR</p>
          <h2 className="font-(--rounded) text-2xl font-black sm:text-3xl">
            {lab ? station.title : 'Lobi Kelas 3D KimyLab'}
          </h2>
        </div>
        <button
          type="button"
          className={show ? button : primary}
          onClick={() => {
            if (show) lobby()
            setShow(!show)
          }}
        >
          {show ? 'Tutup ruang kelas' : 'Jelajahi ruang kelas'} <ArrowRight size={16} />
        </button>
      </header>
      {show && (
        <div className="space-y-4 px-4 pb-4 sm:px-5 sm:pb-5">
          {lab && (
            <div className="flex flex-wrap gap-2 print:hidden">
              <button type="button" className={button} onClick={lobby}>
                <ArrowLeft size={16} /> Lobi kelas
              </button>
              {order.map((id) => (
                <button
                  type="button"
                  key={id}
                  className={button}
                  aria-pressed={id === store.id}
                  onClick={() => launch(id)}
                >
                  {stations[id].title}
                  {store.results[id] && <Star size={13} aria-label="Selesai" />}
                </button>
              ))}
            </div>
          )}
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(18rem,1fr)]">
            <div
              className="relative h-[25rem] overflow-hidden rounded-2xl border border-slate-500/40 bg-[#aebfd0] sm:h-[35rem] print:hidden"
              onDoubleClick={() => {
                if (lab && store.id !== 'atom') setInspect((v) => !v)
              }}
            >
              {lab && camera && <Video onStatus={setStatus} />}
              <Suspense
                fallback={
                  <p role="status" className="p-4 text-sm text-slate-900">
                    Menyiapkan ruang 3D…
                  </p>
                }
              >
                <Scene
                  key={revision}
                  book={bookIndex}
                  onBook={setBook}
                  id={lab ? store.id : null}
                  target={target}
                  onAction={activate}
                  counts={store.counts}
                  progress={progress}
                  inspect={lab && inspect}
                  cameraMode={lab && camera && status.startsWith('Kamera aktif')}
                />
              </Suspense>
              <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-slate-950/85 px-3 py-1.5 text-xs font-bold text-white">
                {lab ? 'LAB VIRTUAL · 3D' : 'LOBI · PILIH BUKU'}
              </p>
              <p className="pointer-events-none absolute inset-x-3 bottom-3 rounded-xl bg-slate-950/90 px-4 py-2 text-center text-sm text-white">
                {lab
                  ? subtitle
                  : 'Pilih buku · Seret untuk melihat sekitar · Gulir untuk memperbesar'}
              </p>
            </div>
            {lab ? (
              <div className="space-y-3" aria-live="polite">
                {done ? (
                  <div className={`${surface} p-5`}>
                    <p className="eyebrow">STASIUN SELESAI</p>
                    <h3 className="my-2 text-xl font-black">{station.title}</h3>
                    <p
                      className="mb-3 flex gap-1 text-amber-500"
                      aria-label={`${store.results[store.id]} dari 3 bintang`}
                    >
                      {[1, 2, 3].map((i) => (
                        <Star
                          key={i}
                          fill={i <= (store.results[store.id] ?? 0) ? 'currentColor' : 'none'}
                        />
                      ))}
                    </p>
                    <p>{station.summary}</p>
                    <p className="mt-2 text-sm text-(--muted)">
                      {store.mistakes} koreksi. Kesalahan adalah cara ilmuwan belajar.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2 print:hidden">
                      <button
                        type="button"
                        className={primary}
                        onClick={() => launch(order[(order.indexOf(store.id) + 1) % order.length])}
                      >
                        Stasiun berikutnya
                      </button>
                      <button type="button" className={button} onClick={() => window.print()}>
                        Cetak laporan / PDF
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className={`${surface} p-4`}>
                    <p className="eyebrow">
                      LANGKAH {store.index + 1} DARI {station.steps.length}
                    </p>
                    <h3 className="mt-2 font-bold">
                      {step.kind === 'prediction'
                        ? 'Prediksi'
                        : step.kind === 'check'
                          ? 'Cek pemahaman'
                          : 'Uji dan amati'}
                    </h3>
                    <p className="my-2 text-sm">{step.text}</p>
                    {step.kind === 'action' ? (
                      <>
                        <div className="flex flex-wrap gap-2">
                          {station.objects.map((label, n) => (
                            <button
                              key={label}
                              type="button"
                              className={button}
                              aria-pressed={n === target}
                              disabled={store.pending}
                              onClick={() => activate(n)}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          className="mt-3 text-sm font-bold text-(--cyan)"
                          onClick={() => setHint(!hint)}
                        >
                          Petunjuk
                        </button>
                        {hint && (
                          <p className="mt-1 text-sm">
                            {target < 0
                              ? 'Tunggu grafik selesai.'
                              : `Ikuti panah atau pilih ${station.objects[target]}.`}
                          </p>
                        )}
                      </>
                    ) : (
                      <>
                        <p className="mb-2 text-xs text-(--muted)">
                          {step.kind === 'prediction' ? 'Buat dugaan terbaikmu, lalu uji.' : ''}
                        </p>
                        <div className="grid gap-2">
                          {step.answers.map((a, n) => (
                            <button
                              key={a}
                              type="button"
                              className={button}
                              disabled={store.answer !== null}
                              aria-pressed={store.answer === n}
                              onClick={() => store.choose(n)}
                            >
                              {a}
                            </button>
                          ))}
                        </div>
                        {store.answer !== null && (
                          <div className="mt-3">
                            <p className="mb-3 text-sm">
                              {step.kind === 'prediction'
                                ? 'Dugaan dicatat. Sekarang uji dengan model.'
                                : store.answer === step.correct
                                  ? 'Tepat! '
                                  : 'Coba perhatikan buktinya. '}
                              {step.kind === 'check' ? step.why : ''}
                            </p>
                            <button className={primary} type="button" onClick={store.advance}>
                              Lanjutkan
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
                {store.evidence && (
                  <p className={`${surface} p-3 text-sm font-bold`}>{store.evidence}</p>
                )}
                {store.run && <Graph run={store.run} p={progress} />}
              </div>
            ) : (
              <div className={`${surface} grid content-start gap-4 p-4 sm:p-5`}>
                <p className="eyebrow">RAK KURIKULUM · 5 BUKU</p>
                <div className="flex flex-wrap gap-2">
                  {books.map((b, n) => (
                    <button
                      type="button"
                      className={button}
                      aria-pressed={n === bookIndex}
                      key={b.level}
                      onClick={() => setBook(n)}
                    >
                      {b.level}
                    </button>
                  ))}
                </div>
                <div>
                  <p className="text-xs font-bold text-(--cyan)">
                    {book.grade}
                    {bookIndex === 2 ? ' · BARU' : ''}
                  </p>
                  <h3 className="mt-1 text-2xl font-black">{book.title}</h3>
                  <p className="mt-2 text-sm text-(--muted)">{book.pages[0]}</p>
                </div>
                <p className="text-xs font-bold text-(--muted)">
                  3 halaman pop-up · {ids.length} stasiun di ruang ini
                </p>
                {ids.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {ids.map((id, i) => (
                      <span
                        key={id}
                        className="rounded-md bg-(--accent-soft) px-2 py-1 text-xs font-bold"
                        title={stations[id].title}
                      >
                        S{i + 1}
                        {store.results[id] ? ` · ${store.results[id]}/3` : ''}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={button}
                    onClick={() => (readable ? setReader(true) : upgrade())}
                  >
                    {readable ? <BookOpen size={16} /> : <LockKeyhole size={16} />} Buka bab
                  </button>
                  {premium && ids.length > 0 ? (
                    <button type="button" className={primary} onClick={() => launch(ids[0])}>
                      <FlaskConical size={16} /> Mulai lab
                    </button>
                  ) : openTrial && trialBook ? (
                    <button type="button" className={primary} onClick={openTrial}>
                      Buka praktikum uji coba
                    </button>
                  ) : (
                    !premium && (
                      <button type="button" className={button} onClick={upgrade}>
                        <LockKeyhole size={16} /> Premium Sekolah
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
          {lab && (
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <button
                className={button}
                type="button"
                aria-pressed={!camera}
                onClick={() => {
                  setCamera(false)
                  setStatus('')
                }}
              >
                3D Lab
              </button>
              <button className={button} type="button" onClick={openXR}>
                VR 360° · Studio XR
              </button>
              <button
                className={button}
                type="button"
                aria-pressed={camera}
                onClick={() => {
                  setCamera(!camera)
                  setStatus(camera ? '' : 'Meminta izin kamera…')
                }}
              >
                AR Kamera
              </button>
              <button
                disabled={store.id === 'atom'}
                className={button}
                type="button"
                aria-pressed={inspect}
                onClick={() => setInspect(!inspect)}
              >
                Inspeksi labu 360°
              </button>
              <button
                className={button}
                type="button"
                aria-pressed={audio}
                onClick={() => setAudio(!audio)}
              >
                <Volume2 size={16} /> Narasi {audio ? 'aktif' : 'nonaktif'}
              </button>
              <button className={button} type="button" onClick={() => setRevision(revision + 1)}>
                <RotateCcw size={16} /> Reset kamera
              </button>
              {status && (
                <p role="status" className="text-xs">
                  {status}
                </p>
              )}
            </div>
          )}
        </div>
      )}
      {reader && <Reader book={book} onClose={() => setReader(false)} />}
    </section>
  )
}
