import type { Metadata } from 'next'
import { studentAuth } from '@/lib/app-auth'
import { currentSupabaseStudent } from '@/lib/supabase-student'
import { modules } from '@/components/kimylab/lab-data'
import Dashboard from './Dashboard'

export const metadata: Metadata = {
  title: 'Dashboard Siswa | KimyLab',
  robots: { index: false, follow: false },
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; modul?: string }>
}) {
  const [profile, query] = await Promise.all([
    currentSupabaseStudent().then((student) => student ?? studentAuth.currentUser()),
    searchParams,
  ])
  const requested =
    typeof query.modul === 'string' && /^\d+$/.test(query.modul) ? Number(query.modul) : -1
  const moduleIndex = modules[requested] ? requested : null
  return (
    <Dashboard
      profile={profile}
      initialMode={query.mode === 'vr' ? 'vr' : '3d'}
      requestedModule={moduleIndex}
    />
  )
}
