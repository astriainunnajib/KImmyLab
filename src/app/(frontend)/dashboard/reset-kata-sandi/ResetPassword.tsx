'use client'

import Link from 'next/link'
import { useEffect, useState, type FormEvent } from 'react'

export default function ResetPassword() {
  const [link, setLink] = useState<{ code: string; tokenHash: string } | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setLink({ code: params.get('code') ?? '', tokenHash: params.get('token_hash') ?? '' })
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!link) return
    setError('')
    const data = new FormData(event.currentTarget)
    const password = data.get('password')
    if (password !== data.get('confirmation')) {
      setError('Konfirmasi kata sandi belum sama.')
      return
    }
    setPending(true)
    try {
      const response = await fetch('/api/student-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intent: 'reset', password, ...link }),
      })
      if (response.ok) {
        window.history.replaceState(null, '', window.location.pathname)
        setDone(true)
      } else {
        const result = await response.json().catch(() => null)
        setError(result?.message ?? 'Kata sandi belum bisa diperbarui. Coba lagi.')
      }
    } catch {
      setError('Koneksi terputus. Coba lagi.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="glass mx-auto grid max-w-md gap-4 rounded-3xl p-5 sm:p-7">
      <span className="eyebrow">PEMULIHAN AKUN</span>
      <h1 className="font-(--rounded) text-3xl font-black">Buat kata sandi baru</h1>
      {done ? (
        <p role="status" className="text-sm text-(--muted)">
          Kata sandi sudah diperbarui. Gunakan kata sandi baru saat masuk.
        </p>
      ) : link?.code || link?.tokenHash ? (
        <form onSubmit={submit} className="grid gap-4 text-sm">
          {[
            ['password', 'Kata sandi baru'],
            ['confirmation', 'Ulangi kata sandi baru'],
          ].map(([name, label]) => (
            <label key={name} className="grid gap-2">
              {label}
              <input
                name={name}
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
                className="rounded-xl border border-(--border) bg-(--inset) px-3 py-3"
              />
            </label>
          ))}
          {error && (
            <p className="rounded-lg border border-red-400/40 p-3" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="button primary" disabled={pending}>
            {pending ? 'Menyimpan…' : 'Simpan kata sandi baru'}
          </button>
        </form>
      ) : (
        <p className="text-sm text-(--muted)">
          {link
            ? 'Buka tautan pemulihan dari email. Jika tautan sudah kedaluwarsa, minta lagi dari Dashboard.'
            : 'Memeriksa tautan…'}
        </p>
      )}
      <Link href="/dashboard" className="button secondary">
        Kembali ke Dashboard
      </Link>
    </section>
  )
}
