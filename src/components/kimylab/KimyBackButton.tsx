'use client'

export default function KimyBackButton({
  onClick,
  ariaLabel = 'Kembali',
  title = 'Kembali',
}: {
  onClick: () => void
  ariaLabel?: string
  title?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      title={title}
      className="group relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-[14px] border border-white/90 bg-gradient-to-br from-white/85 via-sky-50/75 to-indigo-100/70 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white active:translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
      style={{
        boxShadow:
          '0 7px 16px -4px rgba(56, 189, 248, 0.34), 0 3px 8px -2px rgba(99, 102, 241, 0.22), inset 0 2px 3px rgba(255, 255, 255, 0.96), inset 0 -3px 6px rgba(99, 102, 241, 0.2)',
      }}
    >
      {/* Frosted glass specular highlight sheen at top */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1.5 top-1 h-3.5 rounded-full bg-gradient-to-b from-white/90 to-white/10"
      />
      {/* Subtle bottom cyan-violet ambient refraction */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 left-1/2 h-4 w-7 -translate-x-1/2 rounded-full bg-sky-400/35 blur-sm transition-opacity duration-200 group-hover:opacity-100"
      />

      {/* Plump 3D Glossy Cute '<' Chevron Icon */}
      <svg
        viewBox="0 0 28 28"
        aria-hidden="true"
        className="relative z-10 size-6 transition-transform duration-200 group-hover:-translate-x-0.5 group-active:scale-90"
      >
        <defs>
          <linearGradient id="kimy-3d-back-grad" x1="15%" y1="10%" x2="85%" y2="92%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="52%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
        </defs>

        {/* Soft 3D extruded depth shadow */}
        <path
          d="M17.2 7.8 L10.2 14.8 L17.2 21.8"
          fill="none"
          stroke="#312e81"
          strokeOpacity="0.26"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Main plump 3D rounded '<' stroke */}
        <path
          d="M17 6.5 L10 13.5 L17 20.5"
          fill="none"
          stroke="url(#kimy-3d-back-grad)"
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Glossy white specular highlight on top edge of '<' */}
        <path
          d="M16.4 6.1 L10.2 12.3"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.85"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Tiny cute glossy sparkle dot */}
        <circle cx="17.8" cy="6.6" r="1.2" fill="#ffffff" opacity="0.95" />
      </svg>
    </button>
  )
}
