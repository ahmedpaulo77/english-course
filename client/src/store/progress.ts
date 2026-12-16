/* ════════════════════════════════════════
   متابعة المشاهدة (محليًا في المتصفح)
   بنسجّل كل فيديو الطالب فتحه، عشان نعرض "كمّل من حيث وقفت"
   وشريط التقدّم. محفوظ في localStorage فبيفضل بعد الريفريش.
════════════════════════════════════════ */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface WatchedInfo {
  levelId: string
  title: string
  at: number
}

export type WatchedRecord = Record<string, WatchedInfo>

interface ProgressState {
  watched: WatchedRecord
  markWatched: (videoId: string, levelId: string, title: string) => void
}

export const useProgressStore = create<ProgressState>()(
  persist(
    set => ({
      watched: {},
      markWatched: (videoId, levelId, title) =>
        set(state => ({
          watched: { ...state.watched, [videoId]: { levelId, title, at: Date.now() } },
        })),
    }),
    { name: 'courses-progress' },
  ),
)

/** كل سجلات المشاهدة الخاصّة بمستوى معيّن. */
export function watchedInLevel(watched: WatchedRecord, levelId: string): WatchedInfo[] {
  return Object.values(watched).filter(entry => entry.levelId === levelId)
}

/** آخر فيديو اتفرج عليه الطالب (على مستوى المنصة كلها). */
export function lastWatchedOverall(
  watched: WatchedRecord,
): { videoId: string; levelId: string; title: string; at: number } | null {
  let latest: { videoId: string; levelId: string; title: string; at: number } | null = null
  for (const [videoId, info] of Object.entries(watched)) {
    if (!latest || info.at > latest.at) {
      latest = { videoId, levelId: info.levelId, title: info.title, at: info.at }
    }
  }
  return latest
}
