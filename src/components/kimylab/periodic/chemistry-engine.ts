export type TempUnit = 'C' | 'F' | 'K'
export type DensityUnit = 'g/cm3' | 'kg/m3' | 'lb/ft3'
export type EnergyUnit = 'kJ/mol' | 'eV'

export interface GlobalUnits {
  temp: TempUnit
  density: DensityUnit
  energy: EnergyUnit
  massPrecision: '1' | 'full'
}

export const DEFAULT_UNITS: GlobalUnits = {
  temp: 'C',
  density: 'g/cm3',
  energy: 'kJ/mol',
  massPrecision: 'full',
}

export const ATOMIC_MASSES: Record<string, number> = {
  H: 1.008, He: 4.0026, Li: 6.94, Be: 9.0122, B: 10.81, C: 12.011, N: 14.007, O: 15.999,
  F: 18.998, Ne: 20.18, Na: 22.99, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974, S: 32.06,
  Cl: 35.45, Ar: 39.948, K: 39.098, Ca: 40.078, Sc: 44.956, Ti: 47.867, V: 50.942, Cr: 51.996,
  Mn: 54.938, Fe: 55.845, Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38, Ga: 69.723, Ge: 72.63,
  As: 74.922, Se: 78.971, Br: 79.904, Kr: 83.798, Rb: 85.468, Sr: 87.62, Y: 88.906, Zr: 91.224,
  Nb: 92.906, Mo: 95.95, Tc: 98, Ru: 101.07, Rh: 102.91, Pd: 106.42, Ag: 107.87, Cd: 112.41,
  In: 114.82, Sn: 118.71, Sb: 121.76, Te: 127.6, I: 126.9, Xe: 131.29, Cs: 132.91, Ba: 137.33,
  La: 138.91, Ce: 140.12, Pr: 140.91, Nd: 144.24, Pm: 145, Sm: 150.36, Eu: 151.96, Gd: 157.25,
  Tb: 158.93, Dy: 162.5, Ho: 164.93, Er: 167.26, Tm: 168.93, Yb: 173.05, Lu: 174.97, Hf: 178.49,
  Ta: 180.95, W: 183.84, Re: 186.21, Os: 190.23, Ir: 192.22, Pt: 195.08, Au: 196.97, Hg: 200.59,
  Tl: 204.38, Pb: 207.2, Bi: 208.98, Po: 209, At: 210, Rn: 222, Fr: 223, Ra: 226, Ac: 227,
  Th: 232.04, Pa: 231.04, U: 238.03, Np: 237, Pu: 244, Am: 243, Cm: 247, Bk: 247, Cf: 251,
  Es: 252, Fm: 257, Md: 258, No: 259, Lr: 266, Rf: 267, Db: 268, Sg: 269, Bh: 270, Hs: 277,
  Mt: 278, Ds: 281, Rg: 282, Cn: 285, Nh: 286, Fl: 289, Mc: 290, Lv: 293, Ts: 294, Og: 294,
}

export function formatTemp(celsius: number | null, unit: TempUnit): string {
  if (celsius === null) return '—'
  if (unit === 'K') return `${(celsius + 273.15).toFixed(1).replace('.', ',')} K`
  if (unit === 'F') return `${((celsius * 9) / 5 + 32).toFixed(1).replace('.', ',')} °F`
  return `${celsius.toFixed(1).replace(/\.0$/, '').replace('.', ',')} °C`
}

export function formatDensity(gCm3: number | null, unit: DensityUnit): string {
  if (gCm3 === null) return '—'
  if (unit === 'kg/m3') return `${(gCm3 * 1000).toFixed(1).replace(/\.0$/, '').replace('.', ',')} kg/m³`
  if (unit === 'lb/ft3') return `${(gCm3 * 62.428).toFixed(2).replace('.', ',')} lb/ft³`
  return `${gCm3.toFixed(3).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',')} g/cm³`
}

export function formatEnergy(kjMol: number | null, unit: EnergyUnit): string {
  if (kjMol === null) return '—'
  if (unit === 'eV') return `${(kjMol / 96.485).toFixed(2).replace('.', ',')} eV`
  return `${kjMol.toFixed(1).replace(/\.0$/, '').replace('.', ',')} kJ/mol`
}

export function formatMass(mass: number, precision: '1' | 'full'): string {
  if (precision === '1') return mass.toFixed(1).replace('.', ',')
  return String(Number(mass.toFixed(3))).replace('.', ',')
}

const SUBSCRIPT_MAP: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
  '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
}

export function toSubscriptFormula(formula: string): string {
  // Replace digits following element symbols or closing parens with subscripts, preserving leading coefficients
  return formula
    .trim()
    .replace(/([A-Za-z\)\]])(\d+)/g, (_, prefix: string, digits: string) => {
      const sub = digits
        .split('')
        .map((d) => SUBSCRIPT_MAP[d] ?? d)
        .join('')
      return `${prefix}${sub}`
    })
}

export interface FormulaParseResult {
  valid: boolean
  counts: Record<string, number>
  error?: string
}

export function parseChemicalFormula(raw: string): FormulaParseResult {
  const cleaned = raw.trim().replace(/\s+/g, '')
  if (!cleaned) {
    return { valid: false, counts: {}, error: 'Masukkan rumus kimia terlebih dahulu.' }
  }

  // Support hydrates separated by · or *
  const parts = cleaned.split(/[·*]/)
  const totalCounts: Record<string, number> = {}

  for (const part of parts) {
    if (!part) return { valid: false, counts: {}, error: 'Format hidrat tidak valid.' }
    let multiplier = 1
    let expr = part
    const leadMatch = /^(\d+)(.+)$/.exec(part)
    if (leadMatch) {
      multiplier = Number(leadMatch[1])
      expr = leadMatch[2]
    }

    const stack: Record<string, number>[] = [{}]
    let i = 0
    while (i < expr.length) {
      const ch = expr[i]
      if (ch === '(' || ch === '[') {
        stack.push({})
        i++
      } else if (ch === ')' || ch === ']') {
        if (stack.length <= 1) {
          return { valid: false, counts: {}, error: 'Tanda kurung tidak seimbang.' }
        }
        i++
        let numStr = ''
        while (i < expr.length && /\d/.test(expr[i])) {
          numStr += expr[i]
          i++
        }
        const factor = numStr ? Number(numStr) : 1
        const top = stack.pop()!
        const parent = stack[stack.length - 1]
        for (const [el, cnt] of Object.entries(top)) {
          parent[el] = (parent[el] ?? 0) + cnt * factor
        }
      } else if (/[A-Z]/.test(ch)) {
        let sym = ch
        i++
        while (i < expr.length && /[a-z]/.test(expr[i])) {
          sym += expr[i]
          i++
        }
        if (!(sym in ATOMIC_MASSES)) {
          return { valid: false, counts: {}, error: `Simbol unsur "${sym}" tidak dikenali.` }
        }
        let numStr = ''
        while (i < expr.length && /\d/.test(expr[i])) {
          numStr += expr[i]
          i++
        }
        const cnt = numStr ? Number(numStr) : 1
        const current = stack[stack.length - 1]
        current[sym] = (current[sym] ?? 0) + cnt
      } else {
        return { valid: false, counts: {}, error: `Karakter "${ch}" tidak valid dalam rumus kimia.` }
      }
    }

    if (stack.length !== 1) {
      return { valid: false, counts: {}, error: 'Tanda kurung belum ditutup.' }
    }

    for (const [el, cnt] of Object.entries(stack[0])) {
      totalCounts[el] = (totalCounts[el] ?? 0) + cnt * multiplier
    }
  }

  if (Object.keys(totalCounts).length === 0) {
    return { valid: false, counts: {}, error: 'Rumus kimia tidak mengandung unsur.' }
  }

  return { valid: true, counts: totalCounts }
}

export interface MolarMassBreakdown {
  symbol: string
  count: number
  atomicMass: number
  subtotal: number
  percent: number
}

export interface MolarMassResult {
  valid: boolean
  formula: string
  formattedFormula: string
  totalMass: number
  breakdown: MolarMassBreakdown[]
  error?: string
}

export function calculateMolarMass(formula: string): MolarMassResult {
  const parsed = parseChemicalFormula(formula)
  if (!parsed.valid) {
    return {
      valid: false,
      formula,
      formattedFormula: toSubscriptFormula(formula),
      totalMass: 0,
      breakdown: [],
      error: parsed.error,
    }
  }

  let total = 0
  const rawItems: Array<{ symbol: string; count: number; atomicMass: number; subtotal: number }> = []
  for (const [symbol, count] of Object.entries(parsed.counts)) {
    const atomicMass = ATOMIC_MASSES[symbol]
    const subtotal = atomicMass * count
    total += subtotal
    rawItems.push({ symbol, count, atomicMass, subtotal })
  }

  const breakdown: MolarMassBreakdown[] = rawItems.map((item) => ({
    ...item,
    percent: total > 0 ? (item.subtotal / total) * 100 : 0,
  }))

  return {
    valid: true,
    formula: formula.trim(),
    formattedFormula: toSubscriptFormula(formula),
    totalMass: Number(total.toFixed(3)),
    breakdown,
  }
}

// --- Equation Balancing via Exact Rational Gaussian Elimination ---

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a))
  let y = Math.abs(Math.round(b))
  while (y !== 0) {
    const t = y
    y = x % y
    x = t
  }
  return x || 1
}

function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b)
}

interface Fraction {
  n: number
  d: number
}

function makeFrac(n: number, d = 1): Fraction {
  if (d === 0) return { n: 0, d: 1 }
  if (n === 0) return { n: 0, d: 1 }
  const sign = d < 0 ? -1 : 1
  const g = gcd(n, d)
  return { n: (sign * n) / g, d: Math.abs(d) / g }
}

function addFrac(a: Fraction, b: Fraction): Fraction {
  return makeFrac(a.n * b.d + b.n * a.d, a.d * b.d)
}

function subFrac(a: Fraction, b: Fraction): Fraction {
  return makeFrac(a.n * b.d - b.n * a.d, a.d * b.d)
}

function mulFrac(a: Fraction, b: Fraction): Fraction {
  return makeFrac(a.n * b.n, a.d * b.d)
}

function divFrac(a: Fraction, b: Fraction): Fraction {
  return makeFrac(a.n * b.d, a.d * b.n)
}

export interface SideTerm {
  coef: number
  formula: string
  counts: Record<string, number>
}

export function parseEquationSide(sideText: string): { valid: boolean; terms: SideTerm[]; error?: string } {
  const parts = sideText
    .split('+')
    .map((s) => s.trim())
    .filter(Boolean)

  if (parts.length === 0) {
    return { valid: false, terms: [], error: 'Tambahkan senyawa pada sisi ini.' }
  }

  const terms: SideTerm[] = []
  for (const part of parts) {
    const match = /^(\d*)\s*([A-Za-z0-9()\[\]·*]+)$/.exec(part)
    if (!match) {
      return { valid: false, terms: [], error: `Format senyawa "${part}" tidak valid.` }
    }
    const coef = match[1] ? Number(match[1]) : 1
    const formula = match[2]
    const parsed = parseChemicalFormula(formula)
    if (!parsed.valid) {
      return { valid: false, terms: [], error: parsed.error }
    }
    terms.push({ coef, formula, counts: parsed.counts })
  }

  return { valid: true, terms }
}

export interface BalanceInspection {
  valid: boolean
  balanced: boolean
  leftMass: number
  rightMass: number
  mismatches: Array<{ element: string; left: number; right: number }>
  error?: string
}

export function inspectEquationBalance(reactantsStr: string, productsStr: string): BalanceInspection {
  const left = parseEquationSide(reactantsStr)
  const right = parseEquationSide(productsStr)
  if (!left.valid) {
    return { valid: false, balanced: false, leftMass: 0, rightMass: 0, mismatches: [], error: left.error }
  }
  if (!right.valid) {
    return { valid: false, balanced: false, leftMass: 0, rightMass: 0, mismatches: [], error: right.error }
  }

  const leftAtoms: Record<string, number> = {}
  const rightAtoms: Record<string, number> = {}
  let leftMass = 0
  let rightMass = 0

  for (const t of left.terms) {
    for (const [el, cnt] of Object.entries(t.counts)) {
      leftAtoms[el] = (leftAtoms[el] ?? 0) + cnt * t.coef
      leftMass += (ATOMIC_MASSES[el] ?? 0) * cnt * t.coef
    }
  }
  for (const t of right.terms) {
    for (const [el, cnt] of Object.entries(t.counts)) {
      rightAtoms[el] = (rightAtoms[el] ?? 0) + cnt * t.coef
      rightMass += (ATOMIC_MASSES[el] ?? 0) * cnt * t.coef
    }
  }

  const allElements = Array.from(new Set([...Object.keys(leftAtoms), ...Object.keys(rightAtoms)]))
  const mismatches = allElements
    .map((el) => ({ element: el, left: leftAtoms[el] ?? 0, right: rightAtoms[el] ?? 0 }))
    .filter((m) => m.left !== m.right)

  return {
    valid: true,
    balanced: mismatches.length === 0,
    leftMass,
    rightMass,
    mismatches,
  }
}

export interface BalanceResult {
  success: boolean
  reactants: Array<{ coef: number; formula: string }>
  products: Array<{ coef: number; formula: string }>
  formattedEquation: string
  plainEquation: string
  error?: string
}

export function balanceChemicalEquation(reactantsStr: string, productsStr: string): BalanceResult {
  const left = parseEquationSide(reactantsStr)
  const right = parseEquationSide(productsStr)
  if (!left.valid || !right.valid) {
    return {
      success: false,
      reactants: [],
      products: [],
      formattedEquation: '',
      plainEquation: '',
      error: left.error ?? right.error ?? 'Persamaan tidak valid.',
    }
  }

  const allTerms = [...left.terms, ...right.terms]
  const numCols = allTerms.length
  const elements = Array.from(
    new Set(allTerms.flatMap((t) => Object.keys(t.counts))),
  )
  const numRows = elements.length

  // Build matrix M where left side is +count, right side is -count
  const matrix: Fraction[][] = elements.map((el) =>
    allTerms.map((term, idx) => {
      const val = term.counts[el] ?? 0
      return makeFrac(idx < left.terms.length ? val : -val, 1)
    }),
  )

  // Reduced Row Echelon Form (RREF)
  let pivotRow = 0
  const pivotCols: number[] = []
  for (let col = 0; col < numCols && pivotRow < numRows; col++) {
    let found = -1
    for (let r = pivotRow; r < numRows; r++) {
      if (matrix[r][col].n !== 0) {
        found = r
        break
      }
    }
    if (found === -1) continue
    ;[matrix[pivotRow], matrix[found]] = [matrix[found], matrix[pivotRow]]
    const pivotVal = matrix[pivotRow][col]
    for (let c = col; c < numCols; c++) {
      matrix[pivotRow][c] = divFrac(matrix[pivotRow][c], pivotVal)
    }
    for (let r = 0; r < numRows; r++) {
      if (r !== pivotRow && matrix[r][col].n !== 0) {
        const factor = matrix[r][col]
        for (let c = col; c < numCols; c++) {
          matrix[r][c] = subFrac(matrix[r][c], mulFrac(factor, matrix[pivotRow][c]))
        }
      }
    }
    pivotCols.push(col)
    pivotRow++
  }

  const freeCols = Array.from({ length: numCols }, (_, i) => i).filter((c) => !pivotCols.includes(c))
  if (freeCols.length === 0) {
    return {
      success: false,
      reactants: [],
      products: [],
      formattedEquation: '',
      plainEquation: '',
      error: 'Persamaan ini tidak dapat disetarakan secara stoikiometri.',
    }
  }

  // Construct nullspace vector setting free variables to 1
  const sol: Fraction[] = Array.from({ length: numCols }, () => makeFrac(0, 1))
  for (const fc of freeCols) {
    sol[fc] = makeFrac(1, 1)
  }
  for (let r = 0; r < pivotCols.length; r++) {
    const pc = pivotCols[r]
    let sum = makeFrac(0, 1)
    for (const fc of freeCols) {
      sum = addFrac(sum, mulFrac(matrix[r][fc], sol[fc]))
    }
    sol[pc] = makeFrac(-sum.n, sum.d)
  }

  let commonDen = 1
  for (const f of sol) {
    commonDen = lcm(commonDen, f.d)
  }
  const intCoeffs = sol.map((f) => Math.round((f.n * commonDen) / f.d))

  if (intCoeffs.some((c) => c <= 0)) {
    return {
      success: false,
      reactants: [],
      products: [],
      formattedEquation: '',
      plainEquation: '',
      error: 'Periksa kembali reaktan dan produk; tidak ditemukan koefisien positif.',
    }
  }

  const commonDiv = intCoeffs.reduce((acc, v) => gcd(acc, v), intCoeffs[0])
  const reduced = intCoeffs.map((c) => c / commonDiv)

  const reactants = left.terms.map((t, i) => ({ coef: reduced[i], formula: t.formula }))
  const products = right.terms.map((t, i) => ({ coef: reduced[left.terms.length + i], formula: t.formula }))

  const fmtTerm = (t: { coef: number; formula: string }, sub: boolean) =>
    `${t.coef > 1 ? t.coef : ''}${sub ? toSubscriptFormula(t.formula) : t.formula}`

  const formattedEquation = `${reactants.map((t) => fmtTerm(t, true)).join(' + ')} → ${products.map((t) => fmtTerm(t, true)).join(' + ')}`
  const plainEquation = `${reactants.map((t) => fmtTerm(t, false)).join(' + ')} -> ${products.map((t) => fmtTerm(t, false)).join(' + ')}`

  return {
    success: true,
    reactants,
    products,
    formattedEquation,
    plainEquation,
  }
}

// --- Reaction Product Predictor ---

export type ReactionType =
  | 'auto'
  | 'sintesis'
  | 'dekomposisi'
  | 'penggantian_tunggal'
  | 'penggantian_ganda'
  | 'pembakaran'

export interface PredictionResult {
  success: boolean
  detectedType: Exclude<ReactionType, 'auto'>
  detectedTypeLabel: string
  predictedProducts: string
  balancedEquation: string
  explanation: string
  error?: string
}

const KNOWN_PREDICTIONS: Array<{
  reactants: string[]
  type: Exclude<ReactionType, 'auto'>
  products: string
  explanation: string
}> = [
  { reactants: ['Na', 'Cl2'], type: 'sintesis', products: 'NaCl', explanation: 'Natrium (Na) dan klorin (Cl₂) bereaksi membentuk senyawa ionik natrium klorida (garam dapur).' },
  { reactants: ['H2', 'O2'], type: 'sintesis', products: 'H2O', explanation: 'Gas hidrogen dan oksigen bergabung melalui reaksi sintesis eksotermik menghasilkan air (H₂O).' },
  { reactants: ['Fe', 'O2'], type: 'sintesis', products: 'Fe2O3', explanation: 'Besi teroksidasi oleh oksigen membentuk besi(III) oksida (karat).' },
  { reactants: ['Mg', 'O2'], type: 'sintesis', products: 'MgO', explanation: 'Magnesium terbakar terang di udara menghasilkan bubuk putih magnesium oksida.' },
  { reactants: ['N2', 'H2'], type: 'sintesis', products: 'NH3', explanation: 'Proses Haber-Bosch menggabungkan nitrogen dan hidrogen membentuk amonia.' },
  { reactants: ['Al', 'O2'], type: 'sintesis', products: 'Al2O3', explanation: 'Aluminium bereaksi dengan oksigen membentuk lapisan pelindung aluminium oksida.' },
  { reactants: ['CaO', 'H2O'], type: 'sintesis', products: 'Ca(OH)2', explanation: 'Kalsium oksida (kapur tohor) bereaksi dengan air membentuk kalsium hidroksida.' },
  { reactants: ['H2O2'], type: 'dekomposisi', products: 'H2O + O2', explanation: 'Hidrogen peroksida terurai secara spontan menjadi air dan gas oksigen.' },
  { reactants: ['CaCO3'], type: 'dekomposisi', products: 'CaO + CO2', explanation: 'Pemanasan kalsium karbonat (batu kapur) menguraikannya menjadi kapur tohor dan karbon dioksida.' },
  { reactants: ['KClO3'], type: 'dekomposisi', products: 'KCl + O2', explanation: 'Kalium klorat terurai saat dipanaskan menghasilkan kalium klorida dan gas oksigen.' },
  { reactants: ['H2O'], type: 'dekomposisi', products: 'H2 + O2', explanation: 'Elektrolisis air menguraikan molekul air menjadi gas hidrogen dan gas oksigen.' },
  { reactants: ['NaCl'], type: 'dekomposisi', products: 'Na + Cl2', explanation: 'Elektrolisis lelehan natrium klorida menghasilkan logam natrium dan gas klorin.' },
  { reactants: ['Zn', 'HCl'], type: 'penggantian_tunggal', products: 'ZnCl2 + H2', explanation: 'Seng lebih reaktif daripada hidrogen sehingga menggantikan H⁺ membentuk seng klorida dan gas H₂.' },
  { reactants: ['Mg', 'HCl'], type: 'penggantian_tunggal', products: 'MgCl2 + H2', explanation: 'Logam magnesium bereaksi cepat dengan asam klorida menghasilkan magnesium klorida dan gas hidrogen.' },
  { reactants: ['Fe', 'CuSO4'], type: 'penggantian_tunggal', products: 'FeSO4 + Cu', explanation: 'Besi berada di atas tembaga pada deret volta sehingga menggantikan ion Cu²⁺ menjadi endapan tembaga.' },
  { reactants: ['Na', 'H2O'], type: 'penggantian_tunggal', products: 'NaOH + H2', explanation: 'Logam alkali natrium bereaksi eksotermik dengan air menghasilkan basa kuat NaOH dan gas hidrogen.' },
  { reactants: ['Al', 'HCl'], type: 'penggantian_tunggal', products: 'AlCl3 + H2', explanation: 'Aluminium menggantikan hidrogen dari asam klorida membentuk aluminium klorida dan gas H₂.' },
  { reactants: ['AgNO3', 'NaCl'], type: 'penggantian_ganda', products: 'AgCl + NaNO3', explanation: 'Pertukaran ion menghasilkan endapan putih perak klorida (AgCl) yang tidak larut dalam air.' },
  { reactants: ['HCl', 'NaOH'], type: 'penggantian_ganda', products: 'NaCl + H2O', explanation: 'Reaksi netralisasi asam kuat dan basa kuat menghasilkan garam natrium klorida dan air.' },
  { reactants: ['BaCl2', 'Na2SO4'], type: 'penggantian_ganda', products: 'BaSO4 + NaCl', explanation: 'Pertukaran ion menghasilkan endapan putih barium sulfat (BaSO₄) yang sangat sukar larut.' },
  { reactants: ['Pb(NO3)2', 'KI'], type: 'penggantian_ganda', products: 'PbI2 + KNO3', explanation: 'Reaksi hujan emas menghasilkan endapan kuning cerah timbal(II) iodida (PbI₂).' },
  { reactants: ['CH4', 'O2'], type: 'pembakaran', products: 'CO2 + H2O', explanation: 'Pembakaran sempurna metana menghasilkan karbon dioksida dan uap air.' },
  { reactants: ['C3H8', 'O2'], type: 'pembakaran', products: 'CO2 + H2O', explanation: 'Pembakaran sempurna gas propana (LPG) menghasilkan CO₂ dan H₂O.' },
  { reactants: ['C2H5OH', 'O2'], type: 'pembakaran', products: 'CO2 + H2O', explanation: 'Pembakaran sempurna etanol menghasilkan karbon dioksida dan air.' },
  { reactants: ['C6H12O6', 'O2'], type: 'pembakaran', products: 'CO2 + H2O', explanation: 'Oksidasi sempurna glukosa (respirasi seluler) menghasilkan CO₂ dan H₂O.' },
]

export const REACTION_TYPE_LABELS: Record<Exclude<ReactionType, 'auto'>, string> = {
  sintesis: 'Sintesis (Penggabungan)',
  dekomposisi: 'Dekomposisi (Penguraian)',
  penggantian_tunggal: 'Penggantian Tunggal',
  penggantian_ganda: 'Penggantian Ganda',
  pembakaran: 'Pembakaran',
}

export function predictReactionProducts(reactantsStr: string, selectedType: ReactionType = 'auto'): PredictionResult {
  const parsed = parseEquationSide(reactantsStr)
  if (!parsed.valid) {
    return {
      success: false,
      detectedType: 'sintesis',
      detectedTypeLabel: '',
      predictedProducts: '',
      balancedEquation: '',
      explanation: '',
      error: parsed.error,
    }
  }

  const formulas = parsed.terms.map((t) => t.formula)
  const norm = (arr: string[]) => [...arr].map((s) => s.toLowerCase()).sort().join('|')
  const key = norm(formulas)

  const exact = KNOWN_PREDICTIONS.find((k) => norm(k.reactants) === key)
  if (exact) {
    const bal = balanceChemicalEquation(formulas.join(' + '), exact.products)
    return {
      success: true,
      detectedType: exact.type,
      detectedTypeLabel: REACTION_TYPE_LABELS[exact.type],
      predictedProducts: toSubscriptFormula(exact.products),
      balancedEquation: bal.success ? bal.formattedEquation : `${toSubscriptFormula(reactantsStr)} → ${toSubscriptFormula(exact.products)}`,
      explanation: exact.explanation,
    }
  }

  // Generic hydrocarbon combustion: CxHy (+ O2) -> CO2 + H2O
  if (
    formulas.length === 2 &&
    formulas.some((f) => f === 'O2') &&
    formulas.some((f) => {
      const p = parseChemicalFormula(f)
      return p.valid && 'C' in p.counts && 'H' in p.counts
    })
  ) {
    const prod = 'CO2 + H2O'
    const bal = balanceChemicalEquation(formulas.join(' + '), prod)
    return {
      success: true,
      detectedType: 'pembakaran',
      detectedTypeLabel: REACTION_TYPE_LABELS.pembakaran,
      predictedProducts: 'CO₂ + H₂O',
      balancedEquation: bal.success ? bal.formattedEquation : `${toSubscriptFormula(reactantsStr)} → CO₂ + H₂O`,
      explanation: 'Pembakaran sempurna senyawa hidrokarbon dengan oksigen selalu menghasilkan karbon dioksida (CO₂) dan air (H₂O).',
    }
  }

  // Fallback for unknown custom pair
  const fallbackType: Exclude<ReactionType, 'auto'> =
    selectedType !== 'auto'
      ? selectedType
      : formulas.length === 1
        ? 'dekomposisi'
        : 'sintesis'

  return {
    success: false,
    detectedType: fallbackType,
    detectedTypeLabel: REACTION_TYPE_LABELS[fallbackType],
    predictedProducts: '',
    balancedEquation: '',
    explanation: '',
    error: 'Coba contoh umum seperti Na + Cl2, Fe + O2, CH4 + O2, AgNO3 + NaCl, Zn + HCl, atau CaCO3.',
  }
}

// --- Solubility Rules Engine ---

export interface SolubilityRuleRow {
  id: string
  ionFormula: string
  ionName: string
  generallySoluble: boolean
  exceptionsText: string
  exceptionStatus: 'LARUT' | 'TIDAK LARUT' | null
}

export const SOLUBILITY_RULES: SolubilityRuleRow[] = [
  { id: 'NO3', ionFormula: 'NO₃⁻', ionName: 'Nitrat', generallySoluble: true, exceptionsText: 'Tidak ada — selalu larut', exceptionStatus: null },
  { id: 'CH3COO', ionFormula: 'CH₃COO⁻', ionName: 'Asetat', generallySoluble: true, exceptionsText: 'Tidak ada — selalu larut', exceptionStatus: null },
  { id: 'HALIDE', ionFormula: 'Cl⁻, Br⁻, I⁻', ionName: 'Halida', generallySoluble: true, exceptionsText: 'Ag⁺, Pb²⁺, Hg₂²⁺', exceptionStatus: 'TIDAK LARUT' },
  { id: 'SO4', ionFormula: 'SO₄²⁻', ionName: 'Sulfat', generallySoluble: true, exceptionsText: 'Ba²⁺, Pb²⁺, Hg₂²⁺, Ca²⁺, Sr²⁺', exceptionStatus: 'TIDAK LARUT' },
  { id: 'OH', ionFormula: 'OH⁻', ionName: 'Hidroksida', generallySoluble: false, exceptionsText: 'Golongan 1, NH₄⁺ (Ca²⁺, Ba²⁺, Sr²⁺ sedikit)', exceptionStatus: 'LARUT' },
  { id: 'CO3', ionFormula: 'CO₃²⁻', ionName: 'Karbonat', generallySoluble: false, exceptionsText: 'Golongan 1, NH₄⁺', exceptionStatus: 'LARUT' },
  { id: 'PO4', ionFormula: 'PO₄³⁻', ionName: 'Fosfat', generallySoluble: false, exceptionsText: 'Golongan 1, NH₄⁺', exceptionStatus: 'LARUT' },
  { id: 'S', ionFormula: 'S²⁻', ionName: 'Sulfida', generallySoluble: false, exceptionsText: 'Golongan 1, Golongan 2, NH₄⁺', exceptionStatus: 'LARUT' },
]

export interface SolubilityCheckResult {
  valid: boolean
  status: 'larut' | 'tidak_larut' | 'sedikit_larut'
  title: string
  reason: string
  matchedRuleId: string | null
  error?: string
}

const GROUP1 = ['Li', 'Na', 'K', 'Rb', 'Cs', 'NH4']
const GROUP2 = ['Be', 'Mg', 'Ca', 'Sr', 'Ba']

export function checkCompoundSolubility(rawFormula: string): SolubilityCheckResult {
  const f = rawFormula.trim().replace(/\s+/g, '')
  if (!f) {
    return { valid: false, status: 'larut', title: '', reason: '', matchedRuleId: null, error: 'Masukkan rumus senyawa ionik (contoh: AgCl, Na2CO3).' }
  }

  const parsed = parseChemicalFormula(f)
  if (!parsed.valid) {
    return { valid: false, status: 'larut', title: '', reason: '', matchedRuleId: null, error: parsed.error }
  }

  const hasGroup1 = GROUP1.some((c) => f.startsWith(c))
  const hasGroup2 = GROUP2.some((c) => f.startsWith(c))
  const isAgPbHg = f.startsWith('Ag') || f.startsWith('Pb') || f.startsWith('Hg')
  const isBaSrCa = f.startsWith('Ba') || f.startsWith('Sr') || f.startsWith('Ca')

  if (f.includes('NO3')) {
    return { valid: true, status: 'larut', title: 'Kemungkinan Larut', reason: 'Semua garam nitrat (NO₃⁻) larut sempurna dalam air.', matchedRuleId: 'NO3' }
  }
  if (f.includes('CH3COO') || f.includes('C2H3O2')) {
    return { valid: true, status: 'larut', title: 'Kemungkinan Larut', reason: 'Senyawa asetat (CH₃COO⁻) umumnya larut dalam air.', matchedRuleId: 'CH3COO' }
  }
  if (f.includes('SO4')) {
    if (isBaSrCa || f.startsWith('Pb') || f.startsWith('Hg')) {
      return { valid: true, status: 'tidak_larut', title: 'Kemungkinan Tidak Larut', reason: 'Sulfat dengan Ba²⁺, Pb²⁺, Hg₂²⁺, Ca²⁺, atau Sr²⁺ tidak larut / mengendap.', matchedRuleId: 'SO4' }
    }
    return { valid: true, status: 'larut', title: 'Kemungkinan Larut', reason: 'Sebagian besar senyawa sulfat (SO₄²⁻) larut dalam air.', matchedRuleId: 'SO4' }
  }
  if (f.includes('CO3')) {
    if (hasGroup1) {
      return { valid: true, status: 'larut', title: 'Kemungkinan Larut', reason: 'Karbonat dengan logam Golongan 1 atau NH₄⁺ larut dalam air.', matchedRuleId: 'CO3' }
    }
    return { valid: true, status: 'tidak_larut', title: 'Kemungkinan Tidak Larut', reason: 'Karbonat (CO₃²⁻) umumnya tidak larut kecuali dengan Golongan 1 atau NH₄⁺.', matchedRuleId: 'CO3' }
  }
  if (f.includes('PO4')) {
    if (hasGroup1) {
      return { valid: true, status: 'larut', title: 'Kemungkinan Larut', reason: 'Fosfat dengan logam Golongan 1 atau NH₄⁺ larut dalam air.', matchedRuleId: 'PO4' }
    }
    return { valid: true, status: 'tidak_larut', title: 'Kemungkinan Tidak Larut', reason: 'Fosfat (PO₄³⁻) umumnya tidak larut kecuali dengan Golongan 1 atau NH₄⁺.', matchedRuleId: 'PO4' }
  }
  if (f.includes('OH')) {
    if (hasGroup1) {
      return { valid: true, status: 'larut', title: 'Kemungkinan Larut', reason: 'Hidroksida logam Golongan 1 dan NH₄⁺ mudah larut dalam air.', matchedRuleId: 'OH' }
    }
    if (isBaSrCa) {
      return { valid: true, status: 'sedikit_larut', title: 'Sedikit Larut', reason: 'Hidroksida Ca²⁺, Sr²⁺, dan Ba²⁺ sedikit larut dalam air.', matchedRuleId: 'OH' }
    }
    return { valid: true, status: 'tidak_larut', title: 'Kemungkinan Tidak Larut', reason: 'Hidroksida (OH⁻) umumnya tidak larut dalam air.', matchedRuleId: 'OH' }
  }
  if (/(Cl|Br|I)\d*$/.test(f) && !f.includes('ClO')) {
    if (isAgPbHg) {
      return { valid: true, status: 'tidak_larut', title: 'Kemungkinan Tidak Larut', reason: 'Halida (Cl⁻, Br⁻, I⁻) dengan Ag⁺, Pb²⁺, atau Hg₂²⁺ tidak larut.', matchedRuleId: 'HALIDE' }
    }
    return { valid: true, status: 'larut', title: 'Kemungkinan Larut', reason: 'Sebagian besar senyawa halida (Cl⁻, Br⁻, I⁻) mudah larut dalam air.', matchedRuleId: 'HALIDE' }
  }
  if (/S\d*$/.test(f)) {
    if (hasGroup1 || hasGroup2) {
      return { valid: true, status: 'larut', title: 'Kemungkinan Larut', reason: 'Sulfida dengan Golongan 1, Golongan 2, atau NH₄⁺ larut dalam air.', matchedRuleId: 'S' }
    }
    return { valid: true, status: 'tidak_larut', title: 'Kemungkinan Tidak Larut', reason: 'Sulfida (S²⁻) umumnya tidak larut kecuali dengan Golongan 1, Golongan 2, atau NH₄⁺.', matchedRuleId: 'S' }
  }
  if (hasGroup1) {
    return { valid: true, status: 'larut', title: 'Kemungkinan Larut', reason: 'Garam logam alkali (Golongan 1) dan amonium hampir selalu larut dalam air.', matchedRuleId: null }
  }

  return {
    valid: true,
    status: 'sedikit_larut',
    title: 'Perlu Verifikasi Data Ksp',
    reason: 'Senyawa ini berada di luar 8 aturan kelarutan dasar; periksa konstanta kelarutan (Ksp).',
    matchedRuleId: null,
  }
}

// --- VSEPR Geometry Calculator ---

export interface VseprGeometryInfo {
  notation: string
  electronGeometry: string
  molecularGeometry: string
  hybridization: string
  idealAngle: string
  polarity: 'Polar' | 'Nonpolar'
  description: string
  examples: string[]
  bondAngles: number[]
  atomPositions: Array<[number, number, number]>
  lonePairPositions: Array<[number, number, number]>
}

export function getVseprGeometry(bondingPairs: number, lonePairs: number): VseprGeometryInfo {
  const total = bondingPairs + lonePairs
  const notation =
    total === 0
      ? 'A'
      : `AX${bondingPairs > 1 ? SUBSCRIPT_MAP[String(bondingPairs)] ?? bondingPairs : bondingPairs === 0 ? '' : ''}${lonePairs > 0 ? `E${lonePairs > 1 ? SUBSCRIPT_MAP[String(lonePairs)] ?? lonePairs : ''}` : ''}`
          .replace(/^AX$/, 'AX')
          .replace(/^AE/, 'AE')

  const cleanNotation =
    bondingPairs === 0 && lonePairs === 0
      ? 'A'
      : `A${bondingPairs > 0 ? `X${bondingPairs > 1 ? SUBSCRIPT_MAP[String(bondingPairs)] : ''}` : ''}${lonePairs > 0 ? `E${lonePairs > 1 ? SUBSCRIPT_MAP[String(lonePairs)] : ''}` : ''}`

  // Generate canonical 3D unit directions for steric numbers 1..6
  const canonicalDirs = (sn: number): Array<[number, number, number]> => {
    switch (sn) {
      case 1:
        return [[1, 0, 0]]
      case 2:
        return [
          [-1, 0, 0],
          [1, 0, 0],
        ]
      case 3:
        return [
          [0, 1, 0],
          [Math.cos(-Math.PI / 6), Math.sin(-Math.PI / 6), 0],
          [-Math.cos(-Math.PI / 6), Math.sin(-Math.PI / 6), 0],
        ]
      case 4: {
        const s = 1 / Math.sqrt(3)
        return [
          [s, s, s],
          [-s, -s, s],
          [-s, s, -s],
          [s, -s, -s],
        ]
      }
      case 5: {
        // Trigonal bipyramidal: 3 equatorial first (so lone pairs occupy equatorial slots first!), then 2 axial
        const c = Math.cos((2 * Math.PI) / 3)
        const si = Math.sin((2 * Math.PI) / 3)
        return [
          [1, 0, 0],
          [c, 0, si],
          [c, 0, -si],
          [0, 1, 0],
          [0, -1, 0],
        ]
      }
      case 6:
      default:
        // Octahedral: axial first so 2 lone pairs go opposite (trans)
        return [
          [0, 1, 0],
          [0, -1, 0],
          [1, 0, 0],
          [-1, 0, 0],
          [0, 0, 1],
          [0, 0, -1],
        ]
    }
  }

  const dirs = canonicalDirs(Math.min(6, Math.max(0, total)))
  // Lone pairs occupy first slots (equatorial for SN=5, trans-axial for SN=6)
  const lonePairPositions = dirs.slice(0, lonePairs)
  const atomPositions = dirs.slice(lonePairs, lonePairs + bondingPairs)

  const key = `${bondingPairs}-${lonePairs}`
  const table: Record<string, Omit<VseprGeometryInfo, 'notation' | 'atomPositions' | 'lonePairPositions'>> = {
    '0-0': { electronGeometry: 'Atom Tunggal', molecularGeometry: 'Atom Tunggal', hybridization: '—', idealAngle: '—', polarity: 'Nonpolar', description: 'Tambahkan ikatan atau pasangan elektron bebas untuk membangun molekul di sekitar atom pusat.', examples: [], bondAngles: [] },
    '1-0': { electronGeometry: 'Linear', molecularGeometry: 'Diatomik', hybridization: 'sp', idealAngle: '180°', polarity: 'Polar', description: 'Kelompok tunggal tidak memiliki tolakan antar ikatan. Tambahkan kelompok kedua untuk melihat gaya tolak VSEPR.', examples: ['HF', 'HCl', 'CO'], bondAngles: [] },
    '2-0': { electronGeometry: 'Linear', molecularGeometry: 'Linear', hybridization: 'sp', idealAngle: '180°', polarity: 'Nonpolar', description: '2 kelompok elektron saling menjauh sejauh mungkin membentuk garis lurus bersudut 180°.', examples: ['CO₂', 'BeCl₂', 'CS₂', 'HCN'], bondAngles: [180] },
    '3-0': { electronGeometry: 'Segitiga Datar', molecularGeometry: 'Segitiga Datar', hybridization: 'sp²', idealAngle: '120°', polarity: 'Nonpolar', description: '3 pasangan elektron ikatan tersebar simetris pada satu bidang datar dengan sudut 120°.', examples: ['BF₃', 'SO₃', 'CO₃²⁻'], bondAngles: [120] },
    '2-1': { electronGeometry: 'Segitiga Datar', molecularGeometry: 'Bengkok (Bentuk V)', hybridization: 'sp²', idealAngle: '< 120°', polarity: 'Polar', description: '1 pasangan elektron bebas mendorong kedua ikatan lebih rapat sehingga sudut sedikit lebih kecil dari 120°.', examples: ['SO₂', 'O₃', 'NO₂⁻'], bondAngles: [119] },
    '4-0': { electronGeometry: 'Tetrahedral', molecularGeometry: 'Tetrahedral', hybridization: 'sp³', idealAngle: '109,5°', polarity: 'Nonpolar', description: '4 pasangan elektron ikatan mengarah ke empat sudut tetrahedron beraturan dengan sudut 109,5°.', examples: ['CH₄', 'SiF₄', 'CCl₄', 'NH₄⁺'], bondAngles: [109.5] },
    '3-1': { electronGeometry: 'Tetrahedral', molecularGeometry: 'Piramida Trigonal', hybridization: 'sp³', idealAngle: '107°', polarity: 'Polar', description: '1 pasangan elektron bebas di puncak menekan ketiga ikatan ke bawah menjadi sudut sekitar 107°.', examples: ['NH₃', 'PCl₃', 'H₃O⁺'], bondAngles: [107] },
    '2-2': { electronGeometry: 'Tetrahedral', molecularGeometry: 'Bengkok (Bentuk V)', hybridization: 'sp³', idealAngle: '104,5°', polarity: 'Polar', description: '2 pasangan elektron bebas memberikan tolakan kuat sehingga sudut ikatan menyempit hingga ~104,5°.', examples: ['H₂O', 'H₂S', 'OF₂'], bondAngles: [104.5] },
    '5-0': { electronGeometry: 'Trigonal Bipiramida', molecularGeometry: 'Trigonal Bipiramida', hybridization: 'sp³d', idealAngle: '90° · 120°', polarity: 'Nonpolar', description: '3 ikatan di bidang ekuatorial (120°) dan 2 ikatan aksial tegak lurus (90°).', examples: ['PCl₅', 'PF₅', 'AsF₅'], bondAngles: [90, 120] },
    '4-1': { electronGeometry: 'Trigonal Bipiramida', molecularGeometry: 'Jungkat-jungkit (Seesaw)', hybridization: 'sp³d', idealAngle: '< 90° · < 120°', polarity: 'Polar', description: '1 pasangan elektron bebas menempati posisi ekuatorial untuk meminimalkan tolakan 90°.', examples: ['SF₄', 'TeCl₄'], bondAngles: [88, 102] },
    '3-2': { electronGeometry: 'Trigonal Bipiramida', molecularGeometry: 'Bentuk T', hybridization: 'sp³d', idealAngle: '< 90°', polarity: 'Polar', description: '2 pasangan elektron bebas menempati posisi ekuatorial meninggalkan bentuk huruf T.', examples: ['ClF₃', 'BrF₃'], bondAngles: [87.5] },
    '2-3': { electronGeometry: 'Trigonal Bipiramida', molecularGeometry: 'Linear', hybridization: 'sp³d', idealAngle: '180°', polarity: 'Nonpolar', description: '3 pasangan elektron bebas mengisi seluruh bidang ekuatorial sehingga 2 ikatan aksial lurus 180°.', examples: ['XeF₂', 'I₃⁻'], bondAngles: [180] },
    '6-0': { electronGeometry: 'Oktahedral', molecularGeometry: 'Oktahedral', hybridization: 'sp³d²', idealAngle: '90°', polarity: 'Nonpolar', description: '6 pasangan elektron ikatan tersusun simetris sempurna di sepanjang sumbu X, Y, dan Z dengan sudut 90°.', examples: ['SF₆', 'SeF₆'], bondAngles: [90] },
    '5-1': { electronGeometry: 'Oktahedral', molecularGeometry: 'Piramida Segiempat', hybridization: 'sp³d²', idealAngle: '< 90°', polarity: 'Polar', description: '1 pasangan elektron bebas menempati satu sisi oktahedron sehingga 5 ikatan membentuk piramida beralas persegi.', examples: ['BrF₅', 'IF₅', 'XeOF₄'], bondAngles: [84.8] },
    '4-2': { electronGeometry: 'Oktahedral', molecularGeometry: 'Segiempat Datar', hybridization: 'sp³d²', idealAngle: '90°', polarity: 'Nonpolar', description: '2 pasangan elektron bebas saling berhadapan (180°), menyisakan 4 ikatan pada satu bidang persegi.', examples: ['XeF₄', 'ICl₄⁻'], bondAngles: [90] },
  }

  const matched = table[key] ?? {
    electronGeometry: total <= 2 ? 'Linear' : total === 3 ? 'Segitiga Datar' : total === 4 ? 'Tetrahedral' : total === 5 ? 'Trigonal Bipiramida' : 'Oktahedral',
    molecularGeometry: bondingPairs === 0 ? 'Tanpa Ikatan' : bondingPairs === 1 ? 'Diatomik' : 'Geometri VSEPR',
    hybridization: total <= 2 ? 'sp' : total === 3 ? 'sp²' : total === 4 ? 'sp³' : total === 5 ? 'sp³d' : 'sp³d²',
    idealAngle: total <= 2 ? '180°' : total === 3 ? '120°' : total === 4 ? '109,5°' : '90°',
    polarity: lonePairs > 0 ? 'Polar' : 'Nonpolar',
    description: `Molekul dengan ${bondingPairs} pasangan ikatan dan ${lonePairs} pasangan elektron bebas (total ${total} domain elektron).`,
    examples: [],
    bondAngles: [],
  }

  return {
    notation: cleanNotation || notation,
    ...matched,
    atomPositions,
    lonePairPositions,
  }
}

// --- Worksheet Studio Generator ---

export interface WorksheetProblem {
  id: number
  reactants: Array<{ coef: number; formula: string }>
  products: Array<{ coef: number; formula: string }>
  type: Exclude<ReactionType, 'auto'>
  difficulty: 'mudah' | 'sedang' | 'sulit'
  balancedFormatted: string
}

const WORKSHEET_BANK: Array<{
  reactants: string
  products: string
  type: Exclude<ReactionType, 'auto'>
  difficulty: 'mudah' | 'sedang' | 'sulit'
}> = [
  { reactants: 'H2 + O2', products: 'H2O', type: 'sintesis', difficulty: 'mudah' },
  { reactants: 'Na + Cl2', products: 'NaCl', type: 'sintesis', difficulty: 'mudah' },
  { reactants: 'Mg + O2', products: 'MgO', type: 'sintesis', difficulty: 'mudah' },
  { reactants: 'Fe + O2', products: 'Fe2O3', type: 'sintesis', difficulty: 'sedang' },
  { reactants: 'N2 + H2', products: 'NH3', type: 'sintesis', difficulty: 'mudah' },
  { reactants: 'Al + O2', products: 'Al2O3', type: 'sintesis', difficulty: 'sedang' },
  { reactants: 'P4 + O2', products: 'P2O5', type: 'sintesis', difficulty: 'sulit' },
  { reactants: 'Fe + Cl2', products: 'FeCl3', type: 'sintesis', difficulty: 'sedang' },
  { reactants: 'Al + Br2', products: 'AlBr3', type: 'sintesis', difficulty: 'sedang' },
  { reactants: 'H2O2', products: 'H2O + O2', type: 'dekomposisi', difficulty: 'mudah' },
  { reactants: 'KClO3', products: 'KCl + O2', type: 'dekomposisi', difficulty: 'sedang' },
  { reactants: 'HgO', products: 'Hg + O2', type: 'dekomposisi', difficulty: 'mudah' },
  { reactants: 'CaCO3', products: 'CaO + CO2', type: 'dekomposisi', difficulty: 'mudah' },
  { reactants: 'NaN3', products: 'Na + N2', type: 'dekomposisi', difficulty: 'sedang' },
  { reactants: 'NH4NO3', products: 'N2O + H2O', type: 'dekomposisi', difficulty: 'sulit' },
  { reactants: 'Pb(NO3)2', products: 'PbO + NO2 + O2', type: 'dekomposisi', difficulty: 'sulit' },
  { reactants: 'Zn + HCl', products: 'ZnCl2 + H2', type: 'penggantian_tunggal', difficulty: 'mudah' },
  { reactants: 'Mg + HCl', products: 'MgCl2 + H2', type: 'penggantian_tunggal', difficulty: 'mudah' },
  { reactants: 'Al + HCl', products: 'AlCl3 + H2', type: 'penggantian_tunggal', difficulty: 'sedang' },
  { reactants: 'Fe + H2SO4', products: 'Fe2(SO4)3 + H2', type: 'penggantian_tunggal', difficulty: 'sulit' },
  { reactants: 'Na + H2O', products: 'NaOH + H2', type: 'penggantian_tunggal', difficulty: 'mudah' },
  { reactants: 'Cu + AgNO3', products: 'Cu(NO3)2 + Ag', type: 'penggantian_tunggal', difficulty: 'sedang' },
  { reactants: 'Al + Fe2O3', products: 'Al2O3 + Fe', type: 'penggantian_tunggal', difficulty: 'sedang' },
  { reactants: 'AgNO3 + NaCl', products: 'AgCl + NaNO3', type: 'penggantian_ganda', difficulty: 'mudah' },
  { reactants: 'BaCl2 + Na2SO4', products: 'BaSO4 + NaCl', type: 'penggantian_ganda', difficulty: 'mudah' },
  { reactants: 'Pb(NO3)2 + KI', products: 'PbI2 + KNO3', type: 'penggantian_ganda', difficulty: 'sedang' },
  { reactants: 'H2SO4 + NaOH', products: 'Na2SO4 + H2O', type: 'penggantian_ganda', difficulty: 'sedang' },
  { reactants: 'H3PO4 + Ca(OH)2', products: 'Ca3(PO4)2 + H2O', type: 'penggantian_ganda', difficulty: 'sulit' },
  { reactants: 'Al2(SO4)3 + Ca(OH)2', products: 'Al(OH)3 + CaSO4', type: 'penggantian_ganda', difficulty: 'sulit' },
  { reactants: 'FeCl3 + NaOH', products: 'Fe(OH)3 + NaCl', type: 'penggantian_ganda', difficulty: 'sedang' },
  { reactants: 'CH4 + O2', products: 'CO2 + H2O', type: 'pembakaran', difficulty: 'mudah' },
  { reactants: 'C3H8 + O2', products: 'CO2 + H2O', type: 'pembakaran', difficulty: 'sedang' },
  { reactants: 'C2H6 + O2', products: 'CO2 + H2O', type: 'pembakaran', difficulty: 'sulit' },
  { reactants: 'C4H10 + O2', products: 'CO2 + H2O', type: 'pembakaran', difficulty: 'sulit' },
  { reactants: 'C2H5OH + O2', products: 'CO2 + H2O', type: 'pembakaran', difficulty: 'sedang' },
]

export function generateWorksheetProblems(options: {
  count: number
  types: Array<Exclude<ReactionType, 'auto'>>
  difficulty: 'mudah' | 'sedang' | 'sulit'
  seed?: number
}): WorksheetProblem[] {
  const allowedTypes: Array<Exclude<ReactionType, 'auto'>> =
    options.types.length > 0 ? options.types : ['sintesis', 'dekomposisi']
  let pool = WORKSHEET_BANK.filter((item) => allowedTypes.includes(item.type))
  const diffPool = pool.filter((item) => item.difficulty === options.difficulty)
  if (diffPool.length >= Math.min(4, options.count)) {
    pool = [...diffPool, ...pool.filter((item) => item.difficulty !== options.difficulty)]
  }
  if (pool.length === 0) pool = WORKSHEET_BANK

  // Deterministic shuffle so SSR and client renders never diverge
  let s = options.seed ?? 2026
  const nextRand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }

  const shuffled = [...pool]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  const result: WorksheetProblem[] = []
  for (let i = 0; i < options.count; i++) {
    const template = shuffled[i % shuffled.length]
    const bal = balanceChemicalEquation(template.reactants, template.products)
    if (bal.success) {
      result.push({
        id: i + 1,
        reactants: bal.reactants,
        products: bal.products,
        type: template.type,
        difficulty: template.difficulty,
        balancedFormatted: bal.formattedEquation,
      })
    }
  }
  return result
}
