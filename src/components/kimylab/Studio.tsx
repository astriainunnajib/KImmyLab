import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react'
import {
  ArrowRight,
  Atom,
  Box,
  Check,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Download,
  FlaskConical,
  Glasses,
  Maximize,
  Minimize,
  Mouse,
  Play,
  RotateCcw,
  ScanLine,
  Thermometer,
  Video,
  View,
} from 'lucide-react'
import { modules, reagents, theories, type Mode, type Reagent } from './lab-data'
import type { XRLaunch } from './LabScene'

const LabScene = lazy(() => import('./LabScene'))
const modes = [
  { id: '3d', label: 'Simulasi 3D', icon: Box },
  { id: 'vr', label: 'Virtual Lab VR', icon: Glasses },
  { id: 'ar', label: 'Virtual Lab AR', icon: ScanLine },
] as const
const standardTabs = ['Beranda', 'Materi', 'Media', 'Misi'] as const
const classElevenTabs = ['Beranda', 'Materi', 'Kesetimbangan Kimia', 'Media', 'Misi'] as const
type Tab = (typeof classElevenTabs)[number]
type Work = {
  ready: boolean
  selected: Reagent[]
  reacted: boolean
  correct: boolean
  attempted: number | null
  turned: boolean
}
const initial: Work = {
  ready: false,
  selected: [],
  reacted: false,
  correct: false,
  attempted: null,
  turned: false,
}
const reactionTips = [
  'Perhatikan rona magenta: fenolftalein berubah warna ketika larutan sedikit basa.',
  'Lihat butiran putih di dasar labu. Itu adalah endapan perak klorida (AgCl).',
  'Gelembung menandakan gas terbentuk. Cek tab Media untuk melihat perubahan suhu.',
  'Putar model atom untuk mengamati inti dan ilustrasi daerah di sekelilingnya.',
  'Dalam model sel volta, elektron mengalir dari anoda seng menuju katoda tembaga.',
  'Rona merah muda menunjukkan bahwa indikator kol ungu berada dalam kondisi asam.',
]

export default function Studio({
  moduleIndex,
  choose,
  initialMode = '3d',
  moduleChoices,
  standardOnly = false,
  lessonSet = modules,
  showReport = true,
  pdfReport = false,
  showEquilibrium = false,
}: {
  moduleIndex: number
  choose: (index: number) => void
  initialMode?: Mode
  moduleChoices: readonly number[]
  standardOnly?: boolean
  lessonSet?: typeof modules
  showReport?: boolean
  pdfReport?: boolean
  showEquilibrium?: boolean
}) {
  const [mode, setMode] = useState<Mode>(standardOnly ? '3d' : initialMode)
  const [selectedTab, setTab] = useState<Tab>('Beranda')
  const tabs: readonly Tab[] = showEquilibrium ? classElevenTabs : standardTabs
  const tab = tabs.includes(selectedTab) ? selectedTab : 'Beranda'
  const padId = useId()
  const [history, setHistory] = useState<Record<number, Work>>({})
  const [notice, setNotice] = useState('')
  const [camera, setCamera] = useState<'starting' | 'live' | 'fallback'>('starting')
  const [cameraTry, setCameraTry] = useState(0)
  const [screen, setScreen] = useState(false)
  const [support, setSupport] = useState({ vr: false, ar: false })
  const [session, setSession] = useState(false)
  const [requesting, setRequesting] = useState(false)
  const [shownModule, setShownModule] = useState(moduleIndex)
  const video = useRef<HTMLVideoElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const launch = useRef<XRLaunch>(null)
  const lesson = lessonSet[moduleIndex]
  const observation = lessonSet === modules ? reactionTips[moduleIndex] : lesson.desc
  const isAtom = lesson.effect === 'orbit'
  const work = history[moduleIndex] ?? initial
  const available: Reagent[] =
    lessonSet === modules && moduleIndex < 3
      ? ['hcl', 'naoh', 'pp', 'agno', 'nacl', 'mg']
      : lesson.required
  const hasReagents = lesson.required.length
    ? lesson.required.every((reagent) => work.selected.includes(reagent))
    : work.turned
  const score =
    (work.ready ? 20 : 0) +
    (hasReagents ? 30 : 0) +
    (work.reacted ? 40 : 0) +
    (work.correct ? 30 : 0)
  const progress = Math.round((score / 120) * 100)
  const tip = work.reacted
    ? observation
    : work.selected.length
      ? 'Buka tab Misi untuk memeriksa bahan yang masih kurang.'
      : 'Siap bereksperimen? Mulai dengan memilih reagen sesuai modulmu.'

  if (shownModule !== moduleIndex) {
    setShownModule(moduleIndex)
    setTab('Beranda')
    setNotice('')
  }

  function change(values: Partial<Work>) {
    setHistory((previous) => {
      const before = previous[moduleIndex] ?? initial
      if (Object.entries(values).every(([key, value]) => before[key as keyof Work] === value))
        return previous
      return { ...previous, [moduleIndex]: { ...before, ...values } }
    })
  }

  useEffect(() => {
    if (!navigator.xr) return
    let active = true
    void Promise.all([
      navigator.xr.isSessionSupported('immersive-vr').catch(() => false),
      navigator.xr.isSessionSupported('immersive-ar').catch(() => false),
    ]).then(([vr, ar]) => {
      if (active) setSupport({ vr, ar })
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (mode !== 'ar' || session) return
    let active = true
    let stream: MediaStream | undefined
    const output = video.current
    const start = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia || !output)
          throw new Error('Kamera tidak tersedia')
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        })
        if (!active) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        output.srcObject = stream
        await output.play()
        if (active) setCamera('live')
      } catch {
        stream?.getTracks().forEach((track) => track.stop())
        if (active) setCamera('fallback')
      }
    }
    void start()
    return () => {
      active = false
      stream?.getTracks().forEach((track) => track.stop())
      if (output) output.srcObject = null
    }
  }, [mode, session, cameraTry])

  useEffect(() => {
    const sync = () => setScreen(document.fullscreenElement === stage.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  function selectMode(next: Mode) {
    if (next === mode || (standardOnly && next !== '3d')) return
    if (next === 'ar') setCamera('starting')
    setMode(next)
    setNotice('')
  }

  async function startXR(kind: 'vr' | 'ar') {
    if (requesting) return
    if (!launch.current) {
      setNotice('Studio masih dimuat. Coba lagi sebentar.')
      return
    }
    setRequesting(true)
    try {
      await launch.current(kind)
    } catch {
      setNotice(
        kind === 'vr'
          ? 'Headset VR belum bisa tersambung. Kamu tetap bisa menjelajahi ruang 360°.'
          : 'AR imersif belum tersedia. Kamu tetap bisa memakai proyeksi di layar.',
      )
    } finally {
      setRequesting(false)
    }
  }

  const fullscreen = async () => {
    try {
      if (document.fullscreenElement === stage.current) await document.exitFullscreen()
      else if (stage.current?.requestFullscreen) await stage.current.requestFullscreen()
      else setNotice('Layar penuh tidak tersedia di peramban ini.')
    } catch {
      setNotice('Layar penuh tidak bisa dibuka di peramban ini.')
    }
  }

  const run = () => {
    if (!lesson.required.length && !work.turned) {
      setNotice('Putar model atom di area simulasi sebelum memulai pengamatan.')
    } else if (!hasReagents) {
      const missing = lesson.required.filter((reagent) => !work.selected.includes(reagent))
      setNotice(
        `Tambahkan ${missing.map((reagent) => reagents[reagent].name).join(', ')} terlebih dahulu.`,
      )
    } else if (work.selected.some((reagent) => !lesson.required.includes(reagent))) {
      setNotice('Ada reagen yang tidak sesuai. Klik lagi untuk mengeluarkannya dari campuran.')
    } else {
      change({ reacted: true })
      setNotice(observation)
      setTab('Media')
    }
  }

  const saveReport = () => {
    const text = `Laporan praktikum KimyLab\n\nModul: ${lesson.title}\nSkor: ${score}/120\nProgres: ${progress}%\nPersamaan: ${lesson.formula}\npH: ${lesson.ph ?? 'Tidak diukur'}\nSuhu simulasi: ${lesson.temp} °C\n\nPengamatan: ${observation}\n\nRefleksi: ${lesson.explanation}\n`
    if (pdfReport) {
      const report = window.open('', '_blank')
      if (!report) {
        setNotice('Izinkan jendela baru untuk menyimpan laporan sebagai PDF.')
        return
      }
      report.opener = null
      report.document.title = 'Laporan Praktikum KimyLab'
      const content = report.document.createElement('pre')
      content.style.whiteSpace = 'pre-wrap'
      content.textContent = text
      report.document.body.append(content)
      report.print()
      return
    }
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `laporan-kimylab-${moduleIndex + 1}.txt`
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const steps = [
    { done: work.ready, text: 'Kenakan jas lab dan kacamata pelindung' },
    {
      done: hasReagents,
      text: lesson.required.length
        ? `Siapkan ${lesson.required.map((key) => reagents[key].name).join(', ')}`
        : 'Putar model atom di area simulasi',
    },
    {
      done: work.reacted,
      text: lesson.required.length
        ? 'Jalankan reaksi dan amati hasilnya'
        : 'Mulai pengamatan model atom',
    },
    { done: work.correct, text: 'Jawab kuis dengan benar' },
  ]
  const firstTab = tab === 'Beranda'

  return (
    <div className="studio-shell glass">
      <div className="studio-toolbar">
        <div className="mode-bar" role="group" aria-label="Mode simulasi">
          {(standardOnly ? modes.slice(0, 1) : modes).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              disabled={session && mode !== id}
              onClick={() => selectMode(id)}
              className={mode === id ? 'mode-active' : ''}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
        <label className="studio-module">
          <FlaskConical size={15} aria-hidden="true" />
          <select
            aria-label="Modul studio"
            value={moduleIndex}
            onChange={(e) => {
              choose(Number(e.target.value))
              setTab('Beranda')
              setNotice('')
            }}
          >
            {moduleChoices.map((i) => (
              <option key={lessonSet[i].title} value={i}>
                {lessonSet[i].title}
              </option>
            ))}
          </select>
          <ChevronDown size={14} className="select-chevron" aria-hidden="true" />
        </label>
      </div>
      <div className="telemetry" aria-label="Telemetri praktikum">
        <div>
          <span className="online-dot" /> HARI 1 <span className="telemetry-divider">/</span> 08:15
          WIB
        </div>
        <div>
          SKOR{' '}
          <strong>
            {score}
            <span>/120</span>
          </strong>
        </div>
        <div>
          PROGRES <strong>{progress}%</strong>
          <span className="progress-track" aria-hidden="true">
            <span style={{ width: `${progress}%` }} />
          </span>
        </div>
      </div>
      <div className="studio-body">
        <div className="workbench">
          <div
            ref={stage}
            className={`viewport viewport-${mode}${camera === 'live' && mode === 'ar' ? ' viewport-live' : ''}${screen ? ' fullscreen' : ''}`}
          >
            {mode === 'ar' && (
              <video
                ref={video}
                className="ar-video"
                muted
                autoPlay
                playsInline
                aria-hidden="true"
              />
            )}
            <Suspense fallback={<div className="stage-loading">Memuat ruang praktikum…</div>}>
              <LabScene
                mode={mode}
                effect={lesson.effect}
                amount={work.selected.length}
                reacted={work.reacted}
                turned={() => {
                  if (!work.turned) change({ turned: true })
                }}
                launch={launch}
                liveCamera={mode === 'ar' && camera === 'live'}
                onSession={(running) => {
                  setSession(running)
                  if (!running && mode === 'ar') setCamera('starting')
                }}
              />
            </Suspense>
            <div className="viewport-top">
              <span className="viewport-label">
                <span className="online-dot" />
                {mode === '3d'
                  ? 'MEJA PRAKTIKUM'
                  : mode === 'vr'
                    ? 'RUANG VIRTUAL 360°'
                    : camera === 'live'
                      ? 'KAMERA AKTIF'
                      : 'PROYEKSI HOLOGRAM'}
              </span>
              <button
                type="button"
                className="stage-icon"
                onClick={() => void fullscreen()}
                aria-label={screen ? 'Keluar dari layar penuh' : 'Layar penuh'}
                title={screen ? 'Keluar dari layar penuh' : 'Layar penuh'}
              >
                {screen ? <Minimize size={15} /> : <Maximize size={15} />}
              </button>
            </div>
            <div className="viewport-bottom">
              <span>
                <Mouse size={14} />{' '}
                {mode === 'vr' ? 'Seret untuk melihat sekeliling' : 'Seret untuk memutar model'}
              </span>
              {mode !== '3d' && (support[mode] || session) && (
                <button
                  type="button"
                  className="stage-mini"
                  onClick={() => void startXR(mode)}
                  disabled={requesting}
                >
                  <View size={14} />{' '}
                  {requesting
                    ? 'Menyambungkan…'
                    : session
                      ? 'Keluar dari sesi XR'
                      : mode === 'vr'
                        ? 'Masuk dengan headset'
                        : 'Mulai AR imersif'}
                </button>
              )}
              {mode === 'ar' && camera !== 'live' && !session && !support.ar && (
                <button
                  className="stage-mini"
                  type="button"
                  disabled={camera === 'starting'}
                  onClick={() => {
                    setCamera('starting')
                    setCameraTry((n) => n + 1)
                  }}
                >
                  <Video size={14} />{' '}
                  {camera === 'starting' ? 'Menyiapkan kamera…' : 'Coba kamera lagi'}
                </button>
              )}
            </div>
          </div>
          <div className="orb-message" role="status">
            <span className="orb" aria-hidden="true">
              <span />
            </span>
            <span>
              <strong>K.I.M.Y.</strong>{' '}
              <span className="orb-text">
                {notice ||
                  (mode === 'ar' && camera === 'fallback'
                    ? 'Kamera tidak tersedia. Kamu tetap bisa mencoba proyeksi hologram.'
                    : tip)}
              </span>
            </span>
          </div>
          <div className="reagent-dock">
            <div className="dock-header">
              <span>{available.length ? 'RAK REAGEN' : 'PENGAMATAN MODEL'}</span>
              <span>{available.length ? `${work.selected.length} dipilih` : 'Orbital atom'}</span>
            </div>
            {available.length > 0 && (
              <div className="reagents">
                {available.map((key) => (
                  <button
                    type="button"
                    key={key}
                    aria-pressed={work.selected.includes(key)}
                    disabled={work.reacted}
                    onClick={() => {
                      setNotice('')
                      change({
                        selected: work.selected.includes(key)
                          ? work.selected.filter((item) => item !== key)
                          : [...work.selected, key],
                      })
                    }}
                  >
                    <i style={{ background: reagents[key].color }} />
                    {reagents[key].name}
                  </button>
                ))}
              </div>
            )}
            <div className="dock-actions">
              <button
                type="button"
                className="button primary"
                onClick={run}
                disabled={work.reacted}
              >
                <Play size={15} fill="currentColor" />
                {work.reacted
                  ? 'Pengamatan selesai'
                  : isAtom
                    ? 'Mulai Pengamatan'
                    : 'Jalankan Reaksi'}
              </button>
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  change({ selected: [], reacted: false, turned: false })
                  setNotice('Meja praktikum siap digunakan kembali.')
                }}
              >
                <RotateCcw size={15} /> Reset Labu
              </button>
            </div>
          </div>
        </div>
        <aside className="kimypad" aria-label="Tablet KimyPad">
          <div className="pad-top">
            <span className="pad-icon">
              <ClipboardList size={17} />
            </span>
            <div>
              <strong>KimyPad</strong>
              <span>PANDUAN PRAKTIKUM</span>
            </div>
            <i />
          </div>
          <div
            className={`pad-tabs${showEquilibrium ? ' grid-cols-[repeat(2,minmax(0,1fr))_minmax(0,1.65fr)_repeat(2,minmax(0,1fr))]!' : ''}`}
            role="tablist"
            aria-label="Layar KimyPad"
          >
            {tabs.map((title, i) => (
              <button
                key={title}
                id={`${padId}-tab-${i}`}
                aria-controls={`${padId}-panel`}
                role="tab"
                type="button"
                aria-selected={tab === title}
                tabIndex={tab === title ? 0 : -1}
                onClick={() => setTab(title)}
                onKeyDown={(event) => {
                  if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return
                  event.preventDefault()
                  const index =
                    event.key === 'Home'
                      ? 0
                      : event.key === 'End'
                        ? tabs.length - 1
                        : (i + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
                  setTab(tabs[index])
                  document.getElementById(`${padId}-tab-${index}`)?.focus()
                }}
              >
                {title}
              </button>
            ))}
          </div>
          <div
            className="pad-content"
            role="tabpanel"
            id={`${padId}-panel`}
            aria-labelledby={`${padId}-tab-${tabs.indexOf(tab)}`}
            tabIndex={0}
          >
            {firstTab && (
              <>
                <span className="pad-kicker">
                  <CircleHelp size={14} /> KUIS CEPAT <b>+30 POIN</b>
                </span>
                <h3>{lesson.question}</h3>
                <div className="quiz-options">
                  {lesson.options.map((option, i) => (
                    <button
                      type="button"
                      key={option}
                      className={
                        work.attempted === i ? (work.correct ? 'correct' : 'incorrect') : ''
                      }
                      disabled={work.correct}
                      onClick={() => change({ attempted: i, correct: i === lesson.answer })}
                    >
                      <span>{String.fromCharCode(65 + i)}</span>
                      {option}
                      {work.correct && work.attempted === i && <Check size={16} />}
                    </button>
                  ))}
                </div>
                {work.attempted !== null && (
                  <div
                    className={`quiz-feedback ${work.correct ? 'correct' : 'incorrect'}`}
                    role="status"
                  >
                    <strong>{work.correct ? 'Tepat sekali!' : 'Belum tepat. Coba lagi!'}</strong>
                    <p>
                      {work.correct
                        ? lesson.explanation
                        : 'Buka tab Materi atau amati hasil percobaan untuk menemukan petunjuk.'}
                    </p>
                  </div>
                )}
                {work.attempted === null && (
                  <p className="pad-note">Pilih satu jawaban untuk menguji pemahamanmu.</p>
                )}
              </>
            )}
            {tab === 'Materi' && (
              <>
                <span className="pad-kicker">
                  <Atom size={14} /> CATATAN KIMIA
                </span>
                <h3>Konsep di balik percobaan</h3>
                <div className="theory-list">
                  {theories.map((theory) => (
                    <details key={theory.title}>
                      <summary>
                        {theory.title}
                        <ChevronDown size={14} />
                      </summary>
                      <p>{theory.text}</p>
                    </details>
                  ))}
                </div>
              </>
            )}
            {tab === 'Kesetimbangan Kimia' && (
              <>
                <span className="pad-kicker">
                  <Atom size={14} aria-hidden="true" /> MATERI KELAS 11
                </span>
                <h3>Kesetimbangan Kimia</h3>
                <p>
                  Pada kesetimbangan dinamis, reaksi maju dan balik tetap berlangsung dengan laju
                  yang sama. Akibatnya, konsentrasi setiap zat tetap, tetapi tidak harus sama.
                </p>
                <div className="equation">
                  <span>SISTEM BESI–TIOSIANAT</span>
                  <p>Fe³⁺(aq) + SCN⁻(aq) ⇌ [FeSCN]²⁺(aq)</p>
                </div>
                <div className="theory-list">
                  <details open>
                    <summary>
                      Percobaan 1 · Warna sebagai petunjuk <ChevronDown size={14} />
                    </summary>
                    <p>
                      Kompleks [FeSCN]²⁺ berwarna merah. Pada suhu tetap, penambahan Fe³⁺ atau SCN⁻
                      mendorong pembentukan kompleks. Jika salah satu ion bebas berkurang akibat
                      reaksi lain, kesetimbangan dapat bergeser ke arah reaktan.
                    </p>
                  </details>
                  <details>
                    <summary>
                      Percobaan 2 · Asas Le Châtelier <ChevronDown size={14} />
                    </summary>
                    <p>
                      Sistem bergeser untuk mengurangi pengaruh gangguan. Bandingkan sampel dengan
                      kontrol dan bedakan efek pengenceran dari perubahan jumlah kompleks. Pemanasan
                      menguntungkan arah endoterm; pendinginan menguntungkan arah eksoterm. Pengaruh
                      tekanan karena perubahan volume terutama relevan untuk kesetimbangan gas
                      dengan jumlah mol gas yang berbeda di kedua sisi.
                    </p>
                  </details>
                </div>
                <p className="pad-note">
                  Praktikum dengan reagen dilakukan di laboratorium dengan pengawasan guru.
                </p>
                <a
                  className="button secondary mt-3"
                  href="/materi/kesetimbangan-kimia-kelas-11.pdf"
                  download
                >
                  <Download size={15} aria-hidden="true" /> Unduh panduan praktikum (PDF)
                </a>
              </>
            )}
            {tab === 'Media' && (
              <>
                <span className="pad-kicker">
                  <Thermometer size={14} /> SENSOR LAB
                </span>
                <h3>Hasil pengamatan</h3>
                <div className="measurements">
                  <div>
                    <span>pH LARUTAN</span>
                    <strong>
                      {lesson.ph === null ? '—' : (work.reacted ? lesson.ph : 7).toFixed(1)}
                    </strong>
                  </div>
                  <div>
                    <span>SUHU</span>
                    <strong>{work.reacted ? lesson.temp : 23} °C</strong>
                  </div>
                </div>
                <div className="equation">
                  <span>{isAtom ? 'KONSEP' : 'PERSAMAAN SETARA'}</span>
                  <p>{lesson.formula}</p>
                </div>
                <p className="pad-note">
                  {work.reacted ? observation : 'Nilai di atas adalah kondisi awal dalam simulasi.'}
                </p>
              </>
            )}
            {tab === 'Misi' && (
              <>
                <span className="pad-kicker">
                  <ClipboardList size={14} /> DAFTAR MISI{' '}
                  <b>{steps.filter((step) => step.done).length}/4</b>
                </span>
                <h3>Selesaikan praktikum</h3>
                <ol className="mission-list">
                  {steps.map(({ done, text }, i) => (
                    <li key={text} className={done ? 'mission-done' : ''}>
                      <span>{done ? <Check size={13} /> : i + 1}</span>
                      {text}
                    </li>
                  ))}
                </ol>
                {!work.ready && (
                  <button
                    type="button"
                    className="button secondary pad-action"
                    onClick={() => {
                      change({ ready: true })
                      setNotice('APD terpasang. Sekarang kamu bisa mengikuti langkah berikutnya.')
                    }}
                  >
                    Kenakan APD <ArrowRight size={14} />
                  </button>
                )}
                {showReport && progress === 100 && (
                  <button type="button" className="button primary pad-action" onClick={saveReport}>
                    {pdfReport ? 'Simpan laporan sebagai PDF' : 'Unduh laporan'}{' '}
                    <Download size={15} />
                  </button>
                )}
              </>
            )}
          </div>
          <div className="pad-bottom">
            <span />
            <small>TERHUBUNG KE STUDIO</small>
          </div>
        </aside>
      </div>
    </div>
  )
}
