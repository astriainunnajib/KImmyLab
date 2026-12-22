import type { Metadata } from 'next'
import ZPeriodStudio from '@/components/kimylab/periodic/ZPeriodStudio'

export const metadata: Metadata = {
  title: 'Tabel Periodik Interaktif & Alat Kimia | KimyLab',
  description:
    'Jelajahi 118 unsur kimia dalam 3D, 36 ion umum, penyeimbang persamaan, kalkulator massa molar, bentuk molekul VSEPR, atlas orbital SPDF, studio uji nyala, dan lembar kerja latihan berbahasa Indonesia.',
}

export default function TabelPeriodikPage() {
  return <ZPeriodStudio />
}
