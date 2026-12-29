'use client'

const SOUND_STORAGE_KEY = 'kimylab_sound_enabled'
const SOUND_EVENT = 'kimylab-sound-change'

let sharedCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  try {
    const activation = (
      navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }
    ).userActivation
    if (activation && !activation.hasBeenActive) return null

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    if (!sharedCtx) {
      sharedCtx = new AudioCtx()
    }
    if (sharedCtx.state === 'suspended') {
      void sharedCtx.resume().catch(() => {})
      return null
    }
    return sharedCtx
  } catch {
    return null
  }
}

export function isSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const raw = window.localStorage.getItem(SOUND_STORAGE_KEY)
    return raw === null ? true : raw === '1'
  } catch {
    return true
  }
}

export function setSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? '1' : '0')
    window.dispatchEvent(new Event(SOUND_EVENT))
  } catch {
    // ignore storage errors
  }
}

export function subscribeSoundChange(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener(SOUND_EVENT, listener)
  window.addEventListener('storage', listener)
  return () => {
    window.removeEventListener(SOUND_EVENT, listener)
    window.removeEventListener('storage', listener)
  }
}

function playTone(options: {
  freqStart: number
  freqEnd?: number
  duration: number
  delay?: number
  type?: OscillatorType
  volume?: number
}) {
  if (!isSoundEnabled()) return
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime + (options.delay ?? 0)
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = options.type ?? 'sine'
  osc.frequency.setValueAtTime(options.freqStart, now)
  if (options.freqEnd && options.freqEnd !== options.freqStart) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, options.freqEnd),
      now + options.duration,
    )
  }

  const peak = options.volume ?? 0.11
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + options.duration)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  osc.stop(now + options.duration + 0.02)
}

/** Cute bubbly tactile pop when pressing buttons or cards */
export function playPop(pitchRatio = 1): void {
  playTone({
    freqStart: 420 * pitchRatio,
    freqEnd: 690 * pitchRatio,
    duration: 0.085,
    type: 'sine',
    volume: 0.11,
  })
}

/** Soft crisp tick when switching tabs or filters */
export function playTabSwitch(): void {
  playTone({
    freqStart: 560,
    freqEnd: 480,
    duration: 0.06,
    type: 'triangle',
    volume: 0.08,
  })
}

/** Musical pentatonic marimba pop mapped to periodic table column (1..18) */
const PENTATONIC_HZ = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0, // A5
  1046.5, // C6
  1174.66, // D6
  1318.51, // E6
]

export function playElementNote(columnIndex: number): void {
  const note = PENTATONIC_HZ[Math.abs(columnIndex - 1) % PENTATONIC_HZ.length]
  playTone({
    freqStart: note,
    freqEnd: note * 1.015,
    duration: 0.14,
    type: 'sine',
    volume: 0.1,
  })
  playTone({
    freqStart: note * 2,
    duration: 0.07,
    delay: 0.015,
    type: 'triangle',
    volume: 0.035,
  })
}

/** Cheerful ascending bubbly launch chime when opening a studio */
export function playLaunchChime(): void {
  playTone({ freqStart: 523.25, freqEnd: 587.33, duration: 0.12, delay: 0, type: 'sine', volume: 0.12 })
  playTone({ freqStart: 659.25, freqEnd: 783.99, duration: 0.14, delay: 0.075, type: 'sine', volume: 0.12 })
  playTone({ freqStart: 1046.5, duration: 0.24, delay: 0.15, type: 'triangle', volume: 0.11 })
}

/** Magical KimyLab reveal sparkle when transition splash opens */
export function playTransitionReveal(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((hz, idx) => {
    playTone({
      freqStart: hz,
      duration: 0.19,
      delay: idx * 0.065,
      type: idx === notes.length - 1 ? 'triangle' : 'sine',
      volume: 0.09,
    })
  })
}

/** Playful chemistry flask bubble sound */
export function playBubble(): void {
  playTone({ freqStart: 280, freqEnd: 740, duration: 0.11, delay: 0, type: 'sine', volume: 0.11 })
  playTone({ freqStart: 390, freqEnd: 920, duration: 0.09, delay: 0.07, type: 'sine', volume: 0.08 })
}

/** Cute Erlenmeyer flask glug-glug & liquid splash sound when spilling across screen */
export function playFlaskSpill(): void {
  if (!isSoundEnabled()) return
  const ctx = getAudioContext()
  if (!ctx) return

  // 1. Playful rising glug-glug bubbles as flask tilts
  playTone({ freqStart: 240, freqEnd: 560, duration: 0.1, delay: 0.02, type: 'sine', volume: 0.11 })
  playTone({ freqStart: 310, freqEnd: 720, duration: 0.11, delay: 0.14, type: 'sine', volume: 0.11 })
  playTone({ freqStart: 390, freqEnd: 940, duration: 0.12, delay: 0.25, type: 'sine', volume: 0.1 })

  // 2. Soft bubbly liquid splash swoosh using bandpass-filtered noise
  try {
    const sampleRate = ctx.sampleRate
    const length = Math.floor(sampleRate * 0.42)
    const buffer = ctx.createBuffer(1, length, sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.16))
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.setValueAtTime(1.8, ctx.currentTime + 0.28)
    filter.frequency.setValueAtTime(520, ctx.currentTime + 0.28)
    filter.frequency.exponentialRampToValueAtTime(1950, ctx.currentTime + 0.56)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + 0.26)
    gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 0.34)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.68)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    noise.start(ctx.currentTime + 0.26)
  } catch {
    // ignore Web Audio noise fallback errors
  }

  // 3. Cheerful sparkling splash chime
  playTone({ freqStart: 659.25, duration: 0.16, delay: 0.36, type: 'triangle', volume: 0.09 })
  playTone({ freqStart: 783.99, duration: 0.18, delay: 0.43, type: 'triangle', volume: 0.09 })
  playTone({ freqStart: 1046.5, duration: 0.26, delay: 0.5, type: 'sine', volume: 0.1 })
}

/** Happy bright chord for balanced equations & correct answers */
export function playSuccess(): void {
  playTone({ freqStart: 523.25, duration: 0.22, delay: 0, type: 'triangle', volume: 0.1 })
  playTone({ freqStart: 659.25, duration: 0.22, delay: 0.06, type: 'triangle', volume: 0.1 })
  playTone({ freqStart: 783.99, duration: 0.28, delay: 0.12, type: 'sine', volume: 0.11 })
}

/** Soft descending pop when closing modals */
export function playClose(): void {
  playTone({ freqStart: 540, freqEnd: 330, duration: 0.08, type: 'sine', volume: 0.075 })
}
