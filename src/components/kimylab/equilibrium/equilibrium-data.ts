export type TubeVisualStateId =
  | 'state-1'
  | 'state-2'
  | 'state-3'
  | 'state-3-orange'
  | 'state-4'
  | 'state-5'

export type ShiftDirection = 'Setimbang awal' | 'Kanan' | 'Kiri'

export type PrecipitateKind = 'none' | 'white' | 'red-brown'

export interface TubeVisualState {
  id: TubeVisualStateId
  code: string
  label: string
  usedFor: string
  studentFeedback: string
  liquidTop: string
  liquidBottom: string
  meniscusColor: string
  glowColor: string
  precipitate: PrecipitateKind
  precipitateLabel?: string
  cloudiness: number // 0..1
  relativeIntensity: number // 0..100 for [FeSCN2+] concentration indicator
  topViewColor: string
}

export const TUBE_VISUAL_STATES: Record<TubeVisualStateId, TubeVisualState> = {
  'state-1': {
    id: 'state-1',
    code: 'State 1',
    label: 'Oranye kemerahan',
    usedFor: 'Pembanding (Percobaan 1 tabung a, Percobaan 2 tabung 1)',
    studentFeedback: 'Sistem setimbang. Ion FeSCN²⁺ memberi warna merah.',
    liquidTop: '#ea6c3c',
    liquidBottom: '#b8391e',
    meniscusColor: '#f5976b',
    glowColor: 'rgba(234, 108, 60, 0.25)',
    precipitate: 'none',
    cloudiness: 0,
    relativeIntensity: 55,
    topViewColor: '#c74324',
  },
  'state-2': {
    id: 'state-2',
    code: 'State 2',
    label: 'Merah pekat',
    usedFor: 'Tambah FeCl₃ atau KSCN, pendinginan dengan es',
    studentFeedback:
      'Reaktan bertambah (atau suhu turun), kesetimbangan bergeser ke kanan.',
    liquidTop: '#a31621',
    liquidBottom: '#590810',
    meniscusColor: '#c92a38',
    glowColor: 'rgba(163, 22, 33, 0.34)',
    precipitate: 'none',
    cloudiness: 0,
    relativeIntensity: 94,
    topViewColor: '#720b15',
  },
  'state-3': {
    id: 'state-3',
    code: 'State 3',
    label: 'Pucat kuning atau hampir bening',
    usedFor: 'Tambah Na₂HPO₄, NH₃ (tanpa endapan), kristal fosfat, pengenceran',
    studentFeedback: 'FeSCN²⁺ berkurang, kesetimbangan bergeser ke kiri.',
    liquidTop: '#f5e7a8',
    liquidBottom: '#dfd087',
    meniscusColor: '#fbf3cb',
    glowColor: 'rgba(245, 231, 168, 0.28)',
    precipitate: 'none',
    cloudiness: 0,
    relativeIntensity: 18,
    topViewColor: '#e7d78f',
  },
  'state-3-orange': {
    id: 'state-3-orange',
    code: 'State 3 (Oranye)',
    label: 'Merah memudar menjadi oranye',
    usedFor: 'Pemanasan (tidak sampai mendidih) — lebih kuning daripada State 1 agar beda dari pengenceran',
    studentFeedback:
      'Suhu naik, kesetimbangan bergeser ke arah endoterm (kiri) sehingga warna merah memudar menjadi oranye.',
    liquidTop: '#f4a84d',
    liquidBottom: '#dc7d26',
    meniscusColor: '#fac77d',
    glowColor: 'rgba(244, 168, 77, 0.28)',
    precipitate: 'none',
    cloudiness: 0,
    relativeIntensity: 34,
    topViewColor: '#e48d33',
  },
  'state-4': {
    id: 'state-4',
    code: 'State 4',
    label: 'Pucat dengan endapan putih',
    usedFor: 'Tambah AgNO₃ 0,1 M',
    studentFeedback: 'AgSCN dan AgCl mengendap, SCN⁻ berkurang, geser ke kiri.',
    liquidTop: '#f2e8cc',
    liquidBottom: '#d8d4c8',
    meniscusColor: '#f9f3e2',
    glowColor: 'rgba(226, 232, 240, 0.4)',
    precipitate: 'white',
    precipitateLabel: 'Endapan putih AgSCN↓ & AgCl↓',
    cloudiness: 0.72,
    relativeIntensity: 15,
    topViewColor: '#e3ddd0',
  },
  'state-5': {
    id: 'state-5',
    code: 'State 5',
    label: 'Pucat dengan endapan cokelat kemerahan',
    usedFor: 'Tambah NH₃ 1 M (opsional muncul endapan Fe(OH)₃)',
    studentFeedback: 'Fe(OH)₃ mengendap, Fe³⁺ berkurang, geser ke kiri.',
    liquidTop: '#ecdba9',
    liquidBottom: '#c9a679',
    meniscusColor: '#f6ecc9',
    glowColor: 'rgba(180, 83, 9, 0.26)',
    precipitate: 'red-brown',
    precipitateLabel: 'Endapan cokelat kemerahan Fe(OH)₃↓',
    cloudiness: 0.48,
    relativeIntensity: 16,
    topViewColor: '#b97e53',
  },
}

export interface PpeItem {
  id: string
  number: number
  name: string
  description: string
  reasonInLab: string
}

export const LAB_PPE_ITEMS: PpeItem[] = [
  {
    id: 'labjas',
    number: 1,
    name: 'Jas laboratorium (labjas)',
    description: 'Untuk mencegah kotornya pakaian saat bekerja dengan larutan kimia.',
    reasonInLab:
      'Melindungi seragam dari cipratan larutan FeCl₃ (kuning kecokelatan) dan AgNO₃ yang meninggalkan noda.',
  },
  {
    id: 'sarung-tangan',
    number: 2,
    name: 'Pelindung lengan, tangan, dan jari',
    description:
      'Sarung tangan yang mudah dikenakan dan dilepas merupakan prasyarat perlindungan tangan dan jari dari panas, bahan kimia, dan bahaya lain.',
    reasonInLab:
      'Mencegah kontak langsung dengan larutan korosif/iritan (FeCl₃, AgNO₃, NH₃) dan saat memegang tabung panas/es.',
  },
  {
    id: 'masker',
    number: 3,
    name: 'Masker',
    description: 'Melindungi saluran pernapasan dari uap dan bau menyengat bahan kimia.',
    reasonInLab:
      'Sangat penting terutama saat meneteskan larutan NH₃ 1 M yang melepaskan uap amonia menyengat.',
  },
  {
    id: 'sepatu',
    number: 4,
    name: 'Sepatu',
    description: 'Sepatu tertutup untuk melindungi kaki selama praktikum di laboratorium.',
    reasonInLab:
      'Melindungi kaki dari potensi tumpahan reagen maupun pecahan tabung reaksi dan gelas kimia.',
  },
]

export type HazardIconKey =
  | 'flammable'
  | 'corrosive'
  | 'toxic'
  | 'irritant'
  | 'harmful'
  | 'explosive'
  | 'radioactive'

export interface ChemicalHazardSymbol {
  number: number
  id: HazardIconKey
  name: string
  code?: string
  meaning: string
  labNote: string
}

export const CHEMICAL_HAZARD_SYMBOLS: ChemicalHazardSymbol[] = [
  {
    number: 1,
    id: 'flammable',
    name: 'Mudah menyala',
    meaning: 'Bahan mudah terbakar jika terkena percikan api, panas, atau sumber nyala.',
    labNote: 'Jauhkan bahan mudah menyala dari pembakar Bunsen pada Percobaan 1.',
  },
  {
    number: 2,
    id: 'corrosive',
    name: 'Korosif',
    meaning: 'Dapat merusak jaringan kulit, mata, dan mengikis permukaan logam.',
    labNote: 'Berlaku untuk larutan FeCl₃, AgNO₃, dan NH₃ pekat — wajib sarung tangan.',
  },
  {
    number: 3,
    id: 'toxic',
    name: 'Beracun / toksin',
    meaning: 'Dapat menyebabkan keracunan serius jika tertelan, terhirup, atau terserap kulit.',
    labNote: 'Jangan pernah mencicipi bahan kimia atau menghirup uap langsung dari mulut tabung.',
  },
  {
    number: 4,
    id: 'irritant',
    name: 'Iritasi',
    code: 'Xi',
    meaning: 'Menyebabkan peradangan/iritasi pada kulit, mata, atau saluran pernapasan.',
    labNote: 'Uap NH₃ dan larutan garam pekat dapat mengiritasi mata serta kulit.',
  },
  {
    number: 5,
    id: 'harmful',
    name: 'Berbahaya',
    code: 'Xn',
    meaning: 'Berbahaya bagi kesehatan apabila terpapar dalam jumlah tertentu.',
    labNote: 'KSCN (kalium tiosianat) tergolong berbahaya jika tertelan atau mengenai luka.',
  },
  {
    number: 6,
    id: 'explosive',
    name: 'Mudah meledak / eksplosif',
    meaning: 'Dapat meledak akibat benturan, gesekan, panas berlebih, atau reaksi cepat.',
    labNote: 'Hindari pemanasan berlebih; pada Percobaan 1 panaskan tidak sampai mendidih.',
  },
  {
    number: 7,
    id: 'radioactive',
    name: 'Bahan radioaktif',
    meaning: 'Memancarkan radiasi pengion yang berbahaya bagi sel tubuh.',
    labNote: 'Tidak digunakan pada praktikum ini, tetapi wajib dikenali di label botol reagen.',
  },
]

export type ThermalMode = 'ambient' | 'heat' | 'ice'

export interface Experiment1Tube {
  id: 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'panas' | 'dingin'
  label: string
  shortLabel: string
  treatment: string
  actionButtonLabel: string
  reagentAdded: string
  observedColor: string
  shiftDirection: ShiftDirection
  reactionSummary: string
  reactionEquation: string
  detailedExplanation: string
  visualState: TubeVisualStateId
  altVisualState?: TubeVisualStateId
  thermal: ThermalMode
  volumeFillPercent: number
  isControl?: boolean
  supportsJoveTest?: boolean
}

export const EXPERIMENT_1_TUBES: Experiment1Tube[] = [
  {
    id: 'a',
    label: 'Tabung a',
    shortLabel: 'a',
    treatment: '8 tetes FeCl₃ + 8 tetes KSCN (pembanding)',
    actionButtonLabel: 'Siapkan Pembanding',
    reagentAdded: 'Larutan induk (50 mL air + 8 tetes FeCl₃ 1 M + 8 tetes KSCN 1 M)',
    observedColor: 'Oranye kemerahan',
    shiftDirection: 'Setimbang awal',
    reactionSummary: 'Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺',
    reactionEquation: 'Fe³⁺(aq) + SCN⁻(aq) ⇌ FeSCN²⁺(aq)   (ΔH < 0)',
    detailedExplanation:
      'Campuran Fe³⁺ (kuning pucat) dan SCN⁻ (tak berwarna) mencapai kesetimbangan hampir seketika membentuk kompleks merah FeSCN²⁺ (Kc ≈ 113 pada 20 °C). Tabung ini menjadi acuan warna.',
    visualState: 'state-1',
    thermal: 'ambient',
    volumeFillPercent: 52,
    isControl: true,
  },
  {
    id: 'b',
    label: 'Tabung b',
    shortLabel: 'b',
    treatment: 'a + 3 tetes FeCl₃',
    actionButtonLabel: 'Teteskan 3 tetes FeCl₃ 1 M',
    reagentAdded: '+ 3 tetes FeCl₃ 1 M',
    observedColor: 'Merah lebih pekat',
    shiftDirection: 'Kanan',
    reactionSummary: '[Fe³⁺] naik, FeSCN²⁺ bertambah',
    reactionEquation: 'Fe³⁺(aq) ↑ + SCN⁻(aq) ⟶ FeSCN²⁺(aq) ↑',
    detailedExplanation:
      'Penambahan FeCl₃ meningkatkan konsentrasi ion Fe³⁺ di sisi reaktan. Sistem mengurangi kelebihan Fe³⁺ dengan menggeser kesetimbangan ke kanan sehingga FeSCN²⁺ bertambah dan larutan makin merah. Ion Cl⁻ bertindak sebagai ion penonton.',
    visualState: 'state-2',
    thermal: 'ambient',
    volumeFillPercent: 56,
  },
  {
    id: 'c',
    label: 'Tabung c',
    shortLabel: 'c',
    treatment: 'a + 3 tetes KSCN',
    actionButtonLabel: 'Teteskan 3 tetes KSCN 1 M',
    reagentAdded: '+ 3 tetes KSCN 1 M',
    observedColor: 'Merah lebih pekat',
    shiftDirection: 'Kanan',
    reactionSummary: '[SCN⁻] naik, FeSCN²⁺ bertambah',
    reactionEquation: 'Fe³⁺(aq) + SCN⁻(aq) ↑ ⟶ FeSCN²⁺(aq) ↑',
    detailedExplanation:
      'Penambahan KSCN meningkatkan konsentrasi ion SCN⁻ di sisi reaktan. Kesetimbangan bergeser menjauhi SCN⁻ (ke kanan) sehingga kompleks FeSCN²⁺ bertambah dan warna merah makin pekat. Ion K⁺ adalah ion penonton.',
    visualState: 'state-2',
    thermal: 'ambient',
    volumeFillPercent: 56,
  },
  {
    id: 'd',
    label: 'Tabung d',
    shortLabel: 'd',
    treatment: 'a + 5 tetes AgNO₃',
    actionButtonLabel: 'Teteskan 5 tetes AgNO₃ 0,1 M',
    reagentAdded: '+ 5 tetes AgNO₃ 0,1 M',
    observedColor: 'Memudar, keruh putih',
    shiftDirection: 'Kiri',
    reactionSummary:
      'Ag⁺ + SCN⁻ → AgSCN↓ (putih), [SCN⁻] turun. Ag⁺ + Cl⁻ → AgCl↓ juga terbentuk dari FeCl₃',
    reactionEquation: 'Ag⁺(aq) + SCN⁻(aq) → AgSCN(s)↓ (putih)   &   Ag⁺(aq) + Cl⁻(aq) → AgCl(s)↓',
    detailedExplanation:
      'Ion Ag⁺ mengendapkan SCN⁻ menjadi endapan putih AgSCN, sehingga [SCN⁻] turun dan kesetimbangan bergeser ke kiri (FeSCN²⁺ terurai, warna merah memudar). Karena bahan memakai FeCl₃, Ag⁺ juga mengendapkan Cl⁻ sebagai AgCl putih sehingga kekeruhan lebih banyak, tanpa mengubah arah pergeseran.',
    visualState: 'state-4',
    thermal: 'ambient',
    volumeFillPercent: 58,
    supportsJoveTest: true,
  },
  {
    id: 'e',
    label: 'Tabung e',
    shortLabel: 'e',
    treatment: 'a + 5 tetes Na₂HPO₄',
    actionButtonLabel: 'Teteskan 5 tetes Na₂HPO₄ 1 M',
    reagentAdded: '+ 5 tetes Na₂HPO₄ 1 M',
    observedColor: 'Memudar, kuning pucat atau hampir bening',
    shiftDirection: 'Kiri',
    reactionSummary: 'Fe³⁺ diikat fosfat (kompleks atau endapan FePO₄), [Fe³⁺] turun',
    reactionEquation: 'Fe³⁺(aq) + HPO₄²⁻ / H₂PO₄⁻ → kompleks Fe–fosfat / FePO₄',
    detailedExplanation:
      'Ion fosfat (HPO₄²⁻ / H₂PO₄⁻) mengikat ion Fe³⁺ membentuk kompleks atau endapan besi fosfat (FePO₄). Akibatnya [Fe³⁺] bebas menurun drastis dan kesetimbangan bergeser ke kiri sehingga FeSCN²⁺ berkurang dan larutan menjadi kuning pucat/hampir bening.',
    visualState: 'state-3',
    thermal: 'ambient',
    volumeFillPercent: 58,
  },
  {
    id: 'f',
    label: 'Tabung f',
    shortLabel: 'f',
    treatment: 'a + 5 tetes NH₃',
    actionButtonLabel: 'Teteskan 5 tetes NH₃ 1 M',
    reagentAdded: '+ 5 tetes NH₃ 1 M',
    observedColor: 'Memudar, mungkin muncul endapan cokelat kemerahan',
    shiftDirection: 'Kiri',
    reactionSummary: 'NH₃ membentuk OH⁻, Fe³⁺ + 3OH⁻ → Fe(OH)₃↓, [Fe³⁺] turun',
    reactionEquation: 'NH₃ + H₂O ⇌ NH₄⁺ + OH⁻   ;   Fe³⁺ + 3OH⁻ → Fe(OH)₃↓ (cokelat kemerahan)',
    detailedExplanation:
      'NH₃ 1 M bersifat basa lemah dan melepaskan ion OH⁻ dalam air. Ion OH⁻ mengendapkan Fe³⁺ sebagai Fe(OH)₃ cokelat kemerahan sehingga [Fe³⁺] turun dan kesetimbangan bergeser ke kiri (warna merah FeSCN²⁺ memudar; endapan Fe(OH)₃ bisa menutupi perubahan warna).',
    visualState: 'state-5',
    altVisualState: 'state-3',
    thermal: 'ambient',
    volumeFillPercent: 58,
  },
  {
    id: 'panas',
    label: 'Tabung Panas',
    shortLabel: 'Panas',
    treatment: 'a dipanaskan (tidak sampai mendidih)',
    actionButtonLabel: 'Panaskan di Pembakar Bunsen',
    reagentAdded: 'Pemanasan pembakar Bunsen (tidak mendidih)',
    observedColor: 'Merah memudar menjadi oranye',
    shiftDirection: 'Kiri',
    reactionSummary: 'Suhu naik, kesetimbangan bergeser ke arah endoterm',
    reactionEquation: 'Fe³⁺ + SCN⁻ ⟸ FeSCN²⁺ + kalor   (suhu naik → geser ke kiri / endoterm)',
    detailedExplanation:
      'Saat suhu dinaikkan (tidak sampai mendidih), warna merah memudar menjadi oranye lebih kuning daripada pembanding. Ini membuktikan reaksi bergeser ke kiri (arah endoterm) dan nilai Kc menurun, sehingga reaksi maju pembentukan FeSCN²⁺ bersifat eksoterm (ΔH < 0).',
    visualState: 'state-3-orange',
    thermal: 'heat',
    volumeFillPercent: 52,
  },
  {
    id: 'dingin',
    label: 'Tabung Dingin',
    shortLabel: 'Dingin',
    treatment: 'a didinginkan dengan es',
    actionButtonLabel: 'Dinginkan di Penangas Es',
    reagentAdded: 'Pendinginan dengan es',
    observedColor: 'Merah lebih pekat',
    shiftDirection: 'Kanan',
    reactionSummary: 'Suhu turun, kesetimbangan bergeser ke arah eksoterm',
    reactionEquation: 'Fe³⁺ + SCN⁻ ⟹ FeSCN²⁺ + kalor   (suhu turun → geser ke kanan / eksoterm)',
    detailedExplanation:
      'Saat didinginkan dengan es, sistem melepas kalor dengan menggeser kesetimbangan ke kanan (arah eksoterm). Kompleks FeSCN²⁺ bertambah dan nilai Kc meningkat, sehingga warna merah tampak lebih pekat daripada tabung a.',
    visualState: 'state-2',
    thermal: 'ice',
    volumeFillPercent: 52,
  },
]

export type Tube4CrystalOption = 'na2hpo4' | 'kscn'

export interface Experiment2Tube {
  id: '1' | '2' | '3' | '4' | '5'
  label: string
  shortLabel: string
  treatment: string
  meaningOfTreatment: string
  actionButtonLabel: string
  colorVsTube1: string
  shiftDirection: ShiftDirection
  conclusion: string
  detailedExplanation: string
  visualState: TubeVisualStateId
  volumeFillPercent: number
  isControl?: boolean
  compareFromTop?: boolean
}

export const EXPERIMENT_2_TUBES: Experiment2Tube[] = [
  {
    id: '1',
    label: 'Tabung 1',
    shortLabel: '1',
    treatment: 'Pembanding',
    meaningOfTreatment: 'Larutan awal (50 mL akuades + 3 tetes KSCN 1 M + 3 tetes FeCl₃ 1 M)',
    actionButtonLabel: 'Siapkan Pembanding',
    colorVsTube1: 'Oranye kemerahan',
    shiftDirection: 'Setimbang awal',
    conclusion: 'Sebagai acuan warna',
    detailedExplanation:
      'Larutan induk dibagi sama banyak ke dalam 5 tabung reaksi. Tabung 1 tidak diberi perlakuan tambahan dan menjadi acuan pembanding warna.',
    visualState: 'state-1',
    volumeFillPercent: 46,
    isControl: true,
  },
  {
    id: '2',
    label: 'Tabung 2',
    shortLabel: '2',
    treatment: '+ 2 tetes FeCl₃ 1 M',
    meaningOfTreatment: 'Menambah konsentrasi ion Fe³⁺',
    actionButtonLabel: 'Teteskan 2 tetes FeCl₃ 1 M',
    colorVsTube1: 'Merah lebih pekat',
    shiftDirection: 'Kanan',
    conclusion: 'Konsentrasi Fe³⁺ ditambah, kesetimbangan bergeser menjauhi Fe³⁺',
    detailedExplanation:
      'Penambahan 2 tetes larutan FeCl₃ 1 M memperbesar [Fe³⁺]. Sesuai Asas Le Châtelier, kesetimbangan bergeser ke kanan (menjauhi Fe³⁺) membentuk lebih banyak FeSCN²⁺ sehingga warna lebih merah daripada Tabung 1.',
    visualState: 'state-2',
    volumeFillPercent: 49,
  },
  {
    id: '3',
    label: 'Tabung 3',
    shortLabel: '3',
    treatment: '+ 2 tetes KSCN 1 M',
    meaningOfTreatment: 'Menambah konsentrasi ion SCN⁻',
    actionButtonLabel: 'Teteskan 2 tetes KSCN 1 M',
    colorVsTube1: 'Merah lebih pekat',
    shiftDirection: 'Kanan',
    conclusion: 'Konsentrasi SCN⁻ ditambah, kesetimbangan bergeser menjauhi SCN⁻',
    detailedExplanation:
      'Penambahan 2 tetes larutan KSCN 1 M memperbesar [SCN⁻]. Kesetimbangan bergeser ke kanan (menjauhi SCN⁻) menghasilkan lebih banyak FeSCN²⁺ sehingga warna merah lebih pekat daripada Tabung 1.',
    visualState: 'state-2',
    volumeFillPercent: 49,
  },
  {
    id: '4',
    label: 'Tabung 4',
    shortLabel: '4',
    treatment: '+ 2 butir kristal Na₂HPO₄ (asumsi)',
    meaningOfTreatment: 'Mengurangi konsentrasi ion Fe³⁺ (diikat fosfat)',
    actionButtonLabel: 'Masukkan 2 butir kristal Na₂HPO₄',
    colorVsTube1: 'Memudar, kuning pucat',
    shiftDirection: 'Kiri',
    conclusion: 'Fe³⁺ berkurang karena diikat fosfat, kesetimbangan bergeser mendekati Fe³⁺',
    detailedExplanation:
      'Jenis kristal di modul asli tidak disebutkan; diasumsikan Na₂HPO₄ agar konsisten dengan Percobaan 1. Fosfat mengikat Fe³⁺ sehingga [Fe³⁺] turun dan kesetimbangan bergeser ke kiri (mendekati Fe³⁺), warna merah memudar menjadi kuning pucat. Catatan: jika kristalnya KSCN, hasilnya merah lebih pekat.',
    visualState: 'state-3',
    volumeFillPercent: 47,
  },
  {
    id: '5',
    label: 'Tabung 5',
    shortLabel: '5',
    treatment: '+ 5 mL akuades',
    meaningOfTreatment: 'Memperbesar volume larutan (pengenceran)',
    actionButtonLabel: 'Tambahkan 5 mL akuades',
    colorVsTube1: 'Lebih pucat, lebih encer',
    shiftDirection: 'Kiri',
    conclusion: 'Volume diperbesar, kesetimbangan bergeser ke sisi dengan partikel lebih banyak',
    detailedExplanation:
      'Penambahan 5 mL akuades memperbesar volume sehingga 2 ion di kiri (Fe³⁺ + SCN⁻) menjadi lebih encer daripada 1 ion di kanan (FeSCN²⁺). Hasil bagi reaksi Q = [FeSCN²⁺]/([Fe³⁺][SCN⁻]) naik di atas K sehingga kesetimbangan bergeser ke kiri. Bandingkan dengan Tabung 1 dilihat dari atas agar panjang kolom pengamatan lebih adil, meski efek pengenceran biasa tetap turut memudarkan warna.',
    visualState: 'state-3',
    volumeFillPercent: 80,
    compareFromTop: true,
  },
]

export interface SimulatedTubeResult {
  tubeId: string
  visualState: TubeVisualState
  shiftDirection: ShiftDirection
  observedColor: string
  conclusion: string
  volumeFillPercent: number
  isVariantNote?: string
}

export function simulateExperiment1Tube(
  tubeId: Experiment1Tube['id'],
  options?: {
    nh3PrecipitateVisible?: boolean
    joveFollowUp?: 'none' | 'add-scn' | 'add-fe'
  },
): SimulatedTubeResult {
  const tube = EXPERIMENT_1_TUBES.find((t) => t.id === tubeId) ?? EXPERIMENT_1_TUBES[0]

  // Special JoVE demonstration on tube d (after AgNO3 precipitates SCN-)
  if (tube.id === 'd' && options?.joveFollowUp === 'add-scn') {
    return {
      tubeId: tube.id,
      visualState: TUBE_VISUAL_STATES['state-1'],
      shiftDirection: 'Kanan',
      observedColor: 'Warna merah muncul kembali di atas endapan putih',
      conclusion:
        'Pembuktian JoVE: menambahkan SCN⁻ memunculkan kembali warna merah FeSCN²⁺ karena spesi yang tadi diendapkan oleh Ag⁺ adalah SCN⁻.',
      volumeFillPercent: 62,
      isVariantNote: 'Uji lanjutan JoVE (+ KSCN)',
    }
  }
  if (tube.id === 'd' && options?.joveFollowUp === 'add-fe') {
    return {
      tubeId: tube.id,
      visualState: TUBE_VISUAL_STATES['state-4'],
      shiftDirection: 'Kiri',
      observedColor: 'Tetap pucat keruh putih (merah tidak kembali)',
      conclusion:
        'Pembuktian JoVE: menambahkan Fe³⁺ tidak memunculkan warna merah kembali karena yang habis diendapkan oleh Ag⁺ adalah ion SCN⁻, bukan Fe³⁺.',
      volumeFillPercent: 62,
      isVariantNote: 'Uji lanjutan JoVE (+ FeCl₃)',
    }
  }

  // Optional toggle on tube f between State 5 (brown precipitate) and State 3 (faded)
  if (tube.id === 'f' && options?.nh3PrecipitateVisible === false) {
    return {
      tubeId: tube.id,
      visualState: TUBE_VISUAL_STATES['state-3'],
      shiftDirection: tube.shiftDirection,
      observedColor: 'Memudar, kuning pucat (endapan Fe(OH)₃ belum mengendap pekat)',
      conclusion: tube.reactionSummary,
      volumeFillPercent: tube.volumeFillPercent,
    }
  }

  return {
    tubeId: tube.id,
    visualState: TUBE_VISUAL_STATES[tube.visualState],
    shiftDirection: tube.shiftDirection,
    observedColor: tube.observedColor,
    conclusion: tube.reactionSummary,
    volumeFillPercent: tube.volumeFillPercent,
  }
}

export function simulateExperiment2Tube(
  tubeId: Experiment2Tube['id'],
  options?: { tube4Crystal?: Tube4CrystalOption },
): SimulatedTubeResult {
  const tube = EXPERIMENT_2_TUBES.find((t) => t.id === tubeId) ?? EXPERIMENT_2_TUBES[0]

  if (tube.id === '4' && options?.tube4Crystal === 'kscn') {
    return {
      tubeId: tube.id,
      visualState: TUBE_VISUAL_STATES['state-2'],
      shiftDirection: 'Kanan',
      observedColor: 'Merah lebih pekat',
      conclusion:
        'Catatan modul: jika 2 butir kristal yang dipakai adalah KSCN, [SCN⁻] meningkat sehingga kesetimbangan bergeser ke kanan dan larutan menjadi merah lebih pekat.',
      volumeFillPercent: tube.volumeFillPercent,
      isVariantNote: 'Alternatif kristal KSCN',
    }
  }

  return {
    tubeId: tube.id,
    visualState: TUBE_VISUAL_STATES[tube.visualState],
    shiftDirection: tube.shiftDirection,
    observedColor: tube.colorVsTube1,
    conclusion: tube.conclusion,
    volumeFillPercent: tube.volumeFillPercent,
  }
}

export interface LeChatelierRow {
  factor: string
  disturbance: string
  shiftDirection: string
  effectOnK: 'Tetap' | 'Berubah'
}

export const LE_CHATELIER_FACTORS: LeChatelierRow[] = [
  {
    factor: 'Konsentrasi',
    disturbance: 'Zat ditambah',
    shiftDirection: 'Menjauhi zat itu',
    effectOnK: 'Tetap',
  },
  {
    factor: 'Konsentrasi',
    disturbance: 'Zat dikurangi',
    shiftDirection: 'Mendekati zat itu',
    effectOnK: 'Tetap',
  },
  {
    factor: 'Volume',
    disturbance: 'Volume diperbesar',
    shiftDirection: 'Ke sisi dengan jumlah partikel (koefisien) lebih banyak',
    effectOnK: 'Tetap',
  },
  {
    factor: 'Volume',
    disturbance: 'Volume diperkecil',
    shiftDirection: 'Ke sisi dengan jumlah partikel lebih sedikit',
    effectOnK: 'Tetap',
  },
  {
    factor: 'Tekanan',
    disturbance: 'Tekanan diperbesar',
    shiftDirection: 'Sama dengan volume diperkecil (ke jumlah partikel lebih sedikit)',
    effectOnK: 'Tetap',
  },
  {
    factor: 'Suhu',
    disturbance: 'Suhu dinaikkan',
    shiftDirection: 'Ke arah reaksi endoterm (ΔH positif)',
    effectOnK: 'Berubah',
  },
  {
    factor: 'Suhu',
    disturbance: 'Suhu diturunkan',
    shiftDirection: 'Ke arah reaksi eksoterm (ΔH negatif)',
    effectOnK: 'Berubah',
  },
]

export interface ModuleCorrectionRow {
  no: number
  section: string
  issue: string
  fix: string
}

export const MODULE_CORRECTIONS: ModuleCorrectionRow[] = [
  {
    no: 1,
    section: 'Percobaan 1, langkah 3 dan 4',
    issue: 'Tertulis "penambahan tekanan"',
    fix: 'Ganti dengan "penambahan reagen" karena reaksi berlangsung dalam larutan, tekanan tidak berpengaruh',
  },
  {
    no: 2,
    section: 'Judul dan dasar teori Percobaan 1',
    issue: 'Rumus reaksi rusak',
    fix: 'Tulis Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺',
  },
  {
    no: 3,
    section: 'Percobaan 2, tabung 2',
    issue: '"larutan 1 M" tanpa nama zat',
    fix: 'FeCl₃ 1 M',
  },
  {
    no: 4,
    section: 'Percobaan 2, tabung 4',
    issue: 'Jenis kristal tidak disebut',
    fix: 'Tentukan jenisnya, misalnya Na₂HPO₄',
  },
  {
    no: 5,
    section: 'Dasar teori Percobaan 1',
    issue: 'Memakai Fe(NO₃)₃ padahal bahan FeCl₃',
    fix: 'Samakan satu jenis garam besi(III)',
  },
  {
    no: 6,
    section: 'Alat dan bahan Percobaan 2',
    issue: 'Satuan hilang ("50 akuades", "gelas kimia 150")',
    fix: 'Tulis 50 mL dan 150 mL',
  },
]

export interface QuizQuestion {
  id: string
  sourceTag: string
  topic: 'Konsentrasi' | 'Pengendapan' | 'Suhu & ΔH' | 'Volume & Pengenceran' | 'Konsep Kc & Dinamis'
  prompt: string
  options: { id: string; text: string }[]
  correctOptionId: string
  officialAnswer: string
}

export const EQUILIBRIUM_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-p2-1',
    sourceTag: 'Pertanyaan Modul Percobaan 2 (a)',
    topic: 'Konsentrasi',
    prompt:
      'Bagaimana pengaruh penambahan konsentrasi salah satu komponen dalam sistem kesetimbangan Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺?',
    options: [
      {
        id: 'a',
        text: 'Kesetimbangan bergeser ke arah yang berlawanan dengan komponen yang ditambah (tabung 2 & 3 ke kanan, warna makin merah).',
      },
      {
        id: 'b',
        text: 'Kesetimbangan bergeser ke arah komponen yang ditambah sehingga warna memudar.',
      },
      {
        id: 'c',
        text: 'Kesetimbangan tidak bergeser tetapi nilai tetapan K meningkat.',
      },
    ],
    correctOptionId: 'a',
    officialAnswer:
      'Penambahan konsentrasi salah satu komponen: kesetimbangan bergeser ke arah yang berlawanan dengan komponen yang ditambah (tabung 2 dan 3 bergeser ke kanan, warna makin merah).',
  },
  {
    id: 'q-p2-2',
    sourceTag: 'Pertanyaan Modul Percobaan 2 (b)',
    topic: 'Konsentrasi',
    prompt:
      'Bagaimana pengaruh pengurangan konsentrasi salah satu komponen dalam sistem kesetimbangan (misalnya penambahan kristal Na₂HPO₄ pada tabung 4)?',
    options: [
      {
        id: 'a',
        text: 'Kesetimbangan bergeser menjauhi komponen yang dikurangi sehingga warna makin pekat.',
      },
      {
        id: 'b',
        text: 'Kesetimbangan bergeser ke arah komponen yang dikurangi (tabung 4 ke kiri karena Fe³⁺ berkurang diikat fosfat, warna memudar).',
      },
      {
        id: 'c',
        text: 'Tidak terjadi pergeseran karena kristal tidak bereaksi dengan ion larutan.',
      },
    ],
    correctOptionId: 'b',
    officialAnswer:
      'Pengurangan konsentrasi salah satu komponen: kesetimbangan bergeser ke arah komponen yang dikurangi (tabung 4 bergeser ke kiri karena Fe³⁺ berkurang, warna memudar).',
  },
  {
    id: 'q-p2-3',
    sourceTag: 'Pertanyaan Modul Percobaan 2 (c)',
    topic: 'Volume & Pengenceran',
    prompt:
      'Bagaimana pengaruh penambahan volume (5 mL akuades pada tabung 5) terhadap sistem kesetimbangan Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺?',
    options: [
      {
        id: 'a',
        text: 'Kesetimbangan bergeser ke kanan karena jumlah partikel di kanan lebih sedikit.',
      },
      {
        id: 'b',
        text: 'Kesetimbangan bergeser ke sisi dengan jumlah partikel lebih banyak, yaitu kiri (2 partikel di kiri, 1 partikel di kanan), sehingga warna merah memudar.',
      },
      {
        id: 'c',
        text: 'Penambahan volume hanya mengubah warna tanpa menggeser kesetimbangan sama sekali.',
      },
    ],
    correctOptionId: 'b',
    officialAnswer:
      'Penambahan volume: kesetimbangan bergeser ke sisi dengan jumlah partikel lebih banyak, yaitu kiri (2 partikel di kiri, 1 partikel di kanan), sehingga warna merah memudar (tabung 5).',
  },
  {
    id: 'q-p1-suhu',
    sourceTag: 'Analisis Percobaan 1 (Suhu)',
    topic: 'Suhu & ΔH',
    prompt:
      'Saat tabung a dipanaskan warna merah memudar menjadi oranye, sedangkan saat didinginkan dengan es warna menjadi merah lebih pekat. Apa kesimpulannya?',
    options: [
      {
        id: 'a',
        text: 'Pembentukan FeSCN²⁺ bersifat endoterm (ΔH > 0) karena pemanasan menggeser ke kanan.',
      },
      {
        id: 'b',
        text: 'Pembentukan FeSCN²⁺ bersifat eksoterm (ΔH < 0); pemanasan menggeser ke kiri (endoterm) dan pendinginan menggeser ke kanan (eksoterm).',
      },
      {
        id: 'c',
        text: 'Suhu tidak memengaruhi arah kesetimbangan maupun nilai Kc.',
      },
    ],
    correctOptionId: 'b',
    officialAnswer:
      'Pembentukan FeSCN²⁺ bersifat eksoterm (ΔH negatif): Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺ + kalor. Suhu naik menggeser ke kiri (endoterm, merah memudar menjadi oranye) dan suhu turun menggeser ke kanan (eksoterm, merah lebih pekat).',
  },
  {
    id: 'q-p1-agno3',
    sourceTag: 'Analisis Percobaan 1 (Tabung d)',
    topic: 'Pengendapan',
    prompt:
      'Mengapa penambahan 5 tetes AgNO₃ 0,1 M menyebabkan larutan memudar dan keruh putih?',
    options: [
      {
        id: 'a',
        text: 'Ion Ag⁺ mengendapkan SCN⁻ sebagai AgSCN↓ putih (dan Cl⁻ sebagai AgCl↓ putih), sehingga [SCN⁻] turun dan kesetimbangan bergeser ke kiri.',
      },
      {
        id: 'b',
        text: 'Ion Ag⁺ bereaksi membentuk kompleks merah baru bersama Fe³⁺.',
      },
      {
        id: 'c',
        text: 'Ion NO₃⁻ mengendapkan Fe³⁺ sebagai endapan putih.',
      },
    ],
    correctOptionId: 'a',
    officialAnswer:
      'Ion Ag⁺ mengendapkan SCN⁻ sebagai AgSCN↓ (putih) sehingga [SCN⁻] turun dan kesetimbangan bergeser ke kiri. Karena memakai FeCl₃, Ag⁺ + Cl⁻ → AgCl↓ putih juga terbentuk tanpa mengubah arah pergeseran.',
  },
  {
    id: 'q-p1-tekanan',
    sourceTag: 'Koreksi Konsep Modul & Nilai K',
    topic: 'Konsep Kc & Dinamis',
    prompt:
      'Mengapa istilah "penambahan tekanan" di modul asli Percobaan 1 harus dikoreksi, dan faktor apa saja yang dapat mengubah nilai tetapan K?',
    options: [
      {
        id: 'a',
        text: 'Semua spesi berada dalam larutan (aq), bukan gas, sehingga tekanan tidak berpengaruh; hanya perubahan suhu yang mengubah nilai K.',
      },
      {
        id: 'b',
        text: 'Tekanan tetap sangat berpengaruh pada larutan encer, dan semua faktor mengubah nilai K.',
      },
      {
        id: 'c',
        text: 'Nilai K berubah setiap kali konsentrasi FeCl₃ atau KSCN ditambah.',
      },
    ],
    correctOptionId: 'a',
    officialAnswer:
      'Tekanan hanya menggeser kesetimbangan yang melibatkan gas, sedangkan Fe³⁺, SCN⁻, dan FeSCN²⁺ berada dalam larutan (aq), jadi istilahnya diganti "penambahan reagen". Selama suhu tetap, nilai K tidak berubah — hanya perubahan suhu yang mengubah nilai K.',
  },
  {
    id: 'q-p1-nh3',
    sourceTag: 'Analisis Percobaan 1 (Tabung f)',
    topic: 'Pengendapan',
    prompt:
      'Apa yang terjadi saat 5 tetes NH₃ 1 M ditambahkan ke dalam larutan kesetimbangan FeSCN²⁺?',
    options: [
      {
        id: 'a',
        text: 'NH₃ bereaksi dengan air menghasilkan OH⁻ yang mengendapkan Fe³⁺ sebagai Fe(OH)₃↓ cokelat kemerahan, sehingga warna merah memudar (geser ke kiri).',
      },
      {
        id: 'b',
        text: 'NH₃ menambah konsentrasi Fe³⁺ bebas sehingga warna menjadi merah pekat.',
      },
      {
        id: 'c',
        text: 'NH₃ menghasilkan endapan putih AgCl↓ di dasar tabung.',
      },
    ],
    correctOptionId: 'a',
    officialAnswer:
      'NH₃ adalah basa lemah (NH₃ + H₂O ⇌ NH₄⁺ + OH⁻). Ion OH⁻ mengikat Fe³⁺ membentuk endapan Fe(OH)₃↓ cokelat kemerahan, menurunkan [Fe³⁺] sehingga kesetimbangan bergeser ke kiri.',
  },
  {
    id: 'q-p1-dinamis',
    sourceTag: 'Konsep Dasar Kesetimbangan Dinamis',
    topic: 'Konsep Kc & Dinamis',
    prompt:
      'Pada saat sistem Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺ telah mencapai kesetimbangan (warna oranye kemerahan tetap), apa yang terjadi di tingkat mikroskopis?',
    options: [
      {
        id: 'a',
        text: 'Semua reaksi kimia berhenti total dan ion-ion diam tidak bertumbukan.',
      },
      {
        id: 'b',
        text: 'Reaksi maju dan reaksi balik tetap berlangsung terus-menerus dengan laju yang sama (v_maju = v_balik), sehingga konsentrasi tiap ion konstan.',
      },
      {
        id: 'c',
        text: 'Konsentrasi [Fe³⁺], [SCN⁻], dan [FeSCN²⁺] wajib sama besar tepat 1:1:1.',
      },
    ],
    correctOptionId: 'b',
    officialAnswer:
      'Kesetimbangan kimia bersifat dinamis: reaksi maju (pembentukan FeSCN²⁺) dan reaksi balik (penguraian FeSCN²⁺) tetap berjalan pada laju yang sama sehingga komposisi makroskopis (warna) tampak konstan.',
  },
  {
    id: 'q-p2-tampak-atas',
    sourceTag: 'Prosedur Percobaan 2 (Tabung 5 vs 1)',
    topic: 'Volume & Pengenceran',
    prompt:
      'Mengapa pada Percobaan 2 pengamatan Tabung 5 (+5 mL akuades) dibandingkan dengan Tabung 1 dilihat dari atas mulut tabung?',
    options: [
      {
        id: 'a',
        text: 'Agar efek ketebalan kolom larutan (pengenceran optik) terkompensasi dan terbukti jumlah total molekul FeSCN²⁺ memang berkurang akibat pergeseran ke kiri.',
      },
      {
        id: 'b',
        text: 'Karena kaca sisi samping tabung reaksi tidak transparan terhadap cahaya merah.',
      },
      {
        id: 'c',
        text: 'Supaya endapan putih di dasar tabung dapat diukur suhunya.',
      },
    ],
    correctOptionId: 'a',
    officialAnswer:
      'Melihat dari atas (sepanjang sumbu vertikal tabung) membandingkan total jumlah partikel FeSCN²⁺ sepanjang kolom larutan. Tabung 5 tetap tampak lebih pucat dari Tabung 1, membuktikan pengenceran benar-benar menggeser kesetimbangan ke kiri (Q > Kc).',
  },
  {
    id: 'q-p1-kc-formula',
    sourceTag: 'Rumus Tetapan Kesetimbangan Kc',
    topic: 'Konsep Kc & Dinamis',
    prompt:
      'Bagaimana penulisan rumus tetapan kesetimbangan Kc yang benar untuk reaksi Fe³⁺(aq) + SCN⁻(aq) ⇌ FeSCN²⁺(aq)?',
    options: [
      {
        id: 'a',
        text: 'Kc = [FeSCN²⁺] / ([Fe³⁺][SCN⁻])',
      },
      {
        id: 'b',
        text: 'Kc = ([Fe³⁺][SCN⁻]) / [FeSCN²⁺]',
      },
      {
        id: 'c',
        text: 'Kc = [FeSCN²⁺] × [Fe³⁺] × [SCN⁻]',
      },
    ],
    correctOptionId: 'a',
    officialAnswer:
      'Sesuai hukum aksi massa, Kc = [Produk] / [Reaktan] = [FeSCN²⁺] / ([Fe³⁺][SCN⁻]), dengan nilai sekitar 113 pada suhu 20 °C.',
  },
]

export interface QuizEvaluation {
  correctCount: number
  totalCount: number
  percentage: number
  results: Record<string, boolean>
}

export function evaluateEquilibriumQuiz(answers: Record<string, string>): QuizEvaluation {
  const results: Record<string, boolean> = {}
  let correctCount = 0

  for (const q of EQUILIBRIUM_QUIZ_QUESTIONS) {
    const isCorrect = answers[q.id] === q.correctOptionId
    results[q.id] = isCorrect
    if (isCorrect) correctCount += 1
  }

  const totalCount = EQUILIBRIUM_QUIZ_QUESTIONS.length
  return {
    correctCount,
    totalCount,
    percentage: Math.round((correctCount / totalCount) * 100),
    results,
  }
}

/* ==================== ENHANCEMENTS FROM MASTER PROMPT PDF ==================== */

export const BONUS_GOGGLES_PPE = {
  id: 'goggles',
  name: 'Kacamata Pelindung (Safety Goggles)',
  icon: '🥽',
  purpose:
    'Rekomendasi keselamatan tambahan untuk melindungi mata dari percikan larutan FeCl₃ korosif, uap NH₃, atau percikan saat pemanasan.',
} as const

export interface SafetyMiniQuizQuestion {
  id: string
  prompt: string
  options: { id: string; text: string }[]
  correctOptionId: string
  feedback: string
}

export const SAFETY_MINI_QUIZ: SafetyMiniQuizQuestion[] = [
  {
    id: 'k3-1',
    prompt: 'Saat menggunakan larutan NH₃ 1 M yang berbau menyengat dan iritan (Xi), APD apa yang wajib dipakai?',
    options: [
      { id: 'a', text: 'Masker, sarung tangan, jas lab, dan sepatu tertutup' },
      { id: 'b', text: 'Hanya sepatu tertutup saja sudah cukup' },
      { id: 'c', text: 'Tidak perlu APD karena volumenya hanya 5 tetes' },
    ],
    correctOptionId: 'a',
    feedback: 'Tepat! NH₃ mengeluarkan uap menyengat (iritan) sehingga masker + APD lengkap wajib dipakai.',
  },
  {
    id: 'k3-2',
    prompt: 'Apa arti simbol huruf "Xi" dan "C" pada botol reagen praktikum kesetimbangan?',
    options: [
      { id: 'a', text: 'Xi = Radioaktif, C = Mudah meledak' },
      { id: 'b', text: 'Xi = Iritan (Irritant), C = Korosif (Corrosive)' },
      { id: 'c', text: 'Xi = Aman diminum, C = Dingin' },
    ],
    correctOptionId: 'b',
    feedback: 'Benar! Xi menandakan bahan iritan (misal NH₃/FeCl₃) dan C menandakan bahan korosif (misal AgNO₃/FeCl₃).',
  },
  {
    id: 'k3-3',
    prompt: 'Bagaimana aturan aman saat memanaskan Tabung Panas pada Percobaan 1?',
    options: [
      { id: 'a', text: 'Panaskan perlahan dan JANGAN sampai mendidih, arahkan mulut tabung menjauhi wajah' },
      { id: 'b', text: 'Didihkan sekuat mungkin sambil melihat tepat di atas mulut tabung' },
      { id: 'c', text: 'Tutup rapat mulut tabung dengan sumbat karet saat dipanaskan' },
    ],
    correctOptionId: 'a',
    feedback: 'Sempurna! Pemanasan cukup sampai perubahan warna terlihat (tidak mendidih) dan mulut tabung diarahkan menjauhi orang.',
  },
]

export function evaluateSafetyMiniQuiz(answers: Record<string, string>) {
  let correctCount = 0
  const results: Record<string, boolean> = {}
  for (const q of SAFETY_MINI_QUIZ) {
    const ok = answers[q.id] === q.correctOptionId
    results[q.id] = ok
    if (ok) correctCount += 1
  }
  return {
    correctCount,
    totalCount: SAFETY_MINI_QUIZ.length,
    passed: correctCount === SAFETY_MINI_QUIZ.length,
    results,
  }
}

export interface LabEquipmentGuideItem {
  id: string
  name: string
  category: 'Alat Kaca & Ukur' | 'Alat Suhu & Penunjang' | 'Reagen & Bahan Kimia'
  spec: string
  functionText: string
  howToUse: string
  safetyTag?: string
  relatedExp: 'Percobaan 1 & 2' | 'Percobaan 1' | 'Percobaan 2'
}

export const LAB_EQUIPMENT_GUIDE: LabEquipmentGuideItem[] = [
  {
    id: 'eq-tube',
    name: 'Tabung Reaksi Sedang',
    category: 'Alat Kaca & Ukur',
    spec: '6–7 buah (kaca borosilikat tahan panas)',
    functionText: 'Wadah mereaksikan larutan induk dengan reagen uji, pemanasan, serta pendinginan.',
    howToUse: 'Isi sama banyak dari larutan induk, beri label a–f (P1) atau 1–5 (P2), lalu klik langsung di Lab 3D untuk meneteskan.',
    relatedExp: 'Percobaan 1 & 2',
  },
  {
    id: 'eq-rack',
    name: 'Rak Tabung Reaksi',
    category: 'Alat Suhu & Penunjang',
    spec: '1 buah (kayu / logam berpenanda slot)',
    functionText: 'Menyangga seluruh tabung reaksi tegak lurus agar warna setiap tabung mudah dibandingkan sejajar.',
    howToUse: 'Bandingkan tabung uji terhadap Tabung a / Tabung 1 (pembanding) dengan latar cerah.',
    relatedExp: 'Percobaan 1 & 2',
  },
  {
    id: 'eq-pipette',
    name: 'Pipet Tetes (Dropper)',
    category: 'Alat Kaca & Ukur',
    spec: '2–5 buah (kaca + bola karet)',
    functionText: 'Mengambil dan meneteskan reagen secara presisi tetes demi tetes tanpa kontaminasi silang.',
    howToUse: 'Di Lab 3D, klik botol reagen untuk mengambil pipetnya, arahkan ke tabung, lalu klik untuk meneteskan (bisa mode 1-per-1!).',
    relatedExp: 'Percobaan 1 & 2',
  },
  {
    id: 'eq-beaker',
    name: 'Gelas Kimia (Beaker Glass)',
    category: 'Alat Kaca & Ukur',
    spec: '100 mL (P1) & 150 mL (P2), berskala + bibir tuang',
    functionText: 'Wadah mencampur 50 mL akuades + FeCl₃ + KSCN untuk membuat larutan induk oranye kemerahan.',
    howToUse: 'Campurkan akuades dan tetesan reagen awal, aduk hingga homogen sebelum dibagi ke tabung reaksi.',
    relatedExp: 'Percobaan 1 & 2',
  },
  {
    id: 'eq-cylinder',
    name: 'Silinder Ukur 100 mL',
    category: 'Alat Kaca & Ukur',
    spec: '1 buah, skala ketelitian 1 mL',
    functionText: 'Mengukur volume 50 mL akuades larutan awal dan 5 mL akuades pengenceran (Tabung 5) secara akurat.',
    howToUse: 'Baca meniskus cekung bagian bawah sejajar mata agar volume akuades tepat.',
    relatedExp: 'Percobaan 2',
  },
  {
    id: 'eq-stirrod',
    name: 'Batang Pengaduk Kaca',
    category: 'Alat Kaca & Ukur',
    spec: '1 buah, kaca borosilikat padat',
    functionText: 'Menghomogenkan larutan induk FeCl₃ + KSCN hingga warna oranye kemerahan merata dan stabil.',
    howToUse: 'Klik batang pengaduk di Lab 3D untuk animasi pengadukan larutan induk di gelas kimia.',
    relatedExp: 'Percobaan 1 & 2',
  },
  {
    id: 'eq-bunsen',
    name: 'Pembakar Spiritus / Bunsen & Wadah Es',
    category: 'Alat Suhu & Penunjang',
    spec: '1 set pemanas api + gelas penangas es batu',
    functionText: 'Menguji pengaruh kenaikan suhu (panas → geser kiri) dan penurunan suhu (dingin → geser kanan).',
    howToUse: 'Panaskan Tabung Panas perlahan (jangan mendidih!) dan dinginkan Tabung Dingin di wadah es.',
    safetyTag: 'Mudah Menyala (F)',
    relatedExp: 'Percobaan 1',
  },
  {
    id: 'eq-fecl3',
    name: 'Larutan FeCl₃ 1 M',
    category: 'Reagen & Bahan Kimia',
    spec: 'Kuning kecokelatan · Sumber kation Fe³⁺',
    functionText: 'Menaikkan [Fe³⁺] sehingga kesetimbangan bergeser ke KANAN dan warna merah darah makin pekat.',
    howToUse: '8 tetes (larutan induk P1), 3 tetes (Tabung b / larutan induk P2), 2 tetes (Tabung 2).',
    safetyTag: 'Korosif (C) & Iritan (Xi)',
    relatedExp: 'Percobaan 1 & 2',
  },
  {
    id: 'eq-kscn',
    name: 'Larutan KSCN 1 M',
    category: 'Reagen & Bahan Kimia',
    spec: 'Jernih tak berwarna · Sumber anion SCN⁻',
    functionText: 'Menaikkan [SCN⁻] sehingga kesetimbangan bergeser ke KANAN membentuk lebih banyak FeSCN²⁺.',
    howToUse: '8 tetes (induk P1), 3 tetes (Tabung c / induk P2), 2 tetes (Tabung 3).',
    safetyTag: 'Berbahaya (Xn)',
    relatedExp: 'Percobaan 1 & 2',
  },
  {
    id: 'eq-agno3',
    name: 'Larutan AgNO₃ 0,1 M',
    category: 'Reagen & Bahan Kimia',
    spec: 'Botol cokelat (peka cahaya) · Sumber Ag⁺',
    functionText: 'Mengendapkan SCN⁻ (AgSCN↓ putih) & Cl⁻ (AgCl↓ putih) sehingga [SCN⁻] turun dan geser ke KIRI.',
    howToUse: 'Teteskan 5 tetes ke Tabung d (P1); hindari kontak kulit karena meninggalkan noda hitam.',
    safetyTag: 'Korosif (C) & Oksidator',
    relatedExp: 'Percobaan 1',
  },
  {
    id: 'eq-na2hpo4',
    name: 'Na₂HPO₄ 1 M / Kristal Na₂HPO₄',
    category: 'Reagen & Bahan Kimia',
    spec: 'Larutan bening (P1) / Kristal putih (P2 Tabung 4)',
    functionText: 'Ion fosfat mengikat Fe³⁺ bebas → [Fe³⁺] turun, kesetimbangan bergeser ke KIRI (kuning pucat).',
    howToUse: '5 tetes ke Tabung e (P1) atau 2 butir kristal ke Tabung 4 (P2; konfirmasi identitas kristal dengan guru).',
    safetyTag: 'Iritan Ringan (Xi)',
    relatedExp: 'Percobaan 1 & 2',
  },
  {
    id: 'eq-nh3',
    name: 'Larutan NH₃ 1 M (Amonia)',
    category: 'Reagen & Bahan Kimia',
    spec: 'Basa lemah berbau menyengat · Sumber OH⁻',
    functionText: 'OH⁻ mengendapkan Fe³⁺ sebagai Fe(OH)₃↓ cokelat kemerahan → [Fe³⁺] turun, geser ke KIRI.',
    howToUse: 'Teteskan 5 tetes ke Tabung f (P1) dengan masker terpasang.',
    safetyTag: 'Iritan (Xi) & Berbau Tajam',
    relatedExp: 'Percobaan 1',
  },
]

export interface TrueFalseQuestion {
  id: string
  topic: QuizQuestion['topic']
  statement: string
  isTrue: boolean
  explanation: string
}

export const TRUE_FALSE_QUESTIONS: TrueFalseQuestion[] = [
  {
    id: 'tf-1',
    topic: 'Konsentrasi',
    statement: 'Menambahkan beberapa tetes FeCl₃ 1 M ke dalam larutan kesetimbangan FeSCN²⁺ membuat warna larutan menjadi lebih merah pekat karena kesetimbangan bergeser ke kanan.',
    isTrue: true,
    explanation: 'BENAR. Penambahan FeCl₃ menaikkan [Fe³⁺], sehingga sistem melawannya dengan bergeser ke kanan membentuk lebih banyak kompleks merah FeSCN²⁺.',
  },
  {
    id: 'tf-2',
    topic: 'Konsep Kc & Dinamis',
    statement: 'Penambahan konsentrasi KSCN 1 M pada suhu tetap akan memperbesar nilai tetapan kesetimbangan Kc.',
    isTrue: false,
    explanation: 'SALAH. Nilai Kc hanya berubah jika SUHU diubah. Penambahan KSCN hanya menggeser komposisi hingga Q kembali sama dengan Kc yang tetap.',
  },
  {
    id: 'tf-3',
    topic: 'Suhu & ΔH',
    statement: 'Karena pemanasan memudarkan warna merah FeSCN²⁺ menjadi oranye, maka reaksi pembentukan FeSCN²⁺ bersifat eksoterm (ΔH < 0).',
    isTrue: true,
    explanation: 'BENAR. Kenaikan suhu menggeser kesetimbangan ke arah endoterm (kiri/penguraian), yang membuktikan arah maju (kanan) melepas kalor (eksoterm, ΔH < 0).',
  },
  {
    id: 'tf-4',
    topic: 'Volume & Pengenceran',
    statement: 'Menambahkan 5 mL akuades (memperbesar volume) pada sistem Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺ menggeser kesetimbangan ke arah kanan.',
    isTrue: false,
    explanation: 'SALAH. Pengenceran menggeser ke sisi dengan jumlah partikel/ion lebih banyak, yaitu KIRI (2 ion: Fe³⁺ + SCN⁻ vs 1 ion FeSCN²⁺).',
  },
  {
    id: 'tf-5',
    topic: 'Pengendapan',
    statement: 'Endapan putih yang muncul saat AgNO₃ ditambahkan ke larutan induk berbasis FeCl₃ hanya terdiri dari AgSCN tanpa adanya AgCl.',
    isTrue: false,
    explanation: 'SALAH. Karena larutan induk memakai FeCl₃ yang mengandung Cl⁻, Ag⁺ mengendapkan SCN⁻ sebagai AgSCN↓ putih sekaligus Cl⁻ sebagai AgCl↓ putih.',
  },
]

export interface ShortEssayQuestion {
  id: string
  topic: QuizQuestion['topic']
  prompt: string
  keywords: string[]
  sampleRubric: string
}

export const SHORT_ESSAY_QUESTIONS: ShortEssayQuestion[] = [
  {
    id: 'essay-1',
    topic: 'Konsentrasi',
    prompt: 'Jelaskan mengapa penambahan Na₂HPO₄ (Tabung e / Tabung 4) membuat warna merah larutan memudar menjadi kuning pucat!',
    keywords: ['fosfat', 'fe3+', 'mengikat', 'berkurang', 'kiri'],
    sampleRubric:
      'Ion fosfat (HPO₄²⁻/H₂PO₄⁻) dari Na₂HPO₄ mengikat ion Fe³⁺ bebas membentuk kompleks/endapan tak berwarna. Akibatnya [Fe³⁺] berkurang sehingga kesetimbangan bergeser ke kiri dan [FeSCN²⁺] menurun (warna merah memudar).',
  },
  {
    id: 'essay-2',
    topic: 'Pengendapan',
    prompt: 'Bagaimana eksperimen lanjutan (JoVE) membuktikan bahwa pemudaran warna akibat AgNO₃ disebabkan berkurangnya ion SCN⁻?',
    keywords: ['kscn', 'scn', 'merah', 'fecl3', 'agscn'],
    sampleRubric:
      'Jika larutan yang sudah memudar karena AgNO₃ ditambah KSCN (SCN⁻), warna merah kembali muncul (geser kanan). Sebaliknya, jika ditambah FeCl₃ (Fe³⁺), warna merah tidak kembali. Ini membuktikan SCN⁻ yang dihabiskan Ag⁺ sebagai AgSCN↓.',
  },
  {
    id: 'essay-3',
    topic: 'Suhu & ΔH',
    prompt: 'Bandingkan perubahan warna saat Tabung Panas dipanaskan dan Tabung Dingin didinginkan, lalu jelaskan pengaruhnya terhadap nilai Kc!',
    keywords: ['memudar', 'pekat', 'eksoterm', 'kc', 'suhu'],
    sampleRubric:
      'Saat dipanaskan warna memudar menjadi oranye (geser kiri, arah endoterm) dan nilai Kc mengecil. Saat didinginkan warna merah makin pekat (geser kanan, arah eksoterm) dan nilai Kc membesar. Ini karena reaksi pembentukan FeSCN²⁺ eksoterm (ΔH < 0).',
  },
  {
    id: 'essay-4',
    topic: 'Volume & Pengenceran',
    prompt: 'Jelaskan dua faktor yang menyebabkan Tabung 5 (+5 mL akuades) tampak lebih pucat daripada Tabung 1, serta hubungan Q dan Kc!',
    keywords: ['pengenceran', 'volume', 'kiri', '2', 'q'],
    sampleRubric:
      'Pertama, efek pengenceran langsung (volume membesar sehingga molaritas semua ion turun). Kedua, saat semua konsentrasi terbagi faktor f, Q = [FeSCN²⁺]/([Fe³⁺][SCN⁻]) naik menjadi f × Kc (Q > Kc), sehingga kesetimbangan bergeser ke kiri (sisi 2 ion vs 1 ion).',
  },
  {
    id: 'essay-5',
    topic: 'Konsep Kc & Dinamis',
    prompt: 'Mengapa pada modul Percobaan 2 identitas "kristal" di Tabung 4 perlu dikonfirmasi terlebih dahulu kepada guru/pengampu?',
    keywords: ['kristal', 'na2hpo4', 'kscn', 'kiri', 'kanan'],
    sampleRubric:
      'Karena modul asli hanya menulis "kristal" tanpa rumus kimia. Jika kristalnya Na₂HPO₄ (pengikat Fe³⁺), kesetimbangan bergeser ke kiri (memudar); tetapi jika kristalnya KSCN atau FeCl₃, kesetimbangan justru bergeser ke kanan (merah pekat).',
  },
]

export interface FullQuizEvaluation {
  mcCorrect: number
  mcTotal: number
  tfCorrect: number
  tfTotal: number
  objectiveCorrect: number
  objectiveTotal: number
  objectivePercentage: number
  essayAnsweredCount: number
  essayTotal: number
  essayKeywordHits: Record<string, number>
  mcResults: Record<string, boolean>
  tfResults: Record<string, boolean>
  missedTopics: QuizQuestion['topic'][]
  recommendations: string[]
}

const TOPIC_RECOMMENDATIONS: Record<QuizQuestion['topic'], string> = {
  Konsentrasi:
    'Ulangi uji Tabung b, c, e (Percobaan 1) & Tabung 2, 3, 4 (Percobaan 2): ingat prinsip "ditambah geser menjauhi, dikurangi geser mendekati".',
  Pengendapan:
    'Pelajari ulang reaksi samping Tabung d (AgSCN↓/AgCl↓ putih) dan Tabung f (Fe(OH)₃↓ cokelat kemerahan) serta Uji Lanjutan JoVE.',
  'Suhu & ΔH':
    'Coba ulang fitur Pembakar & Es Batu di Lab 3D: karena ΔH < 0 (eksoterm), panas menggeser ke kiri (endoterm) dan dingin ke kanan (eksoterm).',
  'Volume & Pengenceran':
    'Buka fitur "Lihat dari Atas" pada Tabung 5 vs Tabung 1 (Percobaan 2) dan perhatikan perbandingan koefisien 2 ion di kiri vs 1 ion di kanan.',
  'Konsep Kc & Dinamis':
    'Aktifkan Mode Mikroskopis Ion untuk melihat bahwa pada setimbang v_maju = v_balik, tekanan tak menggeser fase larutan (aq), dan hanya suhu yang mengubah Kc.',
}

export function evaluateFullEquilibriumQuiz(
  mcAnswers: Record<string, string>,
  tfAnswers: Record<string, boolean>,
  essayAnswers: Record<string, string>,
): FullQuizEvaluation {
  const mcEval = evaluateEquilibriumQuiz(mcAnswers)
  const tfResults: Record<string, boolean> = {}
  let tfCorrect = 0
  const missedTopicSet = new Set<QuizQuestion['topic']>()

  for (const q of EQUILIBRIUM_QUIZ_QUESTIONS) {
    if (!mcEval.results[q.id]) {
      missedTopicSet.add(q.topic)
    }
  }

  for (const tf of TRUE_FALSE_QUESTIONS) {
    const ok = tfAnswers[tf.id] === tf.isTrue
    tfResults[tf.id] = ok
    if (ok) tfCorrect += 1
    else missedTopicSet.add(tf.topic)
  }

  const essayKeywordHits: Record<string, number> = {}
  let essayAnsweredCount = 0
  for (const es of SHORT_ESSAY_QUESTIONS) {
    const raw = (essayAnswers[es.id] || '').trim().toLowerCase()
    if (raw.length >= 12) essayAnsweredCount += 1
    let hits = 0
    for (const kw of es.keywords) {
      if (raw.includes(kw.toLowerCase())) hits += 1
    }
    essayKeywordHits[es.id] = hits
  }

  const objectiveCorrect = mcEval.correctCount + tfCorrect
  const objectiveTotal = mcEval.totalCount + TRUE_FALSE_QUESTIONS.length
  const objectivePercentage = Math.round((objectiveCorrect / objectiveTotal) * 100)
  const missedTopics = Array.from(missedTopicSet)
  const recommendations =
    missedTopics.length > 0
      ? missedTopics.map((t) => `${t}: ${TOPIC_RECOMMENDATIONS[t]}`)
      : ['Luar biasa! Seluruh konsep kesetimbangan kimia sudah kamu kuasai dengan sempurna.']

  return {
    mcCorrect: mcEval.correctCount,
    mcTotal: mcEval.totalCount,
    tfCorrect,
    tfTotal: TRUE_FALSE_QUESTIONS.length,
    objectiveCorrect,
    objectiveTotal,
    objectivePercentage,
    essayAnsweredCount,
    essayTotal: SHORT_ESSAY_QUESTIONS.length,
    essayKeywordHits,
    mcResults: mcEval.results,
    tfResults,
    missedTopics,
    recommendations,
  }
}

export interface FlowchartStep {
  stepNo: number
  title: string
  detail: string
  badge: string
}

export const PROCEDURE_FLOWCHART_EXP1: FlowchartStep[] = [
  {
    stepNo: 1,
    title: 'Siapkan APD & Larutan Induk',
    detail: 'Kenakan 4 APD wajib (+ goggles), tuang 50 mL akuades ke gelas kimia 100 mL, tambah 8 tetes FeCl₃ 1 M + 8 tetes KSCN 1 M, lalu aduk hingga oranye kemerahan stabil.',
    badge: 'Persiapan',
  },
  {
    stepNo: 2,
    title: 'Bagi ke 6 Tabung (a – f)',
    detail: 'Tuang larutan induk sama banyak ke tabung a, b, c, d, e, f. Jadikan Tabung a sebagai kontrol pembanding warna.',
    badge: 'Pembagian',
  },
  {
    stepNo: 3,
    title: 'Teteskan Reagen Uji (b – f)',
    detail: 'b: +3 tetes FeCl₃ | c: +3 tetes KSCN | d: +5 tetes AgNO₃ 0,1 M | e: +5 tetes Na₂HPO₄ 1 M | f: +5 tetes NH₃ 1 M.',
    badge: 'Uji Konsentrasi',
  },
  {
    stepNo: 4,
    title: 'Uji Pengaruh Suhu (Panas & Dingin)',
    detail: 'Panaskan sampel perlahan di atas pembakar (jangan mendidih) dan dinginkan sampel lain dalam wadah es batu.',
    badge: 'Uji Suhu',
  },
  {
    stepNo: 5,
    title: 'Amati & Bandingkan dengan Tabung a',
    detail: 'Catat perubahan intensitas warna, endapan (AgSCN↓ / Fe(OH)₃↓), dan arah pergeseran kesetimbangan sesuai Asas Le Châtelier.',
    badge: 'Analisis',
  },
]

export const PROCEDURE_FLOWCHART_EXP2: FlowchartStep[] = [
  {
    stepNo: 1,
    title: 'Ukur & Buat Larutan Awal',
    detail: 'Ukur 50 mL akuades dengan silinder ukur 100 mL ke gelas kimia 150 mL, tambah 3 tetes KSCN 1 M + 3 tetes FeCl₃ 1 M, aduk hingga warna tetap.',
    badge: 'Larutan Induk',
  },
  {
    stepNo: 2,
    title: 'Bagi Sama Banyak ke 5 Tabung (1 – 5)',
    detail: 'Isi Tabung 1 sampai Tabung 5 dengan volume yang sama. Jadikan Tabung 1 sebagai pembanding.',
    badge: 'Pembagian',
  },
  {
    stepNo: 3,
    title: 'Beri Perlakuan Konsentrasi & Volume',
    detail: 'T2: +2 tetes FeCl₃ 1 M | T3: +2 tetes KSCN 1 M | T4: +2 butir kristal Na₂HPO₄ (konfirmasi pengampu) | T5: +5 mL akuades.',
    badge: 'Perlakuan',
  },
  {
    stepNo: 4,
    title: 'Bandingkan Samping & Tampak Atas',
    detail: 'Bandingkan T2, T3, T4 dengan T1 dari samping; bandingkan T5 dengan T1 dilihat dari ATAS mulut tabung.',
    badge: 'Observasi',
  },
  {
    stepNo: 5,
    title: 'Simpulkan Konsentrasi & Pengenceran',
    detail: 'Rumuskan hubungan arah pergeseran terhadap Q vs Kc untuk penambahan konsentrasi, pengurangan konsentrasi, dan penambahan volume.',
    badge: 'Kesimpulan',
  },
]

export interface StudentObservationNote {
  observedColor: string
  precipitate: 'Tidak ada' | 'Endapan putih' | 'Endapan cokelat kemerahan'
  shiftDirection: '' | ShiftDirection
  note: string
}

export const MODULE_TEXTBOOK_REFERENCES = [
  'Atkins, P.W. 1994. Kimia Fisika, Edisi keempat, Jilid 1, a.b. Kartohadiprojo, I. Jakarta: Erlangga.',
  'Subiyanto, dkk. 2003. Diktat Petunjuk Praktikum Kimia Dasar 1 dan 2. Laboratorium Kimia Dasar FMIPA Universitas Negeri Semarang, Semarang.',
  'Sudarmo, Unggul. 2014. Kimia untuk SMA/MA Kelas XI. Jakarta: Erlangga.',
]

export const SCIENTIFIC_ONLINE_REFERENCES = [
  'Equilibrium of Iron (III) Thiocyanate — Harvard Natural Sciences Lecture Demonstrations',
  'E710: Complex Ion – Shifting Equilibrium — University of Colorado Boulder',
  'Le Châtelier’s Principle — JoVE (Boston College)',
  'Iron(III) Nitrate Equilibrium — ScienceReady',
  'Equilibrium and Le Châtelier’s Principle — UCSC Lab 16',
  'Determination of a Formation Constant — Chemistry LibreTexts',
  'Shift in Equilibrium Between Ferric Ions and Thiocyanate Ions — Vedantu',
]

export const REPORT_FORMAT_SECTIONS = [
  { code: 'A', title: 'Judul Praktikum', note: 'Praktikum Kesetimbangan Kimia & Pergeseran Kesetimbangan (Kelas XI)' },
  { code: 'B', title: 'Tujuan Praktikum', note: 'Menjelaskan faktor-faktor yang mempengaruhi kesetimbangan kimia (konsentrasi, suhu, dan volume).' },
  { code: 'C', title: 'Dasar Teori', note: 'Uraikan kesetimbangan dinamis Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺ (ΔH < 0), Asas Le Châtelier, dan sifat bahaya bahan kimia yang digunakan.' },
  { code: 'D', title: 'Alat dan Bahan', note: 'Catat ukuran dan satuan lengkap (mL, M, buah, butir) sesuai modul terkoreksi.' },
  { code: 'E', title: 'Prosedur Kerja', note: 'Disusun dalam bentuk diagram alir (flow chart) supaya lebih mudah dipahami.' },
  { code: 'F', title: 'Hasil dan Pengamatan', note: 'Lampirkan tabel pengamatan warna, endapan, arah geser, dan reaksi tiap tabung.' },
  { code: 'G', title: 'Analisa Data', note: 'Hubungkan perubahan intensitas warna FeSCN²⁺ dengan Q = [FeSCN²⁺]/([Fe³⁺][SCN⁻]) terhadap Kc ≈ 113 (20 °C).' },
  { code: 'H', title: 'Pembahasan', note: 'Konfirmasikan hasil tiap perlakuan (FeCl₃, KSCN, AgNO₃, Na₂HPO₄, NH₃, panas, dingin, akuades) dengan Asas Le Châtelier.' },
  { code: 'I', title: 'Kesimpulan', note: 'Pembentukan FeSCN²⁺ bersifat eksoterm (ΔH < 0); penambahan zat menggeser menjauhi, pengurangan zat mendekati, dan penambahan volume ke jumlah partikel lebih banyak.' },
  { code: 'J', title: 'Daftar Pustaka', note: 'Cantumkan Atkins (1994), Subiyanto dkk. (2003), Sudarmo (2014), dan sumber referensi pendukung.' },
]

export const PDF_DOWNLOADS = [
  {
    label: 'Hasil, Modul Terkoreksi & Teori (PDF)',
    href: '/assets/aistudio/Praktikum_Kesetimbangan_Kimia_Hasil__Modul__dan_Teori_3a5b4b56.pdf',
    badge: 'Acuan Utama',
  },
  {
    label: 'Modul Praktikum SMA Kelas 11 (PDF)',
    href: '/assets/aistudio/PRAKTIKUM_KESETIMBANGAN_KIMIA_SMA_11__1__28a5e3a2.pdf',
    badge: 'Modul Asli + APD',
  },
]
