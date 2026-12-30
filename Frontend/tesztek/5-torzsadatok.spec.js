import { ablak, apiHivas, belep, ervenyes, expect, hiba, kiad, megnyit, siker, sor, sorok, test } from './segedek.js'

const UJ_TERMEK = { itemNumber: 90001, productName: 'Teszt lámpa 10W', unitsOfMeasure: 'db', minStockLevel: 5, category: 12 }
const ment = (page) => page.getByRole('button', { name: 'Mentés' }).click()
const valaszthatok = (page, lista) =>
  page.locator(`#${lista}-lista option`).evaluateAll((elemek) => elemek.map((elem) => elem.value))

test.describe('Termékek', () => {
  test.beforeEach(async ({ page }) => {
    await belep(page)
    await megnyit(page, 'Termékek')
  })

  test('új termék felvétele, foglalt cikkszám után is', async ({ page }) => {
    await page.getByRole('button', { name: 'Új termék' }).click()
    const urlap = ablak(page)
    await urlap.getByLabel('Cikkszám').fill('11075')
    await urlap.getByLabel('Megnevezés').fill('  Teszt lámpa 10W ')
    await urlap.getByLabel('Kategória').selectOption('villamosság')
    await urlap.getByLabel('Egység').fill('db')
    await urlap.getByLabel('Minimum készlet').fill('5')
    await ment(page)
    await expect(hiba(page)).toHaveText('Ez a cikkszám már létezik.')

    // A beírt adatok megmaradtak, elég a cikkszámot javítani
    await urlap.getByLabel('Cikkszám').fill('90001')
    await ment(page)
    await expect(siker(page)).toHaveText('Elmentve: 90001 – Teszt lámpa 10W.')
    expect(await apiHivas('/products/90001')).toMatchObject({ ...UJ_TERMEK, productStatus: 1 })
    await expect(sorok(page)).toHaveCount(172)
  })

  test('hibás adatokat nem fogad el', async ({ page }) => {
    await page.getByRole('button', { name: 'Új termék' }).click()
    const urlap = ablak(page)
    for (const felirat of ['Cikkszám', 'Megnevezés', 'Kategória', 'Egység']) {
      expect(await ervenyes(urlap.getByLabel(felirat)), `${felirat} üresen`).toBe(false)
    }
    for (const ertek of ['0', '-1', '1.5', '2147483648']) {
      await urlap.getByLabel('Cikkszám').fill(ertek)
      expect(await ervenyes(urlap.getByLabel('Cikkszám')), `cikkszám: ${ertek}`).toBe(false)
    }
    await urlap.getByLabel('Megnevezés').fill('   ')
    expect(await ervenyes(urlap.getByLabel('Megnevezés'))).toBe(false)
    await urlap.getByLabel('Minimum készlet').fill('-1')
    expect(await ervenyes(urlap.getByLabel('Minimum készlet'))).toBe(false)
  })

  test('módosítás, a cikkszám zárolva', async ({ page }) => {
    await apiHivas('/products', 'POST', UJ_TERMEK)
    await page.reload()
    await sor(page, '90001').getByRole('button', { name: 'Módosítás' }).click()
    await expect(ablak(page).getByLabel('Cikkszám')).toBeDisabled()
    await expect(ablak(page).getByLabel('Megnevezés')).toHaveValue('Teszt lámpa 10W')
    await ablak(page).getByLabel('Megnevezés').fill('Teszt lámpa 12W')
    await ablak(page).getByLabel('Minimum készlet').fill('0')
    await ment(page)
    await expect(siker(page)).toContainText('12W')
    expect(await apiHivas('/products/90001')).toMatchObject({ productName: 'Teszt lámpa 12W', minStockLevel: 0 })
  })

  test('inaktív termék nem adható ki, de visszaaktiválható', async ({ page }) => {
    await sor(page, '22015').getByRole('button', { name: 'Inaktiválás' }).click()
    await expect(siker(page)).toContainText('Még 610 m van belőle')
    await page.getByLabel('Állapot').selectOption('Inaktív')
    await expect(sorok(page)).toHaveCount(1)
    await expect(kiad(22015, 1)).rejects.toThrow('A termék inaktív.')

    await megnyit(page, 'Kiadás')
    await expect.poll(async () => (await valaszthatok(page, 'termek')).length).toBe(170)

    await megnyit(page, 'Termékek')
    await sor(page, '22015').getByRole('button', { name: 'Aktiválás' }).click()
    await expect(siker(page)).toContainText('Aktiválva')
    expect((await apiHivas('/products/22015')).productStatus).toBe(1)
  })

  test('szűrés kategóriára és keresés', async ({ page }) => {
    await page.getByLabel('Kategória').selectOption('villámvédelem')
    await expect(sorok(page)).toHaveCount(3)
    await page.getByLabel('Keresés').fill('nincs ilyen')
    await expect(page.getByText('Nincs a szűrésnek megfelelő termék.')).toBeVisible()
  })
})

test.describe('Partnerek', () => {
  test.beforeEach(async ({ page }) => {
    await belep(page, 'teszt_raktaros')
    await megnyit(page, 'Partnerek')
  })

  async function ujPartner(page, nev, tipus) {
    await page.getByRole('button', { name: 'Új partner' }).click()
    await ablak(page).getByLabel('Név').fill(nev)
    await ablak(page).getByLabel('Típus').selectOption(tipus)
  }

  test('új partner e-mail nélkül, bevételezésnél azonnal választható', async ({ page }) => {
    await ujPartner(page, ' Lámpás Kft. ', 'Beszállító')
    await ment(page)
    await expect(siker(page)).toHaveText('Elmentve: Lámpás Kft.')
    const uj = (await apiHivas('/partners')).find((p) => p.partnerName === 'Lámpás Kft.')
    expect(uj).toMatchObject({ partnerEmail: null, isDealer: 1, partnerStatus: 1 })
    await megnyit(page, 'Bevételezés')
    await expect.poll(() => valaszthatok(page, 'partner')).toContain('Lámpás Kft.')
  })

  test('azonos nevű és típusú partnert nem enged', async ({ page }) => {
    await ujPartner(page, 'kábeles kft', 'Beszállító')
    await ment(page)
    await expect(hiba(page)).toHaveText('Ilyen nevű és típusú partner már van.')
    expect(await apiHivas('/partners')).toHaveLength(8)
  })

  test('hibás e-mail-címet nem fogad el', async ({ page }) => {
    await ujPartner(page, 'Lámpás Kft.', 'Beszállító')
    await ablak(page).getByLabel('E-mail').fill('rossz')
    expect(await ervenyes(ablak(page).getByLabel('E-mail'))).toBe(false)
  })

  test('módosítás után az e-mail-cím kereshető', async ({ page }) => {
    await apiHivas('/partners', 'POST', { partnerName: 'Lámpás Kft.', partnerEmail: null, isDealer: 1 })
    await page.reload()
    await sor(page, 'Lámpás').getByRole('button', { name: 'Módosítás' }).click()
    await ablak(page).getByLabel('E-mail').fill('info@example.com')
    await ment(page)
    await expect(siker(page)).toBeVisible()
    await page.getByLabel('Keresés').fill('info@')
    await expect(sorok(page)).toHaveCount(1)
  })

  test('inaktív partner bevételezésnél nem választható', async ({ page }) => {
    await sor(page, 'Antennás Rt.').getByRole('button', { name: 'Inaktiválás' }).click()
    await expect(siker(page)).toHaveText('Inaktiválva: Antennás Rt.')
    await page.getByLabel('Típus').selectOption('Anyagfelhasználó')
    await expect(sorok(page)).toHaveCount(4)
    await megnyit(page, 'Bevételezés')
    await expect.poll(() => valaszthatok(page, 'partner')).toEqual(['Bármi Áron Ev.', 'Kábeles Kft', 'Villanyos Bt.'])
  })

  test('hálózati hibánál a beírt adatok megmaradnak', async ({ page }) => {
    await ujPartner(page, 'Lámpás Kft.', 'Beszállító')
    await page.route('**/api/partners', (keres) => keres.abort())
    await ment(page)
    await expect(hiba(page)).toContainText('Nem érhető el a szerver')
    await expect(ablak(page).getByLabel('Név')).toHaveValue('Lámpás Kft.')
  })
})

for (const nev of ['teszt_leltar', 'teszt_olvaso']) {
  test(`${nev} látja a törzsadatokat, de nem szerkesztheti`, async ({ page }) => {
    await belep(page, nev)
    for (const menupont of ['Termékek', 'Partnerek']) {
      await megnyit(page, menupont)
      await expect(sorok(page).first()).toBeVisible()
      await expect(page.locator('tbody').getByRole('button')).toHaveCount(0)
      await expect(page.getByRole('button', { name: /^Új / })).toHaveCount(0)
    }
  })
}
