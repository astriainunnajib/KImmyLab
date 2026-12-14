export const reagents = {
  hcl: { name: "HCl", color: "#ff896e" },
  naoh: { name: "NaOH", color: "#5ba8ff" },
  pp: { name: "Fenolftalein", color: "#e382f2" },
  agno: { name: "AgNO₃", color: "#a692ff" },
  nacl: { name: "NaCl", color: "#65e1e8" },
  mg: { name: "Pita Mg", color: "#7dedb6" },
  zn: { name: "Elektroda Zn", color: "#a2b6de" },
  cu: { name: "Elektroda Cu", color: "#efa477" },
  electrolyte: { name: "Elektrolit", color: "#64e1f1" },
  cabbage: { name: "Ekstrak kol ungu", color: "#c389fa" },
  acid: { name: "Larutan asam", color: "#ff9e7d" },
};

export type Reagent = keyof typeof reagents;
export type Mode = "3d" | "vr" | "ar";
export type Effect = "violet" | "crystal" | "fizz" | "orbit" | "spark" | "rose";

interface Module {
  title: string;
  topic: string;
  desc: string;
  required: Reagent[];
  effect: Effect;
  formula: string;
  ph: number | null;
  temp: number;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export const modules: Module[] = [
  {
    title: "Titrasi Asam-Basa",
    topic: "Kimia analitik",
    desc: "Amati perubahan warna indikator dan temukan titik akhir titrasi.",
    required: ["hcl", "naoh", "pp"],
    effect: "violet",
    formula: "HCl + NaOH → NaCl + H₂O",
    ph: 8.4,
    temp: 25,
    question: "Apa yang ditunjukkan warna merah muda pucat pada fenolftalein saat titrasi ini?",
    options: ["Larutan sangat asam", "Titik akhir titrasi tercapai", "Garam mengendap"],
    answer: 1,
    explanation:
      "Warna merah muda pucat yang bertahan menandai titik akhir indikator. Pada titrasi ini, titik akhir sedikit lebih basa daripada titik ekuivalen.",
  },
  {
    title: "Sintesis Kristal AgCl",
    topic: "Reaksi pengendapan",
    desc: "Saksikan endapan putih terbentuk saat dua larutan bening bertemu.",
    required: ["agno", "nacl"],
    effect: "crystal",
    formula: "AgNO₃ + NaCl → AgCl↓ + NaNO₃",
    ph: 7,
    temp: 23,
    question: "Apa yang membentuk endapan putih pada reaksi ini?",
    options: ["Perak klorida", "Natrium klorida", "Natrium nitrat"],
    answer: 0,
    explanation: "Ion perak dan klorida membentuk AgCl, senyawa yang sukar larut dalam air.",
  },
  {
    title: "Reaktor Eksoterm Mg",
    topic: "Termokimia",
    desc: "Selidiki hubungan antara pelepasan gas dan kenaikan suhu.",
    required: ["hcl", "mg"],
    effect: "fizz",
    formula: "Mg + 2HCl → MgCl₂ + H₂↑",
    ph: 2.4,
    temp: 37,
    question: "Mengapa reaksi ini disebut eksoterm?",
    options: ["Menyerap kalor", "Suhunya tetap", "Melepaskan kalor"],
    answer: 2,
    explanation: "Reaksi melepaskan kalor ke lingkungan, sehingga suhu pada simulasi naik.",
  },
  {
    title: "Struktur Atom & Orbital 3D",
    topic: "Struktur materi",
    desc: "Putar model atom dan jelajahi ruang di sekitar inti.",
    required: [],
    effect: "orbit",
    formula: "Orbital s → simetri bola",
    ph: null,
    temp: 23,
    question: "Apa yang digambarkan oleh sebuah orbital?",
    options: [
      "Lintasan elektron yang tetap",
      "Daerah kemungkinan menemukan elektron",
      "Susunan proton dan neutron",
    ],
    answer: 1,
    explanation:
      "Orbital menggambarkan distribusi peluang menemukan elektron, bukan lintasan tetap seperti orbit planet.",
  },
  {
    title: "Sel Volta Elektrokimia",
    topic: "Elektrokimia",
    desc: "Lacak aliran elektron dan lihat bagaimana reaksi redoks menghasilkan listrik.",
    required: ["zn", "cu", "electrolyte"],
    effect: "spark",
    formula: "Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)",
    ph: null,
    temp: 23,
    question: "Pada elektroda manakah oksidasi terjadi?",
    options: ["Anoda seng", "Katoda tembaga", "Kedua elektroda"],
    answer: 0,
    explanation:
      "Seng melepaskan elektron di anoda. Elektron mengalir ke katoda, tempat ion tembaga mengalami reduksi.",
  },
  {
    title: "Uji Indikator Alami",
    topic: "Kimia sehari-hari",
    desc: "Temukan bagaimana ekstrak kol ungu bisa menjadi penunjuk pH.",
    required: ["cabbage", "acid"],
    effect: "rose",
    formula: "Antosianin + H⁺ ⇌ antosianin terprotonasi",
    ph: 3,
    temp: 23,
    question: "Senyawa apa yang menyebabkan ekstrak kol ungu berubah warna?",
    options: ["Klorofil", "Selulosa", "Antosianin"],
    answer: 2,
    explanation:
      "Antosianin berubah struktur sesuai pH. Pada kondisi asam, warnanya cenderung merah muda.",
  },
];

export const theories = [
  {
    title: "Skala pH & Netralisasi",
    text: "Pada 25 °C, pH di bawah 7 menunjukkan kondisi asam, sedangkan pH di atas 7 menunjukkan kondisi basa. Dalam netralisasi asam-basa kuat, ion H⁺ dan OH⁻ bergabung membentuk air.",
  },
  {
    title: "Reaksi Pengendapan",
    text: "Endapan terbentuk ketika ion terlarut bertemu dan menghasilkan zat yang sukar larut. AgCl adalah contoh endapan putih yang bisa kamu amati di studio.",
  },
  {
    title: "Termokimia Eksoterm",
    text: "Reaksi eksoterm melepaskan kalor ke lingkungan. Kenaikan suhu di sekitar reaksi adalah salah satu petunjuk pelepasan kalor.",
  },
];
