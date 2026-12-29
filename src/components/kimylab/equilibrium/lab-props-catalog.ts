export type LabCameraPresetId = 'bench' | 'room360' | 'topdown' | 'burner' | 'posters'

export interface LabCameraPreset {
  id: LabCameraPresetId
  label: string
  hint: string
  position: [number, number, number]
  target: [number, number, number]
}

export const LAB_CAMERA_PRESETS: LabCameraPreset[] = [
  {
    id: 'bench',
    label: 'Meja Praktikum',
    hint: 'Tampilan fokus rak tabung & botol reagen interaktif di meja tengah',
    position: [0.18, 2.02, 2.52],
    target: [-0.06, 1.16, -0.02],
  },
  {
    id: 'room360',
    label: 'Keliling 360°',
    hint: 'Panorama seluruh ruangan laboratorium KimyLab (geser bebas 360°)',
    position: [3.85, 2.75, 4.05],
    target: [-0.35, 1.28, -0.45],
  },
  {
    id: 'topdown',
    label: 'Tampak Atas',
    hint: 'Bandingkan intensitas warna dari mulut tabung (ideal untuk Tabung 5 vs Tabung 1)',
    position: [-0.15, 2.85, 0.45],
    target: [-0.15, 1.08, 0.08],
  },
  {
    id: 'burner',
    label: 'Pembakar & Es',
    hint: 'Fokus uji suhu panas (pembakar spiritus/Bunsen) & pendinginan es',
    position: [1.48, 1.68, 1.72],
    target: [0.96, 1.18, 0.12],
  },
  {
    id: 'posters',
    label: 'Poster Dinding',
    hint: 'Lihat Tabel Kelarutan, Tabel Periodik & Poster Keselamatan Kerja',
    position: [1.65, 2.25, 2.75],
    target: [-1.85, 2.15, -2.8],
  },
]

export type InteractiveRoomPropId =
  | 'microscope'
  | 'balance'
  | 'ph-meter'
  | 'laptop'
  | 'poster-solubility'
  | 'poster-periodic'
  | 'poster-safety'
  | 'reagent-fecl3'
  | 'reagent-kscn'
  | 'reagent-agno3'
  | 'reagent-na2hpo4'
  | 'reagent-nh3'
  | 'reagent-h2o'
  | 'beaker-stock'
  | 'erlenmeyer-stock'
  | 'graduated-cylinder'
  | 'stirring-rod'
  | 'lab-sink'
  | 'waste-bin'
  | 'apd-rack'
  | 'burner-lamp'
  | 'ice-bath'

export type ReagentBottleId =
  | 'reagent-fecl3'
  | 'reagent-kscn'
  | 'reagent-agno3'
  | 'reagent-na2hpo4'
  | 'reagent-nh3'
  | 'reagent-h2o'

export interface ReagentDropperTool {
  id: ReagentBottleId
  formula: string
  shortLabel: string
  liquidColor: string
  bulbColor: string
  exp1TargetTube?: 'b' | 'c' | 'd' | 'e' | 'f'
  exp2TargetTube?: '2' | '3' | '4' | '5'
  exp1RequiredDrops: number
  exp2RequiredDrops: number
  dropCountLabel: string
  freeformColor: string
  freeformPrecipitate?: 'white' | 'red-brown' | 'none'
  freeformFillBoost?: number
  effectSummary: string
}

export const REAGENT_DROPPER_TOOLS: Record<ReagentBottleId, ReagentDropperTool> = {
  'reagent-fecl3': {
    id: 'reagent-fecl3',
    formula: 'FeCl₃ 1 M',
    shortLabel: 'FeCl₃',
    liquidColor: '#d97706',
    bulbColor: '#ea580c',
    exp1TargetTube: 'b',
    exp2TargetTube: '2',
    exp1RequiredDrops: 3,
    exp2RequiredDrops: 2,
    dropCountLabel: '3 tetes',
    freeformColor: '#7f0d16',
    freeformPrecipitate: 'none',
    effectSummary: '[Fe³⁺] naik → kesetimbangan bergeser ke KANAN, warna merah FeSCN²⁺ makin pekat!',
  },
  'reagent-kscn': {
    id: 'reagent-kscn',
    formula: 'KSCN 1 M',
    shortLabel: 'KSCN',
    liquidColor: '#38bdf8',
    bulbColor: '#0284c7',
    exp1TargetTube: 'c',
    exp2TargetTube: '3',
    exp1RequiredDrops: 3,
    exp2RequiredDrops: 2,
    dropCountLabel: '3 tetes',
    freeformColor: '#7f0d16',
    freeformPrecipitate: 'none',
    effectSummary: '[SCN⁻] naik → kesetimbangan bergeser ke KANAN, kompleks merah FeSCN²⁺ bertambah!',
  },
  'reagent-agno3': {
    id: 'reagent-agno3',
    formula: 'AgNO₃ 0,1 M',
    shortLabel: 'AgNO₃',
    liquidColor: '#cbd5e1',
    bulbColor: '#6366f1',
    exp1TargetTube: 'd',
    exp1RequiredDrops: 5,
    exp2RequiredDrops: 3,
    dropCountLabel: '5 tetes AgNO₃',
    freeformColor: '#fde68a',
    freeformPrecipitate: 'white',
    effectSummary: 'Ag⁺ mengendapkan SCN⁻ & Cl⁻ (endapan putih AgSCN↓/AgCl↓) → bergeser ke KIRI!',
  },
  'reagent-na2hpo4': {
    id: 'reagent-na2hpo4',
    formula: 'Na₂HPO₄ 1 M',
    shortLabel: 'Na₂HPO₄',
    liquidColor: '#a7f3d0',
    bulbColor: '#059669',
    exp1TargetTube: 'e',
    exp2TargetTube: '4',
    exp1RequiredDrops: 5,
    exp2RequiredDrops: 2,
    dropCountLabel: '5 tetes / 2 butir',
    freeformColor: '#fef08a',
    freeformPrecipitate: 'none',
    effectSummary: 'Ion fosfat mengikat Fe³⁺ → [Fe³⁺] turun, bergeser ke KIRI (kuning pucat)!',
  },
  'reagent-nh3': {
    id: 'reagent-nh3',
    formula: 'NH₃ 1 M',
    shortLabel: 'NH₃',
    liquidColor: '#fda4af',
    bulbColor: '#e11d48',
    exp1TargetTube: 'f',
    exp1RequiredDrops: 5,
    exp2RequiredDrops: 3,
    dropCountLabel: '5 tetes NH₃',
    freeformColor: '#d97706',
    freeformPrecipitate: 'red-brown',
    effectSummary: 'OH⁻ dari NH₃ mengendapkan Fe(OH)₃↓ cokelat kemerahan → bergeser ke KIRI!',
  },
  'reagent-h2o': {
    id: 'reagent-h2o',
    formula: 'H₂O Akuades',
    shortLabel: 'H₂O (+5 mL)',
    liquidColor: '#7dd3fc',
    bulbColor: '#0ea5e9',
    exp2TargetTube: '5',
    exp1RequiredDrops: 5,
    exp2RequiredDrops: 5,
    dropCountLabel: '+5 mL akuades',
    freeformColor: '#f5b971',
    freeformPrecipitate: 'none',
    freeformFillBoost: 0.24,
    effectSummary: 'Volume naik → pengenceran menggeser kesetimbangan ke KIRI (sisi 2 ion, warna lebih terang)!',
  },
}

export function isReagentBottleId(id: InteractiveRoomPropId): id is ReagentBottleId {
  return id in REAGENT_DROPPER_TOOLS
}

export function requiredDropsForTube(experiment: 'exp1' | 'exp2', tubeId: string): number {
  if (experiment === 'exp1') {
    if (tubeId === 'b' || tubeId === 'c') return 3
    if (tubeId === 'd' || tubeId === 'e' || tubeId === 'f') return 5
    return 1
  }
  if (tubeId === '2' || tubeId === '3' || tubeId === '4') return 2
  if (tubeId === '5') return 5
  return 1
}

export interface InteractiveRoomPropInfo {
  id: InteractiveRoomPropId
  name: string
  category: 'Alat Lab' | 'Botol Reagen' | 'Poster Referensi' | 'Peralatan Meja'
  description: string
  chemistryNote: string
  triggersExp1Tube?: 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'panas' | 'dingin'
  triggersExp2Tube?: '1' | '2' | '3' | '4' | '5'
}

export const INTERACTIVE_ROOM_PROPS: Record<InteractiveRoomPropId, InteractiveRoomPropInfo> = {
  microscope: {
    id: 'microscope',
    name: 'Mikroskop Optik Lab',
    category: 'Alat Lab',
    description: 'Digunakan mengamati bentuk partikel endapan mikroskopis yang terbentuk.',
    chemistryNote:
      'Endapan putih AgSCN & AgCl tampak berbentuk mikrokristal putih keruh, sedangkan Fe(OH)₃ berupa flok/gumpalan koloid cokelat kemerahan.',
  },
  balance: {
    id: 'balance',
    name: 'Neraca Analitik Digital (0,120 g)',
    category: 'Alat Lab',
    description: 'Menimbang 2–3 butir kristal Na₂HPO₄ sebelum dimasukkan ke Tabung 4 (Percobaan 2).',
    chemistryNote:
      'Ion HPO₄²⁻ / H₂PO₄⁻ dari kristal Na₂HPO₄ mengikat Fe³⁺ sehingga konsentrasi Fe³⁺ turun dan kesetimbangan bergeser ke kiri.',
    triggersExp2Tube: '4',
  },
  'ph-meter': {
    id: 'ph-meter',
    name: 'pH Meter Digital',
    category: 'Alat Lab',
    description: 'Mengukur derajat keasaman larutan garam besi(III) dan penambahan basa NH₃.',
    chemistryNote:
      'Larutan FeCl₃ bersifat asam lemah akibat hidrolisis Fe³⁺, sedangkan penambahan NH₃ 1 M menghasilkan OH⁻ (NH₃ + H₂O ⇌ NH₄⁺ + OH⁻) yang mengendapkan Fe(OH)₃↓.',
  },
  laptop: {
    id: 'laptop',
    name: 'Monitor Grafik Kesetimbangan',
    category: 'Alat Lab',
    description: 'Menampilkan grafik perubahan konsentrasi [FeSCN²⁺] vs waktu mencapai setimbang.',
    chemistryNote:
      'Pada keadaan setimbang dinamis, laju reaksi maju = laju reaksi balik dan konsentrasi zat menjadi tetap dengan Kc ≈ 113 pada 20 °C.',
  },
  'poster-solubility': {
    id: 'poster-solubility',
    name: 'Poster Tabel Kelarutan & Warna Ion',
    category: 'Poster Referensi',
    description: 'Peta warna larutan berair dan endapan khas kation–anion anorganik.',
    chemistryNote:
      'Menunjukkan warna merah darah kompleks FeSCN²⁺, endapan putih AgSCN↓ & AgCl↓, dan endapan cokelat kemerahan Fe(OH)₃↓.',
  },
  'poster-periodic': {
    id: 'poster-periodic',
    name: 'Poster Sistem Periodik Unsur',
    category: 'Poster Referensi',
    description: 'Referensi unsur kunci praktikum: Fe (26), S (16), P (15), Ag (47), Cl (17), K (19).',
    chemistryNote:
      'Besi (Fe) adalah logam transisi blok-d yang mudah membentuk ion kompleks berwarna seperti [FeSCN]²⁺.',
  },
  'poster-safety': {
    id: 'poster-safety',
    name: 'Poster Keselamatan Kerja & 4 APD',
    category: 'Poster Referensi',
    description: 'Ringkasan 4 APD wajib (Labjas, Sarung tangan, Masker, Sepatu) dan etika lab.',
    chemistryNote:
      'Klik tab APD & K3 di bagian atas untuk melengkapi daftar periksa 4 APD dan mempelajari 7 simbol bahan kimia.',
  },
  'reagent-fecl3': {
    id: 'reagent-fecl3',
    name: 'Botol Reagen FeCl₃ 1 M',
    category: 'Botol Reagen',
    description: 'Sumber ion Fe³⁺ berwarna kuning kecokelatan (korosif & iritan).',
    chemistryNote:
      'Menambahkan FeCl₃ menaikkan [Fe³⁺] → kesetimbangan bergeser ke KANAN, warna merah FeSCN²⁺ makin pekat!',
    triggersExp1Tube: 'b',
    triggersExp2Tube: '2',
  },
  'reagent-kscn': {
    id: 'reagent-kscn',
    name: 'Botol Reagen KSCN 1 M',
    category: 'Botol Reagen',
    description: 'Sumber ion tiosianat SCN⁻ tak berwarna (berbahaya Xn).',
    chemistryNote:
      'Menambahkan KSCN menaikkan [SCN⁻] → kesetimbangan bergeser ke KANAN, kompleks merah FeSCN²⁺ bertambah!',
    triggersExp1Tube: 'c',
    triggersExp2Tube: '3',
  },
  'reagent-agno3': {
    id: 'reagent-agno3',
    name: 'Botol Reagen AgNO₃ 0,1 M',
    category: 'Botol Reagen',
    description: 'Larutan perak nitrat dalam botol cokelat pelindung cahaya.',
    chemistryNote:
      'Ag⁺ mengendapkan SCN⁻ (AgSCN↓ putih) & Cl⁻ (AgCl↓ putih) → [SCN⁻] turun, kesetimbangan bergeser ke KIRI!',
    triggersExp1Tube: 'd',
  },
  'reagent-na2hpo4': {
    id: 'reagent-na2hpo4',
    name: 'Botol Na₂HPO₄ 1 M / Kristal',
    category: 'Botol Reagen',
    description: 'Dinatrium hidrogen fosfat pengikat kuat ion besi(III).',
    chemistryNote:
      'Fosfat mengikat Fe³⁺ menjadi kompleks/endapan FePO₄ → [Fe³⁺] turun, geser ke KIRI, warna memudar kuning pucat.',
    triggersExp1Tube: 'e',
    triggersExp2Tube: '4',
  },
  'reagent-nh3': {
    id: 'reagent-nh3',
    name: 'Botol Reagen NH₃ 1 M',
    category: 'Botol Reagen',
    description: 'Larutan amonia basa lemah berbau menyengat (gunakan masker!).',
    chemistryNote:
      'NH₃ menghasilkan OH⁻ yang mengendapkan Fe³⁺ sebagai Fe(OH)₃↓ cokelat kemerahan → geser ke KIRI.',
    triggersExp1Tube: 'f',
  },
  'reagent-h2o': {
    id: 'reagent-h2o',
    name: 'Botol Semprot Akuades (H₂O)',
    category: 'Botol Reagen',
    description: 'Air suling untuk melarutkan larutan induk (50 mL) dan uji pengenceran (+ 5 mL).',
    chemistryNote:
      'Menambah 5 mL akuades memperbesar volume → kesetimbangan bergeser ke KIRI (sisi 2 ion: Fe³⁺ + SCN⁻ vs 1 ion FeSCN²⁺).',
    triggersExp2Tube: '5',
  },
  'beaker-stock': {
    id: 'beaker-stock',
    name: 'Gelas Kimia 100 mL (Larutan Induk)',
    category: 'Peralatan Meja',
    description: 'Wadah pencampuran awal FeCl₃ 1 M + KSCN 1 M dalam 50 mL akuades.',
    chemistryNote:
      'Larutan induk berwarna oranye kemerahan (State 1) sebelum dibagi rata ke tabung reaksi sebagai pembanding.',
    triggersExp1Tube: 'a',
    triggersExp2Tube: '1',
  },
  'erlenmeyer-stock': {
    id: 'erlenmeyer-stock',
    name: 'Labu Erlenmeyer 250 mL KimyLab',
    category: 'Peralatan Meja',
    description: 'Labu cadangan akuades & larutan standar di meja tengah laboratorium.',
    chemistryNote:
      'Bentuk kerucut Erlenmeyer memudahkan pengadukan larutan tanpa risiko tumpah.',
  },
  'graduated-cylinder': {
    id: 'graduated-cylinder',
    name: 'Silinder Ukur 100 mL',
    category: 'Peralatan Meja',
    description: 'Mengukur tepat 50 mL akuades (larutan awal) dan 5 mL akuades pengenceran pada Tabung 5.',
    chemistryNote:
      'Pembacaan skala dilakukan sejajar mata pada dasar meniskus cekung agar volume larutan akurat.',
    triggersExp2Tube: '5',
  },
  'stirring-rod': {
    id: 'stirring-rod',
    name: 'Batang Pengaduk Kaca Borosilikat',
    category: 'Peralatan Meja',
    description: 'Mengaduk campuran akuades + FeCl₃ + KSCN di gelas kimia sampai homogen dan warna stabil.',
    chemistryNote:
      'Pengadukan mempercepat tercapainya kesetimbangan dinamis awal (oranye kemerahan State 1) sebelum larutan dibagi ke tabung.',
    triggersExp1Tube: 'a',
    triggersExp2Tube: '1',
  },
  'lab-sink': {
    id: 'lab-sink',
    name: 'Wastafel & Keran Cuci Alat Lab',
    category: 'Alat Lab',
    description: 'Membilas alat gelas dengan air bersih setelah limbah logam berat ditampung terpisah.',
    chemistryNote:
      'Etika K3: Jangan membuang larutan AgNO₃ atau ion logam berat langsung ke wastafel — gunakan wadah limbah kimia!',
  },
  'waste-bin': {
    id: 'waste-bin',
    name: 'Wadah Limbah Kimia Anorganik',
    category: 'Alat Lab',
    description: 'Penampungan aman sisa larutan Ag⁺, Fe³⁺, dan SCN⁻ pascapraktikum sesuai standar K3.',
    chemistryNote:
      'Limbah perak (AgSCN/AgCl) dan tiosianat dipisahkan khusus agar tidak mencemari perairan.',
  },
  'apd-rack': {
    id: 'apd-rack',
    name: 'Tempat APD & Jas Laboratorium',
    category: 'Alat Lab',
    description: 'Gantungan jas lab, kacamata pelindung, masker, dan sarung tangan sebelum masuk meja praktikum.',
    chemistryNote:
      'Klik tombol di bawah atau buka tab APD & K3 untuk melengkapi checklist APD & evaluasi K3.',
  },
  'burner-lamp': {
    id: 'burner-lamp',
    name: 'Pembakar Spiritus / Bunsen',
    category: 'Peralatan Meja',
    description: 'Memanaskan Tabung Panas (tidak sampai mendidih) untuk menguji pengaruh suhu.',
    chemistryNote:
      'Suhu naik → warna merah memudar menjadi oranye (State 3 versi oranye) → bergeser ke KIRI (endoterm), membuktikan reaksi maju eksoterm (ΔH < 0).',
    triggersExp1Tube: 'panas',
  },
  'ice-bath': {
    id: 'ice-bath',
    name: 'Gelas Penangas Es',
    category: 'Peralatan Meja',
    description: 'Mendinginkan Tabung Dingin menggunakan potongan es batu.',
    chemistryNote:
      'Suhu turun → warna menjadi merah lebih pekat (State 2) → bergeser ke KANAN (eksoterm, ΔH < 0).',
    triggersExp1Tube: 'dingin',
  },
}
