'use client'

import Link from 'next/link'

export default function DashboardError({ reset }: { reset: () => void }) {
  return (
    <main className="wrap py-16">
      <h1 className="text-3xl font-bold">Dashboard belum bisa dibuka</h1>
      <p className="mt-3 text-[var(--muted)]">
        Coba lagi atau kembali ke beranda tanpa menutup halaman ini.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button className="button primary" type="button" onClick={reset}>
          Coba lagi
        </button>
        <button
          className="button secondary"
          type="button"
          onClick={async () => {
            try {
              await fetch('/api/student-session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ intent: 'logout' }),
              })
            } finally {
              reset()
            }
          }}
        >
          Keluar dari sesi
        </button>
        <Link className="button secondary" href="/">
          Beranda
        </Link>
      </div>
    </main>
  )
}
