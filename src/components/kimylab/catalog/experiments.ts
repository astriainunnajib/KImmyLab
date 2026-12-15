export const units = [
  {
    chapter: 'III',
    name: 'Struktur Atom',
    pages: '67–114',
    summary: 'Model atom, partikel subatom, ion, isotop, konfigurasi elektron, dan sifat periodik.',
  },
  {
    chapter: 'IV',
    name: 'Hukum Dasar Kimia',
    pages: '115–148',
    summary:
      'Tanda reaksi, persamaan reaksi, serta hukum Lavoisier, Proust, Dalton, dan Gay-Lussac.',
  },
  {
    chapter: 'V',
    name: 'Kimia Hijau',
    pages: '149–172',
    summary: 'Prinsip kimia hijau dan penerapannya pada masalah lingkungan sehari-hari.',
  },
] as const

export const experiments = [
  {
    id: 'atom',
    unit: 0,
    title: 'Perakit Atom',
    kind: 'Model interaktif',
    source: 'Akt. 3.3 & Bab III D–E',
    description: 'Bandingkan atom, ion, dan isotop dengan mengamati proton, neutron, dan elektron.',
    tools: 'Model partikel dan kulit elektron',
    goal: 'Bandingkan Na netral, Na⁺, dan ²⁴Na. Partikel mana yang berubah pada ion dan pada isotop?',
  },
  {
    id: 'flame',
    unit: 0,
    title: 'Uji Warna Nyala',
    kind: 'Praktikum buku',
    source: 'Akt. 3.6 · hlm. 87',
    description:
      'Pilih sampel virtual dan amati warna nyalanya sebagai petunjuk adanya unsur tertentu.',
    tools: 'Pembakar virtual, rak sampel dan penjepit',
    goal: 'Bandingkan minimal dua sampel. Mengapa warna nyalanya dapat berbeda?',
  },
  {
    id: 'magnesium',
    unit: 1,
    title: 'Pembakaran Magnesium',
    kind: 'Praktikum buku',
    source: 'Akt. 4.2 · hlm. 122–123',
    description: 'Amati cahaya dan residu putih. Bandingkan massa pita dengan massa produk.',
    tools: 'Neraca digital, wadah, penjepit dan pembakar virtual',
    goal: 'Jelaskan mengapa massa produk bisa lebih besar daripada massa magnesium awal.',
  },
  {
    id: 'mass',
    unit: 1,
    title: 'Balon Ajaib',
    kind: 'Praktikum buku',
    source: 'Akt. 4.4 · hlm. 130–131',
    description:
      'Timbang sistem sebelum dan sesudah reaksi. Bandingkan hasil saat gas ditahan atau dilepas.',
    tools: 'Botol virtual, balon penampung CO₂ dan neraca',
    goal: 'Uji mode tertutup dan terbuka. Ke mana massa yang tidak terbaca pada neraca?',
  },
  {
    id: 'equation',
    unit: 1,
    title: 'Setarakan Reaksi',
    kind: 'Model interaktif',
    source: 'Bab IV A · hlm. 117–121',
    description: 'Atur koefisien dan periksa jumlah atom pada kedua sisi persamaan.',
    tools: 'Model partikel dan penghitung atom',
    goal: 'Setarakan H₂ + O₂ → H₂O dengan mengubah koefisien, bukan indeks rumus kimia.',
  },
  {
    id: 'ratio',
    unit: 1,
    title: 'Lab Perbandingan',
    kind: 'Model interaktif',
    source: 'Bab IV B · hlm. 132–139',
    description: 'Bandingkan komposisi senyawa dan perbandingan volume pada reaksi gas.',
    tools: 'Model partikel, wadah ukur dan panel data',
    goal: 'Amati apa yang dibandingkan pada hukum Proust, Dalton, dan Gay-Lussac.',
  },
  {
    id: 'green',
    unit: 2,
    title: 'Misi Kimia Hijau',
    kind: 'Studi kasus',
    source: 'Akt. 5.5 · hlm. 165–166',
    description: 'Bandingkan cara mengurangi sampah plastik di kantin dengan skenario virtual.',
    tools: 'Stasiun isi ulang, wadah pakai ulang dan indikator sampah',
    goal: 'Untuk 10 minuman, pilih cara yang mencegah sampah dari awal. Pertimbangkan juga kebutuhan mencuci.',
  },
] as const

export type Experiment = (typeof experiments)[number]
export type LabId = Experiment['id']

export const atoms = [
  { label: '²³Na netral', protons: 11, neutrons: 12, shells: [2, 8, 1], charge: '0' },
  { label: '²³Na⁺', protons: 11, neutrons: 12, shells: [2, 8], charge: '+1' },
  { label: '²⁴Na netral', protons: 11, neutrons: 13, shells: [2, 8, 1], charge: '0' },
]

export const flames = [
  { sample: 'LiCl', color: '#ff4872', name: 'Merah karmin' },
  { sample: 'NaCl', color: '#ffd636', name: 'Kuning terang' },
  { sample: 'KCl', color: '#c0a4ff', name: 'Ungu pucat' },
  { sample: 'CaCl₂', color: '#ff7547', name: 'Merah bata' },
  { sample: 'SrCl₂', color: '#fa3948', name: 'Merah terang' },
  { sample: 'BaCl₂', color: '#b0ee58', name: 'Hijau apel' },
  { sample: 'CuSO₄', color: '#35edc5', name: 'Hijau kebiruan' },
]

export const ratios = [
  {
    law: 'Proust',
    values: [2, 2],
    result: 'Rasio massa H : O pada air tetap 1 : 8.',
    note: 'Sampel A: 1 g H dan 8 g O. Sampel B: 2 g H dan 16 g O. Keduanya mengandung senyawa yang sama.',
  },
  {
    law: 'Dalton',
    values: [1, 2],
    result: 'Untuk massa C yang sama, massa O pada CO : CO₂ berbanding 1 : 2.',
    note: 'Untuk 12 g karbon, CO mengandung 16 g oksigen dan CO₂ mengandung 32 g oksigen.',
  },
  {
    law: 'Gay-Lussac',
    values: [2, 1, 2],
    result: 'Volume H₂ : O₂ : uap H₂O berbanding 2 : 1 : 2 pada suhu dan tekanan yang sama.',
    note: 'Contoh ideal: 2 volume hidrogen + 1 volume oksigen menghasilkan 2 volume uap air.',
  },
]
