'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { Moon, Sun } from 'lucide-react'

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

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => defaultTheme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <button
      className="theme-toggle"
      type="button"
      role="switch"
      aria-checked={theme === 'light'}
      aria-label="Mode terang"
      title={theme === 'dark' ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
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
      {theme === 'dark' ? (
        <Moon size={15} aria-hidden="true" />
      ) : (
        <Sun size={16} aria-hidden="true" />
      )}
      <span>{theme === 'dark' ? 'Gelap' : 'Terang'}</span>
    </button>
  )
}
