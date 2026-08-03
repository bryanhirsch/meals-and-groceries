import { test, expect } from '@playwright/test'
import { BASE } from './helpers.js'

// The site must be self-describing for AI assistants: a plain fetch of the URL
// and of /llms.txt should explain how to build a working share link, and a link
// built exactly as documented must actually import.
test.describe('AI-assistant instructions', () => {
  test('the served HTML carries assistant instructions without running JS', async ({ request }) => {
    const res = await request.get(BASE)
    expect(res.ok()).toBeTruthy()
    const html = await res.text()
    expect(html).toContain('FOR AI ASSISTANTS')          // head comment
    expect(html).toContain('name="description"')
    expect(html).toContain('For AI assistants')          // noscript heading
    expect(html).toContain('#list=')
    expect(html).toContain('llms.txt')
  })

  test('llms.txt is served and specifies the share-link format', async ({ request }) => {
    const res = await request.get(BASE + 'llms.txt')
    expect(res.ok()).toBeTruthy()
    const txt = await res.text()
    expect(txt).toContain('#list=')
    expect(txt).toContain('Item | quantity | note')
    expect(txt).toContain('https://bryanhirsch.github.io/meals-and-groceries/')
  })

  // The exact worked example from llms.txt must round-trip through the app.
  test('the documented example link imports as specified', async ({ page }) => {
    const listText = [
      'Produce:',
      'Broccoli | 2 heads | for the quiche',
      'Lemon | 1',
      '',
      'Dairy & Eggs:',
      'Feta | 5 oz',
    ].join('\n')
    const hash =
      '#list=' + encodeURIComponent(listText) +
      '&title=' + encodeURIComponent('Weekend cooking') +
      '&range=' + encodeURIComponent('Sat – Sun')

    await page.goto(BASE + hash)
    await expect(page.locator('.share-banner')).toContainText('3 items across 2 sections')

    await page.locator('.share-banner .btn', { hasText: 'Replace list' }).click()
    await expect(page.locator('main section')).toHaveCount(2)
    await expect(page.locator('li.row')).toHaveCount(3)
    await expect(page.locator('h1')).toHaveText('Weekend cooking')
    await expect(page.locator('.range')).toContainText('Sat – Sun')
    await expect(page.locator('.name', { hasText: 'Broccoli' })).toHaveCount(1)
  })

  test('the in-app tip links to llms.txt', async ({ page }) => {
    await page.goto(BASE)
    const tip = page.locator('.ai-tip')
    await expect(tip).toBeVisible()
    await expect(tip.locator('a[href="llms.txt"]')).toHaveCount(1)
  })
})
