import { describe, expect, it } from 'vitest'
import { fromIst, istParts, istWhen } from '../../shared/time'

describe('IST times', () => {
  it('round-trips and formats', () => {
    const iso = fromIst('2026-12-06', '20:00')
    expect(iso).toBe('2026-12-06T14:30:00.000Z')
    expect(istParts(iso)).toEqual({ date: '2026-12-06', time: '20:00' })
    expect(istWhen(iso)).toBe('Sun 6 Dec, 8:00 PM')
    expect(istWhen(fromIst('2026-12-01', '00:15'))).toBe('Tue 1 Dec, 12:15 AM')
  })
})
