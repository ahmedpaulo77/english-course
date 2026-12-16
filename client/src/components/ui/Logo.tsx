import { Play } from '@phosphor-icons/react'
import { BRAND } from '@/lib/brand'

/** شعار مؤقت (نص + أيقونة) لحد ما العميلة تبعت اللوجو النهائي. */
export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-white shadow-sm">
        <Play size={17} weight="fill" />
      </span>
      {!compact && (
        <span className="text-lg font-extrabold tracking-tight text-ink-900">{BRAND.name}</span>
      )}
    </span>
  )
}
