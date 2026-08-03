import { test, expect } from '@playwright/test'
import { BASE } from './helpers.js'

// Generating and copying a share link, and the full round-trip back.
test.describe('share export', () => {
  // Capture clipboard writes deterministically (robust across headless/CI)
  // while still letting the app's success path run.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__copied = undefined
      if (navigator.clipboard) {
        navigator.clipboard.writeText = (text) => {
          window.__copied = text
          return Promise.resolve()
        }
      }
    })
  })

  test('Copy share link puts a hash URL on the clipboard', async ({ page }) => {
    await page.goto(BASE)
    await page.locator('.tools .btn', { hasText: 'Copy share link' }).click()
    await expect(page.locator('.toast')).toHaveText('Share link copied')

    const url = await page.evaluate(() => window.__copied)
    expect(url).toContain('/meals-and-groceries/#')
    expect(url).toContain('list=')
    // readable, not base64: a known item name survives URL-decoding
    expect(decodeURIComponent(url)).toContain('Broccoli')
  })

  test('round-trips: copied link re-imports the same list', async ({ page }) => {
    await page.goto(BASE)
    const originalNames = await page.evaluate(() =>
      [...document.querySelectorAll('.name')].map((n) => n.textContent),
    )

    await page.locator('.tools .btn', { hasText: 'Copy share link' }).click()
    const url = await page.evaluate(() => window.__copied)

    // Start clean, then open the shared link fresh and Replace. goto to a
    // same-path URL that only adds a hash won't reload the document, so reload
    // to simulate a real visitor opening the link cold.
    await page.evaluate(() => localStorage.clear())
    await page.goto(url)
    await page.reload()
    await page.locator('.share-banner .btn', { hasText: 'Replace list' }).click()

    const roundTripNames = await page.evaluate(() =>
      [...document.querySelectorAll('.name')].map((n) => n.textContent),
    )
    expect(roundTripNames).toEqual(originalNames)
    await expect(page.locator('main section')).toHaveCount(5)
  })

  test('nothing to share on an empty list', async ({ page }) => {
    await page.goto(BASE)
    page.on('dialog', (d) => d.accept()) // confirm "Clear list"
    await page.locator('.tools .btn', { hasText: 'Clear list' }).click()
    await expect(page.locator('li.row')).toHaveCount(0)

    await page.locator('.tools .btn', { hasText: 'Copy share link' }).click()
    await expect(page.locator('.toast')).toHaveText('Nothing to share yet')
    expect(await page.evaluate(() => window.__copied)).toBeUndefined()
  })
})
