// Calendar dates as "YYYY-MM-DD" strings in IST. Day maths in UTC, so there is no daylight-saving surprise.
import { istParts } from '../../shared/time'

const day = (d: string) => Date.parse(`${d}T00:00:00Z`)
const str = (ms: number) => new Date(ms).toISOString().slice(0, 10)

export const todayIst = () => istParts(new Date().toISOString()).date
export const addDays = (d: string, n: number) => str(day(d) + n * 864e5)
/** The Monday of d's week. */
export const mondayOf = (d: string) => addDays(d, -((new Date(day(d)).getUTCDay() + 6) % 7))
export function addMonths(d: string, n: number) {
  const x = new Date(day(d.slice(0, 8) + '01'))
  x.setUTCMonth(x.getUTCMonth() + n)
  return str(x.getTime())
}

/** Every day the month grid shows: whole Monday-to-Sunday weeks covering the month. */
export function monthGrid(ym: string): { date: string; inMonth: boolean }[] {
  const first = `${ym}-01`
  const last = addDays(addMonths(first, 1), -1)
  const out = []
  for (let d = mondayOf(first); d <= last || out.length % 7; d = addDays(d, 1)) out.push({ date: d, inMonth: d.startsWith(ym) })
  return out
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
/** "December 2026" */
export const monthName = (ym: string) => `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`
export const weekday = (d: string) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(day(d)).getUTCDay()]
