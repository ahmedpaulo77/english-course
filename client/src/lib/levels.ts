import type { DictKey } from '@/i18n/dictionary'

/* بيانات المستويات العامة (الصفحة التعريفية).
   المحتوى الفعلي للفيديوهات بيفضل جوه /app بعد تسجيل الدخول. */
export interface PublicLevel {
  order: 1 | 2 | 3 | 4 | 5
  code: 'A1' | 'A2' | 'B1' | 'B2' | 'C1'
  image: string
  nameKey: DictKey
  descKey: DictKey
  tagKey: DictKey
  chips: [DictKey, DictKey, DictKey]
  /** تدرّج لوني مميز لكل مستوى (لمسات الكارت). */
  accent: string
  glow: string
}

export const PUBLIC_LEVELS: PublicLevel[] = [
  {
    order: 1,
    code: 'A1',
    image: 'images/Beginner.jpg',
    nameKey: 'levels.1.name',
    descKey: 'levels.1.desc',
    tagKey: 'levels.1.tag',
    chips: ['levels.1.chip1', 'levels.1.chip2', 'levels.1.chip3'],
    accent: 'from-emerald-400 to-teal-600',
    glow: 'group-hover:shadow-emerald-900/20',
  },
  {
    order: 2,
    code: 'A2',
    image: 'images/Elementary.jpg',
    nameKey: 'levels.2.name',
    descKey: 'levels.2.desc',
    tagKey: 'levels.2.tag',
    chips: ['levels.2.chip1', 'levels.2.chip2', 'levels.2.chip3'],
    accent: 'from-sky-400 to-indigo-600',
    glow: 'group-hover:shadow-indigo-900/20',
  },
  {
    order: 3,
    code: 'B1',
    image: 'images/Intermediate.jpg',
    nameKey: 'levels.3.name',
    descKey: 'levels.3.desc',
    tagKey: 'levels.3.tag',
    chips: ['levels.3.chip1', 'levels.3.chip2', 'levels.3.chip3'],
    accent: 'from-teal-400 to-cyan-700',
    glow: 'group-hover:shadow-teal-900/20',
  },
  {
    order: 4,
    code: 'B2',
    image: 'images/Upper-intermediate.jpg',
    nameKey: 'levels.4.name',
    descKey: 'levels.4.desc',
    tagKey: 'levels.4.tag',
    chips: ['levels.4.chip1', 'levels.4.chip2', 'levels.4.chip3'],
    accent: 'from-amber-400 to-orange-600',
    glow: 'group-hover:shadow-amber-900/20',
  },
  {
    order: 5,
    code: 'C1',
    image: 'images/Advanced.jpg',
    nameKey: 'levels.5.name',
    descKey: 'levels.5.desc',
    tagKey: 'levels.5.tag',
    chips: ['levels.5.chip1', 'levels.5.chip2', 'levels.5.chip3'],
    accent: 'from-yellow-300 to-amber-500',
    glow: 'group-hover:shadow-yellow-900/20',
  },
]
