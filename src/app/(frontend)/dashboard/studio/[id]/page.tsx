import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import StudioDedicatedView, { type DedicatedStudioId } from './StudioDedicatedView'

const VALID_IDS = new Set<DedicatedStudioId>([
  'mix',
  'flame',
  'periodic',
  'solubility',
  'equation',
  'titration',
  'kesetimbangan',
])

const TITLES: Record<DedicatedStudioId, string> = {
  mix: 'Studio Campur 3D | KimyLab',
  flame: 'Studio Bakar & Uji Nyala | KimyLab',
  periodic: 'Tabel Periodik Interaktif | KimyLab',
  solubility: 'Simulasi Kelarutan | KimyLab',
  equation: 'Penyetara Reaksi | KimyLab',
  titration: 'Game Titrasi | KimyLab',
  kesetimbangan: 'Virtual Lab Kesetimbangan Kimia Kelas 11 | KimyLab',
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  if (!VALID_IDS.has(id as DedicatedStudioId)) return { title: 'Studio | KimyLab' }
  return {
    title: TITLES[id as DedicatedStudioId],
    robots: { index: false, follow: false },
  }
}

export default async function DedicatedStudioPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  if (!VALID_IDS.has(id as DedicatedStudioId)) {
    notFound()
  }
  return <StudioDedicatedView studioId={id as DedicatedStudioId} />
}
