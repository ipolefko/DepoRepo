import { ablak, belep, expect, megnyit, nincsOldalraGorgetes, sorok, test } from './segedek.js'

const LISTAK = ['Készlet', 'Mozgásnapló', 'Termékek', 'Partnerek']
const ABLAKOK = [['Készlet', 'Korrekció'], ['Mozgásnapló', 'Sztornó'], ['Termékek', 'Új termék'], ['Partnerek', 'Új partner']]

for (const [nev, width, height] of [['telefon', 375, 760], ['tablet', 800, 900], ['kis laptop', 992, 760]]) {
  test.describe(`${nev} (${width} képpont)`, () => {
    test.use({ viewport: { width, height } })

    test('egyik oldalt sem kell oldalra görgetni', async ({ page }) => {
      await belep(page)
      for (const menupont of LISTAK) {
        await megnyit(page, menupont)
        await expect(sorok(page).first()).toBeVisible()
        expect(await nincsOldalraGorgetes(page), menupont).toBe(true)
      }
      for (const menupont of ['Bevételezés', 'Kiadás']) {
        await megnyit(page, menupont)
        expect(await nincsOldalraGorgetes(page), menupont).toBe(true)
      }
    })

    test('a felugró ablakok elférnek', async ({ page }) => {
      await belep(page)
      for (const [menupont, gomb] of ABLAKOK) {
        await megnyit(page, menupont)
        await page.getByRole('button', { name: gomb, exact: true }).first().click()
        const keret = await ablak(page).boundingBox()
        expect(keret.x, menupont).toBeGreaterThanOrEqual(0)
        expect(keret.y, menupont).toBeGreaterThanOrEqual(0)
        expect(keret.x + keret.width, menupont).toBeLessThanOrEqual(width)
        expect(keret.y + keret.height, menupont).toBeLessThanOrEqual(height)
        await page.getByRole('button', { name: 'Mégse' }).click()
      }
    })
  })
}

test.describe('telefonos menü', () => {
  test.use({ viewport: { width: 375, height: 760 } })

  test('nyitható, és választás után becsukódik', async ({ page }) => {
    await belep(page)
    const link = page.getByRole('link', { name: 'Kiadás' })
    await expect(link).toBeHidden()
    await page.getByRole('button', { name: 'Menü' }).click()
    await expect(link).toBeVisible()
    await link.click()
    await expect(page.getByRole('heading', { name: 'Kiadás' })).toBeVisible()
    await expect(link).toBeHidden()
  })
})
