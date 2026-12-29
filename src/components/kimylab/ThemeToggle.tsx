'use client'

import { useEffect, useId, useSyncExternalStore } from 'react'

const key = 'kimylab-theme'
const changeEvent = 'kimylab-theme-change'
const defaultTheme = 'light'
let fallback: 'dark' | 'light' = defaultTheme

function readTheme() {
  try {
    const saved = localStorage.getItem(key)
    return saved === 'light' || saved === 'dark' ? saved : fallback
  } catch {
    return fallback
  }
}

function subscribe(update: () => void) {
  window.addEventListener(changeEvent, update)
  window.addEventListener('storage', update)
  return () => {
    window.removeEventListener(changeEvent, update)
    window.removeEventListener('storage', update)
  }
}

function Sun3DIcon({ uid }: { uid: string }) {
  const coreId = `${uid}-sun-core`
  const rayId = `${uid}-sun-ray`
  const shadowId = `${uid}-sun-shadow`

  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="kimy-theme-icon kimy-theme-icon-sun">
      <defs>
        <radialGradient id={coreId} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="28%" stopColor="#79e2ea" />
          <stop offset="68%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#4f46e5" />
        </radialGradient>
        <linearGradient
          id={rayId}
          gradientUnits="userSpaceOnUse"
          x1="4"
          y1="4"
          x2="28"
          y2="28"
        >
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="52%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
        <filter id={shadowId} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="1.3" stdDeviation="1" floodColor="#1e3a8a" floodOpacity="0.28" />
        </filter>
      </defs>

      <g filter={`url(#${shadowId})`}>
        {/* 8 sculpted 3D rounded rays */}
        <g stroke={`url(#${rayId})`} strokeWidth="2.5" strokeLinecap="round">
          <line x1="16" y1="3.3" x2="16" y2="6.3" />
          <line x1="16" y1="25.7" x2="16" y2="28.7" />
          <line x1="3.3" y1="16" x2="6.3" y2="16" />
          <line x1="25.7" y1="16" x2="28.7" y2="16" />
          <line x1="7" y1="7" x2="9.2" y2="9.2" />
          <line x1="22.8" y1="22.8" x2="25" y2="25" />
          <line x1="25" y1="7" x2="22.8" y2="9.2" />
          <line x1="9.2" y1="22.8" x2="7" y2="25" />
        </g>

        {/* Glossy specular accents on top rays */}
        <g stroke="#ffffff" strokeOpacity="0.72" strokeWidth="0.85" strokeLinecap="round">
          <line x1="15.5" y1="3.8" x2="15.5" y2="5.4" />
          <line x1="7.4" y1="7.4" x2="8.4" y2="8.4" />
          <line x1="24.6" y1="7.4" x2="23.6" y2="8.4" />
        </g>

        {/* 3D Sun sphere */}
        <circle cx="16" cy="16" r="6.4" fill={`url(#${coreId})`} />

        {/* Subtle bottom rim bounce light */}
        <path
          d="M12 19.4 A5.3 5.3 0 0 0 20.4 18.6"
          fill="none"
          stroke="#c7f2f6"
          strokeOpacity="0.6"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* Crisp glass specular dot */}
        <ellipse
          cx="13.6"
          cy="13.4"
          rx="2.2"
          ry="1.4"
          transform="rotate(-28 13.6 13.4)"
          fill="#ffffff"
          fillOpacity="0.9"
        />
      </g>
    </svg>
  )
}

function Moon3DIcon({ uid }: { uid: string }) {
  const bodyId = `${uid}-moon-body`
  const starId = `${uid}-moon-star`
  const shadowId = `${uid}-moon-shadow`

  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="kimy-theme-icon kimy-theme-icon-moon">
      <defs>
        <linearGradient id={bodyId} x1="15%" y1="8%" x2="88%" y2="92%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="38%" stopColor="#e0fbff" />
          <stop offset="74%" stopColor="#c4b5fd" />
          <stop offset="100%" stopColor="#8b7ef8" />
        </linearGradient>
        <linearGradient id={starId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#79e2ea" />
        </linearGradient>
        <filter id={shadowId} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.3" floodColor="#1e1b4b" floodOpacity="0.45" />
        </filter>
      </defs>

      <g filter={`url(#${shadowId})`}>
        {/* Plump 3D sculpted crescent moon */}
        <path
          d="M22.7 20.6A9.3 9.3 0 0 1 11.4 9.3a9.4 9.4 0 0 1 .9-4.1 9.6 9.6 0 1 0 14.5 14.5 9.4 9.4 0 0 1-4.1.9Z"
          fill={`url(#${bodyId})`}
        />

        {/* Glossy 3D specular highlight along outer rim */}
        <path
          d="M10.4 7.6a7.8 7.8 0 0 0-2.1 7.6 7.8 7.8 0 0 0 3.5 4.8"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.82"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Two cute 3D four-point stars */}
        <path
          d="M21.4 6.6 L22.2 8.7 L24.3 9.5 L22.2 10.3 L21.4 12.4 L20.6 10.3 L18.5 9.5 L20.6 8.7 Z"
          fill={`url(#${starId})`}
        />
        <path
          d="M25.6 12.4 L26.1 13.7 L27.4 14.2 L26.1 14.7 L25.6 16 L25.1 14.7 L23.8 14.2 L25.1 13.7 Z"
          fill="#ffffff"
          fillOpacity="0.92"
        />
      </g>
    </svg>
  )
}

export default function ThemeToggle() {
  const uid = useId()
  const theme = useSyncExternalStore(subscribe, readTheme, () => defaultTheme)
  const isDark = theme === 'dark'

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <button
      className={`kimy-theme-switch ${isDark ? 'is-dark' : 'is-light'}`}
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Mode gelap aktif, beralih ke mode terang' : 'Mode terang aktif, beralih ke mode gelap'}
      title={isDark ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
      onClick={() => {
        fallback = readTheme() === 'dark' ? 'light' : 'dark'
        try {
          localStorage.setItem(key, fallback)
        } catch {
          /* Keep the theme for this tab. */
        }
        window.dispatchEvent(new Event(changeEvent))
      }}
    >
      {/* Subtle glass track sheen */}
      <span className="kimy-theme-track-sheen" aria-hidden="true" />

      {/* Quiet recessed track cues (sun on left, moon + twinkle on right) */}
      <span className="kimy-theme-track-cues" aria-hidden="true">
        <svg viewBox="0 0 20 20" className="kimy-theme-cue-sun">
          <circle cx="10" cy="10" r="3.4" fill="currentColor" />
          <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <line x1="10" y1="2.4" x2="10" y2="4.4" />
            <line x1="10" y1="15.6" x2="10" y2="17.6" />
            <line x1="2.4" y1="10" x2="4.4" y2="10" />
            <line x1="15.6" y1="10" x2="17.6" y2="10" />
            <line x1="4.7" y1="4.7" x2="6.1" y2="6.1" />
            <line x1="13.9" y1="13.9" x2="15.3" y2="15.3" />
            <line x1="15.3" y1="4.7" x2="13.9" y2="6.1" />
            <line x1="6.1" y1="13.9" x2="4.7" y2="15.3" />
          </g>
        </svg>
        <svg viewBox="0 0 20 20" className="kimy-theme-cue-moon">
          <path
            d="M14.3 13a5.8 5.8 0 0 1-7.1-7.1 5.9 5.9 0 0 1 .5-2.4 6 6 0 1 0 9 9 5.9 5.9 0 0 1-2.4.5Z"
            fill="currentColor"
          />
          <circle cx="14.2" cy="5.5" r="0.95" fill="currentColor" />
        </svg>
      </span>

      {/* Sliding 3D liquid-glass orb thumb */}
      <span className="kimy-theme-thumb" aria-hidden="true">
        <span className="kimy-theme-thumb-specular" />
        <Sun3DIcon uid={uid} />
        <Moon3DIcon uid={uid} />
      </span>
    </button>
  )
}
