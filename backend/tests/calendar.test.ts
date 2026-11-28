import { describe, expect, it } from 'vitest'
import type { Post } from '../../shared/types'
import { ics } from '../services/calendarService'

const post = { id: 'p1', type: 'reel', caption: 'POV: rooms, lifts; chaos\nTag yours', postAt: '2026-12-06T14:30:00.000Z', status: 'approved' } as Post

describe('calendar feed', () => {
  it('makes one 15-minute event per post, in UTC, with escaped text', () => {
    const out = ics('Padharoji', [post], 'https://muhurat.app', '2026-11-29T00:00:00.000Z')
    expect(out).toContain('DTSTART:20261206T143000Z')
    expect(out).toContain('DTEND:20261206T144500Z')
    expect(out).toContain('SUMMARY:Reel: POV: rooms\\, lifts\\; chaos (Approved)')
    expect(out).toContain('X-WR-CALNAME:Padharoji posts')
    expect(out.split('\r\n').every((l) => l.length <= 75)).toBe(true)
    expect(out.endsWith('END:VCALENDAR\r\n')).toBe(true)
  })
})
