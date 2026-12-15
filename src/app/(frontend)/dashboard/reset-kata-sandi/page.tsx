import type { Metadata } from 'next'
import SectionHeader from '@/components/kimylab/SectionHeader'
import ResetPassword from './ResetPassword'

export const metadata: Metadata = {
  title: 'Kata Sandi Baru | KimyLab',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default function ResetPasswordPage() {
  return (
    <>
      <SectionHeader label="PEMULIHAN AKUN" />
      <main className="min-h-[calc(100svh-68px)] bg-[var(--hero-glow)] px-4 py-12 sm:py-20">
        <ResetPassword />
      </main>
    </>
  )
}
