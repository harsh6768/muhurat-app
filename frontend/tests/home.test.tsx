import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Home from '../pages/Home'

describe('homepage', () => {
  const html = renderToStaticMarkup(<Home />)
  it('marks features that are not built yet as coming soon', () => {
    expect(html).toMatch(/WhatsApp approval <span class="soon">Coming soon/)
    expect(html).toMatch(/Festival reminders <span class="soon">Coming soon/)
  })
  it('has a way to start from the top and the bottom', () => {
    expect(html.match(/Start free with Google/g)?.length).toBe(2)
  })
})
