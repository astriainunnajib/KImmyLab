import { useId, type PointerEvent } from 'react'
import s from './pitch.module.css'

function lightLab({ currentTarget, pointerType, clientX, clientY }: PointerEvent<HTMLDivElement>) {
  if (pointerType !== 'mouse') return
  const bounds = currentTarget.getBoundingClientRect()
  const x = (clientX - bounds.left) / bounds.width
  const y = (clientY - bounds.top) / bounds.height
  currentTarget.style.setProperty('--light-x', `${x * 100}%`)
  currentTarget.style.setProperty('--light-y', `${y * 100}%`)
  currentTarget.style.setProperty('--tilt-x', `${(0.5 - y) * 12}deg`)
  currentTarget.style.setProperty('--tilt-y', `${(x - 0.5) * 16}deg`)
}

export function LabDisplay() {
  return (
    <div
      className={s.labStage}
      onPointerMove={lightLab}
      onPointerLeave={({ currentTarget }) => {
        for (const name of ['--light-x', '--light-y', '--tilt-x', '--tilt-y']) {
          currentTarget.style.removeProperty(name)
        }
      }}
    >
      <div className={s.labObject}>
        <LabIllustration />
      </div>
    </div>
  )
}

export default function LabIllustration() {
  const id = useId()
  return (
    <svg viewBox="0 0 480 268" className="mx-auto block w-full max-w-120" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-liquid`} x2="1" y2="1">
          <stop stopColor="#9ffbf7" />
          <stop offset=".54" stopColor="#56d5f1" />
          <stop offset="1" stopColor="#a8a1ff" />
        </linearGradient>
        <filter id={`${id}-blur`}>
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <g filter={`url(#${id}-blur)`} opacity=".35" fill="#83aaf5">
        <path d="M165 51h15v51l21 35q8 14-8 17h-42q-16-3-8-17l22-35ZM305 44h17v70q-8 18-17 0Z" />
      </g>
      <ellipse cx="242" cy="235" rx="173" ry="17" fill="var(--hero-violet-glow)" />
      <circle cx="241" cy="134" r="111" fill="var(--hero-aqua-glow)" />
      <circle
        cx="241"
        cy="134"
        r="125"
        fill="none"
        stroke="var(--border-strong)"
        strokeDasharray="3 9"
      />
      <g stroke="#0f172a" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round">
        <g strokeWidth="2.5">
          <path d="M55 55h16v91l-5 13h-6l-5-13Z" fill="#eefaff" />
          <path d="M57 96h12v48l-6 11-6-11Z" fill="#79e2ea" />
          <path d="M62 160v19m-14-37h26m-16-74h9m-9 10h6m-6 8h9" fill="none" />
          <circle cx="62" cy="187" r="3.5" fill="#8ef8ff" />
          <path
            d="M395 155h12v48a6 6 0 0 1-12 0Zm19-9h12v57a6 6 0 0 1-12 0Zm19 12h12v45a6 6 0 0 1-12 0Z"
            fill="#f2fbff"
          />
          <path d="M395 180h12v23a6 6 0 0 1-12 0Z" fill="#79e2ea" />
          <path d="M414 174h12v29a6 6 0 0 1-12 0Z" fill="#78a8ed" />
          <path d="M433 183h12v20a6 6 0 0 1-12 0Z" fill="#b4a6fd" />
          <path d="M389 184h63v9h-63Zm0 32h63v8h-63Z" fill="#d9e9ff" />
          <path d="M392 192v24m57-24v24" fill="none" />
        </g>
        <g transform="rotate(12 353 159)">
          <path d="M318 112h74l-12 16v75a16 16 0 0 1-16 16h-30a16 16 0 0 1-16-16Z" fill="#eef7ff" />
          <path
            d="M318 160q16-11 31 0t31 0v43a16 16 0 0 1-16 16h-30a16 16 0 0 1-16-16Z"
            fill="#b9a4ff"
          />
          <path d="M333 144h9m-9 15h6m-6 15h9m-9 15h6" fill="none" strokeWidth="3" />
          <path d="M368 175v21" stroke="white" />
        </g>
        <g transform="rotate(-20 124 162)">
          <path d="M105 108h36v84a18 18 0 0 1-36 0Z" fill="#f6fcff" />
          <path d="M105 151q9-7 18 0t18 0v41a18 18 0 0 1-36 0Z" fill="#90bfff" />
          <rect x="98" y="99" width="50" height="16" rx="8" fill="#dbebff" />
          <path d="M114 162v22" stroke="white" />
        </g>
        <path d="M215 83v39l-53 77q-14 24 14 29h126q28-5 14-29l-53-77V83Z" fill="#ecfcff" />
        <path
          d="M184 168q29-14 56 1t54 0l22 30q14 24-14 29H176q-28-5-14-29Z"
          fill={`url(#${id}-liquid)`}
        />
        <rect x="201" y="71" width="76" height="20" rx="10" fill="#a4c9ff" />
        <path d="M203 169l-20 30m8 12h23" fill="none" stroke="white" strokeWidth="6" />
        <g strokeWidth="3">
          <path
            d="M211 175h16q8 0 8 8v5q0 9-10 9h-11q-10 0-10-9v-5q0-8 7-8Zm42 0h16q7 0 7 8v5q0 9-10 9h-11q-10 0-10-9v-5q0-8 8-8Z"
            fill="#ccfaff"
          />
          <path d="M235 184q5-4 10 0m-13 21q8 12 17 0" fill="none" />
          <circle cx="222" cy="187" r="2" fill="#0f172a" />
          <circle cx="259" cy="187" r="2" fill="#0f172a" />
          <path d="m211 184 4-4m36 4 4-4" stroke="white" />
        </g>
      </g>
      <g stroke="#5078ba" strokeWidth="2.5">
        <circle
          cx="238"
          cy="46"
          r="11"
          fill="#a5edf7"
          className="motion-safe:animate-[bubble-drift_4s_ease-in-out_infinite]"
        />
        <circle
          cx="278"
          cy="28"
          r="7"
          fill="#dcd2ff"
          className="motion-safe:animate-[bubble-drift_5s_ease-in-out_infinite]"
        />
        <circle cx="194" cy="49" r="5" fill="#c4e3ff" />
        <circle
          cx="350"
          cy="77"
          r="8"
          fill="#dcd2ff"
          className="motion-safe:animate-[bubble-drift_3.8s_ease-in-out_infinite]"
        />
        <circle cx="116" cy="67" r="6" fill="#a5edf7" />
      </g>
      <path
        d="M65 140h17m-8-8v17m324-66h19m-9-9v19M375 47h10m-5-5v10"
        stroke="var(--cyan)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
