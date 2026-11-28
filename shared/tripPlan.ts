// Trip mode: turns a pile of trip photos and videos into a posting plan.
// Pure (no network, no database), so the app shows the plan live and the tests check it. See docs/trip-mode.md.
import { LIMITS, type PostType } from './types'
import { fromIst, istDay, istParts } from './time'

/** One photo or video picked by the person. `key` is any id the caller keeps (file name + size in the app). */
export interface TripItem { key: string; video: boolean; takenAt: number }

export interface TripOptions {
  name: string
  /** First post day, IST ("2026-12-06"). */
  startDate: string
  /** Posting time, IST ("19:00"). */
  time: string
  /** 1 = a post every day, 2 = every other day, ... */
  everyDays: number
}

export interface PlannedPost {
  /** Stable while the picked files stay the same, so caption edits survive a change of start date or time. */
  id: string
  keys: string[]
  type: PostType
  caption: string
  postAt: string
  /** Trip day number (1 = first day photos were taken) and that day, like "Sat 14 Nov". */
  day: number
  takenOn: string
}

export const TRIP_MAX_POSTS = 60
export const TRIP_MAX_FILES = 300

/** Splits `n` photos into the fewest carousels of up to 10, kept about the same size (12 -> 6 + 6, not 10 + 2). */
export function chunkSizes(n: number, max = LIMITS.carouselMax): number[] {
  if (n <= 0) return []
  const parts = Math.ceil(n / max)
  return Array.from({ length: parts }, (_, i) => Math.floor(n / parts) + (i < n % parts ? 1 : 0))
}

const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 864e5).toISOString().slice(0, 10)

/**
 * Groups items by the IST day they were taken. Each day becomes its photo carousel(s) (one photo = a photo post)
 * and one Reel per video. Posts go out one per `everyDays` days from `startDate` at `time`, in the order of the trip.
 */
export function planTrip(items: TripItem[], o: TripOptions): PlannedPost[] {
  const sorted = [...items].sort((a, b) => a.takenAt - b.takenAt || a.key.localeCompare(b.key))
  const days = new Map<string, TripItem[]>()
  for (const it of sorted) {
    const d = istParts(new Date(it.takenAt).toISOString()).date
    days.set(d, [...(days.get(d) ?? []), it])
  }
  const groups: Omit<PlannedPost, 'caption' | 'postAt'>[] = []
  let day = 0
  for (const [date, list] of days) {
    day++
    const takenOn = istDay(fromIst(date, '12:00'))
    const photos = list.filter((i) => !i.video)
    let at = 0
    for (const size of chunkSizes(photos.length)) {
      const keys = photos.slice(at, (at += size)).map((p) => p.key)
      groups.push({ id: keys.join('|'), keys, type: keys.length === 1 ? 'image' : 'carousel', day, takenOn })
    }
    for (const v of list.filter((i) => i.video)) groups.push({ id: v.key, keys: [v.key], type: 'reel', day, takenOn })
  }
  const name = o.name.trim() || 'Our trip'
  return groups.map((g, i) => ({
    ...g,
    caption: `${name}, day ${g.day}${g.type === 'reel' ? ' 🎬' : ''}`,
    postAt: fromIst(addDays(o.startDate, i * Math.max(1, o.everyDays)), o.time),
  }))
}
