/* كود المستوى (A1..C1) ولونه المتدرّج — مشترك بين صفحة الدروس وصفحة المستوى. */

const LEVEL_CODES = ['A1', 'A2', 'B1', 'B2', 'C1'] as const

const LEVEL_GRADIENTS = [
  'from-emerald-400 to-teal-600',
  'from-sky-400 to-indigo-600',
  'from-violet-400 to-purple-700',
  'from-fuchsia-400 to-pink-600',
  'from-amber-400 to-orange-600',
] as const

/** كود المستوى حسب ترتيبه (1 → A1). */
export function levelCode(order: number): string {
  return LEVEL_CODES[order - 1] ?? `L${order}`
}

/** كلاسات التدرّج اللوني للمستوى (لو Tailwind لقاها مكتوبة كده). */
export function levelGradient(order: number): string {
  return LEVEL_GRADIENTS[(order - 1) % LEVEL_GRADIENTS.length]
}
