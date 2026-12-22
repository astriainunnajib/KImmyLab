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
  prompt: string
  options: { id: string; text: string }[]
  correctOptionId: string
  officialAnswer: string
}

export const EQUILIBRIUM_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-p2-1',
    sourceTag: 'Pertanyaan Modul Percobaan 2 (a)',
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
