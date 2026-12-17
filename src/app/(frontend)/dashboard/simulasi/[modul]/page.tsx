import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PitchDashboard from '../../PitchDashboard'
import { lessons } from '../../pitch-data'

export const metadata: Metadata = {
  title: 'Simulasi 3D | KimyLab',
  robots: { index: false, follow: false },
}

export const dynamicParams = false

export function generateStaticParams() {
  return lessons.map((_, index) => ({ modul: String(index) }))
}

export default async function SimulationPage({ params }: { params: Promise<{ modul: string }> }) {
  const { modul } = await params
  const index = Number(modul)
  if (String(index) !== modul || !lessons[index]) notFound()

  return <PitchDashboard requestedModule={null} initialMode="3d" simulationIndex={index} />
}
