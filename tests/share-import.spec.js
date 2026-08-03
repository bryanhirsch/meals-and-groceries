import { test, expect } from '@playwright/test'
import { BASE, hashUrl } from './helpers.js'

// Importing a shared list from the URL hash.
test.describe('share import', () => {
  const SHARED = 'Produce:\nKiwi | 6 | ripe\nMango | 2\n\nSnacks:\nPretzels | 1 bag'

  test('a link with a list shows the banner with correct counts', async ({ page }) => {
    await page.goto(hashUrl({ list: SHARED }))
    const banner = page.locator('.share-banner')
    await expect(banner).toBeVisible()
    await expect(banner).toContainText('3 items across 2 sections')
  })

  test('Replace swaps the list, applies title/range, and clears the hash', async ({ page }) => {
    await page.goto(hashUrl({ list: SHARED, title: 'Camping trip', range: 'Aug 10–12' }))
    await page.locator('.share-banner .btn', { hasText: 'Replace list' }).click()

    await expect(page.locator('main section')).toHaveCount(2)
    await expect(page.locator('li.row')).toHaveCount(3)
    await expect(page.locator('h1')).toHaveText('Camping trip')
    await expect(page.locator('.range')).toContainText('Aug 10–12')
    await expect(page.locator('.name', { hasText: 'Kiwi' })).toHaveCount(1)
    await expect(page.locator('.share-banner')).toHaveCount(0)
    expect(await page.evaluate(() => location.hash)).toBe('')

    // persisted
    await page.reload()
    await expect(page.locator('li.row')).toHaveCount(3)
  })

  test('Add merges into an existing same-named section', async ({ page }) => {
    // Default list already has a "Produce" section (8 items).
    await page.goto(hashUrl({ list: 'Produce:\nKiwi | 6' }))
    await page.locator('.share-banner .btn', { hasText: 'Add to list' }).click()

    // Still 5 sections (merged into Produce, not appended as a new one).
    await expect(page.locator('main section')).toHaveCount(5)
    await expect(page.locator('li.row')).toHaveCount(24)
    await expect(page.locator('.name', { hasText: 'Kiwi' })).toHaveCount(1)
    expect(await page.evaluate(() => location.hash)).toBe('')
  })

  test('Dismiss changes nothing and clears the hash', async ({ page }) => {
    await page.goto(hashUrl({ list: SHARED }))
    await page.locator('.share-banner .btn', { hasText: 'Dismiss' }).click()
    await expect(page.locator('.share-banner')).toHaveCount(0)
    await expect(page.locator('main section')).toHaveCount(5)
    await expect(page.locator('li.row')).toHaveCount(23)
    expect(await page.evaluate(() => location.hash)).toBe('')
  })

  test('no banner for a plain URL', async ({ page }) => {
    await page.goto(BASE)
    await expect(page.locator('.share-banner')).toHaveCount(0)
  })

  test('no banner for a hash with no usable list', async ({ page }) => {
    await page.goto(BASE + '#list=' + encodeURIComponent('   \n  '))
    await expect(page.locator('.share-banner')).toHaveCount(0)
    await expect(page.locator('li.row')).toHaveCount(23)
  })
})
