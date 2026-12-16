import type { Station } from './grade-xi'

export const xiiUnits = [
  {
    chapter: 'I',
    name: 'Larutan dan Koloid',
    pages: '1–64',
    summary:
      'Indikator alami (1.2) dan uji Tyndall (1.13–1.14) diadaptasi dari kegiatan buku. Penyangga, titrasi, dan titik beku dimodelkan. Pengaruh zat nonvolatil (1.9), teh beku (1.10), dan osmosis (1.12) bisa dikembangkan lebih lanjut.',
  },
  {
    chapter: 'II',
    name: 'Elektrokimia',
    pages: '65–108',
    summary:
      'Uji daya hantar (2.1), demonstrasi redoks (2.2), sel Zn–Cu (2.3), dan elektrolisis (2.4) diadaptasi menjadi lab. Mobil listrik (2.5) adalah studi masalah, bukan praktikum.',
  },
  {
    chapter: 'III',
    name: 'Gugus Fungsi dalam Senyawa Karbon',
    pages: '109–144',
    summary:
      'Uji gugus fungsi (3.5) dipersempit menjadi model uji lakmus, bukan identifikasi semua gugus. Penyabunan (3.6) dan esterifikasi (3.7) diadaptasi sebagai model perubahan molekul tanpa prosedur fisik.',
  },
  {
    chapter: 'IV',
    name: 'Makromolekul Organik',
    pages: '145–189',
    summary:
      'Polimerisasi adisi dimodelkan. Uji iodin dan Biuret mengadaptasi pembahasan uji karbohidrat dan protein. Inventaris plastik (Akt. 5.1 sebagaimana tercetak, hlm. 162) adalah observasi di rumah.',
  },
] as const

export const xiiExperiments = [
  {
    id: 'xii-indicator',
    unit: 0,
    title: 'Warna Asam dan Basa',
    kind: 'Adaptasi praktikum',
    source: 'Akt. 1.2 · hlm. 8',
    description: 'Gunakan indikator kol ungu virtual untuk membandingkan tiga sampel.',
    tools: 'Rak tabung, pipet indikator, dan pembanding warna',
    goal: 'Gunakan warna untuk mengelompokkan sampel, bukan menebak nilai pH yang tepat.',
    variable: 'Sampel virtual',
    explanation: 'Antosianin berubah warna mengikuti pH. Warna yang tampil hanya ilustrasi.',
    presets: [
      { label: 'Cuka', result: 'Merah muda · asam', value: 0xfb5782 },
      { label: 'Air murni', result: 'Ungu · mendekati netral', value: 0x9a61df },
      { label: 'Larutan soda kue', result: 'Biru kehijauan · basa lemah', value: 0x39c5ba },
    ],
  },
  {
    id: 'xii-buffer',
    unit: 0,
    title: 'Tantangan Penyangga',
    kind: 'Model konsep',
    source: 'Bab I C.3 · hlm. 25–27',
    description: 'Bandingkan perubahan pH setelah gangguan asam yang sama.',
    tools: 'Dua gelas piala dan probe pH digital',
    goal: 'Mengapa perubahan pH air lebih besar daripada perubahan pH penyangga?',
    variable: 'Sistem virtual',
    explanation:
      'Komponen basa konjugat dalam penyangga mengikat sebagian besar H₃O⁺ yang ditambahkan. Kapasitas penyangga terbatas.',
    presets: [
      { label: 'Air tanpa penyangga', result: 'pH 7,00 → 3,00 · turun 4,00 unit', value: 3 },
      { label: 'Penyangga fosfat', result: 'pH 7,00 → 6,95 · turun 0,05 unit', value: 6.95 },
    ],
  },
  {
    id: 'xii-titration',
    unit: 0,
    title: 'Buret: Mencari Titik Ekuivalen',
    kind: 'Model konsep',
    source: 'Bab I C.5 & Akt. 1.6 · hlm. 31–34',
    description: 'Bandingkan tiga titik pada kurva titrasi asam kuat oleh basa kuat.',
    tools: 'Buret pada statif, labu, dan indikator fenolftalein virtual',
    goal: 'Bedakan titik ekuivalen stoikiometris dari titik akhir yang terlihat melalui indikator.',
    variable: 'Volume titran pada model',
    explanation:
      'Pada model ideal 25 °C ini, asam dan basa kuat memiliki konsentrasi awal yang sama. Fenolftalein baru berubah merah muda setelah pH melampaui kisaran awal transisinya.',
    presets: [
      { label: '0 mL', result: 'pH 1,00 · asam berlebih · bening', value: 0 },
      { label: '25 mL', result: 'pH 7,00 · titik ekuivalen · bening', value: 25 },
      { label: '30 mL', result: 'pH 11,96 · basa berlebih · merah muda', value: 30 },
    ],
  },
  {
    id: 'xii-freezing',
    unit: 0,
    title: 'Balapan Titik Beku',
    kind: 'Model konsep',
    source: 'Bab I D.2 & Akt. 1.11 · hlm. 45–48',
    description: 'Bandingkan sampel air dan sukrosa pada pendingin virtual.',
    tools: 'Ruang pendingin, gelas sampel, dan termometer',
    goal: 'Tentukan mengapa larutan dengan lebih banyak partikel sukrosa membeku pada suhu lebih rendah.',
    variable: 'Kadar sukrosa dalam model ideal',
    explanation:
      'Sukrosa tidak terionisasi (i = 1). Model memakai ΔTf = i × Kf × molalitas dengan Kf air 1,86 °C·kg/mol.',
    presets: [
      { label: 'Air murni', result: 'Awal pembekuan: 0,00 °C', value: 0 },
      { label: '0,5 mol/kg', result: 'Awal pembekuan: −0,93 °C', value: -0.93 },
      { label: '1,0 mol/kg', result: 'Awal pembekuan: −1,86 °C', value: -1.86 },
    ],
  },
  {
    id: 'xii-tyndall',
    unit: 0,
    title: 'Jejak Cahaya Tyndall',
    kind: 'Adaptasi praktikum',
    source: 'Akt. 1.13–1.14 · hlm. 53–56',
    description: 'Sorot larutan, koloid, dan suspensi untuk mengamati perbedaannya.',
    tools: 'Senter virtual, wadah transparan, dan layar pembanding',
    goal: 'Bedakan larutan sejati dari koloid. Amati juga apakah campuran mengendap.',
    variable: 'Jenis campuran',
    explanation:
      'Partikel koloid menghamburkan cahaya. Suspensi juga dapat menghamburkan atau menghalangi cahaya, sehingga pengendapan memberi petunjuk tambahan.',
    presets: [
      { label: 'Larutan gula', result: 'Lintasan cahaya tidak tampak jelas', value: 0x7fcded },
      { label: 'Susu encer', result: 'Lintasan tampak · tidak cepat mengendap', value: 0xe5f1ff },
      { label: 'Campuran tepung', result: 'Keruh · partikel dapat mengendap', value: 0xc59265 },
    ],
  },
  {
    id: 'xii-conductivity',
    unit: 1,
    title: 'Detektor Elektrolit',
    kind: 'Adaptasi lab maya',
    source: 'Akt. 2.1 · hlm. 68–69',
    description: 'Bandingkan nyala lampu pada rangkaian uji daya hantar.',
    tools: 'Elektrode, baterai virtual, sakelar, dan lampu uji',
    goal: 'Hubungkan ketersediaan ion bergerak dengan terang lampu pada kondisi yang sebanding.',
    variable: 'Larutan virtual',
    explanation:
      'Terang lampu adalah indikator kualitatif, bukan pengukuran universal kekuatan elektrolit. Model mengasumsikan konsentrasi dan rangkaian yang sebanding.',
    presets: [
      { label: 'NaCl', result: 'Lampu terang · elektrolit kuat' },
      { label: 'Asam asetat', result: 'Lampu redup · elektrolit lemah' },
      { label: 'Sukrosa', result: 'Lampu tidak menyala · nonelektrolit' },
    ],
  },
  {
    id: 'xii-redox',
    unit: 1,
    title: 'Jejak Tembaga pada Seng',
    kind: 'Adaptasi demonstrasi',
    source: 'Akt. 2.2 · hlm. 75',
    description: 'Cari lapisan tembaga dan perubahan warna larutan setelah kontak dengan seng.',
    tools: 'Gelas piala, strip seng, dan baki pembanding',
    goal: 'Tentukan zat yang mengalami oksidasi dan yang mengalami reduksi.',
    variable: 'Kondisi pembanding',
    explanation:
      'Zn melepaskan elektron menjadi Zn²⁺; Cu²⁺ menerima elektron dan menjadi Cu padat.',
    presets: [
      {
        label: 'Tanpa strip seng',
        result: 'Larutan tetap biru · tidak ada endapan tembaga pada strip',
      },
      { label: 'Dengan strip seng', result: 'Lapisan tembaga kemerahan · warna biru memudar' },
    ],
  },
  {
    id: 'xii-volta',
    unit: 1,
    title: 'Rakit Sel Volta Zn–Cu',
    kind: 'Adaptasi praktikum',
    source: 'Akt. 2.3 · hlm. 78–80',
    description: 'Pasang jembatan garam dan lihat pengaruhnya terhadap arus.',
    tools: 'Dua setengah sel, elektrode Zn/Cu, jembatan garam, kabel, dan amperemeter',
    goal: 'Telusuri arah elektron di kabel serta peran ion di jembatan garam.',
    variable: 'Rangkaian virtual',
    explanation:
      'Pada rangkaian lengkap, elektron mengalir dari Zn (anode) ke Cu (katode) melalui kabel. Ion bergerak melalui jembatan garam untuk menjaga kenetralan muatan.',
    presets: [
      { label: 'Tanpa jembatan garam', result: 'Tidak ada arus berkelanjutan' },
      {
        label: 'Dengan jembatan garam',
        result: 'Arus terdeteksi · Zn teroksidasi dan Cu²⁺ tereduksi',
      },
    ],
  },
  {
    id: 'xii-electrolysis',
    unit: 1,
    title: 'Bengkel Pelapisan Tembaga',
    kind: 'Adaptasi demonstrasi',
    source: 'Akt. 2.4 · hlm. 84–86',
    description:
      'Bandingkan dua elektrode tembaga sebelum dan sesudah catu daya virtual dinyalakan.',
    tools: 'Catu daya DC, gelas elektrolisis, dan elektrode tembaga',
    goal: 'Kenali elektrode yang kehilangan massa dan yang mendapat lapisan tembaga.',
    variable: 'Catu daya virtual',
    explanation: 'Anode positif: Cu → Cu²⁺ + 2e⁻. Katode negatif: Cu²⁺ + 2e⁻ → Cu.',
    presets: [
      { label: 'DC mati', result: 'Tidak terjadi pelapisan yang didorong arus' },
      { label: 'DC menyala', result: 'Anode menipis · lapisan tembaga bertambah di katode' },
    ],
  },
  {
    id: 'xii-functional',
    unit: 2,
    title: 'Petunjuk Gugus Karboksil',
    kind: 'Adaptasi sebagian',
    source: 'Akt. 3.5 · hlm. 122–123',
    description: 'Bandingkan respons lakmus pada dua senyawa organik yang dimodelkan.',
    tools: 'Tabung reaksi dan strip lakmus biru',
    goal: 'Jelaskan mengapa lakmus memberi petunjuk sifat asam, bukan identitas lengkap gugus fungsi.',
    variable: 'Senyawa virtual',
    explanation:
      'Gugus karboksil (–COOH) pada asam asetat dapat melepas proton; etanol tidak memberi respons asam yang sama.',
    presets: [
      { label: 'Etanol', result: 'Lakmus biru tetap biru', value: 0x4a8fff },
      { label: 'Asam asetat', result: 'Lakmus biru berubah merah', value: 0xf25477 },
    ],
  },
  {
    id: 'xii-organic',
    unit: 2,
    title: 'Penyabunan dan Esterifikasi',
    kind: 'Model reaksi buku',
    source: 'Akt. 3.6–3.7 · hlm. 131–136',
    description: 'Bandingkan produk pemecahan ester lemak dan pembentukan ester wintergreen.',
    tools: 'Baki reaktan dan produk, model partikel, serta cetakan sabun virtual',
    goal: 'Bedakan produk penyabunan dari produk esterifikasi.',
    variable: 'Jalur reaksi virtual',
    explanation:
      'Penyabunan menghasilkan gliserol dan garam asam lemak. Esterifikasi pada contoh buku membentuk metil salisilat dan air. Model tidak memuat resep praktikum.',
    presets: [
      { label: 'Penyabunan lemak', result: 'Produk: gliserol + garam asam lemak (sabun)' },
      { label: 'Esterifikasi wintergreen', result: 'Produk: metil salisilat + air' },
    ],
  },
  {
    id: 'xii-polymer',
    unit: 3,
    title: 'Perakit Rantai Polietilena',
    kind: 'Model konsep',
    source: 'Bab IV B.1 · hlm. 152–153',
    description: 'Sambungkan unit etena menjadi rantai polimer adisi pada baki virtual.',
    tools: 'Model monomer dan baki perakit rantai',
    goal: 'Amati apa yang terjadi pada ikatan rangkap C=C saat unit berulang terbentuk.',
    variable: 'Jumlah unit peraga',
    explanation:
      'Dalam polimerisasi adisi, bagian ikatan rangkap terbuka untuk membuat ikatan baru antarmonomer. Model pendek menunjukkan unit berulang, bukan ukuran polimer nyata.',
    presets: [
      { label: '3 unit', result: 'Rantai peraga: 3 unit –CH₂–CH₂– · 6 atom C', value: 3 },
      { label: '5 unit', result: 'Rantai peraga: 5 unit –CH₂–CH₂– · 10 atom C', value: 5 },
    ],
  },
  {
    id: 'xii-iodine',
    unit: 3,
    title: 'Detektif Pati: Uji Iodin',
    kind: 'Adaptasi uji buku',
    source: 'Bab IV G · hlm. 183–184',
    description: 'Amati perubahan warna iodin pada pati dan pembanding tanpa pati.',
    tools: 'Rak tabung, pipet iodin, dan tabung kontrol',
    goal: 'Gunakan kontrol negatif untuk membedakan warna awal iodin dan hasil positif.',
    variable: 'Sampel virtual',
    explanation:
      'Iodin membentuk kompleks berwarna biru kehitaman dengan pati; hasil negatif tidak membuktikan semua karbohidrat tidak ada.',
    presets: [
      { label: 'Air (kontrol)', result: 'Kuning kecokelatan · negatif', value: 0xc78236 },
      { label: 'Pati', result: 'Biru kehitaman · positif pati', value: 0x242040 },
    ],
  },
  {
    id: 'xii-biuret',
    unit: 3,
    title: 'Detektif Protein: Uji Biuret',
    kind: 'Adaptasi uji buku',
    source: 'Bab IV G · hlm. 184–185',
    description: 'Bandingkan warna pereaksi pada sampel albumin dan kontrol.',
    tools: 'Rak tabung, pipet Biuret, dan tabung kontrol',
    goal: 'Tentukan sampel yang menunjukkan adanya ikatan peptida.',
    variable: 'Sampel virtual',
    explanation:
      'Kompleks ion tembaga dengan ikatan peptida memberi warna ungu. Intensitas pada simulasi tidak dipakai mengukur kadar protein.',
    presets: [
      { label: 'Air (kontrol)', result: 'Biru · negatif', value: 0x559fe3 },
      { label: 'Albumin', result: 'Ungu · positif ikatan peptida', value: 0x9855dd },
    ],
  },
] as const satisfies readonly Station[]

export type XIIExperiment = Station & { id: (typeof xiiExperiments)[number]['id'] }
