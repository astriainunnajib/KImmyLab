'use client'

import * as THREE from 'three'

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (ctx) {
    draw(ctx, width, height)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = maxAnisotropy
  tex.needsUpdate = true
  return tex
}

/**
 * KimyLab Architectural Wall Texture (NO plain white walls!)
 * Supports rich Lavender-Lilac and KimyLab Cyan-Sky finishes with wainscoting,
 * vertical acoustic paneling seams, and subtle architectural top/bottom AO shading.
 */
export function createKimyLabWallTexture(
  variant: 'lavender' | 'cyan',
  maxAnisotropy: number,
): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h)
      if (variant === 'lavender') {
        grad.addColorStop(0, '#9e92dc')
        grad.addColorStop(0.14, '#c2b7f0')
        grad.addColorStop(0.58, '#cfc6f5')
        grad.addColorStop(0.68, '#b5a8e8')
        grad.addColorStop(1, '#988ad4')
      } else {
        grad.addColorStop(0, '#6dbde8')
        grad.addColorStop(0.14, '#95d4f4')
        grad.addColorStop(0.58, '#b4e2f9')
        grad.addColorStop(0.68, '#8cc8ea')
        grad.addColorStop(1, '#68afd9')
      }
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)

      // Subtle architectural micro-plaster grain for tactile realism
      for (let i = 0; i < 900; i++) {
        const x = (i * 173) % w
        const y = (i * 97) % h
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(30,41,59,0.04)'
        ctx.fillRect(x, y, 3, 3)
      }

      // Vertical architectural wall panel seams
      ctx.strokeStyle =
        variant === 'lavender' ? 'rgba(99, 102, 241, 0.16)' : 'rgba(2, 132, 199, 0.18)'
      ctx.lineWidth = 2
      for (let x = 64; x < w; x += 64) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
        ctx.stroke()
      }

      // Lower wainscoting dado rail band (classic realistic lab architecture)
      const railY = Math.round(h * 0.67)
      ctx.fillStyle = variant === 'lavender' ? '#7c6fd1' : '#0284c7'
      ctx.fillRect(0, railY - 5, w, 9)
      ctx.fillStyle = 'rgba(255,255,255,0.45)'
      ctx.fillRect(0, railY - 6, w, 2)

      // Subtle recessed wainscoting frames below the rail
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'
      ctx.lineWidth = 2
      for (let x = 14; x < w - 20; x += 128) {
        ctx.strokeRect(x, railY + 18, 100, h - railY - 40)
      }

      // Dark baseboard trim at very bottom
      ctx.fillStyle = '#312e81'
      ctx.fillRect(0, h - 18, w, 18)
    },
    maxAnisotropy,
  )
}

/** Realistic dark charcoal-indigo phenolic epoxy resin chemistry countertop texture */
export function createEpoxyCounterTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const tex = makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#1d273b'
      ctx.fillRect(0, 0, w, h)

      // Fine lab-grade phenolic mineral flecks (slate, cyan & violet micro-speckles)
      for (let i = 0; i < 2400; i++) {
        const x = (i * 197 + (i % 7) * 13) % w
        const y = (i * 131 + (i % 5) * 19) % h
        const mod = i % 9
        if (mod === 0) ctx.fillStyle = 'rgba(125, 211, 252, 0.12)'
        else if (mod === 1) ctx.fillStyle = 'rgba(196, 181, 253, 0.11)'
        else if (mod < 5) ctx.fillStyle = 'rgba(255, 255, 255, 0.055)'
        else ctx.fillStyle = 'rgba(2, 6, 23, 0.18)'
        ctx.fillRect(x, y, 2, 2)
      }

      // Subtle bevel edge border
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)'
      ctx.lineWidth = 3
      ctx.strokeRect(2, 2, w - 4, h - 4)
    },
    maxAnisotropy,
  )
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 2)
  return tex
}

/** Natural warm oak wood grain texture for test-tube rack & wooden clamp */
export function createWoodGrainTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const tex = makeCanvasTexture(
    512,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#b9824a'
      ctx.fillRect(0, 0, w, h)

      for (let y = 0; y < h; y += 3) {
        const wave = Math.sin(y * 0.08) * 12
        ctx.strokeStyle =
          y % 9 === 0 ? 'rgba(104, 62, 24, 0.24)' : 'rgba(255, 232, 198, 0.12)'
        ctx.lineWidth = y % 6 === 0 ? 2 : 1
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.bezierCurveTo(w * 0.33, y + wave * 0.3, w * 0.66, y - wave * 0.3, w, y)
        ctx.stroke()
      }
    },
    maxAnisotropy,
  )
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  return tex
}

/** Soft radial dark contact shadow texture for physically grounded 3D objects */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60)
    grad.addColorStop(0, 'rgba(9, 13, 28, 0.62)')
    grad.addColorStop(0.55, 'rgba(9, 13, 28, 0.28)')
    grad.addColorStop(1, 'rgba(9, 13, 28, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 128, 128)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

/** Cool lavender-cyan porcelain terrazzo lab floor tiles */
export function createFloorTileTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const tex = makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#bccde6'
      ctx.fillRect(0, 0, w, h)

      // Subtle alternating tile value for architectural realism
      ctx.fillStyle = '#c5d4ec'
      ctx.fillRect(0, 0, w / 2, h / 2)
      ctx.fillRect(w / 2, h / 2, w / 2, h / 2)

      // Terrazzo mineral flecks
      for (let i = 0; i < 650; i++) {
        const x = (i * 97) % w
        const y = (i * 53) % h
        ctx.fillStyle =
          i % 3 === 0
            ? 'rgba(99, 102, 241, 0.08)'
            : i % 3 === 1
              ? 'rgba(14, 165, 233, 0.08)'
              : 'rgba(255, 255, 255, 0.28)'
        ctx.fillRect(x, y, 4, 4)
      }

      // Crisp slate-lavender grout lines
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.34)'
      ctx.lineWidth = 4
      ctx.strokeRect(2, 2, w - 4, h - 4)
      ctx.beginPath()
      ctx.moveTo(w / 2, 0)
      ctx.lineTo(w / 2, h)
      ctx.moveTo(0, h / 2)
      ctx.lineTo(w, h / 2)
      ctx.stroke()
    },
    maxAnisotropy,
  )
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(8, 8)
  return tex
}

/** Cool lavender-mist acoustic ceiling tile grid */
export function createCeilingTileTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const tex = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#cfd4ee'
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.28)'
      ctx.lineWidth = 5
      ctx.strokeRect(2.5, 2.5, w - 5, h - 5)
    },
    maxAnisotropy,
  )
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(10, 10)
  return tex
}

/** Framed Wall Poster: Tabel Kelarutan & Warna Larutan Ion (Bahasa Indonesia) */
export function createSolubilityPosterTexture(maxAnisotropy: number): THREE.CanvasTexture {
  return makeCanvasTexture(
    1024,
    700,
    (ctx, w, h) => {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, w, h)

      // Top cyan-indigo KimyLab header band
      const grad = ctx.createLinearGradient(0, 0, w, 0)
      grad.addColorStop(0, '#0284c7')
      grad.addColorStop(1, '#6366f1')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, 62)

      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 26px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('TABEL KELARUTAN & WARNA LARUTAN ION ANORGANIK', w / 2, 40)

      const cations = ['H⁺', 'K⁺', 'Na⁺', 'NH₄⁺', 'Ca²⁺', 'Ba²⁺', 'Fe²⁺', 'Fe³⁺', 'Cu²⁺', 'Ag⁺', 'Pb²⁺']
      const anions = ['OH⁻', 'Cl⁻', 'SCN⁻', 'NO₃⁻', 'SO₄²⁻', 'PO₄³⁻', 'CO₃²⁻', 'CrO₄²⁻', 'S²⁻']

      const startX = 112
      const startY = 104
      const cellW = (w - startX - 28) / cations.length
      const cellH = (h - startY - 76) / anions.length

      // Column headers
      ctx.font = 'bold 18px sans-serif'
      cations.forEach((c, ci) => {
        const x = startX + ci * cellW
        ctx.fillStyle = '#e0f2fe'
        ctx.fillRect(x + 2, 70, cellW - 4, 28)
        ctx.fillStyle = '#0f172a'
        ctx.textAlign = 'center'
        ctx.fillText(c, x + cellW / 2, 90)
      })

      const specialColors: Record<string, { bg: string; fg: string; text: string }> = {
        'OH⁻-Fe³⁺': { bg: '#9a3412', fg: '#ffffff', text: 'Fe(OH)₃↓' },
        'OH⁻-Fe²⁺': { bg: '#86efac', fg: '#14532d', text: 'Fe(OH)₂↓' },
        'OH⁻-Cu²⁺': { bg: '#38bdf8', fg: '#0c4a6e', text: 'Cu(OH)₂↓' },
        'Cl⁻-Ag⁺': { bg: '#f1f5f9', fg: '#0f172a', text: 'AgCl↓' },
        'Cl⁻-Fe³⁺': { bg: '#fde68a', fg: '#78350f', text: 'FeCl₃' },
        'SCN⁻-Fe³⁺': { bg: '#b91c1c', fg: '#ffffff', text: 'FeSCN²⁺' },
        'SCN⁻-Ag⁺': { bg: '#e2e8f0', fg: '#0f172a', text: 'AgSCN↓' },
        'PO₄³⁻-Fe³⁺': { bg: '#fef3c7', fg: '#78350f', text: 'FePO₄↓' },
        'CrO₄²⁻-Ag⁺': { bg: '#dc2626', fg: '#ffffff', text: 'Ag₂CrO₄↓' },
        'CrO₄²⁻-Pb²⁺': { bg: '#facc15', fg: '#713f12', text: 'PbCrO₄↓' },
        'CrO₄²⁻-K⁺': { bg: '#fef08a', fg: '#713f12', text: 'K₂CrO₄' },
        'SO₄²⁻-Cu²⁺': { bg: '#7dd3fc', fg: '#0c4a6e', text: 'CuSO₄' },
        'SO₄²⁻-Ba²⁺': { bg: '#f1f5f9', fg: '#334155', text: 'BaSO₄↓' },
        'S²⁻-Fe²⁺': { bg: '#1e293b', fg: '#ffffff', text: 'FeS↓' },
        'S²⁻-Cu²⁺': { bg: '#0f172a', fg: '#ffffff', text: 'CuS↓' },
        'S²⁻-Ag⁺': { bg: '#1e293b', fg: '#ffffff', text: 'Ag₂S↓' },
        'S²⁻-Pb²⁺': { bg: '#0f172a', fg: '#ffffff', text: 'PbS↓' },
      }

      anions.forEach((a, ri) => {
        const y = startY + ri * cellH
        ctx.fillStyle = '#ede9fe'
        ctx.fillRect(18, y + 2, 86, cellH - 4)
        ctx.fillStyle = '#312e81'
        ctx.font = 'bold 17px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(a, 61, y + cellH / 2 + 6)

        cations.forEach((c, ci) => {
          const x = startX + ci * cellW
          const key = `${a}-${c}`
          const spec = specialColors[key]

          if (spec) {
            ctx.fillStyle = spec.bg
            ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4)
            ctx.fillStyle = spec.fg
            ctx.font = 'bold 12px monospace'
            ctx.fillText(spec.text, x + cellW / 2, y + cellH / 2 + 4)
          } else {
            const isInsoluble =
              (a === 'OH⁻' || a === 'PO₄³⁻' || a === 'CO₃²⁻' || a === 'S²⁻') && ci >= 4
            ctx.fillStyle = isInsoluble ? '#f8fafc' : '#f0f9ff'
            ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4)
            ctx.fillStyle = isInsoluble ? '#64748b' : '#0369a1'
            ctx.font = '12px sans-serif'
            ctx.fillText(isInsoluble ? 'T↓' : 'L', x + cellW / 2, y + cellH / 2 + 4)
          }
          ctx.strokeStyle = '#cbd5e1'
          ctx.lineWidth = 1
          ctx.strokeRect(x + 2, y + 2, cellW - 4, cellH - 4)
        })
      })

      // Footer legend
      ctx.fillStyle = '#f8fafc'
      ctx.fillRect(18, h - 56, w - 36, 40)
      ctx.fillStyle = '#334155'
      ctx.font = 'bold 15px sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(
        'Kunci Praktikum XI:  FeSCN²⁺ = Merah Darah  |  AgSCN↓ & AgCl↓ = Endapan Putih  |  Fe(OH)₃↓ = Cokelat Kemerahan  |  L = Larut, T↓ = Mengendap',
        32,
        h - 31,
      )
    },
    maxAnisotropy,
  )
}

/** Framed Wall Poster: Tabel Periodik Unsur (KimyLab Indonesian Edition) */
export function createPeriodicPosterTexture(maxAnisotropy: number): THREE.CanvasTexture {
  return makeCanvasTexture(
    1024,
    640,
    (ctx, w, h) => {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, w, h)

      const headerGrad = ctx.createLinearGradient(0, 0, w, 0)
      headerGrad.addColorStop(0, '#312e81')
      headerGrad.addColorStop(1, '#0284c7')
      ctx.fillStyle = headerGrad
      ctx.fillRect(0, 0, w, 58)
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 26px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('SISTEM PERIODIK UNSUR KIMIA · KIMYLAB', w / 2, 38)

      const cellW = 50
      const cellH = 48
      const startX = 62
      const startY = 84

      const blockColor = (col: number, row: number) => {
        if (row === 0 && col === 0) return '#bae6fd'
        if (col <= 1) return '#fecdd3'
        if (col >= 12) return '#ddd6fe'
        return '#fef08a'
      }

      const symbols: Record<string, string> = {
        '0-0': 'H',
        '0-17': 'He',
        '1-0': 'Li',
        '1-1': 'Be',
        '1-12': 'B',
        '1-13': 'C',
        '1-14': 'N',
        '1-15': 'O',
        '1-16': 'F',
        '1-17': 'Ne',
        '2-0': 'Na',
        '2-1': 'Mg',
        '2-12': 'Al',
        '2-13': 'Si',
        '2-14': 'P',
        '2-15': 'S',
        '2-16': 'Cl',
        '2-17': 'Ar',
        '3-0': 'K',
        '3-1': 'Ca',
        '3-7': 'Fe',
        '3-10': 'Cu',
        '3-11': 'Zn',
        '3-16': 'Br',
        '4-10': 'Ag',
        '4-16': 'I',
        '5-10': 'Au',
        '5-11': 'Hg',
        '5-13': 'Pb',
      }

      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 18; c++) {
          if (r === 0 && c > 0 && c < 17) continue
          if ((r === 1 || r === 2) && c > 1 && c < 12) continue
          const x = startX + c * cellW
          const y = startY + r * cellH
          const key = `${r}-${c}`
          const isHighlight = key === '3-7' || key === '4-10' || key === '2-15' || key === '2-14'

          ctx.fillStyle = isHighlight ? '#0ea5e9' : blockColor(c, r)
          ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4)
          ctx.strokeStyle = isHighlight ? '#0369a1' : '#cbd5e1'
          ctx.lineWidth = isHighlight ? 2.5 : 1
          ctx.strokeRect(x + 2, y + 2, cellW - 4, cellH - 4)

          ctx.fillStyle = isHighlight ? '#ffffff' : '#0f172a'
          ctx.font = 'bold 16px sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText(symbols[key] ?? '•', x + cellW / 2, y + 31)
        }
      }

      // Lanthanide & Actinide rows
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 14; c++) {
          const x = startX + (c + 3) * cellW
          const y = startY + 365 + r * cellH
          ctx.fillStyle = r === 0 ? '#a7f3d0' : '#fbcfe8'
          ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4)
          ctx.strokeStyle = '#cbd5e1'
          ctx.strokeRect(x + 2, y + 2, cellW - 4, cellH - 4)
        }
      }

      // Legend bottom
      ctx.fillStyle = '#0f172a'
      ctx.font = 'bold 15px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(
        'Unsur Kunci Praktikum Kesetimbangan:  Fe (26) · S (16) · P (15) · Ag (47) · K (19) · Cl (17) · N (7)',
        w / 2,
        h - 24,
      )
    },
    maxAnisotropy,
  )
}

/** Framed Wall Poster: Keselamatan Kerja & 4 APD (Exact PDF 1) */
export function createSafetyPosterTexture(maxAnisotropy: number): THREE.CanvasTexture {
  return makeCanvasTexture(
    640,
    820,
    (ctx, w, h) => {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, w, h)

      ctx.fillStyle = '#dc2626'
      ctx.fillRect(0, 0, w, 92)
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 30px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('KESELAMATAN KERJA', w / 2, 42)
      ctx.font = 'bold 20px sans-serif'
      ctx.fillText('LABORATORIUM KIMIA · KIMYLAB', w / 2, 74)

      const rules = [
        '1. Gunakan Jas Laboratorium (Labjas) selama praktikum.',
        '2. Pakai Sarung Tangan pelindung bahan kimia & panas.',
        '3. Kenakan Masker saat menangani uap NH₃ 1 M.',
        '4. Gunakan Sepatu tertutup pelindung kaki.',
        '5. Kenali simbol Korosif, Iritasi (Xi), & Berbahaya (Xn).',
        '6. Panaskan tabung tidak sampai mendidih.',
        '7. Bandingkan warna larutan dengan tabung pembanding.',
        '8. Cuci bersih peralatan kaca setelah praktikum selesai.',
      ]

      rules.forEach((rule, idx) => {
        const y = 148 + idx * 78
        ctx.fillStyle = idx < 4 ? '#0284c7' : '#dc2626'
        ctx.beginPath()
        ctx.arc(54, y - 6, 18, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#ffffff'
        ctx.font = 'bold 18px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(String(idx + 1), 54, y)

        ctx.fillStyle = '#0f172a'
        ctx.font = 'bold 20px sans-serif'
        ctx.textAlign = 'left'
        ctx.fillText(rule.slice(3), 86, y)
      })

      ctx.fillStyle = '#f1f5f9'
      ctx.fillRect(24, h - 58, w - 48, 38)
      ctx.fillStyle = '#334155'
      ctx.font = 'bold 15px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺  (ΔH < 0 · Kelas XI SMA)', w / 2, h - 34)
    },
    maxAnisotropy,
  )
}

/** Acrylic KimyLab Wall Sign Plaque */
export function createKimyLabPlaqueTexture(maxAnisotropy: number): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    220,
    (ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, w, h)
      bg.addColorStop(0, '#f5f3ff')
      bg.addColorStop(1, '#e0f2fe')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      // Subtle cyan-indigo border
      ctx.strokeStyle = '#6366f1'
      ctx.lineWidth = 8
      ctx.strokeRect(8, 8, w - 16, h - 16)

      // Cute flask badge icon on left
      const grad = ctx.createLinearGradient(34, 34, 150, 186)
      grad.addColorStop(0, '#0ea5e9')
      grad.addColorStop(1, '#6366f1')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.roundRect(36, 42, 118, 136, 24)
      ctx.fill()

      // Stylized flask silhouette inside icon
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.moveTo(82, 66)
      ctx.lineTo(108, 66)
      ctx.lineTo(108, 94)
      ctx.lineTo(134, 150)
      ctx.quadraticCurveTo(138, 160, 126, 160)
      ctx.lineTo(64, 160)
      ctx.quadraticCurveTo(52, 160, 56, 150)
      ctx.lineTo(82, 94)
      ctx.closePath()
      ctx.fill()

      ctx.fillStyle = '#38bdf8'
      ctx.beginPath()
      ctx.moveTo(70, 128)
      ctx.lineTo(120, 128)
      ctx.lineTo(130, 154)
      ctx.lineTo(60, 154)
      ctx.closePath()
      ctx.fill()

      // KimyLab text
      ctx.textAlign = 'left'
      ctx.fillStyle = '#1e1b4b'
      ctx.font = '900 58px sans-serif'
      ctx.fillText('Kimy', 174, 118)
      ctx.fillStyle = '#0284c7'
      ctx.fillText('Lab', 324, 118)

      ctx.fillStyle = '#4338ca'
      ctx.font = 'bold 21px sans-serif'
      ctx.fillText('STUDIO KESETIMBANGAN XI', 176, 158)
    },
    maxAnisotropy,
  )
}

/** Reagent Bottle Label Texture */
export function createBottleLabelTexture(
  formula: string,
  subtitle: string,
  accentColor: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  return makeCanvasTexture(
    256,
    160,
    (ctx, w, h) => {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = accentColor
      ctx.fillRect(0, 0, w, 26)
      ctx.fillRect(0, h - 14, w, 14)

      ctx.fillStyle = '#0f172a'
      ctx.font = 'bold 44px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(formula, w / 2, 88)

      ctx.fillStyle = '#334155'
      ctx.font = 'bold 22px sans-serif'
      ctx.fillText(subtitle, w / 2, 126)
    },
    maxAnisotropy,
  )
}

/** Laptop Screen Equilibrium Curve Texture */
export function createLaptopScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    320,
    (ctx, w, h) => {
      ctx.fillStyle = '#0b1222'
      ctx.fillRect(0, 0, w, h)

      // Subtle grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)'
      ctx.lineWidth = 1
      for (let x = 40; x < w; x += 48) {
        ctx.beginPath()
        ctx.moveTo(x, 30)
        ctx.lineTo(x, h - 30)
        ctx.stroke()
      }
      for (let y = 40; y < h; y += 44) {
        ctx.beginPath()
        ctx.moveTo(30, y)
        ctx.lineTo(w - 20, y)
        ctx.stroke()
      }

      ctx.fillStyle = '#7dd3fc'
      ctx.font = 'bold 16px monospace'
      ctx.fillText('KimyLab Live · [FeSCN²⁺] vs Waktu (Kc ≈ 113)', 26, 28)

      // Orange/Red product formation curve
      ctx.strokeStyle = '#fb7185'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(46, 260)
      ctx.bezierCurveTo(130, 120, 250, 96, 470, 92)
      ctx.stroke()

      // Cyan reactant equilibrium curve
      ctx.strokeStyle = '#38bdf8'
      ctx.lineWidth = 3.5
      ctx.beginPath()
      ctx.moveTo(46, 110)
      ctx.bezierCurveTo(140, 210, 260, 212, 470, 214)
      ctx.stroke()

      ctx.fillStyle = '#fda4af'
      ctx.font = 'bold 14px monospace'
      ctx.fillText('[FeSCN²⁺] setimbang', 310, 80)
      ctx.fillStyle = '#7dd3fc'
      ctx.fillText('[Fe³⁺], [SCN⁻]', 335, 242)
    },
    maxAnisotropy,
  )
}

/** Digital LCD Display Texture (Balance or pH meter) */
export function createLcdTexture(
  valueText: string,
  color: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  return makeCanvasTexture(
    256,
    96,
    (ctx, w, h) => {
      ctx.fillStyle = '#091118'
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = '#1e293b'
      ctx.lineWidth = 4
      ctx.strokeRect(2, 2, w - 4, h - 4)
      ctx.fillStyle = color
      ctx.font = 'bold 42px monospace'
      ctx.textAlign = 'center'
      ctx.fillText(valueText, w / 2, 62)
    },
    maxAnisotropy,
  )
}

/** Architectural City Skyline Outside Window (Day vs Night) */
export function createCityWindowTexture(
  nightMode: boolean,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  return makeCanvasTexture(
    768,
    512,
    (ctx, w, h) => {
      const sky = ctx.createLinearGradient(0, 0, 0, h)
      if (nightMode) {
        sky.addColorStop(0, '#070b24')
        sky.addColorStop(0.6, '#141b48')
        sky.addColorStop(1, '#222b58')
      } else {
        sky.addColorStop(0, '#7dd3fc')
        sky.addColorStop(0.55, '#bae6fd')
        sky.addColorStop(1, '#e0e7ff')
      }
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, w, h)

      // Stars at night
      if (nightMode) {
        ctx.fillStyle = 'rgba(255,255,255,0.82)'
        for (let i = 0; i < 65; i++) {
          const sx = (i * 137) % w
          const sy = (i * 43) % (h * 0.55)
          ctx.fillRect(sx, sy, 2, 2)
        }
      }

      // Layered city buildings
      const buildings = [
        { x: 24, bw: 92, bh: 260, depth: 0 },
        { x: 132, bw: 112, bh: 370, depth: 1 },
        { x: 260, bw: 98, bh: 295, depth: 0 },
        { x: 372, bw: 126, bh: 410, depth: 1 },
        { x: 514, bw: 104, bh: 320, depth: 0 },
        { x: 632, bw: 110, bh: 350, depth: 1 },
      ]

      buildings.forEach((b, bi) => {
        const y = h - b.bh
        ctx.fillStyle = nightMode
          ? b.depth === 1
            ? '#0c1530'
            : '#18244c'
          : b.depth === 1
            ? '#6482ad'
            : '#8ba5c9'
        ctx.fillRect(b.x, y, b.bw, b.bh)

        // Windows on buildings
        const cols = 4
        const rows = Math.floor(b.bh / 28)
        const padX = 12
        const winW = (b.bw - padX * 2 - (cols - 1) * 8) / cols
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const hash = (bi * 31 + r * 17 + c * 13) % 7
            if (nightMode) {
              if (hash === 0 || hash === 3) {
                ctx.fillStyle = hash === 0 ? '#fde047' : '#fef08a'
              } else {
                ctx.fillStyle = 'rgba(30, 41, 59, 0.5)'
              }
            } else {
              ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'
            }
            ctx.fillRect(b.x + padX + c * (winW + 8), y + 16 + r * 26, winW, 14)
          }
        }
      })
    },
    maxAnisotropy,
  )
}

/** Graduated Beaker Scale Texture (crisp bright markings visible against dark epoxy & liquid) */
export function createBeakerScaleTexture(
  maxMl: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const tex = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h)
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.88)'
      ctx.fillStyle = 'rgba(241, 245, 249, 0.94)'
      ctx.lineWidth = 3.5
      ctx.font = 'bold 21px monospace'
      ctx.textAlign = 'left'

      ctx.fillText(`${maxMl} mL`, 120, 42)
      const steps = 5
      for (let i = 1; i <= steps; i++) {
        const y = h - 24 - (i / steps) * (h - 70)
        const val = Math.round((maxMl / steps) * i)
        ctx.beginPath()
        ctx.moveTo(84, y)
        ctx.lineTo(126, y)
        ctx.stroke()
        ctx.fillText(String(val), 134, y + 6)
      }
    },
    maxAnisotropy,
  )
  return tex
}
