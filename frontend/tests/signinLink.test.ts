import { describe, expect, it } from 'vitest'
import { wantsSignIn } from '../App'

describe('sign-in link from the website', () => {
  it('starts Google sign-in only for ?signin=google', () => {
    expect(wantsSignIn('?signin=google')).toBe(true)
    expect(wantsSignIn('?signin=facebook')).toBe(false)
    expect(wantsSignIn('')).toBe(false)
  })
})
