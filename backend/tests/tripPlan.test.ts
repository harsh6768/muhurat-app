import { describe, expect, it } from 'vitest'
import { exifTakenAt } from '../../shared/exif'
import { chunkSizes, planTrip, type TripItem } from '../../shared/tripPlan'
import { validateTrip } from '../validators/tripValidator'

const at = (s: string) => Date.parse(`${s}+05:30`)
const photo = (key: string, when: string): TripItem => ({ key, video: false, takenAt: at(when) })
const video = (key: string, when: string): TripItem => ({ key, video: true, takenAt: at(when) })
const opts = { name: 'Goa', startDate: '2026-12-01', time: '19:00', everyDays: 1 }

describe('chunkSizes', () => {
  it('keeps carousels even and at most 10', () => {
    expect(chunkSizes(0)).toEqual([])
    expect(chunkSizes(7)).toEqual([7])
    expect(chunkSizes(10)).toEqual([10])
    expect(chunkSizes(12)).toEqual([6, 6])
    expect(chunkSizes(21)).toEqual([7, 7, 7])
  })
})

describe('planTrip', () => {
  it('makes one carousel per day and a Reel per video, in trip order, one post a day', () => {
    const plan = planTrip([
      photo('b', '2026-11-14T10:00:00'), video('v', '2026-11-14T18:00:00'), photo('a', '2026-11-14T09:00:00'),
      photo('c', '2026-11-15T08:00:00'),
    ], opts)
    expect(plan.map((p) => [p.type, p.keys, p.day])).toEqual([
      ['carousel', ['a', 'b'], 1], ['reel', ['v'], 1], ['image', ['c'], 2],
    ])
    expect(plan.map((p) => p.postAt)).toEqual(['2026-12-01T13:30:00.000Z', '2026-12-02T13:30:00.000Z', '2026-12-03T13:30:00.000Z'])
    expect(plan[0].caption).toBe('Goa, day 1')
    expect(plan[0].takenOn).toBe('Sat 14 Nov')
  })

  it('uses the IST day: 11:30 PM IST is still that day', () => {
    const plan = planTrip([photo('a', '2026-11-14T23:30:00'), photo('b', '2026-11-15T00:30:00')], opts)
    expect(plan.map((p) => p.day)).toEqual([1, 2])
  })

  it('spaces posts out and keeps ids stable when only the schedule changes', () => {
    const items = [photo('a', '2026-11-14T10:00:00'), photo('c', '2026-11-15T08:00:00')]
    const every2 = planTrip(items, { ...opts, everyDays: 2, time: '08:30' })
    expect(every2.map((p) => p.postAt)).toEqual(['2026-12-01T03:00:00.000Z', '2026-12-03T03:00:00.000Z'])
    expect(every2.map((p) => p.id)).toEqual(planTrip(items, opts).map((p) => p.id))
  })
})

/** A tiny JPEG with just an EXIF block holding DateTimeOriginal, written big- or little-endian. */
function jpeg(date: string, le: boolean) {
  const b = new DataView(new ArrayBuffer(200))
  const t = 12 // TIFF header starts after FFD8, FFE1, length, "Exif\0\0"
  b.setUint16(0, 0xffd8); b.setUint16(2, 0xffe1); b.setUint16(4, 180); b.setUint32(6, 0x45786966)
  b.setUint16(t, le ? 0x4949 : 0x4d4d); b.setUint16(t + 2, 42, le); b.setUint32(t + 4, 8, le)
  b.setUint16(t + 8, 1, le); b.setUint16(t + 10, 0x8769, le); b.setUint16(t + 12, 4, le); b.setUint32(t + 14, 1, le); b.setUint32(t + 18, 26, le)
  b.setUint16(t + 26, 1, le); b.setUint16(t + 28, 0x9003, le); b.setUint16(t + 30, 2, le); b.setUint32(t + 32, 20, le); b.setUint32(t + 36, 50, le)
  for (let i = 0; i < date.length; i++) b.setUint8(t + 50 + i, date.charCodeAt(i))
  return b.buffer
}

describe('exifTakenAt', () => {
  it('reads when the photo was taken, as IST, in both byte orders', () => {
    expect(exifTakenAt(jpeg('2026:11:14 18:05:00', false))).toBe(at('2026-11-14T18:05:00'))
    expect(exifTakenAt(jpeg('2026:11:14 18:05:00', true))).toBe(at('2026-11-14T18:05:00'))
  })
  it('gives null for files without a date', () => {
    expect(exifTakenAt(new ArrayBuffer(10))).toBeNull()
    expect(exifTakenAt(jpeg('0000:00:00 00:00:00', true))).toBeNull()
    expect(exifTakenAt(jpeg('2026:11:14 18:05:00', true).slice(0, 40))).toBeNull()
  })
})

describe('validateTrip', () => {
  const post = { type: 'image', media: ['https://x/a.jpg'], caption: 'hi', postAt: '2026-12-01T13:30:00.000Z' }
  it('needs a name and 1 to 60 good posts', () => {
    expect(validateTrip({ name: ' Goa ', posts: [post] }).name).toBe('Goa')
    expect(() => validateTrip({ name: '', posts: [post] })).toThrow(/name/)
    expect(() => validateTrip({ name: 'Goa', posts: [] })).toThrow(/photos/)
    expect(() => validateTrip({ name: 'Goa', posts: Array(61).fill(post) })).toThrow(/up to 60/)
    expect(() => validateTrip({ name: 'Goa', posts: [post, { ...post, media: [] }] })).toThrow(/^Post 2:/)
  })
})
