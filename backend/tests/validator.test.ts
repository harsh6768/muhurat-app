import { describe, expect, it } from 'vitest'
import { validatePost } from '../validators/postValidator'

const ok = { type: 'reel', caption: 'POV: you are the cousin handling rooms', media: ['https://x.supabase.co/a.mp4'], postAt: '2026-12-06T14:30:00.000Z' }

describe('validatePost', () => {
  it('accepts a good Reel and fills defaults', () => {
    expect(validatePost(ok)).toEqual({ ...ok, toInstagram: true, toFacebook: true })
  })
  it('checks media counts per type', () => {
    expect(() => validatePost({ ...ok, media: [] })).toThrow('exactly 1 video')
    expect(() => validatePost({ ...ok, type: 'carousel' })).toThrow('2 to 10 photos')
    expect(() => validatePost({ ...ok, type: 'story' })).toThrow('post type')
    expect(() => validatePost({ ...ok, media: ['http://not-https/a.mp4'] })).toThrow('again')
  })
  it('enforces Instagram caption limits', () => {
    expect(() => validatePost({ ...ok, caption: 'a'.repeat(2201) })).toThrow('2,200')
    expect(() => validatePost({ ...ok, caption: Array.from({ length: 31 }, (_, i) => `#tag${i}`).join(' ') })).toThrow('30 hashtags')
    expect(validatePost({ ...ok, caption: '#शादी #ShaadiSeason' }).caption).toBe('#शादी #ShaadiSeason')
  })
  it('needs a time and at least one place to post', () => {
    expect(() => validatePost({ ...ok, postAt: 'soon' })).toThrow('date and time')
    expect(() => validatePost({ ...ok, toInstagram: false, toFacebook: false })).toThrow('Instagram, Facebook or both')
  })
})
