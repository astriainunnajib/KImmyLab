import type { Metadata } from 'next'
import Catalog from '@/components/kimylab/catalog/Catalog'

export const metadata: Metadata = {
  title: 'Katalog Percobaan Kimia | KimyLab',
  description:
    'Jelajahi simulasi kimia 3D untuk SMA Kelas X, XI, dan XII, Kurikulum Merdeka Fase E dan F.',
}

export default function CatalogPage() {
  return <Catalog />
}
