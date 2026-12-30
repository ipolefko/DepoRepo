import { expect, test as alapTeszt } from '@playwright/test'
import mysql from 'mysql2/promise'
import { API_CIM, DB, DB_NEV } from './kornyezet.js'

export const ADMIN = 'depo_admin'
export const FELHASZNALOK = { teszt_raktaros: 2, teszt_leltar: 3, teszt_olvaso: 4 }

let token

// Közvetlen kérés a backendhez adminisztrátorként, a böngésző megkerülésével
export async function apiHivas(utvonal, metodus = 'GET', adat) {
  token ??= (await keres('/auth/login', 'POST', { userName: ADMIN, password: process.env.TESZT_JELSZO })).token
  return keres(utvonal, metodus, adat)
}

async function keres(utvonal, metodus, adat) {
  const valasz = await fetch(API_CIM + utvonal, {
    method: metodus,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: adat && JSON.stringify(adat),
  })
  const szoveg = await valasz.text()
  if (!valasz.ok) throw new Error(`${metodus} ${utvonal}: ${valasz.status} ${szoveg}`)
  return szoveg ? JSON.parse(szoveg) : null
}

export const keszlet = async (cikkszam) => (await apiHivas(`/stock/${cikkszam}`)).currentStock
export const mozgasok = (cikkszam) => apiHivas(`/movements?itemNumber=${cikkszam}`)
export const bevetelez = (itemNumber, quantity, description) =>
  apiHivas('/movements/receive', 'POST', { itemNumber, quantity, partnerId: 2, description })
export const kiad = (itemNumber, quantity) =>
  apiHivas('/movements/issue', 'POST', { itemNumber, quantity, partnerId: 5 })

// Visszaállítja a mintaadatokat, így a tesztek nem hatnak egymásra
async function alaphelyzet() {
  const kapcsolat = await mysql.createConnection({ ...DB, database: DB_NEV, multipleStatements: true })
  await kapcsolat.query(`
    DELETE FROM movements WHERE OriginalMovementID IS NOT NULL;
    DELETE FROM movements WHERE TrID > 3;
    DELETE FROM products WHERE ItemNumber >= 90000;
    DELETE FROM partners WHERE PartnerID > 8;
    UPDATE products SET ProductStatus = 1;
    UPDATE partners SET PartnerStatus = 1;
  `)
  await kapcsolat.end()
}

// Minden teszt tiszta adatokkal indul, és hibás, ha az oldalon JavaScript-hiba történt
export const test = alapTeszt.extend({
  page: async ({ page }, use) => {
    await alaphelyzet()
    const hibak = []
    page.on('pageerror', (hiba) => hibak.push(hiba.message))
    await use(page)
    expect(hibak).toEqual([])
  },
})
export { expect }

export async function belep(page, nev = ADMIN, jelszo = process.env.TESZT_JELSZO) {
  await page.goto('/')
  await page.getByLabel('Felhasználónév').fill(nev)
  await page.getByLabel('Jelszó').fill(jelszo)
  await page.getByRole('button', { name: 'Belépés' }).click()
}

export async function megnyit(page, menupont) {
  await expect(page.getByRole('navigation')).toBeVisible()
  const gomb = page.getByRole('button', { name: 'Menü' })
  if (await gomb.isVisible()) await gomb.click()
  await page.getByRole('navigation').getByRole('link', { name: menupont }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(menupont)
}

export const sorok = (page) => page.locator('tbody tr')
export const sor = (page, szoveg) => sorok(page).filter({ hasText: szoveg })
export const ablak = (page) => page.getByRole('dialog')
export const siker = (page) => page.locator('.alert-success')
export const hiba = (page) => page.getByRole('alert')

// Elfogadja-e a böngésző a mező tartalmát (kötelező, legkisebb és legnagyobb érték, forma)
export const ervenyes = (mezo) => mezo.evaluate((elem) => elem.checkValidity())

export const nincsOldalraGorgetes = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
