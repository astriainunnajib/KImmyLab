import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import KimyBrandLogo from './KimyBrandLogo'
import ThemeToggle from './ThemeToggle'

export default function SectionHeader({
  label,
  status,
  action,
}: {
  label: string
  status?: ReactNode
  action?: ReactNode
}) {
  return (
    <header className="site-header">
      <div className="mx-auto flex min-h-17 max-w-320 items-center justify-between gap-3 px-4 sm:px-8">
        <KimyBrandLogo href="/" />
        <div className="hidden min-w-0 items-center gap-3 md:flex">
          <span className="shrink-0 font-mono text-[10px] font-bold tracking-widest text-(--muted)">
            {label}
          </span>
          {status}
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-bold text-(--muted) hover:text-(--cyan) sm:text-sm"
          >
            <ArrowLeft size={15} aria-hidden="true" /> Beranda
          </Link>
          {action}
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
