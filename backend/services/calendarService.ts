// The private calendar feed (.ics) each business can add to Google, Apple or Outlook Calendar.
import { STATUS_LABEL, type Post } from '../../shared/types'

const stamp = (iso: string) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '')
// Calendar text: escape \ ; , and new lines; fold lines over 75 characters.
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
const fold = (line: string) => line.match(/.{1,74}/gu)?.join('\r\n ') ?? line

const KIND = { image: 'Photo', carousel: 'Carousel', reel: 'Reel' }

export function ics(name: string, posts: Post[], appUrl: string, now = new Date().toISOString()): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Muhurat//Posts//EN', `X-WR-CALNAME:${esc(`${name} posts`)}`, 'X-WR-TIMEZONE:Asia/Kolkata']
  for (const p of posts) {
    const title = p.caption.split('\n')[0].slice(0, 60) || KIND[p.type]
    const end = new Date(Date.parse(p.postAt) + 15 * 60_000).toISOString()
    lines.push('BEGIN:VEVENT', `UID:${p.id}@muhurat`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(p.postAt)}`, `DTEND:${stamp(end)}`,
      `SUMMARY:${esc(`${KIND[p.type]}: ${title} (${STATUS_LABEL[p.status]})`)}`,
      `DESCRIPTION:${esc(`${p.caption}\n\nOpen in Muhurat: ${appUrl}/posts/${p.id}`)}`, 'END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  return lines.map(fold).join('\r\n') + '\r\n'
}
