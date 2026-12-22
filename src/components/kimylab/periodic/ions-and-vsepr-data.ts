export type IonGroup = 'monoatomik' | 'poliatomik' | 'transisi' | 'organik'

export interface IonData {
  id: string
  formula: string
  charge: number
  name: string
  group: IonGroup
  colorBg: string
  colorBorder: string
  colorText: string
  year: string
  discoverer: string
  etymology: string
  environmentEffect: string
  uses: string
  safety: string
  parentSymbol: string
  electronsBefore: number
  electronsAfter: number
}

export const ION_GROUP_LABELS: Record<IonGroup, string> = {
  monoatomik: 'Monoatomik Dasar',
  poliatomik: 'Poliatomik Inti',
  transisi: 'Logam Transisi',
  organik: 'Khusus & Organik',
}

export const IONS_DATA: IonData[] = [
  // Monoatomik Dasar
  { id: 'H+', formula: 'H⁺', charge: 1, name: 'Hidrogen', group: 'monoatomik', colorBg: '#fde2e4', colorBorder: '#f4b9c0', colorText: '#8c2231', year: '1884 (Konsep Elektrolisis)', discoverer: 'Svante Arrhenius', etymology: 'Bahasa Yunani: Hydro (Air) + Genes (Membentuk)', environmentEffect: 'Pengasaman laut (kerusakan terumbu karang), hujan asam (kerusakan hutan).', uses: 'Pencernaan (asam lambung HCl), aki mobil (elektrolit), penentu skala pH.', safety: 'Korosif pada konsentrasi tinggi (luka bakar kimia).', parentSymbol: 'H', electronsBefore: 1, electronsAfter: 0 },
  { id: 'Li+', formula: 'Li⁺', charge: 1, name: 'Litium', group: 'monoatomik', colorBg: '#fde2e4', colorBorder: '#f4b9c0', colorText: '#8c2231', year: '1817', discoverer: 'Johan August Arfwedson', etymology: 'Yunani: Lithos (Batu)', environmentEffect: 'Penambangan air garam litium memengaruhi keseimbangan ekosistem danau kering.', uses: 'Pembawa muatan utama pada baterai ion-litium kendaraan listrik & gawai.', safety: 'Relatif stabil sebagai ion; dosis medis harus terukur ketat.', parentSymbol: 'Li', electronsBefore: 3, electronsAfter: 2 },
  { id: 'Na+', formula: 'Na⁺', charge: 1, name: 'Natrium', group: 'monoatomik', colorBg: '#fde2e4', colorBorder: '#f4b9c0', colorText: '#8c2231', year: '1807', discoverer: 'Humphry Davy', etymology: 'Latin: Natrium (Garam soda)', environmentEffect: 'Kation utama air laut; kadar garam berlebih merusak kesuburan tanah.', uses: 'Keseimbangan cairan tubuh & impuls saraf, garam dapur (NaCl).', safety: 'Aman dalam batas konsumsi harian normal.', parentSymbol: 'Na', electronsBefore: 11, electronsAfter: 10 },
  { id: 'K+', formula: 'K⁺', charge: 1, name: 'Kalium', group: 'monoatomik', colorBg: '#fde2e4', colorBorder: '#f4b9c0', colorText: '#8c2231', year: '1807', discoverer: 'Humphry Davy', etymology: 'Latin: Kalium (Abu tumbuhan)', environmentEffect: 'Nutrien penting tanah untuk fotosintesis dan ketahanan tanaman.', uses: 'Pupuk NPK pertanian, kontraksi otot dan ritme jantung manusia.', safety: 'Aman dalam makanan; konsentrasi tinggi intravena berbahaya.', parentSymbol: 'K', electronsBefore: 19, electronsAfter: 18 },
  { id: 'Mg2+', formula: 'Mg²⁺', charge: 2, name: 'Magnesium', group: 'monoatomik', colorBg: '#fde9d4', colorBorder: '#f3cb9f', colorText: '#874913', year: '1808', discoverer: 'Humphry Davy', etymology: 'Dari wilayah Magnesia, Yunani', environmentEffect: 'Penyebab kesadahan air bersama Ca²⁺; pusat molekul klorofil daun.', uses: 'Kofaktor ratusan enzim biologis, garam Epsom (MgSO₄), antasida.', safety: 'Aman bagi tubuh manusia dalam dosis wajar.', parentSymbol: 'Mg', electronsBefore: 12, electronsAfter: 10 },
  { id: 'Ca2+', formula: 'Ca²⁺', charge: 2, name: 'Kalsium', group: 'monoatomik', colorBg: '#fde9d4', colorBorder: '#f3cb9f', colorText: '#874913', year: '1808', discoverer: 'Humphry Davy', etymology: 'Latin: Calx (Batu kapur)', environmentEffect: 'Pembentuk terumbu karang (CaCO₃) dan cangkang biota laut.', uses: 'Pembentukan tulang & gigi, pembekuan darah, bahan konstruksi semen.', safety: 'Aman dan esensial bagi makhluk hidup.', parentSymbol: 'Ca', electronsBefore: 20, electronsAfter: 18 },
  { id: 'Ba2+', formula: 'Ba²⁺', charge: 2, name: 'Barium', group: 'monoatomik', colorBg: '#fde9d4', colorBorder: '#f3cb9f', colorText: '#874913', year: '1808', discoverer: 'Humphry Davy', etymology: 'Yunani: Barys (Berat)', environmentEffect: 'Ion Ba²⁺ terlarut beracun bagi organisme akuatik.', uses: 'Uji pengendapan sulfat di lab; BaSO₄ tidak larut dipakai untuk kontras rontgen.', safety: 'Beracun bila dalam bentuk garam barium yang larut air.', parentSymbol: 'Ba', electronsBefore: 56, electronsAfter: 54 },
  { id: 'Al3+', formula: 'Al³⁺', charge: 3, name: 'Aluminium', group: 'monoatomik', colorBg: '#e4ecf7', colorBorder: '#bfd3ee', colorText: '#274c77', year: '1825', discoverer: 'Hans Christian Ørsted', etymology: 'Latin: Alumen (Tawas)', environmentEffect: 'Tanah sangat asam melarutkan Al³⁺ yang menghambat akar tanaman.', uses: 'Penjernihan air dengan tawas (koagulasi lumpur), antiperspiran.', safety: 'Iritan ringan pada mata/kulit dalam konsentrasi tinggi.', parentSymbol: 'Al', electronsBefore: 13, electronsAfter: 10 },
  { id: 'F-', formula: 'F⁻', charge: -1, name: 'Fluorida', group: 'monoatomik', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: '1886', discoverer: 'Henri Moissan', etymology: 'Latin: Fluere (Mengalir)', environmentEffect: 'Kadar alami kecil bermanfaat; kadar tinggi mencemari air tanah.', uses: 'Memperkuat enamel gigi (fluorapatit) pada pasta gigi.', safety: 'Beracun jika tertelan dalam jumlah besar.', parentSymbol: 'F', electronsBefore: 9, electronsAfter: 10 },
  { id: 'Cl-', formula: 'Cl⁻', charge: -1, name: 'Klorida', group: 'monoatomik', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: '1774', discoverer: 'Carl Wilhelm Scheele', etymology: 'Yunani: Chloros (Hijau pucat)', environmentEffect: 'Anion utama lautan; mempercepat korosi baja di wilayah pesisir.', uses: 'Elektrolit cairan tubuh, produksi asam lambung, garam dapur.', safety: 'Aman dalam kadar garam normal.', parentSymbol: 'Cl', electronsBefore: 17, electronsAfter: 18 },
  { id: 'Br-', formula: 'Br⁻', charge: -1, name: 'Bromida', group: 'monoatomik', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: '1826', discoverer: 'Antoine Jérôme Balard', etymology: 'Yunani: Bromos (Bau tajam)', environmentEffect: 'Terdapat alami di air laut dan danau garam.', uses: 'Fotografi perak bromida (AgBr), sintesis bahan kimia organik.', safety: 'Paparan berlebih dapat memengaruhi sistem saraf.', parentSymbol: 'Br', electronsBefore: 35, electronsAfter: 36 },
  { id: 'I-', formula: 'I⁻', charge: -1, name: 'Iodida', group: 'monoatomik', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: '1811', discoverer: 'Bernard Courtois', etymology: 'Yunani: Ioeides (Ungu)', environmentEffect: 'Diserap rumput laut dari perairan samudra.', uses: 'Suplemen garam beriodium untuk hormon tiroid, pereaksi pengendapan PbI₂.', safety: 'Aman pada dosis nutrisi harian.', parentSymbol: 'I', electronsBefore: 53, electronsAfter: 54 },
  { id: 'O2-', formula: 'O²⁻', charge: -2, name: 'Oksida', group: 'monoatomik', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: '1774', discoverer: 'Joseph Priestley', etymology: 'Yunani: Oxys (Asam) + Genes', environmentEffect: 'Membentuk sebagian besar mineral silikat dan oksida kerak Bumi.', uses: 'Keramik refraktori, semen (CaO), ekstraksi bijih besi (Fe₂O₃).', safety: 'Oksida basa (seperti CaO) bereaksi panas dengan air dan bersifat kaustik.', parentSymbol: 'O', electronsBefore: 8, electronsAfter: 10 },
  { id: 'S2-', formula: 'S²⁻', charge: -2, name: 'Sulfida', group: 'monoatomik', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: 'Kuno', discoverer: 'Dikenal sejak zaman kuno', etymology: 'Latin: Sulphur', environmentEffect: 'Dalam air asam membentuk gas H₂S berbau telur busuk.', uses: 'Bijih mineral logam (galena PbS, pirit FeS₂), analisis kation.', safety: 'Hindari mencampur garam sulfida dengan asam kuat (menghasilkan gas H₂S beracun).', parentSymbol: 'S', electronsBefore: 16, electronsAfter: 18 },
  { id: 'N3-', formula: 'N³⁻', charge: -3, name: 'Nitrida', group: 'monoatomik', colorBg: '#e1f6d7', colorBorder: '#b8e2a6', colorText: '#29601d', year: 'Abad ke-19', discoverer: 'Kimiawan anorganik modern', etymology: 'Dari unsur Nitrogen', environmentEffect: 'Bereaksi cepat dengan air menghasilkan amonia (NH₃).', uses: 'Keramik superkeras (Si₃N₄), semikonduktor LED biru (GaN).', safety: 'Nitrida ionik reaktif terhadap kelembapan.', parentSymbol: 'N', electronsBefore: 7, electronsAfter: 10 },
  { id: 'P3-', formula: 'P³⁻', charge: -3, name: 'Fosfida', group: 'monoatomik', colorBg: '#e1f6d7', colorBorder: '#b8e2a6', colorText: '#29601d', year: 'Abad ke-19', discoverer: 'Kimiawan anorganik modern', etymology: 'Yunani: Phosphoros (Pembawa cahaya)', environmentEffect: 'Fosfida logam terhidrolisis menghasilkan gas fosfin (PH₃).', uses: 'Semikonduktor LED merah-hijau (GaP, InP).', safety: 'Jauhkan fosfida reaktif dari air dan asam karena menghasilkan gas beracun.', parentSymbol: 'P', electronsBefore: 15, electronsAfter: 18 },

  // Poliatomik Inti
  { id: 'CO3 2-', formula: 'CO₃²⁻', charge: -2, name: 'Karbonat', group: 'poliatomik', colorBg: '#d8f3f8', colorBorder: '#9fdce8', colorText: '#145869', year: 'Abad ke-18', discoverer: 'Joseph Black', etymology: 'Dari Karbon + akhiran oksianion -at', environmentEffect: 'Penyangga pH lautan dan pembentuk batu gamping serta terumbu karang.', uses: 'Industri kaca (Na₂CO₃), kapur tulis, penetral tanah asam.', safety: 'Bereaksi dengan asam menghasilkan gelembung gas CO₂.', parentSymbol: 'C', electronsBefore: 30, electronsAfter: 32 },
  { id: 'C2O4 2-', formula: 'C₂O₄²⁻', charge: -2, name: 'Oksalat', group: 'poliatomik', colorBg: '#d8f3f8', colorBorder: '#9fdce8', colorText: '#145869', year: '1776', discoverer: 'Carl Wilhelm Scheele', etymology: 'Dari tanaman Oxalis (semanggi asam)', environmentEffect: 'Terdapat alami pada bayam dan talas.', uses: 'Standar primer titrasi redoks permanganometri, penghilang noda karat.', safety: 'Beracun bila tertelan dalam kadar tinggi; mengikat kalsium.', parentSymbol: 'C', electronsBefore: 44, electronsAfter: 46 },
  { id: 'NO3-', formula: 'NO₃⁻', charge: -1, name: 'Nitrat', group: 'poliatomik', colorBg: '#d8f3f8', colorBorder: '#9fdce8', colorText: '#145869', year: 'Abad ke-17', discoverer: 'Johann Rudolf Glauber', etymology: 'Latin: Nitrum (Sendawa)', environmentEffect: 'Kelebihan limpasan pupuk nitrat memicu eutrofikasi perairan.', uses: 'Pupuk pertanian larut air, pereaksi perak nitrat (AgNO₃).', safety: 'Pengoksidasi kuat bila kering bersama bahan mudah terbakar.', parentSymbol: 'N', electronsBefore: 31, electronsAfter: 32 },
  { id: 'NO2-', formula: 'NO₂⁻', charge: -1, name: 'Nitrit', group: 'poliatomik', colorBg: '#d8f3f8', colorBorder: '#9fdce8', colorText: '#145869', year: 'Abad ke-19', discoverer: 'Kimiawan analitik Eropa', etymology: 'Dari Nitrogen + akhiran -it (oksigen lebih sedikit)', environmentEffect: 'Zat antara penting dalam siklus nitrogen bakteri nitrifikasi.', uses: 'Pengawet daging olahan dalam kadar ketat, sintesis pewarna azo.', safety: 'Berbahaya bila dikonsumsi berlebih (methemoglobinemia).', parentSymbol: 'N', electronsBefore: 23, electronsAfter: 24 },
  { id: 'SO4 2-', formula: 'SO₄²⁻', charge: -2, name: 'Sulfat', group: 'poliatomik', colorBg: '#d8f3f8', colorBorder: '#9fdce8', colorText: '#145869', year: 'Abad ke-17', discoverer: 'Johann Rudolf Glauber', etymology: 'Dari Belerang (Sulfur)', environmentEffect: 'Aerosol sulfat atmosfer memengaruhi pembentuk awan dan hujan asam.', uses: 'Aki kendaraan (H₂SO₄), gipsum bangunan (CaSO₄), deterjen.', safety: 'Ion sulfat netral umumnya aman; asam sulfat pekat sangat korosif.', parentSymbol: 'S', electronsBefore: 48, electronsAfter: 50 },
  { id: 'SO3 2-', formula: 'SO₃²⁻', charge: -2, name: 'Sulfit', group: 'poliatomik', colorBg: '#d8f3f8', colorBorder: '#9fdce8', colorText: '#145869', year: 'Abad ke-18', discoverer: 'Joseph Priestley', etymology: 'Dari Sulfur + akhiran -it', environmentEffect: 'Mudah teroksidasi oleh oksigen terlarut menjadi sulfat.', uses: 'Antioksidan pengawet buah kering, pemutih pulp kertas.', safety: 'Dapat memicu sensitivitas pernapasan bagi penderita asma.', parentSymbol: 'S', electronsBefore: 40, electronsAfter: 42 },
  { id: 'PO4 3-', formula: 'PO₄³⁻', charge: -3, name: 'Fosfat', group: 'poliatomik', colorBg: '#d8f3f8', colorBorder: '#9fdce8', colorText: '#145869', year: 'Abad ke-18', discoverer: 'Carl Wilhelm Scheele', etymology: 'Dari Fosforus', environmentEffect: 'Limpasan fosfat memicu ledakan alga di danau dan sungai.', uses: 'Tulang belakang DNA/RNA, energi sel ATP, pupuk TSP/NPK.', safety: 'Aman secara biologis; jaga agar tidak mencemari perairan.', parentSymbol: 'P', electronsBefore: 47, electronsAfter: 50 },
  { id: 'ClO-', formula: 'ClO⁻', charge: -1, name: 'Hipoklorit', group: 'poliatomik', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: '1789', discoverer: 'Claude Louis Berthollet', etymology: 'Hipo (di bawah) + Klorit', environmentEffect: 'Terurai oleh sinar matahari menjadi klorida dan oksigen.', uses: 'Cairan pemutih pakaian (NaClO) dan disinfektan kaporit kolam renang.', safety: 'Jangan pernah dicampur dengan asam atau amonia (menghasilkan gas klorin beracun).', parentSymbol: 'Cl', electronsBefore: 25, electronsAfter: 26 },
  { id: 'ClO3-', formula: 'ClO₃⁻', charge: -1, name: 'Klorat', group: 'poliatomik', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: '1786', discoverer: 'Claude Louis Berthollet', etymology: 'Dari Klorin + akhiran -at', environmentEffect: 'Pengoksidasi kuat yang dapat memengaruhi tumbuhan.', uses: 'Sumber gas oksigen di lab (KClO₃), kepala korek api, pemutih kertas.', safety: 'Pengoksidasi kuat; jauhkan dari bahan organik dan gesekan panas.', parentSymbol: 'Cl', electronsBefore: 41, electronsAfter: 42 },
  { id: 'ClO4-', formula: 'ClO₄⁻', charge: -1, name: 'Perklorat', group: 'poliatomik', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: '1816', discoverer: 'Friedrich von Stadion', etymology: 'Per (tertinggi) + Klorat', environmentEffect: 'Ditemukan secara alami bahkan di tanah planet Mars.', uses: 'Oksidator pendorong roket padat (NH₄ClO₄), kembang api.', safety: 'Pengoksidasi sangat kuat; tangani dengan standar keselamatan ketat.', parentSymbol: 'Cl', electronsBefore: 49, electronsAfter: 50 },

  // Logam Transisi
  { id: 'Ag+', formula: 'Ag⁺', charge: 1, name: 'Perak(I)', group: 'transisi', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: 'Kuno', discoverer: 'Dikenal sejak zaman kuno', etymology: 'Latin: Argentum', environmentEffect: 'Sangat antimikroba; kadar tinggi toksik bagi mikroba air.', uses: 'Uji halida (membentuk endapan AgCl putih), lapisan cermin, antiseptik.', safety: 'Menimbulkan noda hitam permanen sementara pada kulit jika terkena cahaya.', parentSymbol: 'Ag', electronsBefore: 47, electronsAfter: 46 },
  { id: 'Zn2+', formula: 'Zn²⁺', charge: 2, name: 'Seng(II)', group: 'transisi', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: '1746', discoverer: 'Andreas Marggraf', etymology: 'Jerman: Zink', environmentEffect: 'Mikronutrien esensial tanaman dan hewan.', uses: 'Sel volta Daniell (anoda Zn), suplemen imunitas, pelapis anti-karat.', safety: 'Aman pada kadar nutrisi wajar.', parentSymbol: 'Zn', electronsBefore: 30, electronsAfter: 28 },
  { id: 'Cu+', formula: 'Cu⁺', charge: 1, name: 'Tembaga(I)', group: 'transisi', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: 'Kuno', discoverer: 'Dikenal sejak zaman kuno', etymology: 'Latin: Cuprum', environmentEffect: 'Cenderung teroksidasi menjadi Cu²⁺ di lingkungan beroksigen.', uses: 'Uji gula pereduksi Benedict/Fehling (endapan merah bata Cu₂O).', safety: 'Iritan ringan; hindari pembuangan ke saluran air.', parentSymbol: 'Cu', electronsBefore: 29, electronsAfter: 28 },
  { id: 'Cu2+', formula: 'Cu²⁺', charge: 2, name: 'Tembaga(II)', group: 'transisi', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: 'Kuno', discoverer: 'Dikenal sejak zaman kuno', etymology: 'Latin: Cuprum', environmentEffect: 'Berwarna biru cerah dalam air; toksik bagi alga dan ikan.', uses: 'Larutan CuSO₄ elektrolit sel Daniell, elektroplating tembaga, fungisida.', safety: 'Berbahaya bila tertelan dan iritan mata.', parentSymbol: 'Cu', electronsBefore: 29, electronsAfter: 27 },
  { id: 'Fe2+', formula: 'Fe²⁺', charge: 2, name: 'Besi(II)', group: 'transisi', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: 'Kuno', discoverer: 'Dikenal sejak zaman kuno', etymology: 'Latin: Ferrum (Fero)', environmentEffect: 'Larutan hijau pucat; mudah teroksidasi di udara menjadi karat Fe³⁺.', uses: 'Inti pengikat oksigen dalam hemoglobin darah, suplemen zat besi.', safety: 'Aman pada dosis suplemen standar.', parentSymbol: 'Fe', electronsBefore: 26, electronsAfter: 24 },
  { id: 'Fe3+', formula: 'Fe³⁺', charge: 3, name: 'Besi(III)', group: 'transisi', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: 'Kuno', discoverer: 'Dikenal sejak zaman kuno', etymology: 'Latin: Ferrum (Feri)', environmentEffect: 'Memberikan warna kuning-cokelat kemerahan pada tanah dan karat.', uses: 'Pengetsaan papan PCB (FeCl₃), koagulan pengolahan limbah air.', safety: 'Larutan FeCl₃ bersifat asam dan korosif.', parentSymbol: 'Fe', electronsBefore: 26, electronsAfter: 23 },
  { id: 'Pb2+', formula: 'Pb²⁺', charge: 2, name: 'Timbal(II)', group: 'transisi', colorBg: '#e4ecf7', colorBorder: '#bfd3ee', colorText: '#274c77', year: 'Kuno', discoverer: 'Dikenal sejak zaman kuno', etymology: 'Latin: Plumbum', environmentEffect: 'Logam berat beracun yang terakumulasi di jaringan biologis.', uses: 'Demonstrasi hujan emas (PbI₂) di laboratorium, aki kendaraan.', safety: 'Toksik berat — selalu gunakan sarung tangan dan kelola limbah khusus.', parentSymbol: 'Pb', electronsBefore: 82, electronsAfter: 80 },
  { id: 'MnO4-', formula: 'MnO₄⁻', charge: -1, name: 'Permanganat', group: 'transisi', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: '1659', discoverer: 'Johann Rudolf Glauber', etymology: 'Per + Manganat', environmentEffect: 'Larutan ungu pekat yang menjadi indikator diri pada titrasi redoks.', uses: 'Titrasi permanganometri (KMnO₄), disinfektan air, oksidator organik.', safety: 'Pengoksidasi kuat; meninggalkan noda cokelat MnO₂ pada kulit.', parentSymbol: 'Mn', electronsBefore: 57, electronsAfter: 58 },
  { id: 'CrO4 2-', formula: 'CrO₄²⁻', charge: -2, name: 'Kromat', group: 'transisi', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: '1797', discoverer: 'Louis Nicolas Vauquelin', etymology: 'Yunani: Chroma (Warna)', environmentEffect: 'Berwarna kuning cerah; berada dalam kesetimbangan pH dengan dikromat.', uses: 'Indikator titrasi Mohr, studi kesetimbangan asam-basa kromat/dikromat.', safety: 'Kromium(VI) bersifat karsinogenik — hindari kontak kulit & inhalasi.', parentSymbol: 'Cr', electronsBefore: 56, electronsAfter: 58 },
  { id: 'Cr2O7 2-', formula: 'Cr₂O₇²⁻', charge: -2, name: 'Dikromat', group: 'transisi', colorBg: '#fef6d0', colorBorder: '#eedc8c', colorText: '#6e5712', year: '1797', discoverer: 'Louis Nicolas Vauquelin', etymology: 'Di (dua) + Kromat', environmentEffect: 'Berwarna jingga pekat dalam larutan asam.', uses: 'Oksidator alkohol menjadi aldehida/asam karboksilat, uji kesetimbangan.', safety: 'Sangat beracun dan pengoksidasi kuat; wajib APD lengkap.', parentSymbol: 'Cr', electronsBefore: 104, electronsAfter: 106 },

  // Khusus & Organik
  { id: 'NH4+', formula: 'NH₄⁺', charge: 1, name: 'Amonium', group: 'organik', colorBg: '#fde9d4', colorBorder: '#f3cb9f', colorText: '#874913', year: '1808', discoverer: 'Humphry Davy', etymology: 'Dari garam Sal Ammoniac (Kuil Ammon)', environmentEffect: 'Sumber nitrogen utama bagi pertumbuhan akar tanaman.', uses: 'Pupuk urea/ZA, penyangga basa lemah (NH₃/NH₄⁺), kompres dingin instan.', safety: 'Relatif aman; bereaksi dengan basa kuat melepas gas NH₃ berbau tajam.', parentSymbol: 'N', electronsBefore: 11, electronsAfter: 10 },
  { id: 'H3O+', formula: 'H₃O⁺', charge: 1, name: 'Hidronium', group: 'organik', colorBg: '#fde9d4', colorBorder: '#f3cb9f', colorText: '#874913', year: '1923', discoverer: 'Johannes Brønsted & Thomas Lowry', etymology: 'Hidrasi proton H⁺ dalam molekul air', environmentEffect: 'Bentuk nyata ion asam di dalam setiap larutan berair.', uses: 'Menjelaskan teori asam-basa Brønsted-Lowry dan pengukuran pH.', safety: 'Sifat korosif meningkat seiring turunnya pH larutan.', parentSymbol: 'O', electronsBefore: 11, electronsAfter: 10 },
  { id: 'OH-', formula: 'OH⁻', charge: -1, name: 'Hidroksida', group: 'organik', colorBg: '#d8f3f8', colorBorder: '#9fdce8', colorText: '#145869', year: '1884', discoverer: 'Svante Arrhenius', etymology: 'Hidro (Hidrogen) + Oksida', environmentEffect: 'Menetralkan perairan asam; pH tinggi merusak jaringan organik.', uses: 'Pembuatan sabun (saponifikasi NaOH), penetral asam, titrasi asam-basa.', safety: 'Sangat kaustik pada konsentrasi tinggi (merusak mata & kulit).', parentSymbol: 'O', electronsBefore: 9, electronsAfter: 10 },
  { id: 'HCO3-', formula: 'HCO₃⁻', charge: -1, name: 'Bikarbonat', group: 'organik', colorBg: '#d8f3f8', colorBorder: '#9fdce8', colorText: '#145869', year: '1801', discoverer: 'Valentin Rose', etymology: 'Bi + Karbonat (Hidrogen Karbonat)', environmentEffect: 'Sistem penyangga pH utama dalam darah manusia dan lautan.', uses: 'Soda kue (NaHCO₃), obat antasida sakit maag, pemadam api.', safety: 'Sangat aman untuk penggunaan pangan dan laboratorium.', parentSymbol: 'C', electronsBefore: 31, electronsAfter: 32 },
  { id: 'HSO4-', formula: 'HSO₄⁻', charge: -1, name: 'Bisulfat', group: 'organik', colorBg: '#d8f3f8', colorBorder: '#9fdce8', colorText: '#145869', year: 'Abad ke-18', discoverer: 'Kimiawan asam mineral', etymology: 'Hidrogen Sulfat', environmentEffect: 'Bersifat asam dalam larutan air.', uses: 'Penurun pH air kolam renang, pembersih kerak mineral.', safety: 'Korosif dan iritan kulit/mata.', parentSymbol: 'S', electronsBefore: 49, electronsAfter: 50 },
  { id: 'H2PO4-', formula: 'H₂PO₄⁻', charge: -1, name: 'Dihidrogen Fosfat', group: 'organik', colorBg: '#d8f3f8', colorBorder: '#9fdce8', colorText: '#145869', year: 'Abad ke-19', discoverer: 'Kimiawan biokimia', etymology: 'Di-hidrogen + Fosfat', environmentEffect: 'Menjaga kestabilan pH intraseluler makhluk hidup.', uses: 'Larutan buffer biokimia (PBS), bahan pengembang roti, pupuk larut air.', safety: 'Aman pada penggunaan normal.', parentSymbol: 'P', electronsBefore: 49, electronsAfter: 50 },
  { id: 'CH3COO-', formula: 'CH₃COO⁻', charge: -1, name: 'Asetat', group: 'organik', colorBg: '#d8f3f8', colorBorder: '#9fdce8', colorText: '#145869', year: '1700-an', discoverer: 'Georg Ernst Stahl', etymology: 'Latin: Acetum (Cuka)', environmentEffect: 'Mudah terurai secara hayati oleh mikroorganisme tanah.', uses: 'Larutan penyangga asam asetat/asetat, pengawet makanan, penghangat tangan instan.', safety: 'Aman dan ramah lingkungan.', parentSymbol: 'C', electronsBefore: 31, electronsAfter: 32 },
  { id: 'CN-', formula: 'CN⁻', charge: -1, name: 'Sianida', group: 'organik', colorBg: '#d8f3f8', colorBorder: '#9fdce8', colorText: '#145869', year: '1782', discoverer: 'Carl Wilhelm Scheele', etymology: 'Yunani: Kyanos (Biru Prusia)', environmentEffect: 'Sangat toksik terhadap pernapasan seluler organisme.', uses: 'Ekstraksi emas industri terkendali, sintesis polimer akrilonitril.', safety: 'SANGAT BERACUN — hanya ditangani di fasilitas industri/riset tersertifikasi.', parentSymbol: 'C', electronsBefore: 13, electronsAfter: 14 },
]

// --- 16 SPDF Atomic Orbitals ---

export interface OrbitalSpec {
  id: string
  type: 's' | 'p' | 'd' | 'f'
  label: string
  subLabel: string
  l: number
  m: number
  orbitalsInSubshell: number
  orientation: string
  shape: string
  maxElectrons: number
  angularNodes: number
  accentColor: string
  secondaryColor: string
}

export const SPDF_ORBITALS: OrbitalSpec[] = [
  { id: 's', type: 's', label: 's', subLabel: 'l = 0, m = 0', l: 0, m: 0, orbitalsInSubshell: 1, orientation: 'sferis (tanpa sumbu)', shape: 'Bola simetris', maxElectrons: 2, angularNodes: 0, accentColor: '#9b64f2', secondaryColor: '#c09bff' },
  { id: 'px', type: 'p', label: 'px', subLabel: 'l = 1, m = +1', l: 1, m: 1, orbitalsInSubshell: 3, orientation: 'sepanjang sumbu x', shape: 'Dumbel sepanjang x', maxElectrons: 2, angularNodes: 1, accentColor: '#f45b84', secondaryColor: '#37c978' },
  { id: 'py', type: 'p', label: 'py', subLabel: 'l = 1, m = -1', l: 1, m: -1, orbitalsInSubshell: 3, orientation: 'sepanjang sumbu y', shape: 'Dumbel sepanjang y', maxElectrons: 2, angularNodes: 1, accentColor: '#f45b84', secondaryColor: '#37c978' },
  { id: 'pz', type: 'p', label: 'pz', subLabel: 'l = 1, m = 0', l: 1, m: 0, orbitalsInSubshell: 3, orientation: 'sepanjang sumbu z', shape: 'Dumbel sepanjang z', maxElectrons: 2, angularNodes: 1, accentColor: '#f45b84', secondaryColor: '#37c978' },
  { id: 'dz2', type: 'd', label: 'dz²', subLabel: 'l = 2, m = 0', l: 2, m: 0, orbitalsInSubshell: 5, orientation: 'sepanjang sumbu z + cincin xy', shape: 'Dumbel bercincin donat', maxElectrons: 2, angularNodes: 2, accentColor: '#f59e0b', secondaryColor: '#3b82f6' },
  { id: 'dxz', type: 'd', label: 'dxz', subLabel: 'l = 2, m = +1', l: 2, m: 1, orbitalsInSubshell: 5, orientation: 'di antara sumbu x dan z', shape: 'Semanggi 4 daun (bidang xz)', maxElectrons: 2, angularNodes: 2, accentColor: '#f59e0b', secondaryColor: '#3b82f6' },
  { id: 'dyz', type: 'd', label: 'dyz', subLabel: 'l = 2, m = -1', l: 2, m: -1, orbitalsInSubshell: 5, orientation: 'di antara sumbu y dan z', shape: 'Semanggi 4 daun (bidang yz)', maxElectrons: 2, angularNodes: 2, accentColor: '#f59e0b', secondaryColor: '#3b82f6' },
  { id: 'dx2y2', type: 'd', label: 'dx²-y²', subLabel: 'l = 2, m = +2', l: 2, m: 2, orbitalsInSubshell: 5, orientation: 'tepat pada sumbu x dan y', shape: 'Semanggi 4 daun (sumbu x & y)', maxElectrons: 2, angularNodes: 2, accentColor: '#f59e0b', secondaryColor: '#3b82f6' },
  { id: 'dxy', type: 'd', label: 'dxy', subLabel: 'l = 2, m = -2', l: 2, m: -2, orbitalsInSubshell: 5, orientation: 'di antara sumbu x dan y', shape: 'Semanggi 4 daun (bidang xy)', maxElectrons: 2, angularNodes: 2, accentColor: '#f59e0b', secondaryColor: '#3b82f6' },
  { id: 'fz3', type: 'f', label: 'fz³', subLabel: 'l = 3, m = 0', l: 3, m: 0, orbitalsInSubshell: 7, orientation: 'sepanjang sumbu z (2 cincin)', shape: 'Lobus aksial bercincin ganda', maxElectrons: 2, angularNodes: 3, accentColor: '#10b981', secondaryColor: '#f97316' },
  { id: 'fxz2', type: 'f', label: 'fxz²', subLabel: 'l = 3, m = +1', l: 3, m: 1, orbitalsInSubshell: 7, orientation: 'bidang xz simetris', shape: '6 lobus multi-bidang', maxElectrons: 2, angularNodes: 3, accentColor: '#10b981', secondaryColor: '#f97316' },
  { id: 'fyz2', type: 'f', label: 'fyz²', subLabel: 'l = 3, m = -1', l: 3, m: -1, orbitalsInSubshell: 7, orientation: 'bidang yz simetris', shape: '6 lobus multi-bidang', maxElectrons: 2, angularNodes: 3, accentColor: '#10b981', secondaryColor: '#f97316' },
  { id: 'fzx2y2', type: 'f', label: 'fz(x²-y²)', subLabel: 'l = 3, m = +2', l: 3, m: 2, orbitalsInSubshell: 7, orientation: 'sudut kubik x, y, z', shape: '8 lobus simetris', maxElectrons: 2, angularNodes: 3, accentColor: '#10b981', secondaryColor: '#f97316' },
  { id: 'fxyz', type: 'f', label: 'fxyz', subLabel: 'l = 3, m = -2', l: 3, m: -2, orbitalsInSubshell: 7, orientation: 'diagonal oktahedron ruang', shape: '8 lobus kubik (oktan)', maxElectrons: 2, angularNodes: 3, accentColor: '#10b981', secondaryColor: '#f97316' },
  { id: 'fxx23y2', type: 'f', label: 'fx(x²-3y²)', subLabel: 'l = 3, m = +3', l: 3, m: 3, orbitalsInSubshell: 7, orientation: 'bidang datar xy (6 kelopak)', shape: 'Bunga 6 lobus bidang xy', maxElectrons: 2, angularNodes: 3, accentColor: '#10b981', secondaryColor: '#f97316' },
  { id: 'fy3x2y2', type: 'f', label: 'fy(3x²-y²)', subLabel: 'l = 3, m = -3', l: 3, m: -3, orbitalsInSubshell: 7, orientation: 'bidang datar xy (rotasi 30°)', shape: 'Bunga 6 lobus terputar', maxElectrons: 2, angularNodes: 3, accentColor: '#10b981', secondaryColor: '#f97316' },
]

// --- Real VSEPR Molecules & Quiz Bank ---

export interface RealMoleculeData {
  id: string
  formula: string
  name: string
  centralSymbol: string
  outerSymbol: string
  centralColor: string
  outerColor: string
  bondingPairs: number
  lonePairs: number
  bondOrder: 1 | 2 | 3
  actualAngle: string
  idealAngle: string
  valenceElectrons: number
  polarity: 'Polar' | 'Nonpolar'
  lewisNote: string
}

export const REAL_MOLECULES: RealMoleculeData[] = [
  { id: 'BeCl2', formula: 'BeCl₂', name: 'Berilium klorida', centralSymbol: 'Be', outerSymbol: 'Cl', centralColor: '#7cb518', outerColor: '#22c55e', bondingPairs: 2, lonePairs: 0, bondOrder: 1, actualAngle: '180°', idealAngle: '180°', valenceElectrons: 16, polarity: 'Nonpolar', lewisNote: 'Atom pusat Be hanya dikelilingi 2 pasangan ikatan tanpa pasangan elektron bebas.' },
  { id: 'CO2', formula: 'CO₂', name: 'Karbon dioksida', centralSymbol: 'C', outerSymbol: 'O', centralColor: '#475569', outerColor: '#ef4444', bondingPairs: 2, lonePairs: 0, bondOrder: 2, actualAngle: '180°', idealAngle: '180°', valenceElectrons: 16, polarity: 'Nonpolar', lewisNote: 'Dua ikatan rangkap dua (O=C=O) saling meniadakan momen dipolnya sehingga nonpolar.' },
  { id: 'HCN', formula: 'HCN', name: 'Asam sianida', centralSymbol: 'C', outerSymbol: 'N', centralColor: '#475569', outerColor: '#3b82f6', bondingPairs: 2, lonePairs: 0, bondOrder: 3, actualAngle: '180°', idealAngle: '180°', valenceElectrons: 10, polarity: 'Polar', lewisNote: 'Bentuk linear dengan perbedaan elektronegativitas ujung H dan N sehingga bersifat polar.' },
  { id: 'BF3', formula: 'BF₃', name: 'Boron trifluorida', centralSymbol: 'B', outerSymbol: 'F', centralColor: '#ec4899', outerColor: '#84cc16', bondingPairs: 3, lonePairs: 0, bondOrder: 1, actualAngle: '120°', idealAngle: '120°', valenceElectrons: 24, polarity: 'Nonpolar', lewisNote: 'Tiga ikatan B–F simetris pada satu bidang datar bersudut tepat 120°.' },
  { id: 'SO2', formula: 'SO₂', name: 'Sulfur dioksida', centralSymbol: 'S', outerSymbol: 'O', centralColor: '#eab308', outerColor: '#ef4444', bondingPairs: 2, lonePairs: 1, bondOrder: 2, actualAngle: '119°', idealAngle: '120°', valenceElectrons: 18, polarity: 'Polar', lewisNote: 'Satu pasangan elektron bebas pada S menekan kedua ikatan S=O menjadi bengkok.' },
  { id: 'CH4', formula: 'CH₄', name: 'Metana', centralSymbol: 'C', outerSymbol: 'H', centralColor: '#475569', outerColor: '#cbd5e1', bondingPairs: 4, lonePairs: 0, bondOrder: 1, actualAngle: '109,5°', idealAngle: '109,5°', valenceElectrons: 8, polarity: 'Nonpolar', lewisNote: 'Empat ikatan C–H simetris sempurna menuju sudut tetrahedron (109,5°).' },
  { id: 'SiF4', formula: 'SiF₄', name: 'Silikon tetrafluorida', centralSymbol: 'Si', outerSymbol: 'F', centralColor: '#d97706', outerColor: '#84cc16', bondingPairs: 4, lonePairs: 0, bondOrder: 1, actualAngle: '109,5°', idealAngle: '109,5°', valenceElectrons: 32, polarity: 'Nonpolar', lewisNote: 'Empat ikatan Si–F terdistribusi simetris tetrahedral dengan hibridisasi sp³.' },
  { id: 'NH3', formula: 'NH₃', name: 'Amonia', centralSymbol: 'N', outerSymbol: 'H', centralColor: '#3b82f6', outerColor: '#cbd5e1', bondingPairs: 3, lonePairs: 1, bondOrder: 1, actualAngle: '107°', idealAngle: '109,5°', valenceElectrons: 8, polarity: 'Polar', lewisNote: '1 pasangan elektron bebas pada N mendorong tiga ikatan N–H lebih rapat hingga 107°.' },
  { id: 'H2O', formula: 'H₂O', name: 'Air', centralSymbol: 'O', outerSymbol: 'H', centralColor: '#ef4444', outerColor: '#cbd5e1', bondingPairs: 2, lonePairs: 2, bondOrder: 1, actualAngle: '104,5°', idealAngle: '109,5°', valenceElectrons: 8, polarity: 'Polar', lewisNote: 'Atom O memiliki 2 pasangan ikatan dan 2 pasangan elektron bebas yang menekan sudut menjadi 104,5°.' },
  { id: 'PCl5', formula: 'PCl₅', name: 'Fosforus pentaklorida', centralSymbol: 'P', outerSymbol: 'Cl', centralColor: '#f97316', outerColor: '#22c55e', bondingPairs: 5, lonePairs: 0, bondOrder: 1, actualAngle: '90° & 120°', idealAngle: '90° & 120°', valenceElectrons: 40, polarity: 'Nonpolar', lewisNote: 'Lima ikatan membentuk geometri trigonal bipiramida (hibridisasi sp³d).' },
  { id: 'SF4', formula: 'SF₄', name: 'Sulfur tetrafluorida', centralSymbol: 'S', outerSymbol: 'F', centralColor: '#eab308', outerColor: '#84cc16', bondingPairs: 4, lonePairs: 1, bondOrder: 1, actualAngle: '87° & 102°', idealAngle: '90° & 120°', valenceElectrons: 34, polarity: 'Polar', lewisNote: '1 PEB di posisi ekuatorial menciptakan bentuk jungkat-jungkit (seesaw) yang polar.' },
  { id: 'ClF3', formula: 'ClF₃', name: 'Klorin trifluorida', centralSymbol: 'Cl', outerSymbol: 'F', centralColor: '#22c55e', outerColor: '#84cc16', bondingPairs: 3, lonePairs: 2, bondOrder: 1, actualAngle: '87,5°', idealAngle: '90°', valenceElectrons: 28, polarity: 'Polar', lewisNote: '2 PEB menempati bidang ekuatorial meninggalkan bentuk huruf T.' },
  { id: 'XeF2', formula: 'XeF₂', name: 'Xenon difluorida', centralSymbol: 'Xe', outerSymbol: 'F', centralColor: '#6366f1', outerColor: '#84cc16', bondingPairs: 2, lonePairs: 3, bondOrder: 1, actualAngle: '180°', idealAngle: '180°', valenceElectrons: 22, polarity: 'Nonpolar', lewisNote: '3 PEB mengisi cincin ekuatorial sehingga 2 ikatan Xe–F berdiri lurus 180°.' },
  { id: 'SF6', formula: 'SF₆', name: 'Sulfur heksafluorida', centralSymbol: 'S', outerSymbol: 'F', centralColor: '#eab308', outerColor: '#84cc16', bondingPairs: 6, lonePairs: 0, bondOrder: 1, actualAngle: '90°', idealAngle: '90°', valenceElectrons: 48, polarity: 'Nonpolar', lewisNote: 'Enam ikatan S–F simetris oktahedral (hibridisasi sp³d²).' },
  { id: 'BrF5', formula: 'BrF₅', name: 'Bromin pentafluorida', centralSymbol: 'Br', outerSymbol: 'F', centralColor: '#b45309', outerColor: '#84cc16', bondingPairs: 5, lonePairs: 1, bondOrder: 1, actualAngle: '84,8°', idealAngle: '90°', valenceElectrons: 42, polarity: 'Polar', lewisNote: '1 PEB di bawah alas persegi membentuk piramida segiempat.' },
  { id: 'XeF4', formula: 'XeF₄', name: 'Xenon tetrafluorida', centralSymbol: 'Xe', outerSymbol: 'F', centralColor: '#6366f1', outerColor: '#84cc16', bondingPairs: 4, lonePairs: 2, bondOrder: 1, actualAngle: '90°', idealAngle: '90°', valenceElectrons: 36, polarity: 'Nonpolar', lewisNote: '2 PEB saling berseberangan (180°) meninggalkan 4 ikatan pada bidang datar persegi.' },
]

export interface VseprQuizQuestion {
  id: string
  topic: string
  difficulty: 'Dasar' | 'Menengah' | 'Lanjutan'
  moleculeId: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export const VSEPR_QUIZ_BANK: VseprQuizQuestion[] = [
  { id: 'q1', topic: 'Hibridisasi', difficulty: 'Menengah', moleculeId: 'SiF4', question: 'Apa hibridisasi atom pusat pada SiF₄?', options: ['sp²', 'sp³', 'sp³d', 'sp³d²'], correctIndex: 1, explanation: 'SiF₄ memiliki 4 pasangan ikatan dan 0 PEB (4 domain elektron), sehingga hibridisasinya adalah sp³.' },
  { id: 'q2', topic: 'Kelompok & geometri elektron', difficulty: 'Dasar', moleculeId: 'CH4', question: 'Berapa banyak kelompok elektron yang mengelilingi atom pusat CH₄?', options: ['2', '3', '4', '6'], correctIndex: 2, explanation: 'Karbon pada CH₄ membentuk 4 ikatan tunggal C–H dan tidak memiliki PEB, sehingga terdapat 4 kelompok elektron.' },
  { id: 'q3', topic: 'Geometri molekul', difficulty: 'Dasar', moleculeId: 'H2O', question: 'Apa bentuk geometri molekul air (H₂O)?', options: ['Linear', 'Segitiga Datar', 'Bengkok (Bentuk V)', 'Tetrahedral'], correctIndex: 2, explanation: 'Geometri elektron H₂O adalah tetrahedral, tetapi 2 PEB membuat bentuk molekulnya bengkok (bentuk V) dengan sudut 104,5°.' },
  { id: 'q4', topic: 'Sudut ikatan', difficulty: 'Menengah', moleculeId: 'NH3', question: 'Mengapa sudut ikatan pada amonia (NH₃, 107°) lebih kecil daripada metana (CH₄, 109,5°)?', options: ['Atom N lebih ringan dari C', 'Tolakan PEB lebih kuat daripada pasangan ikatan', 'NH₃ memiliki ikatan rangkap', 'Amonia berbentuk segitiga datar'], correctIndex: 1, explanation: 'Satu pasangan elektron bebas (PEB) pada atom N menempati ruang lebih besar sehingga menekan ketiga ikatan N–H lebih rapat.' },
  { id: 'q5', topic: 'Notasi AXE & PEB', difficulty: 'Dasar', moleculeId: 'CO2', question: 'Apa notasi VSEPR (AXE) untuk molekul CO₂?', options: ['AX₂', 'AX₂E', 'AX₂E₂', 'AX₃'], correctIndex: 0, explanation: 'Ikatan rangkap dua dihitung sebagai 1 domain elektron; CO₂ memiliki 2 domain ikatan dan 0 PEB (AX₂).' },
  { id: 'q6', topic: 'Kepolaran', difficulty: 'Menengah', moleculeId: 'BF3', question: 'Apakah molekul BF₃ bersifat polar atau nonpolar?', options: ['Polar karena ikatan B–F polar', 'Nonpolar karena simetris segitiga datar', 'Polar karena memiliki 1 PEB', 'Ionik'], correctIndex: 1, explanation: 'Meskipun tiap ikatan B–F polar, susunan simetris 120° membuat resultan momen dipolnya sama dengan nol (nonpolar).' },
  { id: 'q7', topic: 'Geometri molekul', difficulty: 'Lanjutan', moleculeId: 'SF4', question: 'Apa nama geometri molekul SF₄ (notasi AX₄E)?', options: ['Tetrahedral', 'Segiempat Datar', 'Jungkat-jungkit (Seesaw)', 'Piramida Segiempat'], correctIndex: 2, explanation: 'Dengan 5 domain elektron (4 ikatan + 1 PEB di posisi ekuatorial), SF₄ membentuk geometri jungkat-jungkit (seesaw).' },
  { id: 'q8', topic: 'Konsep dasar', difficulty: 'Dasar', moleculeId: 'H2O', question: 'Benar atau salah: geometri elektron air (H₂O) adalah "bengkok".', options: ['Benar', 'Salah'], correctIndex: 1, explanation: 'Salah! Geometri elektron H₂O adalah Tetrahedral (4 domain elektron), sedangkan bentuk molekulnya yang Bengkok.' },
  { id: 'q9', topic: 'Hibridisasi', difficulty: 'Lanjutan', moleculeId: 'SF6', question: 'Apa hibridisasi atom belerang (S) pada molekul SF₆?', options: ['sp³', 'sp³d', 'sp³d²', 'sp²'], correctIndex: 2, explanation: 'SF₆ memiliki 6 domain ikatan oktahedral, memerlukan 6 orbital hibrida sp³d².' },
  { id: 'q10', topic: 'Notasi AXE & PEB', difficulty: 'Lanjutan', moleculeId: 'XeF4', question: 'Berapa jumlah pasangan elektron bebas (PEB) pada atom pusat XeF₄?', options: ['0', '1', '2', '3'], correctIndex: 2, explanation: 'Xenon memiliki 8 elektron valensi; 4 dipakai berikatan dengan F, menyisakan 4 elektron = 2 PEB (notasi AX₄E₂).' },
  { id: 'q11', topic: 'Sudut ikatan', difficulty: 'Menengah', moleculeId: 'PCl5', question: 'Sudut ikatan ideal apa saja yang terdapat pada PCl₅ (trigonal bipiramida)?', options: ['90° dan 180°', '90° dan 120°', '109,5° saja', '120° saja'], correctIndex: 1, explanation: 'Pada trigonal bipiramida, ikatan ekuatorial membentuk sudut 120° dan ikatan aksial tegak lurus 90°.' },
  { id: 'q12', topic: 'Kepolaran', difficulty: 'Lanjutan', moleculeId: 'XeF2', question: 'Mengapa XeF₂ yang memiliki 3 PEB justru bersifat nonpolar?', options: ['Karena ikatan Xe–F nonpolar', 'Karena 3 PEB tersusun simetris di bidang ekuatorial & 2 ikatan F lurus 180°', 'Karena Xe adalah gas mulia', 'Karena hanya memiliki 2 elektron'], correctIndex: 1, explanation: 'Ketiga PEB saling meniadakan pada cincin ekuatorial 120°, dan kedua atom F berseberangan lurus 180° sehingga dipol total = 0.' },
]

// --- Flame Studio Data ---

export interface FlameSample {
  id: string
  ion: string
  salt: string
  elementName: string
  z: number
  flameLabel: string
  primaryColor: string
  innerColor: string
  glowColor: string
  wavelengths: number[]
  note: string
}

export const FLAME_SAMPLES: FlameSample[] = [
  { id: 'Li', ion: 'Li⁺', salt: 'LiCl', elementName: 'Litium', z: 3, flameLabel: 'Merah Karmin', primaryColor: '#ff1e56', innerColor: '#ff9ebb', glowColor: 'rgba(255,30,86,0.5)', wavelengths: [670.8, 610.4], note: 'Garis emisi merah karmin tajam pada 670,8 nm yang sangat mudah dikenali.' },
  { id: 'Na', ion: 'Na⁺', salt: 'NaCl', elementName: 'Natrium', z: 11, flameLabel: 'Kuning Keemasan Terang', primaryColor: '#ffb703', innerColor: '#fff3b0', glowColor: 'rgba(255,183,3,0.55)', wavelengths: [589.0, 589.6], note: 'Doublet D natrium (589 nm) sangat kuat sehingga sering menutupi warna unsur lain.' },
  { id: 'K', ion: 'K⁺', salt: 'KCl', elementName: 'Kalium', z: 19, flameLabel: 'Ungu Pucat (Lilac)', primaryColor: '#c084fc', innerColor: '#f3e8ff', glowColor: 'rgba(192,132,252,0.5)', wavelengths: [404.4, 766.5], note: 'Warna ungu lembut khas kalium; diamati melalui kaca kobalt biru untuk menyaring natrium.' },
  { id: 'Ca', ion: 'Ca²⁺', salt: 'CaCl₂', elementName: 'Kalsium', z: 20, flameLabel: 'Merah Bata (Jingga)', primaryColor: '#f97316', innerColor: '#fed7aa', glowColor: 'rgba(249,115,22,0.5)', wavelengths: [622.0, 554.0], note: 'Nyala jingga kemerahan hangat khas garam kalsium.' },
  { id: 'Sr', ion: 'Sr²⁺', salt: 'SrCl₂', elementName: 'Stronsium', z: 38, flameLabel: 'Merah Tua Pekat', primaryColor: '#dc2626', innerColor: '#fca5a5', glowColor: 'rgba(220,38,38,0.55)', wavelengths: [650.0, 674.0, 460.7], note: 'Digunakan secara luas untuk memberi warna merah menyala pada kembang api dan suar darurat.' },
  { id: 'Ba', ion: 'Ba²⁺', salt: 'BaCl₂', elementName: 'Barium', z: 56, flameLabel: 'Hijau Apel Kekuningan', primaryColor: '#84cc16', innerColor: '#ecfccb', glowColor: 'rgba(132,204,22,0.5)', wavelengths: [524.2, 513.7], note: 'Menghasilkan pijar hijau kekuningan cerah akibat eksitasi ion BaCl⁺ dalam nyala.' },
  { id: 'Cu', ion: 'Cu²⁺', salt: 'CuCl₂', elementName: 'Tembaga', z: 29, flameLabel: 'Hijau Zamrud – Biru', primaryColor: '#10b981', innerColor: '#38bdf8', glowColor: 'rgba(16,185,129,0.55)', wavelengths: [510.6, 515.3, 521.8, 465.1], note: 'Garam tembaga halida menghasilkan tepi biru terang dengan inti hijau zamrud memukau.' },
  { id: 'B', ion: 'B³⁺', salt: 'H₃BO₃', elementName: 'Boron', z: 5, flameLabel: 'Hijau Neon Cerah', primaryColor: '#22c55e', innerColor: '#bbf7d0', glowColor: 'rgba(34,197,94,0.55)', wavelengths: [518.0, 547.0], note: 'Asam borat terbakar dengan warna hijau murni yang sangat terang.' },
]

// --- Virtual Lab Metal Samples ---

export interface VirtualLabMetal {
  symbol: string
  name: string
  z: number
  reactivity: number // 0..10
  equation: string
  tempDelta: number
  bubbleRate: number
  hasFlame: boolean
  flameColor: string
  color: string
  note: string
}

export const VIRTUAL_LAB_METALS: VirtualLabMetal[] = [
  { symbol: 'Li', name: 'Litium', z: 3, reactivity: 6, equation: '2Li + 2H₂O → 2LiOH + H₂↑', tempDelta: 18, bubbleRate: 1.0, hasFlame: false, flameColor: '#ff4d6d', color: '#cbd5e1', note: 'Litium mengapung dan mendesis stabil sambil menghasilkan gelembung gas hidrogen.' },
  { symbol: 'Na', name: 'Natrium', z: 11, reactivity: 8.5, equation: '2Na + 2H₂O → 2NaOH + H₂↑', tempDelta: 34, bubbleRate: 1.8, hasFlame: true, flameColor: '#f59e0b', color: '#e2e8f0', note: 'Natrium meleleh menjadi bola perak yang bergerak cepat dengan percikan kuning eksotermik!' },
  { symbol: 'K', name: 'Kalium', z: 19, reactivity: 10, equation: '2K + 2H₂O → 2KOH + H₂↑', tempDelta: 48, bubbleRate: 2.4, hasFlame: true, flameColor: '#c084fc', color: '#d8dee9', note: 'Kalium bereaksi sangat dahsyat dan langsung menyulut nyala ungu lilac!' },
  { symbol: 'Ca', name: 'Kalsium', z: 20, reactivity: 4.5, equation: 'Ca + 2H₂O → Ca(OH)₂ + H₂↑', tempDelta: 12, bubbleRate: 0.7, hasFlame: false, flameColor: '#fb923c', color: '#b8c4d4', note: 'Kalsium tenggelam dan menghasilkan aliran gelembung H₂ stabil serta larutan agak keruh.' },
  { symbol: 'Mg', name: 'Magnesium', z: 12, reactivity: 2, equation: 'Mg + 2H₂O (panas) → Mg(OH)₂ + H₂↑', tempDelta: 4, bubbleRate: 0.25, hasFlame: false, flameColor: '#f8fafc', color: '#cbd5e1', note: 'Magnesium bereaksi sangat lambat pada air dingin — nyalakan pemanas untuk mempercepat reaksi!' },
  { symbol: 'Cu', name: 'Tembaga', z: 29, reactivity: 0, equation: 'Cu + H₂O → Tidak bereaksi', tempDelta: 0, bubbleRate: 0, hasFlame: false, flameColor: '#10b981', color: '#d97757', note: 'Tembaga berada di bawah hidrogen dalam deret volta sehingga tidak bereaksi dengan air.' },
]
