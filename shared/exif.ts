// Reads when a JPEG photo was taken (EXIF DateTimeOriginal) from its first bytes. No library: ~40 lines.
// Phones write the local time with no zone; Muhurat is for India, so it is read as IST.
import { fromIst } from './time'

/** Milliseconds since 1970, or null when the photo has no date (screenshots, WhatsApp-forwarded photos, PNGs). */
export function exifTakenAt(buf: ArrayBuffer): number | null {
  const v = new DataView(buf)
  if (v.byteLength < 4 || v.getUint16(0) !== 0xffd8) return null
  let p = 2
  while (p + 4 <= v.byteLength) {
    const marker = v.getUint16(p)
    const len = v.getUint16(p + 2)
    if (marker === 0xffe1 && p + 10 <= v.byteLength && v.getUint32(p + 4) === 0x45786966) return readTiff(v, p + 10) // "Exif"
    if ((marker & 0xff00) !== 0xff00 || marker === 0xffda) return null // bad data, or the image itself started
    p += 2 + len
  }
  return null
}

function readTiff(v: DataView, t: number): number | null {
  try {
    const le = v.getUint16(t) === 0x4949 // "II" = little-endian
    const u16 = (o: number) => v.getUint16(o, le)
    const u32 = (o: number) => v.getUint32(o, le)
    const find = (ifd: number, tag: number) => {
      const n = u16(ifd)
      for (let i = 0; i < n; i++) { const e = ifd + 2 + i * 12; if (u16(e) === tag) return u32(e + 8) }
      return null
    }
    const ifd0 = t + u32(t + 4)
    const exif = find(ifd0, 0x8769)
    const at = (exif !== null && find(t + exif, 0x9003)) || find(ifd0, 0x0132) // DateTimeOriginal, else DateTime
    if (!at) return null
    const s = Array.from({ length: 19 }, (_, i) => String.fromCharCode(v.getUint8(t + at + i))).join('')
    const m = /^(\d{4}):(\d\d):(\d\d) (\d\d:\d\d)/.exec(s)
    if (!m || m[1] === '0000') return null
    const ms = Date.parse(fromIst(`${m[1]}-${m[2]}-${m[3]}`, m[4]))
    return Number.isNaN(ms) ? null : ms
  } catch { return null } // cut-off or odd EXIF: fall back to the file's date
}
