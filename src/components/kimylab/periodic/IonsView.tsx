'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import {
  ION_GROUP_LABELS,
  IONS_DATA,
  type IonData,
  type IonGroup,
} from './ions-and-vsepr-data'
import { IonVisual3D } from './Visualizers3D'
import { playClose, playPop } from '../kimy-sound'

const GROUP_ORDER: IonGroup[] = ['monoatomik', 'poliatomik', 'transisi', 'organik']

export default function IonsView({ searchQuery = '' }: { searchQuery?: string }) {
  const [selectedIon, setSelectedIon] = useState<IonData | null>(null)
  const [visualMode, setVisualMode] = useState<'ion' | 'transition'>('ion')

  useEffect(() => {
    if (!selectedIon) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIon(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedIon])

  const q = searchQuery.trim().toLowerCase()

  return (
    <div className="mx-auto max-w-[1320px] space-y-8 px-4 py-6 sm:px-8">
      {GROUP_ORDER.map((groupId) => {
        const items = IONS_DATA.filter((ion) => {
          if (ion.group !== groupId) return false
          if (!q) return true
          return (
            ion.name.toLowerCase().includes(q) ||
            ion.formula.toLowerCase().includes(q) ||
            ion.id.toLowerCase().includes(q)
          )
        })
        if (items.length === 0) return null

        return (
          <section key={groupId} aria-labelledby={`ion-group-${groupId}`}>
            <h2
              id={`ion-group-${groupId}`}
              className="mb-3 text-sm font-bold tracking-tight text-slate-700"
            >
              {ION_GROUP_LABELS[groupId]}
            </h2>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
              {items.map((ion) => (
                <button
                  key={ion.id}
                  type="button"
                  onClick={() => {
                    playPop(ion.charge > 0 ? 1.15 : 0.92)
                    setSelectedIon(ion)
                    setVisualMode('ion')
                  }}
                  style={{
                    backgroundColor: ion.colorBg,
                    borderColor: ion.colorBorder,
                    color: ion.colorText,
                  }}
                  className="group flex min-h-[82px] flex-col items-center justify-center rounded-2xl border p-2.5 text-center shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className="font-mono text-lg font-extrabold tracking-tight sm:text-xl">
                    {ion.formula}
                  </span>
                  <span className="mt-1 line-clamp-1 text-[11px] font-medium opacity-80">
                    {ion.name}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )
      })}

      {/* Ion Detail Modal matching 01:34 - 01:40 in reference video */}
      {selectedIon && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ion-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedIon(null)
          }}
        >
          <div className="relative flex h-[min(86vh,640px)] w-full max-w-[1060px] flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white text-slate-900 shadow-2xl md:flex-row">
            <button
              type="button"
              onClick={() => {
                playClose()
                setSelectedIon(null)
              }}
              aria-label="Tutup detail ion"
              className="absolute top-4 right-4 z-30 grid size-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            >
              <X size={18} />
            </button>

            {/* Left Info Card */}
            <aside className="flex w-full shrink-0 flex-col gap-4 overflow-y-auto border-b border-slate-100 bg-white p-6 md:w-[340px] md:border-r md:border-b-0">
              <div className="flex items-center gap-3.5">
                <span className="font-mono text-4xl font-black tracking-tight text-slate-900">
                  {selectedIon.formula}
                </span>
                <div>
                  <h2 id="ion-modal-title" className="text-xl font-bold text-slate-900">
                    {selectedIon.name}
                  </h2>
                  <p className="text-xs font-medium text-slate-500">
                    {selectedIon.charge > 0 ? 'Kation (Bermuatan Positif)' : 'Anion (Bermuatan Negatif)'}
                  </p>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl bg-[#efe5d5] p-4 text-xs">
                <div className="flex items-center justify-between border-b border-amber-950/10 pb-2">
                  <span className="font-semibold text-amber-950/70 uppercase">Tahun / Konsep</span>
                  <span className="text-right font-bold text-slate-900">{selectedIon.year}</span>
                </div>
                <div className="flex items-center justify-between border-b border-amber-950/10 pb-2">
                  <span className="font-semibold text-amber-950/70 uppercase">Ditemukan Oleh</span>
                  <span className="text-right font-bold text-slate-900">{selectedIon.discoverer}</span>
                </div>
                <div>
                  <span className="block font-semibold text-amber-950/70 uppercase">Asal Nama</span>
                  <span className="mt-0.5 block font-medium text-slate-800">
                    {selectedIon.etymology}
                  </span>
                </div>

                <div className="rounded-xl bg-emerald-100/80 p-3 text-emerald-950">
                  <p className="text-[10px] font-bold tracking-wider text-emerald-800 uppercase">
                    Efek di Lingkungan
                  </p>
                  <p className="mt-1 leading-relaxed font-medium">
                    {selectedIon.environmentEffect}
                  </p>
                </div>

                <div className="rounded-xl bg-white/80 p-3 text-slate-800">
                  <p className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    Kegunaan Umum
                  </p>
                  <p className="mt-1 leading-relaxed font-medium">{selectedIon.uses}</p>
                </div>

                <div className="rounded-xl bg-rose-100/85 p-3 text-rose-950">
                  <p className="text-[10px] font-bold tracking-wider text-rose-700 uppercase">
                    Keamanan
                  </p>
                  <p className="mt-1 leading-relaxed font-medium">{selectedIon.safety}</p>
                </div>
              </div>
            </aside>

            {/* Right 3D Ion Stage */}
            <div className="relative flex flex-1 flex-col bg-[#fafaf9]">
              <div className="flex-1">
                <IonVisual3D
                  charge={selectedIon.charge}
                  electronsBefore={selectedIon.electronsBefore}
                  electronsAfter={selectedIon.electronsAfter}
                  mode={visualMode}
                />
              </div>

              <div className="pointer-events-none absolute top-5 left-5 rounded-xl bg-white/90 px-3.5 py-2 text-xs font-medium text-slate-700 shadow-xs">
                {visualMode === 'ion'
                  ? `Keadaan ion stabil ${selectedIon.formula} (${selectedIon.electronsAfter} elektron)`
                  : selectedIon.charge > 0
                    ? `Atom ${selectedIon.parentSymbol} melepas ${selectedIon.charge} elektron membentuk kation ${selectedIon.formula}`
                    : `Atom ${selectedIon.parentSymbol} menangkap ${Math.abs(selectedIon.charge)} elektron membentuk anion ${selectedIon.formula}`}
              </div>

              {/* Bottom Toggle: Ion | Atom -> Ion */}
              <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center">
                <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-md">
                  <button
                    type="button"
                    onClick={() => setVisualMode('ion')}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      visualMode === 'ion'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Ion
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisualMode('transition')}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      visualMode === 'transition'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Atom → Ion
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
