import { belep, expect, hiba, sor, sorok, test } from './segedek.js'

const oszlop = (page, szam) => page.locator(`tbody tr td:nth-child(${szam})`).allInnerTexts()

test('az összes termék látszik, név szerint rendezve', async ({ page }) => {
  await belep(page)
  await expect(page.getByText('171 / 171 termék')).toBeVisible()
  await expect(sorok(page)).toHaveCount(171)
  const nevek = await oszlop(page, 2)
  const rendezve = [...nevek].sort((a, b) => a.localeCompare(b, 'hu', { numeric: true }))
  expect(nevek).toEqual(rendezve)
})

test('készlet szerint csökkenőbe rendezhető', async ({ page }) => {
  await belep(page)
  const fejlec = page.getByRole('button', { name: 'Készlet', exact: true })
  await fejlec.click()
  await fejlec.click()
  await expect(sorok(page).first()).toContainText('860')
  expect((await oszlop(page, 5)).slice(0, 3).map(parseFloat)).toEqual([860, 610, 600])
})

test('keres cikkszámra és névre, kis- és nagybetűtől függetlenül', async ({ page }) => {
  await belep(page)
  await page.getByLabel('Keresés').fill('13042')
  await expect(sorok(page)).toHaveCount(1)
  await page.getByLabel('Keresés').fill(' KÁBEL ')
  for (const nev of await oszlop(page, 2)) expect(nev.toLowerCase()).toContain('kábel')
})

test('a három szűrő együtt is működik, és törölhető', async ({ page }) => {
  await belep(page)
  await page.getByLabel('Keresés').fill('kábel')
  await page.getByLabel('Kategória').selectOption('RF átvitel')
  await expect(sorok(page)).toHaveCount(3)
  await page.getByLabel('Csak alacsony készlet').check()
  await expect(sorok(page)).toHaveCount(2)
  await page.getByRole('button', { name: 'Szűrők törlése' }).click()
  await expect(sorok(page)).toHaveCount(171)
})

test('nulla találatnál üzenetet ír ki', async ({ page }) => {
  await belep(page)
  await page.getByLabel('Keresés').fill('nincs ilyen termék')
  await expect(page.getByText('Nincs a szűrésnek megfelelő termék.')).toBeVisible()
})

test('az alacsony készlet határa pontos', async ({ page }) => {
  // Szimulált válasz, mert a mintaadatokban nincs ilyen határeset
  const termek = (itemNumber, adatok) => ({
    itemNumber,
    productName: `Termék ${itemNumber}`,
    unitsOfMeasure: 'db',
    minStockLevel: 10,
    productStatus: 1,
    category: 12,
    ...adatok,
  })
  await page.route('**/api/stock', (keres) =>
    keres.fulfill({
      headers: { 'access-control-allow-origin': '*' },
      json: [
        termek(1, { currentStock: 10 }),
        termek(2, { currentStock: 9 }),
        termek(3, { currentStock: 0, productStatus: 0 }),
      ],
    }),
  )
  await belep(page)
  await expect(sor(page, 'Termék 1')).not.toContainText('alacsony')
  await expect(sor(page, 'Termék 2')).toContainText('alacsony')
  await expect(sor(page, 'Termék 3')).toContainText('inaktív')
  await expect(sor(page, 'Termék 3')).not.toContainText('alacsony')
})

test('hálózati hiba után a Frissítés gombbal helyreáll', async ({ page }) => {
  await page.route('**/api/stock', (keres) => keres.abort())
  await belep(page)
  await expect(hiba(page)).toContainText('Nem érhető el a szerver')
  await page.unroute('**/api/stock')
  await page.getByRole('button', { name: 'Frissítés' }).click()
  await expect(sorok(page)).toHaveCount(171)
  await expect(hiba(page)).toHaveCount(0)
})
