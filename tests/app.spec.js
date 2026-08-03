import { test, expect } from '@playwright/test'
import { BASE } from './helpers.js'

// Core app behavior — no password gate, localStorage persistence, and all the
// list-editing tools.
test.describe('core app', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE)
  })

  test('loads with no gate and the default list', async ({ page }) => {
    await expect(page.locator('.wrap')).toBeVisible()
    await expect(page.locator('#gate')).toHaveCount(0)
    await expect(page.locator('h1')).toHaveText('Grocery run')
    await expect(page.locator('main section')).toHaveCount(5)
    await expect(page.locator('li.row')).toHaveCount(23)
    await expect(page.locator('.tally b')).toHaveText('0 of 23')
  })

  test('checking an item updates the tally, persists, and survives reload', async ({ page }) => {
    await page.locator('li.row').first().click()
    await expect(page.locator('.tally b')).toHaveText('1 of 23')
    await expect(page.locator('li.row').first()).toHaveClass(/checked/)

    const saved = await page.evaluate(() => localStorage.getItem('grocery:list'))
    expect(saved).toContain('"done":true')

    await page.reload()
    await expect(page.locator('li.row.checked')).toHaveCount(1)
  })

  test('edit an item inline', async ({ page }) => {
    await page.locator('.pencil').nth(2).click()
    await page.locator('.form input[aria-label="Item name"]').fill('Green beans EDITED')
    await page.locator('.form .btn', { hasText: 'Save' }).click()
    await expect(page.locator('.name', { hasText: 'Green beans EDITED' })).toHaveCount(1)
  })

  test('add an item to a section', async ({ page }) => {
    await page.locator('.addline').first().click()
    await page.locator('.form input[aria-label="Item name"]').fill('Kiwi')
    await page.locator('.form input[aria-label="Quantity"]').fill('6')
    await page.locator('.form .btn', { hasText: 'Add item' }).click()
    await expect(page.locator('.name', { hasText: 'Kiwi' })).toHaveCount(1)
    await expect(page.locator('li.row')).toHaveCount(24)
  })

  test('add a section via prompt', async ({ page }) => {
    page.on('dialog', (d) => d.accept('Snacks'))
    await page.locator('.tools .btn', { hasText: 'Add a section' }).click()
    await expect(page.locator('.sec-name', { hasText: /^Snacks$/ })).toHaveCount(1)
    await expect(page.locator('main section')).toHaveCount(6)
  })

  test('uncheck all', async ({ page }) => {
    await page.locator('li.row').first().click()
    await expect(page.locator('.tally b')).toHaveText('1 of 23')
    await page.locator('.tools .btn', { hasText: 'Uncheck all' }).click()
    await expect(page.locator('.tally b')).toHaveText('0 of 23')
  })

  test('clear list resets to empty sections', async ({ page }) => {
    page.on('dialog', (d) => d.accept())
    await page.locator('.tools .btn', { hasText: 'Clear list' }).click()
    await expect(page.locator('main section')).toHaveCount(6)
    await expect(page.locator('li.row')).toHaveCount(0)
    const cleared = await page.evaluate(() => {
      const v = JSON.parse(localStorage.getItem('grocery:list') || '{}')
      return Array.isArray(v.sections) && v.sections.every((s) => s.items.length === 0)
    })
    expect(cleared).toBe(true)
  })

  test('paste-in replace and append', async ({ page }) => {
    await page.locator('details.load summary').click()
    await page.locator('textarea').fill('SNACKS\nPretzels | 1 bag | party')
    await page.locator('.load .btn', { hasText: 'Replace list' }).click()
    await expect(page.locator('main section')).toHaveCount(1)
    await expect(page.locator('.name', { hasText: 'Pretzels' })).toHaveCount(1)

    await page.locator('textarea').fill('SNACKS\nChips | 2')
    await page.locator('.load .btn', { hasText: 'Add to list' }).click()
    await expect(page.locator('.name', { hasText: 'Chips' })).toHaveCount(1)
    // merged into the existing Snacks section, not a new one
    await expect(page.locator('main section')).toHaveCount(1)
  })
})
