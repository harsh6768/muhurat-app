import { renderToStaticMarkup } from 'react-dom/server'
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import Home from '../pages/Home'
import { DEMO, stepsOf } from '../lib/homeDemo'

describe('homepage', () => {
  const html = renderToStaticMarkup(<Home />)
  it('marks features that are not built yet as coming soon', () => {
    expect(html).toMatch(/WhatsApp approval <span class="soon">Coming soon/)
    expect(html).toMatch(/Festival reminders <span class="soon">Coming soon/)
  })
  it('has a way to start from the top and the bottom', () => {
    expect(html.match(/Start free with Google/g)?.length).toBe(2)
  })
  it('has the live posting timetable in the hero and a numbered index of what you get', () => {
    expect(html).toContain('Rangrez Studio · sample week')
    expect(html.match(/class="tt-row/g)?.length).toBe(6)
    expect(html).toMatch(/<span class="n">07<\/span>/)
    expect(html).toContain("Sound familiar?")
    expect(html).toContain("class=\"stage3d\"")
  })
  it('does not use the words we keep out of our copy', () => {
    expect(html).not.toMatch(/elevate|unleash|seamless|game.?changer|next.?gen|revolutioni/i)
  })
  it('never shows a testimonial or a customer count, since we have none yet', () => {
    expect(html).not.toMatch(/testimonial|trusted by|\d[\d,]* (businesses|customers|users)/i)
  })
  it('opens with the live demo on the first feature, with a pause button', () => {
    expect(html).toContain('role="tablist"')
    expect(html.match(/role="tab"/g)?.length).toBe(DEMO.length)
    expect(html).toContain(DEMO[0].laptop[0].spots[0].label)
    expect(html).toContain('>Pause</button>')
  })
})

describe('homepage demo data', () => {
  it('has a laptop and a phone screen for every feature, and every screen file exists', () => {
    for (const t of DEMO) {
      expect(t.laptop.length).toBeGreaterThan(0)
      expect(t.phone.length).toBeGreaterThan(0)
      for (const f of [...t.laptop, ...t.phone]) expect(existsSync(`public/home/${f.img}`)).toBe(true)
    }
  })
  it('keeps every pointer box inside its screen', () => {
    for (const t of DEMO) for (const f of [...t.laptop, ...t.phone]) for (const s of f.spots) {
      expect(s.x).toBeGreaterThanOrEqual(0); expect(s.y).toBeGreaterThanOrEqual(0)
      expect(s.x + s.w).toBeLessThanOrEqual(100.5); expect(s.y + s.h).toBeLessThanOrEqual(100.5)
      expect(s.label.length).toBeLessThan(48)
    }
  })
  it('plays the steps of a feature across its screens in order', () => {
    const steps = stepsOf(DEMO[1].phone)
    expect(steps[0].frame).toBe(0)
    expect(steps.at(-1)!.frame).toBe(DEMO[1].phone.length - 1)
  })
})
