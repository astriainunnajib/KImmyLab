'use client'

import { useState } from 'react'
import { AlertTriangle, CheckCircle2, FlaskConical, Wrench, X } from 'lucide-react'
import { playPop, playSuccess } from '@/components/kimylab/kimy-sound'
import { LAB_EQUIPMENT_GUIDE, type LabEquipmentGuideItem } from './equilibrium-data'

export interface EquipmentGuideModalProps {
  open: boolean
  completed: boolean
  onClose: () => void
  onMarkCompleted: () => void
}

type CategoryFilter = 'Semua' | LabEquipmentGuideItem['category']

export default function EquipmentGuideModal({
  open,
  completed,
  onClose,
  onMarkCompleted,
}: EquipmentGuideModalProps) {
  const [filter, setFilter] = useState<CategoryFilter>('Semua')

  if (!open) return null

  const filtered =
    filter === 'Semua'
      ? LAB_EQUIPMENT_GUIDE
      : LAB_EQUIPMENT_GUIDE.filter((item) => item.category === filter)

  const categories: CategoryFilter[] = [
    'Semua',
    'Alat Kaca & Ukur',
    'Alat Suhu & Penunjang',
    'Reagen & Bahan Kimia',
  ]

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pengenalan Alat dan Bahan Laboratorium"
      className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-6"
    >
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-indigo-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-gradient-to-r from-indigo-50 via-white to-cyan-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-grid size-10 shrink-0 place-items-center rounded-2xl bg-indigo-600 text-white shadow-sm">
              <Wrench size={18} />
            </span>
            <div>
              <p className="font-mono text-[11px] font-bold text-indigo-600 uppercase">
                Tahap Persiapan · Modul Kelas XI
              </p>
              <h2 className="font-(--rounded) text-lg font-black text-slate-900 sm:text-xl">
                Pengenalan Alat &amp; Bahan Praktikum
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playPop(0.9)
              onClose()
            }}
            aria-label="Tutup panduan alat dan bahan"
            className="rounded-xl p-1.5 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900"
          >
            <X size={20} />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 bg-slate-50/70 px-5 py-2.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                playPop(1.04)
                setFilter(cat)
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                filter === cat
                  ? 'bg-indigo-950 text-white shadow-xs'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-indigo-50 hover:text-indigo-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Cards Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid gap-3.5 sm:grid-cols-2">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-4 transition hover:border-indigo-300 hover:bg-white"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-extrabold text-indigo-800">
                      <FlaskConical size={10} /> {item.relatedExp}
                    </span>
                    {item.safetyTag && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                        <AlertTriangle size={10} /> {item.safetyTag}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 text-sm font-black text-slate-900">{item.name}</h3>
                  <p className="font-mono text-[11px] font-semibold text-sky-700">{item.spec}</p>

                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    <strong className="text-slate-900">Fungsi:</strong> {item.functionText}
                  </p>
                  <p className="mt-1.5 rounded-xl bg-indigo-50/70 px-2.5 py-1.5 text-[11px] leading-relaxed text-indigo-950">
                    <strong>Cara Pakai di Lab 3D:</strong> {item.howToUse}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <p className="text-xs text-slate-600">
            Tips: Di Lab 3D, kamu juga bisa klik langsung setiap alat &amp; botol untuk melihat info
            reaksinya!
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playPop(0.95)
                onClose()
              }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => {
                playSuccess()
                onMarkCompleted()
                onClose()
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-white shadow-xs transition active:scale-95 ${
                completed
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-gradient-to-r from-indigo-600 to-cyan-600 hover:brightness-105'
              }`}
            >
              <CheckCircle2 size={15} />
              {completed ? 'Sudah Dipelajari ✓' : 'Tandai Paham Alat & Bahan'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
