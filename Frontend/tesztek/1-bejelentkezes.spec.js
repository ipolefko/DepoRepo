import { belep, expect, hiba, test } from './segedek.js'

test('belépés nélkül a bejelentkezéshez irányít', async ({ page }) => {
  await page.goto('/naplo')
  await expect(page).toHaveURL('/bejelentkezes')
})

test('üres űrlapot nem küld el', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Belépés' }).click()
  await expect(page).toHaveURL('/bejelentkezes')
  await expect(hiba(page)).toHaveCount(0)
})

test('hibás jelszónál hibaüzenetet ír ki', async ({ page }) => {
  await belep(page, 'depo_admin', 'rossz-jelszo')
  await expect(hiba(page)).toContainText('Hibás belépési adatok')
})

test('helyes adatokkal beléptet, és frissítés után is bent marad', async ({ page }) => {
  await belep(page)
  await expect(page.getByRole('navigation')).toContainText('Adminisztrátor')
  await page.reload()
  await expect(page.getByRole('navigation')).toContainText('depo_admin')
})

test('belépve a bejelentkezés és az ismeretlen cím is a készletre visz', async ({ page }) => {
  await belep(page)
  await expect(page.getByRole('heading', { name: 'Készlet' })).toBeVisible()
  for (const cim of ['/bejelentkezes', '/nincs-ilyen']) {
    await page.goto(cim)
    await expect(page).toHaveURL('/')
  }
})

test('kilépéskor törli a tárolt tokent', async ({ page }) => {
  await belep(page)
  await page.getByRole('button', { name: 'Kilépés' }).click()
  await expect(page).toHaveURL('/bejelentkezes')
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0)
})

test('a token lejártakor magától kiléptet', async ({ page }) => {
  await belep(page)
  await expect(page.getByRole('navigation')).toBeVisible()
  // Átírjuk a lejáratot, hogy ne kelljen egy órát várni
  await page.evaluate(() => {
    const adat = JSON.parse(sessionStorage.depo_felhasznalo)
    adat.expires = new Date(Date.now() + 2000).toISOString()
    sessionStorage.depo_felhasznalo = JSON.stringify(adat)
  })
  await page.reload()
  await expect(page.getByRole('navigation')).toBeVisible()
  await expect(page).toHaveURL('/bejelentkezes')
})

test('ha a backend 401-et küld, kiléptet', async ({ page }) => {
  await page.route('**/api/stock', (keres) =>
    keres.fulfill({ status: 401, headers: { 'access-control-allow-origin': '*' } }),
  )
  await belep(page)
  await expect(page).toHaveURL('/bejelentkezes')
})

test('leállt backendnél érthető hibát ír ki, és újra próbálható', async ({ page }) => {
  await page.route('**/api/auth/login', (keres) => keres.abort())
  await belep(page)
  await expect(hiba(page)).toContainText('Nem érhető el a szerver')
  await expect(page.getByRole('button', { name: 'Belépés' })).toBeEnabled()
})
