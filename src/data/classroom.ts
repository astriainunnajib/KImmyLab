export const books = [
  {
    level: 'Mulai',
    title: 'Pengenalan Lab',
    color: '#177655',
    grade: 'Semua kelas',
    ids: [],
    pages: [
      'Gunakan pelindung mata dan jangan pernah mencicipi bahan.',
      'Buat dugaan sebelum menguji.',
      'Gunakan bukti untuk menjelaskan hasil.',
    ],
  },
  {
    level: 'Level 1',
    title: 'Dasar-Dasar Lab',
    color: '#216ea3',
    grade: 'Kelas 10',
    ids: [],
    pages: [
      'Catat angka dan satuan setiap kali mengukur.',
      'Gunakan alat yang sama untuk membandingkan hasil.',
      'Carilah praktikum dasar di materi kelas.',
    ],
  },
  {
    level: 'Level 2',
    title: 'Reaksi & Energi',
    color: '#b84e29',
    grade: 'Kelas 11',
    ids: ['mass', 'rate', 'heat'],
    pages: [
      'Massa total tetap pada sistem tertutup.',
      'Kemiringan grafik menunjukkan laju perubahan.',
      'Eksoterm melepas kalor; endoterm menyerap kalor.',
    ],
  },
  {
    level: 'Level 3',
    title: 'Partikel & Wujud Zat',
    color: '#126d74',
    grade: 'Kelas 11',
    ids: [],
    pages: [
      'Partikel padat bergetar di sekitar posisi tetap.',
      'Partikel cair berdekatan dan dapat berpindah.',
      'Gas mengisi ruang yang tersedia.',
    ],
  },
  {
    level: 'Level 4',
    title: 'Atom & Tabel Periodik',
    color: '#6245ab',
    grade: 'Kelas 10',
    ids: ['atom'],
    pages: [
      'Proton bermuatan positif; neutron netral; elektron negatif.',
      'Jumlah proton menentukan jenis unsur.',
      'Atom netral memiliki jumlah proton dan elektron yang sama.',
    ],
  },
] as const
export type StationId = 'atom' | 'mass' | 'rate' | 'heat'
export type Run = {
  label: string
  unit: string
  domain: [number, number]
  lines: [string, number, number, number][]
}
export type Step =
  | { kind: 'action'; target: number; text: string; run?: Run }
  | { kind: 'prediction' | 'check'; text: string; answers: string[]; correct: number; why: string }
const act = (target: number, text: string, run?: Run): Step => ({
  kind: 'action',
  target,
  text,
  run,
})
const q = (
  kind: 'prediction' | 'check',
  text: string,
  answers: string[],
  correct: number,
  why: string,
): Step => ({ kind, text, answers, correct, why })
const gas = (label: string, a: number, b: number): Run => ({
  label,
  unit: 'mL',
  domain: [0, 200],
  lines: [
    ['Gelas A', 0, a, 1.4],
    ['Gelas B', 0, b, 4],
  ],
})
const mass = (label: string, a: number, b: number): Run => ({
  label,
  unit: 'g',
  domain: [185, 193],
  lines: [['Neraca', a, b, 3]],
})
const heat = (label: string, a: number, b: number): Run => ({
  label,
  unit: '°C',
  domain: [10, 40],
  lines: [
    ['A · CaCl₂', 20.4, a, 3],
    ['B · NH₄NO₃', 20.4, b, 3],
    ['C · Air', 20.4, 20.4, 1],
  ],
})
export const stations: Record<
  StationId,
  { title: string; board: string; objects: string[]; summary: string; steps: Step[] }
> = {
  atom: {
    title: 'Di Dalam Atom',
    board: 'Proton (+) · Neutron (0) · Elektron (−)',
    objects: ['Proton', 'Neutron', 'Elektron'],
    summary: 'Jumlah proton menentukan identitas unsur. Dua proton berarti helium.',
    steps: [
      act(0, 'Masukkan satu proton dan amati identitas unsur.'),
      act(2, 'Tambahkan satu elektron agar hidrogen netral.'),
      q(
        'prediction',
        'Apa yang terjadi jika ditambah satu proton?',
        ['Tetap hidrogen', 'Berubah menjadi unsur lain'],
        1,
        'Dua proton membentuk inti helium.',
      ),
      act(0, 'Tambahkan proton kedua.'),
      act(1, 'Tambahkan neutron pertama.'),
      act(1, 'Tambahkan neutron kedua.'),
      act(2, 'Tambahkan elektron kedua.'),
      q(
        'check',
        'Apa yang menentukan jenis unsur?',
        ['Jumlah proton', 'Jumlah neutron', 'Jumlah elektron'],
        0,
        'Nomor atom sama dengan jumlah proton.',
      ),
    ],
  },
  mass: {
    title: 'Kekekalan Massa',
    board: 'Terbuka: gas keluar · Tertutup: gas tertahan',
    objects: ['Labu terbuka', 'Labu tertutup', 'Balon penangkap gas'],
    summary:
      'Massa total tetap pada sistem tertutup. Gas yang keluar dari sistem terbuka tidak lagi terbaca pada neraca.',
    steps: [
      act(0, 'Uji labu terbuka dan amati neraca.', mass('Sistem terbuka', 186.45, 185.4)),
      act(1, 'Pilih labu tertutup untuk perbandingan.'),
      q(
        'prediction',
        'Saat gas tertahan oleh balon, massa total akan…',
        ['Naik', 'Tetap', 'Turun'],
        1,
        'Gas tetap menjadi bagian dari sistem yang ditimbang.',
      ),
      act(
        2,
        'Aktifkan model penampung gas dan periksa neraca.',
        mass('Sistem tertutup', 192.3, 192.3),
      ),
      q(
        'check',
        'Mengapa pembacaan labu terbuka turun?',
        ['Gas keluar dari sistem yang ditimbang', 'Massa musnah'],
        0,
        'Gas berpindah ke udara sekitar, bukan musnah.',
      ),
    ],
  },
  rate: {
    title: 'Laju Reaksi',
    board: 'Suhu · Luas permukaan · Konsentrasi · Katalis',
    objects: ['Uji suhu', 'Lumpang dan alu', 'Uji luas permukaan', 'Uji katalis virtual'],
    summary:
      'Laju dibandingkan pada waktu yang sama. Kurva lebih curam menunjukkan produksi gas lebih cepat.',
    steps: [
      q(
        'prediction',
        'Mana yang lebih cepat pada model ini?',
        ['A · Dingin', 'B · Hangat'],
        1,
        'Suhu lebih tinggi meningkatkan fraksi tumbukan berenergi cukup.',
      ),
      act(0, 'Balapan 1: bandingkan gelas dingin dan hangat.', gas('Suhu', 56.7, 193)),
      act(1, 'Hancurkan tablet virtual. Massanya tidak berubah.'),
      q(
        'prediction',
        'Apa yang terjadi pada laju saat luas kontak bertambah?',
        ['Lebih cepat', 'Lebih lambat'],
        0,
        'Serbuk memperbesar permukaan kontak.',
      ),
      act(2, 'Balapan 2: bandingkan tablet utuh dan serbuk.', gas('Luas permukaan', 76, 170)),
      act(3, 'Balapan 3: bandingkan kontrol dan model berkatalis.', gas('Katalis', 36, 181)),
      q(
        'check',
        'Apa yang menunjukkan laju lebih tinggi?',
        ['Kurva lebih curam', 'Warna gelas lebih gelap'],
        0,
        'Kemiringan kurva menunjukkan perubahan per satuan waktu.',
      ),
    ],
  },
  heat: {
    title: 'Panas & Dingin',
    board: 'Eksoterm melepas kalor · Endoterm menyerap kalor',
    objects: ['Gelas A · CaCl₂', 'Gelas B · NH₄NO₃', 'Gelas C · Air'],
    summary: 'Bandingkan perubahan suhu dengan kontrol untuk mengenali perpindahan kalor.',
    steps: [
      q(
        'prediction',
        'Dalam model ini, bagaimana suhu berubah saat proses melepas kalor?',
        ['Naik', 'Turun'],
        0,
        'Kalor yang dilepas meningkatkan suhu larutan.',
      ),
      act(0, 'Jalankan model gelas A. Bandingkan dengan kontrol.', heat('Pelarutan A', 36.1, 20.4)),
      act(1, 'Jalankan model gelas B. Amati arah perubahan suhu.', heat('Pelarutan B', 36.1, 14.2)),
      q(
        'check',
        'Manakah contoh proses endoterm?',
        ['A · Suhu naik', 'B · Suhu turun', 'C · Tetap'],
        1,
        'Penurunan suhu gelas B menunjukkan penyerapan kalor.',
      ),
    ],
  },
}
export function value(line: Run['lines'][number], p: number) {
  const [, a, b, k] = line
  return a + ((b - a) * Math.expm1(-k * Math.min(1, Math.max(0, p)))) / Math.expm1(-k)
}
