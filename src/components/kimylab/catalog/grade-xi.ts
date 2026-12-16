export const xiUnits = [
  {
    chapter: 'I',
    name: 'Struktur Atom dan Sistem Periodik Unsur',
    pages: '1–30',
    summary:
      'Uji nyala (Akt. 1.1) masuk katalog. Reaksi halogen (Akt. 1.2) dapat dikembangkan sebagai simulasi tabung reaksi.',
  },
  {
    chapter: 'II',
    name: 'Ikatan Kimia',
    pages: '31–62',
    summary:
      'Molymod (Akt. 2.2) masuk katalog. Pemanasan gula dan garam (Akt. 2.1) cocok sebagai demonstrasi virtual sifat zat.',
  },
  {
    chapter: 'III',
    name: 'Stoikiometri',
    pages: '63–88',
    summary:
      'Aktivitas 3.1–3.2 berupa latihan mol dan rumus, bukan prosedur lab. Model pereaksi pembatas menghubungkan hitungan dengan jumlah partikel.',
  },
  {
    chapter: 'IV',
    name: 'Hidrokarbon',
    pages: '89–118',
    summary:
      'Isomer dipelajari lewat model struktur. Pengamatan pembakaran (Akt. 4.2) dan uji C/H (Akt. 4.4) dapat dikembangkan sebagai demonstrasi tersendiri.',
  },
  {
    chapter: 'V',
    name: 'Termokimia',
    pages: '119–154',
    summary: 'Bandingkan dua reaksi pada Akt. 5.3 dan hitung kalor pelarutan NaCl pada Akt. 5.4.',
  },
  {
    chapter: 'VI',
    name: 'Kinetika Kimia',
    pages: '155–184',
    summary:
      'Keempat faktor laju pada Akt. 6.1–6.4 masuk katalog: konsentrasi, luas permukaan, suhu, dan katalis.',
  },
  {
    chapter: 'VII',
    name: 'Kesetimbangan Kimia',
    pages: '185–210',
    summary:
      'Reaksi dua arah (Akt. 7.1) dan pergeseran warna (Bab VII D) masuk katalog. Hubungan Kc–Kp (Akt. 7.2) adalah latihan numerasi.',
  },
] as const

type Preset = { label: string; result: string; value?: number; note?: string }
export type Station = {
  id: string
  unit: number
  title: string
  kind: string
  source: string
  description: string
  tools: string
  goal: string
  variable: string
  explanation: string
  presets: readonly Preset[]
}

export const xiExperiments = [
  {
    id: 'xi-flame',
    unit: 0,
    title: 'Spektrum Uji Nyala',
    kind: 'Adaptasi praktikum',
    source: 'Akt. 1.1 · hlm. 22–23',
    description: 'Identifikasi sampel dari warna nyala di pembakar virtual.',
    tools: 'Pembakar, kawat nikrom, dan rak sampel',
    goal: 'Bandingkan warna nyala beberapa senyawa logam.',
    variable: 'Sampel virtual',
    explanation:
      'Saat elektron kembali ke tingkat energi lebih rendah, cahaya dipancarkan. Warna 3D adalah pendekatan.',
    presets: [
      { label: 'NaCl', result: 'Kuning terang', value: 0xffd636 },
      { label: 'KNO₃', result: 'Ungu pucat', value: 0xc0a4ff },
      { label: 'CuSO₄', result: 'Hijau kebiruan', value: 0x35edc5 },
      { label: 'CaCO₃', result: 'Merah bata', value: 0xff7547 },
      { label: 'MgSO₄', result: 'Tidak ada warna khas yang jelas', value: 0xf1c782 },
    ],
  },
  {
    id: 'xi-shape',
    unit: 1,
    title: 'Molymod: Bentuk Molekul',
    kind: 'Adaptasi aktivitas',
    source: 'Akt. 2.2 · hlm. 51–52',
    description: 'Putar model bola-tongkat dan bandingkan sudut ikatan tiga molekul.',
    tools: 'Bola atom, tongkat ikatan, dan kamera orbit',
    goal: 'Jelaskan mengapa sudut H–O–H lebih kecil daripada sudut H–C–H pada CH₄.',
    variable: 'Molekul',
    explanation:
      'Pasangan elektron bebas menempati ruang dan menekan sudut ikatan. Model hanya menampilkan atom dan ikatan.',
    presets: [
      { label: 'CH₄', result: 'Tetrahedral · sekitar 109,5°' },
      { label: 'NH₃', result: 'Piramida trigonal · sekitar 107°' },
      { label: 'H₂O', result: 'Bengkok · sekitar 104,5°' },
    ],
  },
  {
    id: 'xi-limit',
    unit: 2,
    title: 'Pereaksi Pembatas',
    kind: 'Model konsep',
    source: 'Bab III D · mulai hlm. 74',
    description: 'Atur persediaan partikel dan lihat reaktan yang tersisa.',
    tools: 'Baki reaktan, baki produk, dan model molekul',
    goal: 'Tentukan reaktan yang habis lebih dahulu dalam model 2H₂ + O₂ → 2H₂O.',
    variable: 'Persediaan awal',
    explanation:
      'Setiap satu O₂ membutuhkan dua H₂. Reaktan pembatas menentukan jumlah maksimum produk.',
    presets: [
      {
        label: '4 H₂ + 1 O₂',
        result: '2 H₂O terbentuk · sisa 2 H₂',
        note: 'O₂ adalah pereaksi pembatas.',
      },
      {
        label: '2 H₂ + 2 O₂',
        result: '2 H₂O terbentuk · sisa 1 O₂',
        note: 'H₂ adalah pereaksi pembatas.',
      },
      {
        label: '4 H₂ + 2 O₂',
        result: '4 H₂O terbentuk · tidak ada sisa',
        note: 'Kedua pereaksi habis dalam perbandingan stoikiometris.',
      },
    ],
  },
  {
    id: 'xi-isomer',
    unit: 3,
    title: 'Bengkel Isomer Karbon',
    kind: 'Model konsep',
    source: 'Bab IV G · mulai hlm. 110',
    description: 'Bandingkan rangka karbon lurus dan bercabang dengan rumus molekul yang sama.',
    tools: 'Model rangka karbon dan kamera orbit',
    goal: 'Temukan perbedaan konektivitas n-butana dan 2-metilpropana.',
    variable: 'Struktur',
    explanation:
      'Keduanya memiliki rumus C₄H₁₀. H tidak digambar agar susunan empat atom C mudah diamati.',
    presets: [
      { label: 'n-Butana', result: 'C₄H₁₀ · rantai utama 4 karbon' },
      { label: '2-Metilpropana', result: 'C₄H₁₀ · rantai utama 3 karbon dan 1 cabang metil' },
    ],
  },
  {
    id: 'xi-thermal',
    unit: 4,
    title: 'Eksoterm atau Endoterm?',
    kind: 'Adaptasi praktikum',
    source: 'Akt. 5.3 · hlm. 126–127',
    description: 'Bandingkan arah perubahan suhu kedua reaksi virtual di buku.',
    tools: 'Gelas piala, termometer, dan pengaduk',
    goal: 'Gunakan tanda ΔT untuk menjelaskan arah aliran kalor.',
    variable: 'Reaksi virtual',
    explanation:
      'Kenaikan suhu menunjukkan kalor dilepas oleh reaksi; penurunan suhu menunjukkan kalor diserap.',
    presets: [
      { label: 'Mg + HCl', result: '25 → 33 °C · ΔT +8 °C · eksoterm', value: 33 },
      { label: 'NaHCO₃ + HCl', result: '25 → 21 °C · ΔT −4 °C · endoterm', value: 21 },
    ],
  },
  {
    id: 'xi-calorimeter',
    unit: 4,
    title: 'Kalorimeter NaCl',
    kind: 'Adaptasi praktikum',
    source: 'Akt. 5.4 · hlm. 133',
    description: 'Baca termometer dan hitung kalor pelarutan dari massa larutan dan ΔT.',
    tools: 'Kalorimeter bertutup, neraca, dan termometer',
    goal: 'Mengapa kalor larutan dan kalor pelarutan bertanda berlawanan?',
    variable: 'Massa garam virtual · massa air 125 g',
    explanation:
      'Model memakai c = 4,2 J/(g·°C), mengabaikan kapasitas kalor alat, dan menghitung q pelarutan = −m larutan × c × ΔT.',
    presets: [
      {
        label: '5 g NaCl · kondisi buku',
        result: '25 → 24,4 °C · q pelarutan ≈ +328 J',
        value: 24.4,
      },
      {
        label: '10 g NaCl · pembanding',
        result: '25 → 23,8 °C · q pelarutan ≈ +680 J',
        value: 23.8,
      },
    ],
  },
  {
    id: 'xi-concentration',
    unit: 5,
    title: 'Misteri Tanda Silang',
    kind: 'Adaptasi praktikum',
    source: 'Akt. 6.1 · hlm. 167–168',
    description: 'Ubah konsentrasi dan ukur waktu sampai endapan menutupi tanda silang.',
    tools: 'Gelas piala, tanda silang, dan stopwatch virtual',
    goal: 'Ubah hanya konsentrasi tiosulfat. Bandingkan waktu menuju tingkat kekeruhan yang sama.',
    variable: 'Konsentrasi relatif',
    explanation:
      'Konsentrasi lebih besar meningkatkan frekuensi tumbukan. Waktu pendek menunjukkan laju lebih tinggi; angka ilustrasi tidak menentukan orde reaksi.',
    presets: [
      { label: 'Rendah', result: 'Tanda silang hilang · 72 detik virtual' },
      { label: 'Sedang', result: 'Tanda silang hilang · 43 detik virtual' },
      { label: 'Tinggi', result: 'Tanda silang hilang · 30 detik virtual' },
    ],
  },
  {
    id: 'xi-surface',
    unit: 5,
    title: 'Balon dan Luas Permukaan',
    kind: 'Adaptasi praktikum',
    source: 'Akt. 6.2 · hlm. 172–173',
    description: 'Bandingkan waktu pengisian balon untuk butiran dan serbuk CaCO₃.',
    tools: 'Labu, balon CO₂, neraca, dan stopwatch virtual',
    goal: 'Gunakan massa padatan yang sama. Bentuk manakah yang lebih cepat mencapai target?',
    variable: 'Bentuk padatan',
    explanation:
      'Serbuk memiliki permukaan kontak lebih besar untuk massa yang sama. Balon dibandingkan pada ukuran target yang sama, bukan jumlah akhir gas.',
    presets: [
      { label: 'Butiran', result: 'Balon mencapai target · 60 detik virtual' },
      { label: 'Serbuk', result: 'Balon mencapai target · 25 detik virtual' },
    ],
  },
  {
    id: 'xi-temperature',
    unit: 5,
    title: 'Suhu vs. Laju',
    kind: 'Adaptasi praktikum',
    source: 'Akt. 6.3 · hlm. 175–176',
    description: 'Ulangi uji tanda silang dengan suhu awal berbeda dan konsentrasi tetap.',
    tools: 'Gelas piala, termometer, tanda silang, dan stopwatch virtual',
    goal: 'Bandingkan waktu saat hanya suhu awal yang diubah.',
    variable: 'Suhu awal virtual',
    explanation:
      'Pada suhu lebih tinggi, fraksi partikel yang dapat melampaui energi aktivasi bertambah.',
    presets: [
      { label: '25 °C', result: 'Tanda silang hilang · 72 detik virtual', value: 25 },
      { label: '40 °C', result: 'Tanda silang hilang · 39 detik virtual', value: 40 },
      { label: '60 °C', result: 'Tanda silang hilang · 16 detik virtual', value: 60 },
    ],
  },
  {
    id: 'xi-catalyst',
    unit: 5,
    title: 'Katalis dan Gelembung',
    kind: 'Adaptasi praktikum',
    source: 'Akt. 6.4 · hlm. 179–180',
    description: 'Amati indikator busa penguraian peroksida dengan dan tanpa katalis.',
    tools: 'Labu, stopwatch virtual, dan indikator busa',
    goal: 'Bandingkan banyak busa dalam selang pengamatan virtual yang sama.',
    variable: 'Kondisi reaksi',
    explanation:
      'KI menyediakan jalur dengan energi aktivasi lebih rendah. Busa menangkap O₂ dan menunjukkan perbedaan laju, bukan kenaikan hasil maksimum.',
    presets: [
      { label: 'Tanpa KI', result: 'Sedikit gelembung', value: 3 },
      { label: 'Dengan KI', result: 'Lebih banyak gelembung dalam waktu yang sama', value: 16 },
    ],
  },
  {
    id: 'xi-reversal',
    unit: 6,
    title: 'Kristal Dua Arah',
    kind: 'Adaptasi praktikum',
    source: 'Akt. 7.1 · hlm. 188–189',
    description: 'Amati perubahan warna kristal saat air dilepas dan ditambahkan kembali.',
    tools: 'Cawan porselen, pemanas, dan pipet virtual',
    goal: 'Bandingkan perubahan warna sebelum dan sesudah masing-masing perlakuan.',
    variable: 'Perlakuan virtual',
    explanation:
      'Dehidrasi dan rehidrasi memperlihatkan dua arah perubahan. Warna saja tidak membuktikan laju maju sama dengan laju balik.',
    presets: [
      { label: 'Lepas air kristal', result: 'Biru → putih · terbentuk CuSO₄ anhidrat' },
      { label: 'Tambahkan kembali air', result: 'Putih → biru · kristal terhidrasi kembali' },
    ],
  },
  {
    id: 'xi-shift',
    unit: 6,
    title: 'Kesetimbangan Bergeser',
    kind: 'Model demonstrasi',
    source: 'Bab VII D · hlm. 200–201',
    description: 'Bandingkan intensitas warna kompleks merah setelah gangguan konsentrasi.',
    tools: 'Rak pembanding, tabung reaksi, dan pipet virtual',
    goal: 'Prediksi respons kesetimbangan Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺ ketika salah satu reaktan ditambah.',
    variable: 'Gangguan virtual',
    explanation:
      'Kesetimbangan bergeser ke arah produk saat reaktan ditambah. Tetapan K tidak berubah selama suhu tetap.',
    presets: [
      { label: 'Tanpa penambahan', result: 'Merah awal · tidak ada pergeseran' },
      { label: 'Tambahkan Fe³⁺', result: 'Merah lebih pekat · bergeser ke kanan' },
      { label: 'Tambahkan SCN⁻', result: 'Merah lebih pekat · bergeser ke kanan' },
    ],
  },
] as const satisfies readonly Station[]

type XIId = (typeof xiExperiments)[number]['id']
export type XIExperiment = Station & { id: XIId }
