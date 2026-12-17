import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { RotateCcw, RotateCw } from 'lucide-react'
import { LabDisplay } from './LabIllustration'
import s from './pitch.module.css'

export default function AccessCardOrbit({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false)
  const [angle, setAngle] = useState(0)
  const [dragging, setDragging] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ id: number; x: number; angle: number; scale: number } | null>(null)

  function close() {
    drag.current = null
    setDragging(false)
    setActive(false)
    setAngle(0)
    toggle.current?.focus()
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    const { currentTarget, pointerId, clientX } = event
    currentTarget.setPointerCapture(pointerId)
    drag.current = { id: pointerId, x: clientX, angle, scale: 360 / currentTarget.clientWidth }
    setDragging(true)
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current
    if (start?.id === event.pointerId) {
      setAngle(start.angle + (event.clientX - start.x) * start.scale)
    }
  }

  function stopDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    setDragging(false)
  }

  const degrees = ((Math.round(angle) % 360) + 360) % 360

  return (
    <div
      className="min-w-0 md:col-start-2 md:row-span-2 md:row-start-1"
      onKeyDown={(event) => {
        if (active && event.key === 'Escape') {
          event.preventDefault()
          close()
        }
      }}
    >
      <div className={active ? s.orbitStage : undefined}>
        <div
          className={active ? s.orbitCard : undefined}
          data-dragging={dragging}
          style={active ? { transform: `rotateY(${angle}deg)` } : undefined}
        >
          <div className={active ? s.orbitFront : undefined} inert={active}>
            {children}
          </div>
          {active && (
            <div
              className={`${s.glass} ${s.orbitBack} absolute inset-0 grid place-items-center rounded-[1.65rem] p-5 text-center`}
              aria-hidden="true"
            >
              <div className="w-full max-w-72">
                <p className="font-mono text-[10px] font-bold tracking-[0.19em] text-(--muted)">
                  VIRTUAL LAB / 360°
                </p>
                <LabDisplay />
                <p className={`${s.script} text-4xl leading-normal`}>KimyLab</p>
              </div>
            </div>
          )}
        </div>
        {active && (
          <div
            aria-hidden="true"
            className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing"
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onLostPointerCapture={stopDrag}
          />
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        {active && (
          <>
            <p className="mr-auto basis-full text-xs font-semibold text-(--muted)">
              Geser kiri atau kanan untuk memutar panel. Pakai tombol panah putar jika tidak ingin
              menggeser.
            </p>
            <output className="font-mono text-xs text-(--muted)" aria-live="off">
              {degrees}°
            </output>
            <button
              type="button"
              className="grid size-9 place-items-center rounded-full border border-(--pitch-rim) bg-(--pitch-glass) text-(--cyan)"
              aria-label="Putar ke kiri 45 derajat"
              onClick={() => setAngle((value) => value - 45)}
            >
              <RotateCcw size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="grid size-9 place-items-center rounded-full border border-(--pitch-rim) bg-(--pitch-glass) text-(--cyan)"
              aria-label="Putar ke kanan 45 derajat"
              onClick={() => setAngle((value) => value + 45)}
            >
              <RotateCw size={15} aria-hidden="true" />
            </button>
          </>
        )}
        <button
          ref={toggle}
          type="button"
          aria-expanded={active}
          className="inline-flex min-h-9 items-center gap-2 rounded-full border border-(--pitch-rim) bg-(--pitch-glass) px-3 text-xs font-extrabold text-(--cyan) hover:bg-(--accent-soft)"
          onClick={() => (active ? close() : setActive(true))}
        >
          <RotateCw size={15} aria-hidden="true" />
          {active ? 'Kembali ke formulir' : 'Putar panel 360°'}
        </button>
      </div>
    </div>
  )
}
