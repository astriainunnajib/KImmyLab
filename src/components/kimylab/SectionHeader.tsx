import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import ThemeToggle from './ThemeToggle'

export default function SectionHeader({ label }: { label: string }) {
  return (
    <header className="site-header">
      <div className="mx-auto flex min-h-17 max-w-320 items-center justify-between gap-3 px-4 sm:px-8">
        <Link href="/" aria-label="KimyLab, kembali ke beranda" className="brand">
          <span className="brand-icon">
            <Image src="/kimylab-maskot.png" width={42} height={42} alt="" />
          </span>
          <span className="brand-type">
            Kimy<span className="brand-lab">Lab</span>
          </span>
        </Link>
        <span className="hidden font-mono text-[10px] font-bold tracking-widest text-(--muted) md:inline">
          {label}
        </span>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-bold text-(--muted) hover:text-(--cyan) sm:text-sm"
          >
            <ArrowLeft size={15} aria-hidden="true" /> Beranda
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
