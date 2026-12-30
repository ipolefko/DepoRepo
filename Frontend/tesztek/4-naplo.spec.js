import { ablak, belep, bevetelez, ervenyes, expect, hiba, keszlet, kiad, megnyit, mozgasok, siker, sor, sorok, test } from './segedek.js'

const TERMEK = 11080 // Kismegszakító, kezdetben 0 db

async function naploMegnyitas(page, nev) {
  await belep(page, nev)
  await megnyit(page, 'Mozgásnapló')
}

test('minden mozgás látszik névvel, előjellel és helyi idővel', async ({ page }) => {
  await bevetelez(TERMEK, 50, 'Szállítólevél 12')
  await kiad(TERMEK, 20)
  await naploMegnyitas(page)
  await expect(sorok(page)).toHaveCount(5)
  await expect(sor(page, 'Szállítólevél 12')).toContainText('+50 db')
  await expect(sor(page, 'Szállítólevél 12')).toContainText('Villanyos Bt.')

  const kiadas = sor(page, '-20 db')
  await expect(kiadas).toContainText('Kismegszakító')
  await expect(kiadas).toContainText('Kábel Ábel')
  await expect(kiadas).toContainText('depo_admin')
  const utc = (await mozgasok(TERMEK)).find((m) => m.quantity === -20).createdAt.replace(/Z?$/, 'Z')
  const helyi = new Date(utc).toLocaleString('hu-HU', {
    dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Budapest',
  })
  await expect(kiadas).toContainText(helyi)
})

test('típusra és időszakra szűr', async ({ page }) => {
  await bevetelez(TERMEK, 5)
  await kiad(TERMEK, 1)
  await naploMegnyitas(page)
  await page.getByLabel('Típus').selectOption('Bevételezés')
  await expect(sorok(page)).toHaveCount(4)
  const ma = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Budapest' })
  await page.getByLabel('Ettől a naptól').fill(ma)
  await expect(sorok(page)).toHaveCount(1)
  await page.getByLabel('Eddig a napig').fill('2026-11-01')
  await expect(page.getByText('Nincs a szűrésnek megfelelő mozgás.')).toBeVisible()
  await page.getByRole('button', { name: 'Szűrők törlése' }).click()
  await expect(sorok(page)).toHaveCount(5)
})

test('az éjfél körüli mozgás a helyi naphoz tartozik, a sztornózott tétel jelölve van', async ({ page }) => {
  // Szimulált válasz: a backend az originalMovementId mezőt egyelőre nem küldi
  const mozgas = (trId, createdAt, adatok) => ({
    trId, createdAt, itemNumber: 13042, quantity: 1, mvmCode: 1, description: null,
    partnerId: 1, createdBy: 1, originalMovementId: null, ...adatok,
  })
  await page.route('**/api/movements', (keres) =>
    keres.fulfill({
      headers: { 'access-control-allow-origin': '*' },
      json: [
        mozgas(9, '2026-12-29T23:30:00Z', { quantity: -1, mvmCode: 4, originalMovementId: 8 }),
        mozgas(8, '2026-12-29T23:10:00'), // „Z” nélkül is UTC: helyi idő szerint 30-án 0:10
        mozgas(7, '2026-12-29T10:00:00Z', { quantity: 3 }),
      ],
    }),
  )
  await naploMegnyitas(page)
  await expect(sorok(page).nth(1)).toContainText('sztornózva')
  await expect(sorok(page).nth(1).getByRole('button')).toHaveCount(0)
  await expect(sorok(page).nth(2).getByRole('button', { name: 'Sztornó' })).toBeVisible()
  await page.getByLabel('Ettől a naptól').fill('2026-12-30')
  await expect(sorok(page)).toHaveCount(2)
})

test('a sztornó ellentétes tételt ír, és csak egyszer lehetséges', async ({ page }) => {
  await bevetelez(TERMEK, 5)
  await naploMegnyitas(page)
  await sor(page, '+5 db').getByRole('button', { name: 'Sztornó' }).click()
  await expect(ablak(page)).toContainText('Bevételezés: 11080 – Kismegszakító DC 1P C6, 5 db')
  await page.getByLabel('Indoklás').fill('Rossz termék')
  await page.getByRole('button', { name: 'Sztornózás' }).click()
  await expect(siker(page)).toContainText('Új készlet: 0 db')

  const sztorno = (await mozgasok(TERMEK)).find((m) => m.mvmCode === 4)
  expect(sztorno).toMatchObject({ quantity: -5, description: 'Rossz termék' })
  await expect(sor(page, 'Rossz termék').getByRole('button')).toHaveCount(0)

  await sor(page, '+5 db').getByRole('button', { name: 'Sztornó' }).click()
  await page.getByLabel('Indoklás').fill('Még egyszer')
  await page.getByRole('button', { name: 'Sztornózás' }).click()
  await expect(hiba(page)).toHaveText('Ezt a mozgást már sztornózták.')
})

test('a sztornó indoklása kötelező', async ({ page }) => {
  await naploMegnyitas(page)
  await sorok(page).first().getByRole('button', { name: 'Sztornó' }).click()
  const indok = page.getByLabel('Indoklás')
  expect(await ervenyes(indok)).toBe(false)
  await indok.fill('   ')
  expect(await ervenyes(indok)).toBe(false)
})

test('a Mégse gomb és az Escape is változtatás nélkül bezár', async ({ page }) => {
  await bevetelez(TERMEK, 5)
  await naploMegnyitas(page)
  const gomb = sor(page, '+5 db').getByRole('button', { name: 'Sztornó' })
  await gomb.click()
  await page.getByLabel('Indoklás').fill('Mégsem kell')
  await page.getByRole('button', { name: 'Mégse' }).click()
  await expect(ablak(page)).toHaveCount(0)
  await gomb.click()
  await expect(page.getByLabel('Indoklás')).toHaveValue('')
  await page.keyboard.press('Escape')
  await expect(ablak(page)).toHaveCount(0)
  expect(await keszlet(TERMEK)).toBe(5)
})

test('negatív készletet okozó sztornót a backend elutasít', async ({ page }) => {
  await bevetelez(TERMEK, 50)
  await kiad(TERMEK, 20)
  await naploMegnyitas(page)
  await sor(page, '+50 db').getByRole('button', { name: 'Sztornó' }).click()
  await page.getByLabel('Indoklás').fill('Teszt')
  await page.getByRole('button', { name: 'Sztornózás' }).click()
  await expect(hiba(page)).toHaveText('A sztornó negatív készletet eredményezne.')
  expect(await keszlet(TERMEK)).toBe(30)
})

for (const [nev, gombok] of [['teszt_raktaros', 3], ['teszt_leltar', 0], ['teszt_olvaso', 0]]) {
  test(`${nev} a három mintatételnél ennyi Sztornó gombot lát: ${gombok}`, async ({ page }) => {
    await naploMegnyitas(page, nev)
    await expect(sorok(page)).toHaveCount(3)
    await expect(page.locator('tbody').getByRole('button', { name: 'Sztornó' })).toHaveCount(gombok)
  })
}
