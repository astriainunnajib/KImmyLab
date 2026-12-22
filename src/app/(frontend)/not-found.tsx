import Link from 'next/link'
import SectionHeader from '@/components/kimylab/SectionHeader'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-(--canvas) text-(--ink)">
      <SectionHeader label="HALAMAN TIDAK DITEMUKAN" />
      <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
        <p className="font-mono text-sm font-bold tracking-widest text-(--cyan)">404</p>
        <h1 className="mt-2 font-(--rounded) text-3xl font-black tracking-tight">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-3 text-sm text-(--muted)">
          Halaman yang kamu cari mungkin telah dipindahkan atau belum tersedia di KimyLab.
        </p>
        <Link
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
          href="/"
        >
          &larr; Kembali ke Beranda
        </Link>
      </main>
    </div>
  )
}
