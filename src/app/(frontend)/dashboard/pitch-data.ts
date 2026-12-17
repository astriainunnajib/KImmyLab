import { modules } from '@/components/kimylab/lab-data'
import { isGrade, type Grade } from '@/lib/student-options'

export const trialDuration = 72 * 60 * 60 * 1000
export const demoSchool = 'SMAN 1 Bandung'
export const demoToken = 'KIMY-SMAN1-2026'
export const trialKey = 'kimylab-trial-v1'
export const sessionKey = 'kimylab-pitch-session-v1'
export type Trial = {
  kind: 'trial'
  trialStartTimestamp: number
  trialEndTimestamp: number
  userGrade: Grade
  userName: string
  userEmail: string
  userSchool: string
}
export type Session = Trial | { kind: 'school'; school: string; studentName?: string }

export function readTrial(value: unknown): Trial | null {
  if (!value || typeof value !== 'object') return null
  const t = value as Partial<Trial>
  return t.kind === 'trial' &&
    isGrade(t.userGrade) &&
    typeof t.userName === 'string' &&
    typeof t.userEmail === 'string' &&
    typeof t.userSchool === 'string' &&
    typeof t.trialStartTimestamp === 'number' &&
    Number.isFinite(t.trialStartTimestamp) &&
    t.trialEndTimestamp === t.trialStartTimestamp + trialDuration
    ? (t as Trial)
    : null
}

const lesson = (
  model: number,
  title: string,
  question: string,
  options: string[],
  explanation: string,
) => ({
  ...modules[model],
  title,
  question,
  options,
  explanation,
  answer: 0,
})

export const lessons = [
  {
    ...modules[3],
    title: 'Struktur Atom & Ikatan Kimia',
    desc: 'Jelajahi orbital dan pahami peran elektron valensi dalam pembentukan ikatan.',
  },
  { ...modules[5], title: 'Indikator Asam-Basa Alami' },
  lesson(
    3,
    'Elektron Valensi & Kestabilan',
    'Elektron mana yang paling berperan dalam pembentukan ikatan?',
    ['Elektron valensi', 'Elektron inti', 'Neutron'],
    'Elektron pada kulit terluar disebut elektron valensi dan berperan dalam pembentukan ikatan.',
  ),
  lesson(
    5,
    'Pigmen Tumbuhan sebagai Sensor pH',
    'Apa yang berubah pada pigmen ketika pH berubah?',
    ['Struktur kimianya', 'Jumlah proton di inti atom', 'Massa inti atom'],
    'Perubahan pH mengubah protonasi antosianin sehingga warna yang diamati ikut berubah.',
  ),
  { ...modules[0], title: 'Titrasi Asam-Basa Presisi' },
  { ...modules[2], title: 'Termokimia: Reaksi Eksoterm' },
  lesson(
    0,
    'Titik Ekuivalen & Stoikiometri',
    'Untuk HCl dan NaOH, bagaimana perbandingan mol pada titik ekuivalen?',
    ['Satu banding satu', 'Dua banding satu', 'Tiga banding satu'],
    'Persamaan reaksi setara menunjukkan satu mol HCl bereaksi dengan satu mol NaOH.',
  ),
  lesson(
    2,
    'Stoikiometri Pembentukan Gas',
    'Gas apa yang ditunjukkan oleh gelembung pada model reaksi ini?',
    ['Hidrogen', 'Oksigen', 'Karbon dioksida'],
    'Model menunjukkan pembentukan hidrogen saat magnesium bereaksi dengan asam.',
  ),
  { ...modules[4], title: 'Sel Volta & Elektrokimia' },
  { ...modules[1], title: 'Kesetimbangan Pengendapan AgCl' },
  lesson(
    4,
    'Transfer Elektron dalam Reaksi Redoks',
    'Ke arah mana elektron mengalir pada rangkaian luar model sel?',
    ['Dari seng ke tembaga', 'Dari tembaga ke seng', 'Tidak ada aliran elektron'],
    'Elektron bergerak melalui rangkaian luar dari anoda seng menuju katoda tembaga.',
  ),
  lesson(
    1,
    'Persamaan Ion Bersih',
    'Ion mana yang membentuk endapan AgCl?',
    ['Ag⁺ dan Cl⁻', 'Na⁺ dan Cl⁻', 'Na⁺ dan NO₃⁻'],
    'Ion perak dan klorida membentuk padatan; natrium dan nitrat tetap sebagai ion pendamping.',
  ),
]

export const gradeModules = {
  '10': [0, 1, 2, 3],
  '11': [4, 5, 6, 7],
  '12': [8, 9, 10, 11],
} as const satisfies Record<Grade, readonly number[]>

export function canOpen(session: Session, index: number, now: number) {
  return (
    session.kind === 'school' ||
    (now < session.trialEndTimestamp && index === gradeModules[session.userGrade][0])
  )
}

export function countdown(end: number, now: number) {
  const seconds = Math.max(0, Math.floor((end - now) / 1000))
  return `${Math.floor(seconds / 86400)} hari ${Math.floor(seconds / 3600) % 24} jam ${Math.floor(seconds / 60) % 60} menit ${seconds % 60} detik`
}
