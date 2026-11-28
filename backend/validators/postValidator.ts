// Checks what the app sends for a post, so a post never fails at posting time for something we could catch now.
import { LIMITS, type PostInput, type PostType } from '../../shared/types'
import { AppError } from '../errors'

const TYPES: PostType[] = ['image', 'carousel', 'reel']
const isUrl = (u: unknown) => typeof u === 'string' && /^https:\/\/\S+$/.test(u) && u.length < 1000

export function validatePost(b: Record<string, unknown>): PostInput {
  const type = b.type as PostType
  if (!TYPES.includes(type)) throw new AppError(400, 'Pick a post type: photo, carousel or Reel.')
  const media = b.media
  if (!Array.isArray(media) || !media.every(isUrl)) throw new AppError(400, 'Add the photos or video again.')
  if (type === 'image' && media.length !== 1) throw new AppError(400, 'A photo post needs exactly 1 photo.')
  if (type === 'reel' && media.length !== 1) throw new AppError(400, 'A Reel needs exactly 1 video.')
  if (type === 'carousel' && (media.length < 2 || media.length > LIMITS.carouselMax))
    throw new AppError(400, `A carousel needs 2 to ${LIMITS.carouselMax} photos.`)
  const caption = typeof b.caption === 'string' ? b.caption : ''
  if (caption.length > LIMITS.caption) throw new AppError(400, `Captions can be up to ${LIMITS.caption.toLocaleString('en-IN')} characters.`)
  if ((caption.match(/#[\p{L}\p{N}_]+/gu) ?? []).length > LIMITS.hashtags) throw new AppError(400, `Instagram allows up to ${LIMITS.hashtags} hashtags.`)
  const postAt = typeof b.postAt === 'string' && !Number.isNaN(Date.parse(b.postAt)) ? new Date(b.postAt).toISOString() : null
  if (!postAt) throw new AppError(400, 'Pick a date and time.')
  const toInstagram = b.toInstagram !== false
  const toFacebook = b.toFacebook !== false
  if (!toInstagram && !toFacebook) throw new AppError(400, 'Pick Instagram, Facebook or both.')
  return { type, caption, media, postAt, toInstagram, toFacebook }
}

export function validateName(b: Record<string, unknown>): string {
  const name = typeof b.name === 'string' ? b.name.trim() : ''
  if (!name || name.length > 80) throw new AppError(400, 'Enter your business name (up to 80 characters).')
  return name
}
