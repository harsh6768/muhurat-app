// Types shared by the app (frontend) and the API (backend).

export type PostType = 'image' | 'carousel' | 'reel'
/** draft -> waiting (sent for OK) -> approved -> posting -> posted, or failed after 3 tries. */
export type PostStatus = 'draft' | 'waiting' | 'approved' | 'posting' | 'posted' | 'failed'

export interface Post {
  id: string
  workspaceId: string
  type: PostType
  caption: string
  /** Public URLs of the photos or the video, in order. */
  media: string[]
  /** ISO time. Shown and picked in IST. */
  postAt: string
  toInstagram: boolean
  toFacebook: boolean
  status: PostStatus
  attempts: number
  instagramId: string | null
  facebookId: string | null
  error: string | null
  /** Set when the post was made by Trip mode. */
  tripId: string | null
  createdAt: string
}

export interface PostEvent { at: string; what: string; by: string | null }

export interface Channel { kind: 'instagram' | 'facebook'; name: string }

export interface Workspace { id: string; name: string; feedToken: string; channels: Channel[] }

/** A trip made with Trip mode, with how many of its posts are in each state. */
export interface Trip { id: string; workspaceId: string; name: string; createdAt: string; posts: number; posted: number; drafts: number }

/** What the app sends to make a trip: its name and the planned posts (shared/tripPlan.ts), media already uploaded. */
export interface TripInput { name: string; posts: PostInput[] }

/** What the app sends to create or change a post. */
export type PostInput = Pick<Post, 'type' | 'caption' | 'media' | 'postAt' | 'toInstagram' | 'toFacebook'>

export const STATUS_LABEL: Record<PostStatus, string> = {
  draft: 'Draft',
  waiting: 'Waiting for OK',
  approved: 'Approved',
  posting: 'Posting now',
  posted: 'Posted',
  failed: 'Failed',
}

/** Instagram's own limits, checked before saving so a post never fails at posting time for these. */
export const LIMITS = { caption: 2200, hashtags: 30, carouselMax: 10 }
