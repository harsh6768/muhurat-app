import { describe, expect, it } from 'vitest'
import { addMonths, monthGrid, monthName, mondayOf } from '../lib/dates'

describe('calendar dates', () => {
  it('builds whole Monday-to-Sunday weeks around a month', () => {
    const dec = monthGrid('2026-12') // 1 Dec 2026 is a Tuesday
    expect(dec[0]).toEqual({ date: '2026-11-30', inMonth: false })
    expect(dec.at(-1)).toEqual({ date: '2027-01-03', inMonth: false })
    expect(dec.length % 7).toBe(0)
    expect(dec.filter((d) => d.inMonth)).toHaveLength(31)
  })
  it('moves by weeks and months across year ends', () => {
    expect(mondayOf('2026-12-06')).toBe('2026-11-30')
    expect(addMonths('2026-12-20', 1)).toBe('2027-01-01')
    expect(addMonths('2026-01-31', -1)).toBe('2025-12-01')
    expect(monthName('2027-01')).toBe('January 2027')
  })
})
