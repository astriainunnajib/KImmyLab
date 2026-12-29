'use client'

import { useState } from 'react'
import {
  ArrowDown,
  Award,
  Download,
  FileCheck2,
  GitBranch,
  Printer,
  Sparkles,
  UserCheck,
} from 'lucide-react'
import { playPop, playSuccess } from '@/components/kimylab/kimy-sound'
import {
  EXPERIMENT_1_TUBES,
  EXPERIMENT_2_TUBES,
  MODULE_TEXTBOOK_REFERENCES,
  PROCEDURE_FLOWCHART_EXP1,
  PROCEDURE_FLOWCHART_EXP2,
  REPORT_FORMAT_SECTIONS,
  SCIENTIFIC_ONLINE_REFERENCES,
  simulateExperiment1Tube,
  simulateExperiment2Tube,
  type FullQuizEvaluation,
  type StudentObservationNote,
  type Tube4CrystalOption,
} from './equilibrium-data'

export interface EquilibriumReportViewProps {
  studentName: string
  studentClass: string
  exp1Tested: Record<string, boolean>
  exp2Tested: Record<string, boolean>
  exp1Notes: Record<string, StudentObservationNote>
  exp2Notes: Record<string, StudentObservationNote>
  nh3PrecipitateVisible: boolean
  tube4Crystal: Tube4CrystalOption
  quizEval: FullQuizEvaluation
  quizSubmitted: boolean
  analysisText: string
  discussionText: string
  conclusionText: string
  onChangeAnalysis: (v: string) => void
  onChangeDiscussion: (v: string) => void
  onChangeConclusion: (v: string) => void
}

export default function EquilibriumReportView({
  studentName,
  studentClass,
  exp1Tested,
  exp2Tested,
  exp1Notes,
  exp2Notes,
  nh3PrecipitateVisible,
  tube4Crystal,
  quizEval,
  quizSubmitted,
  analysisText,
  discussionText,
  conclusionText,
  onChangeAnalysis,
  onChangeDiscussion,
  onChangeConclusion,
}: EquilibriumReportViewProps) {
  const [flowchartTab, setFlowchartTab] = useState<'exp1' | 'exp2'>('exp1')
  const [exportNotice, setExportNotice] = useState<string | null>(null)

  const handleAutoFillTemplate = () => {
    playSuccess()
    if (!analysisText.trim()) {
      onChangeAnalysis(
        'Berdasarkan intensitas warna merah kompleks FeSCN²⁺: penambahan FeCl₃ (Tabung b/T2) dan KSCN (Tabung c/T3) membuat Q < Kc sehingga reaksi bergeser ke kanan (merah pekat). Penambahan AgNO₃ (mengendapkan AgSCN↓/AgCl↓), Na₂HPO₄ (mengikat Fe³⁺), NH₃ (mengendapkan Fe(OH)₃↓), dan pengenceran +5 mL akuades (T5) membuat Q > Kc sehingga bergeser ke kiri (warna memudar).',
      )
    }
    if (!discussionText.trim()) {
      onChangeDiscussion(
        'Pada uji suhu, pemanasan memudarkan warna merah menjadi oranye (bergeser ke kiri/endoterm) sedangkan pendinginan di wadah es memekatkan warna merah (bergeser ke kanan/eksoterm). Hal ini membuktikan reaksi pembentukan FeSCN²⁺ bersifat eksoterm (ΔH < 0). Selain itu, hanya perubahan suhu yang mengubah nilai Kc, sedangkan perubahan konsentrasi dan volume pada suhu tetap tidak mengubah nilai Kc (≈ 113 pada 20 °C).',
      )
    }
    if (!conclusionText.trim()) {
      onChangeConclusion(
        '1. Penambahan konsentrasi pereaksi menggeser kesetimbangan ke arah lawan (kanan, merah makin pekat).\n2. Pengurangan konsentrasi pereaksi (via Na₂HPO₄, AgNO₃, NH₃) menggeser kesetimbangan ke arah zat yang dikurangi (kiri, warna memudar).\n3. Penambahan volume (pengenceran) menggeser ke sisi jumlah partikel lebih banyak (kiri: 2 ion vs 1 ion).\n4. Reaksi Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺ bersifat eksoterm (ΔH < 0); suhu naik geser ke kiri dan suhu turun geser ke kanan.',
      )
    }
  }

  const handleDownloadTxt = () => {
    playPop(1.1)
    const exp1Rows = EXPERIMENT_1_TUBES.map((t) => {
      const note = exp1Notes[t.id]
      const sim = simulateExperiment1Tube(t.id, { nh3PrecipitateVisible })
      const color = note?.observedColor?.trim() || (exp1Tested[t.id] ? sim.observedColor : 'Belum diuji')
      const shift = note?.shiftDirection || (exp1Tested[t.id] ? sim.shiftDirection : '-')
      return `- ${t.label} (${t.treatment}): Warna = ${color} | Arah Geser = ${shift}`
    }).join('\n')

    const exp2Rows = EXPERIMENT_2_TUBES.map((t) => {
      const note = exp2Notes[t.id]
      const sim = simulateExperiment2Tube(t.id, { tube4Crystal })
      const color = note?.observedColor?.trim() || (exp2Tested[t.id] ? sim.observedColor : 'Belum diuji')
      const shift = note?.shiftDirection || (exp2Tested[t.id] ? sim.shiftDirection : '-')
      return `- ${t.label} (${t.treatment}): Warna = ${color} | Arah Geser = ${shift}`
    }).join('\n')

    const content = [
      '==============================================================',
      'LAPORAN PRAKTIKUM VIRTUAL KIMIA KELAS XI — KIMYLAB',
      'Judul: Kesetimbangan Kimia & Pergeseran Kesetimbangan (Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺)',
      '==============================================================',
      `Nama Siswa : ${studentName || 'Belum diisi'}`,
      `Kelas      : ${studentClass || 'XI IPA'}`,
      `Skor Kuis  : ${quizSubmitted ? `${quizEval.objectiveCorrect}/${quizEval.objectiveTotal} (${quizEval.objectivePercentage}%)` : 'Belum dikumpulkan'}`,
      '',
      'A. TUJUAN PRAKTIKUM',
      'Menjelaskan faktor-faktor yang mempengaruhi kesetimbangan kimia (konsentrasi, suhu, dan volume).',
      '',
      'B. HASIL PENGAMATAN PERCOBAAN 1',
      exp1Rows,
      '',
      'C. HASIL PENGAMATAN PERCOBAAN 2',
      exp2Rows,
      '',
      'D. ANALISA DATA',
      analysisText || '(Belum diisi siswa)',
      '',
      'E. PEMBAHASAN',
      discussionText || '(Belum diisi siswa)',
      '',
      'F. KESIMPULAN',
      conclusionText || '(Belum diisi siswa)',
      '',
      'G. DAFTAR PUSTAKA',
      ...MODULE_TEXTBOOK_REFERENCES.map((r) => `- ${r}`),
    ].join('\n')

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Laporan-Kesetimbangan-Kimia-${(studentName || 'Siswa').replace(/\s+/g, '-')}.txt`
    a.click()
    URL.revokeObjectURL(url)
    setExportNotice('Ringkasan laporan (.txt) berhasil diunduh!')
    window.setTimeout(() => setExportNotice(null), 3500)
  }

  const activeFlowSteps =
    flowchartTab === 'exp1' ? PROCEDURE_FLOWCHART_EXP1 : PROCEDURE_FLOWCHART_EXP2

  return (
    <section className="space-y-6 rounded-3xl border border-indigo-200/80 bg-white p-5 shadow-xs sm:p-6">
      {/* Header + Export Actions */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <p className="font-mono text-[11px] font-bold text-indigo-600 uppercase">
            Laporan Praktikum Digital · Format A–J (Modul Hal. 5)
          </p>
          <h2 className="font-(--rounded) text-xl font-black text-slate-900">
            Laporan Interaktif &amp; Diagram Alir Prosedur Kerja
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 font-bold text-indigo-900">
              <UserCheck size={13} /> {studentName || 'Siswa KimyLab'} ({studentClass || 'XI IPA'})
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-800">
              <Award size={13} /> Kuis Objektif:{' '}
              {quizSubmitted
                ? `${quizEval.objectiveCorrect}/${quizEval.objectiveTotal} (${quizEval.objectivePercentage}%)`
                : 'Belum diperiksa'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-extrabold text-indigo-800 transition hover:bg-indigo-100"
          >
            <Download size={14} /> Unduh (.txt)
          </button>
          <button
            type="button"
            onClick={() => {
              playPop(1.08)
              window.print()
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-indigo-700"
          >
            <Printer size={14} /> Cetak / Simpan PDF
          </button>
        </div>
      </div>

      {exportNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
          {exportNotice}
        </div>
      )}

      {/* Visual Flowchart (Diagram Alir Prosedur Kerja - PDF §15) */}
      <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/70 via-white to-indigo-50/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitBranch size={16} className="text-indigo-600" />
            <h3 className="text-sm font-black text-slate-900">
              Bagian E · Diagram Alir Prosedur Kerja (Flow Chart)
            </h3>
          </div>
          <div className="flex items-center gap-1.5 print:hidden">
            <button
              type="button"
              onClick={() => {
                playPop(1.05)
                setFlowchartTab('exp1')
              }}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                flowchartTab === 'exp1'
                  ? 'bg-indigo-700 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-indigo-50'
              }`}
            >
              Alur Percobaan 1
            </button>
            <button
              type="button"
              onClick={() => {
                playPop(1.05)
                setFlowchartTab('exp2')
              }}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                flowchartTab === 'exp2'
                  ? 'bg-indigo-700 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-indigo-50'
              }`}
            >
              Alur Percobaan 2
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-5">
          {activeFlowSteps.map((step, idx) => (
            <div key={step.stepNo} className="relative flex flex-col">
              <div className="flex-1 rounded-2xl border border-indigo-200/80 bg-white p-3 shadow-2xs">
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-grid size-6 place-items-center rounded-lg bg-indigo-600 font-mono text-[11px] font-black text-white">
                    {step.stepNo}
                  </span>
                  <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-[10px] font-extrabold text-cyan-800">
                    {step.badge}
                  </span>
                </div>
                <p className="mt-2 text-xs font-black text-slate-900">{step.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{step.detail}</p>
              </div>
              {idx < activeFlowSteps.length - 1 && (
                <div className="flex justify-center py-1 text-indigo-400 sm:hidden">
                  <ArrowDown size={14} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Student Analysis, Discussion & Conclusion Draft (Auto-Saved) */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileCheck2 size={16} className="text-indigo-600" />
            <h3 className="text-sm font-black text-slate-900">
              Bagian G–I · Draf Analisa Data, Pembahasan &amp; Kesimpulan Siswa
            </h3>
          </div>
          <button
            type="button"
            onClick={handleAutoFillTemplate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-[11px] font-extrabold text-indigo-700 transition hover:bg-indigo-50 print:hidden"
          >
            <Sparkles size={13} /> Isi Draf Bantuan Modul
          </button>
        </div>

        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <label className="block">
            <span className="text-[11px] font-extrabold text-slate-700 uppercase">
              G. Analisa Data (Q vs Kc)
            </span>
            <textarea
              value={analysisText}
              onChange={(e) => onChangeAnalysis(e.target.value)}
              rows={4}
              placeholder="Tuliskan hubungan warna FeSCN²⁺ dengan arah pergeseran tiap tabung..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs leading-relaxed text-slate-800 focus:border-indigo-400 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-extrabold text-slate-700 uppercase">
              H. Pembahasan Suhu &amp; Reaksi Samping
            </span>
            <textarea
              value={discussionText}
              onChange={(e) => onChangeDiscussion(e.target.value)}
              rows={4}
              placeholder="Jelaskan uji suhu (ΔH < 0), endapan AgSCN↓/Fe(OH)₃↓, dan sifat nilai Kc..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs leading-relaxed text-slate-800 focus:border-indigo-400 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-extrabold text-slate-700 uppercase">
              I. Kesimpulan Praktikum
            </span>
            <textarea
              value={conclusionText}
              onChange={(e) => onChangeConclusion(e.target.value)}
              rows={4}
              placeholder="Simpulkan pengaruh konsentrasi, pengurangan zat, volume, dan suhu..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs leading-relaxed text-slate-800 focus:border-indigo-400 focus:outline-none"
            />
          </label>
        </div>
      </div>

      {/* Checklist A-J + Bibliography */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="grid gap-2 sm:grid-cols-2 lg:col-span-7">
          {REPORT_FORMAT_SECTIONS.map((sec) => (
            <div
              key={sec.code}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
            >
              <p className="font-extrabold text-slate-900">
                <span className="mr-1.5 inline-grid size-5 place-items-center rounded bg-indigo-600 font-mono text-[10px] text-white">
                  {sec.code}
                </span>
                {sec.title}
              </p>
              <p className="mt-1 leading-relaxed text-slate-600">{sec.note}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-xs lg:col-span-5">
          <p className="font-mono text-[11px] font-bold text-indigo-600 uppercase">
            Bagian J · Daftar Pustaka
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-700">
            {MODULE_TEXTBOOK_REFERENCES.map((ref, i) => (
              <li key={`rep-tb-${i}`}>{ref}</li>
            ))}
          </ul>
          <p className="mt-3 font-bold text-slate-800">Validasi Ilmiah &amp; Demonstrasi:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-slate-600">
            {SCIENTIFIC_ONLINE_REFERENCES.slice(0, 4).map((ref, i) => (
              <li key={`rep-web-${i}`}>{ref}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
