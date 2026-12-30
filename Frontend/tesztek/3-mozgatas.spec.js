import { belep, bevetelez, ervenyes, expect, hiba, keszlet, kiad, megnyit, mozgasok, siker, test } from './segedek.js'

const TERMEK = 11075 // Villásdugó, kezdetben 0 db

async function kitolt(page, { termek = TERMEK, partner, mennyiseg, megjegyzes = '' }) {
  await page.getByLabel('Termék').fill(String(termek))
  await page.getByLabel(/Beszállító|Anyagfelhasználó/).fill(partner)
  await page.getByLabel('Mennyiség').fill(String(mennyiseg))
  await page.getByLabel('Megjegyzés').fill(megjegyzes)
}
const rogzit = (page) => page.getByRole('button', { name: /rögzítése/ })

test('a bevételezés növeli a készletet, és minden adatot elment', async ({ page }) => {
  await belep(page)
  await megnyit(page, 'Bevételezés')
  await kitolt(page, { partner: 'Villanyos Bt.', mennyiseg: 25, megjegyzes: 'Próba szállítmány' })
  await rogzit(page).click()
  await expect(siker(page)).toContainText('Új készlet: 25 db')

  const [mozgas] = await mozgasok(TERMEK)
  expect(mozgas).toMatchObject({ quantity: 25, mvmCode: 1, partnerId: 2, description: 'Próba szállítmány' })
  // Az űrlap kiürül, de a beszállító marad
  await expect(page.getByLabel('Termék')).toHaveValue('')
  await expect(page.getByLabel('Beszállító')).toHaveValue('Villanyos Bt.')
})

test('a kiadás csökkenti a készletet', async ({ page }) => {
  await bevetelezAlap(page)
  await megnyit(page, 'Kiadás')
  await kitolt(page, { partner: 'Kábel Ábel', mennyiseg: 10 })
  await expect(page.getByText('kiadható készlet: 25 db')).toBeVisible()
  await rogzit(page).click()
  await expect(siker(page)).toContainText('Új készlet: 15 db')
  expect(await keszlet(TERMEK)).toBe(15)
})

for (const mennyiseg of ['0', '-5', '1.5', '32768', '']) {
  test(`bevételezésnél nem fogadja el ezt a mennyiséget: „${mennyiseg}”`, async ({ page }) => {
    await belep(page)
    await megnyit(page, 'Bevételezés')
    await kitolt(page, { partner: 'Villanyos Bt.', mennyiseg })
    expect(await ervenyes(page.getByLabel('Mennyiség'))).toBe(false)
  })
}

test('kiadni legfeljebb a teljes készletet lehet', async ({ page }) => {
  await bevetelezAlap(page)
  await megnyit(page, 'Kiadás')
  await kitolt(page, { partner: 'Kábel Ábel', mennyiseg: 26 })
  await expect(page.getByText('kiadható készlet')).toBeVisible()
  expect(await ervenyes(page.getByLabel('Mennyiség'))).toBe(false)
  await page.getByLabel('Mennyiség').fill('25')
  expect(await ervenyes(page.getByLabel('Mennyiség'))).toBe(true)
})

test('nulla készletnél a kiadás gombja tiltott', async ({ page }) => {
  await belep(page)
  await megnyit(page, 'Kiadás')
  await page.getByLabel('Termék').fill(String(TERMEK))
  await expect(page.getByText('kiadható készlet: 0 db')).toBeVisible()
  await expect(rogzit(page)).toBeDisabled()
})

test('csak listában szereplő terméket és megfelelő partnert fogad el', async ({ page }) => {
  await bevetelezAlap(page)
  await megnyit(page, 'Kiadás')
  await kitolt(page, { termek: 'nincs ilyen', partner: 'Kábel Ábel', mennyiseg: 1 })
  await rogzit(page).click()
  await expect(hiba(page)).toHaveText('Válassz terméket a listából.')
  // Beszállítónak nem lehet kiadni
  await kitolt(page, { partner: 'Villanyos Bt.', mennyiseg: 1 })
  await rogzit(page).click()
  await expect(hiba(page)).toHaveText('Válassz a listából: anyagfelhasználó.')
  expect(await keszlet(TERMEK)).toBe(25)
})

test('ha közben más kiadta az árut, a backend elutasítja', async ({ page }) => {
  await bevetelezAlap(page)
  await megnyit(page, 'Kiadás')
  await kitolt(page, { partner: 'Kábel Ábel', mennyiseg: 20 })
  await expect(page.getByText('kiadható készlet: 25 db')).toBeVisible()
  await kiad(TERMEK, 15)
  await rogzit(page).click()
  await expect(hiba(page)).toHaveText('Nincs elegendő készlet.')
  await expect(page.getByText('kiadható készlet: 10 db')).toBeVisible()
  await expect(page.getByLabel('Mennyiség')).toHaveValue('20')
})

test('dupla kattintásra is csak egy tétel rögzül', async ({ page }) => {
  await belep(page)
  await megnyit(page, 'Bevételezés')
  await kitolt(page, { partner: 'Villanyos Bt.', mennyiseg: 3 })
  await rogzit(page).dblclick()
  await expect(siker(page)).toBeVisible()
  expect(await mozgasok(TERMEK)).toHaveLength(1)
})

for (const nev of ['teszt_leltar', 'teszt_olvaso']) {
  test(`${nev} nem érheti el a bevételezést és a kiadást`, async ({ page }) => {
    await belep(page, nev)
    await expect(page.getByRole('navigation').getByRole('link')).toHaveText([
      'Depo', 'Készlet', 'Mozgásnapló', 'Termékek', 'Partnerek',
    ])
    for (const cim of ['/bevetelezes', '/kiadas']) {
      await page.goto(cim)
      await expect(page.getByText('Ehhez az oldalhoz nincs jogosultságod.')).toBeVisible()
      await expect(page.locator('form')).toHaveCount(0)
    }
  })
}

// A page már visszaállította az adatokat, ezért a készletet csak utána töltjük fel
async function bevetelezAlap(page) {
  await bevetelez(TERMEK, 25)
  await belep(page)
}
