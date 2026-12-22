'use client'

import ZPeriodStudio from './periodic/ZPeriodStudio'

export default function PeriodicStudio({ onBack }: { onBack: () => void }) {
  return <ZPeriodStudio embedded onBack={onBack} />
}
