// Times are stored in UTC and always shown and picked in India time (IST, UTC+5:30, no daylight saving).
const IST = 330 * 60_000

/** "2026-12-06" + "20:00" in IST, as an ISO time. */
export const fromIst = (date: string, time: string) => new Date(`${date}T${time}:00+05:30`).toISOString()

/** The IST date ("2026-12-06") and time ("20:00") of an ISO time. */
export function istParts(iso: string) {
  const s = new Date(Date.parse(iso) + IST).toISOString()
  return { date: s.slice(0, 10), time: s.slice(11, 16) }
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "8:00 PM" */
export function istClock(iso: string) {
  const [h, m] = istParts(iso).time.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

/** "Sun 6 Dec" */
export function istDay(iso: string) {
  const d = new Date(Date.parse(iso) + IST)
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`
}

/** "Sun 6 Dec, 8:00 PM" */
export const istWhen = (iso: string) => `${istDay(iso)}, ${istClock(iso)}`
