import { useId, useState } from 'react'
import { ArrowDown, BookOpen, ChevronDown, Download, FlaskConical } from 'lucide-react'
import { cta, surface } from './PitchForms'
import s from './pitch.module.css'

export default function EquilibriumGuide() {
  const id = useId()
  const [expanded, setExpanded] = useState(false)

  return (
    <>
      <article className={`${surface} ${s.lessonCard} flex min-w-0 flex-col gap-3 p-4`}>
        <div className="flex items-center justify-between gap-2">
          <span className="grid size-10 place-items-center rounded-xl bg-linear-to-br from-[#d8eee9] to-[#dcd5f2] text-[#203450] shadow-sm">
            <FlaskConical size={23} strokeWidth={2.6} aria-hidden="true" />
          </span>
          <span className="text-right font-mono text-[10px] font-bold text-(--muted)">
            KELAS 11
            <br />
            PANDUAN
          </span>
        </div>
        <div>
          <h3 className="font-(--rounded) text-lg leading-tight font-black">Kesetimbangan Kimia</h3>
          <p className="mt-1 text-xs leading-relaxed text-(--muted)">
            Pelajari perubahan warna kompleks besi–tiosianat dan pergeseran kesetimbangan.
          </p>
        </div>
        <span className="mt-auto inline-flex w-fit items-center gap-1 rounded-md border border-(--pitch-rim) px-1.5 py-1 text-[10px] font-bold text-(--cyan)">
          <BookOpen size={12} aria-hidden="true" /> Panduan PDF
        </span>
        <button
          type="button"
          className={cta}
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? 'Tutup materi' : 'Buka Materi'}{' '}
          <ArrowDown size={15} aria-hidden="true" className={expanded ? 'rotate-180' : ''} />
        </button>
      </article>
      <section
        id={id}
        aria-labelledby={`${id}-title`}
        hidden={!expanded}
        className={`${surface} col-span-full p-5 sm:p-7`}
      >
        <span className="eyebrow">KELAS 11 / PANDUAN PRAKTIKUM</span>
        <h3 id={`${id}-title`} className="mt-2 font-(--rounded) text-2xl font-black">
          Panduan Praktikum Kesetimbangan Kimia
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-(--muted)">
          Pada kesetimbangan dinamis, reaksi maju dan balik tetap berlangsung dengan laju yang sama.
          Akibatnya, konsentrasi setiap zat tetap, tetapi tidak harus sama.
        </p>
        <div className="equation my-4">
          <span>SISTEM BESI–TIOSIANAT</span>
          <p>Fe³⁺(aq) + SCN⁻(aq) ⇌ [FeSCN]²⁺(aq)</p>
        </div>
        <div className="theory-list">
          <details open>
            <summary>
              Percobaan 1 · Warna sebagai petunjuk <ChevronDown size={14} aria-hidden="true" />
            </summary>
            <p>
              Kompleks [FeSCN]²⁺ berwarna merah. Pada suhu tetap, penambahan Fe³⁺ atau SCN⁻
              mendorong pembentukan kompleks. Jika salah satu ion bebas berkurang akibat reaksi
              lain, kesetimbangan dapat bergeser ke arah reaktan.
            </p>
          </details>
          <details>
            <summary>
              Percobaan 2 · Asas Le Châtelier <ChevronDown size={14} aria-hidden="true" />
            </summary>
            <p>
              Sistem bergeser untuk mengurangi pengaruh gangguan. Bandingkan sampel dengan kontrol
              dan bedakan efek pengenceran dari perubahan jumlah kompleks. Pemanasan menguntungkan
              arah endoterm; pendinginan menguntungkan arah eksoterm. Pengaruh tekanan karena
              perubahan volume terutama relevan untuk kesetimbangan gas dengan jumlah mol gas yang
              berbeda di kedua sisi.
            </p>
          </details>
        </div>
        <p className="mt-4 text-xs text-(--muted)">
          Praktikum dengan reagen dilakukan di laboratorium dengan pengawasan guru.
        </p>
        <a className={`${cta} mt-3`} href="/materi/kesetimbangan-kimia-kelas-11.pdf" download>
          <Download size={15} aria-hidden="true" /> Unduh panduan praktikum (PDF)
        </a>
      </section>
    </>
  )
}
