import { ablak, apiHivas, belep, ervenyes, expect, hiba, keszlet, kiad, megnyit, mozgasok, siker, sor, sorok, test } from './segedek.js'

const TERMEK = 13062 // Nagel-Clip, kezdetben 600 db
const rogzit = (page) => page.getByRole('button', { name: 'Korrekció rögzítése' })

async function korrekcioMegnyitas(page, cikkszam = TERMEK) {
  await page.getByLabel('Keresés').fill(String(cikkszam))
  await sor(page, cikkszam).getByRole('button', { name: 'Korrekció' }).click()
}

async function kitolt(page, ujKeszlet) {
  await page.getByLabel('Valódi készlet').fill(String(ujKeszlet))
  await page.getByLabel('Partner').selectOption('Kábeles Kft')
  await page.getByLabel('Indoklás').fill('Leltár')
}

test('a különbséget rögzíti, dupla kattintásra is egyszer', async ({ page }) => {
  await belep(page)
  await korrekcioMegnyitas(page)
  await expect(page.getByLabel('Valódi készlet')).toHaveValue('600')
  await kitolt(page, 610)
  await expect(ablak(page)).toContainText('Eltérés: +10 db')
  await kitolt(page, 595)
  await expect(ablak(page)).toContainText('Eltérés: -5 db')
  await rogzit(page).dblclick()
  await expect(siker(page)).toContainText('600 → 595 db')

  const korrekciok = (await mozgasok(TERMEK)).filter((m) => m.mvmCode === 3)
  expect(korrekciok).toHaveLength(1)
  expect(korrekciok[0]).toMatchObject({ quantity: -5, partnerId: 1, description: 'Leltár' })
  await expect(sor(page, TERMEK)).toContainText('595')
})

test('nulláról és nullára is lehet korrigálni', async ({ page }) => {
  await belep(page)
  for (const uj of [3, 0]) {
    await korrekcioMegnyitas(page, 11075)
    await kitolt(page, uj)
    await rogzit(page).click()
    await expect(siker(page)).toContainText(`→ ${uj} db`)
  }
  expect(await keszlet(11075)).toBe(0)
})

test('hibás vagy hiányzó adatot nem fogad el', async ({ page }) => {
  await belep(page)
  await korrekcioMegnyitas(page)
  expect(await ervenyes(page.getByLabel('Partner'))).toBe(false)
  expect(await ervenyes(page.getByLabel('Indoklás'))).toBe(false)
  for (const ertek of ['-1', '1.5', '33368', '']) {
    await page.getByLabel('Valódi készlet').fill(ertek)
    expect(await ervenyes(page.getByLabel('Valódi készlet')), `készlet: ${ertek}`).toBe(false)
  }
})

test('eltérés nélkül a backend elutasítja', async ({ page }) => {
  await belep(page)
  await korrekcioMegnyitas(page)
  await kitolt(page, 600)
  await rogzit(page).click()
  await expect(hiba(page)).toHaveText('Nincs készleteltérés.')
})

test('ha közben változott a készlet, figyelmeztet, és nem ment', async ({ page }) => {
  await belep(page)
  await korrekcioMegnyitas(page)
  await kitolt(page, 595)
  await kiad(TERMEK, 20)
  await rogzit(page).click()
  await expect(hiba(page)).toContainText('most 580 db')
  await expect(ablak(page)).toContainText('Eltérés: +15 db')
  expect(await keszlet(TERMEK)).toBe(580)

  await page.getByLabel('Valódi készlet').fill('575')
  await rogzit(page).click()
  await expect(siker(page)).toContainText('580 → 575 db')
})

test('inaktív terméknél nincs Korrekció gomb', async ({ page }) => {
  await apiHivas(`/products/${TERMEK}/status?active=false`, 'PATCH')
  await belep(page)
  await expect(sor(page, TERMEK)).toContainText('inaktív')
  await expect(sor(page, TERMEK).getByRole('button')).toHaveCount(0)
})

test('a korrekció a naplóból sztornózható', async ({ page }) => {
  await apiHivas('/movements/correction', 'POST', {
    itemNumber: TERMEK, newStock: 595, partnerId: 1, description: 'Sérült darabok',
  })
  await belep(page)
  await megnyit(page, 'Mozgásnapló')
  await sor(page, 'Sérült darabok').getByRole('button', { name: 'Sztornó' }).click()
  await page.getByLabel('Indoklás').fill('Megkerült')
  await page.getByRole('button', { name: 'Sztornózás' }).click()
  await expect(siker(page)).toContainText('Új készlet: 600 db')
})

test('a leltárellenőr korrigálhat', async ({ page }) => {
  await belep(page, 'teszt_leltar')
  await korrekcioMegnyitas(page)
  await kitolt(page, 599)
  await rogzit(page).click()
  await expect(siker(page)).toContainText('600 → 599 db')
})

test('a csak olvasó nem látja a Korrekció gombot', async ({ page }) => {
  await belep(page, 'teszt_olvaso')
  await expect(sorok(page)).toHaveCount(171)
  await expect(page.locator('tbody').getByRole('button')).toHaveCount(0)
})
