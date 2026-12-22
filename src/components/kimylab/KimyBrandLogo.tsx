import Image from 'next/image'
import Link from 'next/link'

export default function KimyBrandLogo({
  href = '/',
  tag,
  compact = false,
  onClick,
}: {
  href?: string
  tag?: string
  compact?: boolean
  onClick?: () => void
}) {
  const isAnchor = href.startsWith('#')
  const iconClass = compact
    ? 'brand-icon !size-9 !rounded-[10px]'
    : 'brand-icon'
  const typeClass = compact
    ? 'brand-type !text-[24px]'
    : 'brand-type'

  const content = (
    <>
      <span className={iconClass}>
        <Image
          src="/kimylab-maskot.png"
          width={compact ? 36 : 42}
          height={compact ? 36 : 42}
          alt=""
          unoptimized
          priority
        />
      </span>
      <span className={typeClass}>
        Kimy<span className="brand-lab">Lab</span>
      </span>
      {tag && <span className="brand-tag">{tag}</span>}
    </>
  )

  if (isAnchor) {
    return (
      <a
        href={href}
        onClick={onClick}
        aria-label="KimyLab, kembali ke beranda"
        className="brand shrink-0"
      >
        {content}
      </a>
    )
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="KimyLab, kembali ke beranda"
      className="brand shrink-0"
    >
      {content}
    </Link>
  )
}
