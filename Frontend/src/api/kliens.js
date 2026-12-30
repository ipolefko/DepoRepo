// Minden backend-hívás ezen a fájlon megy keresztül.
const API_CIM = import.meta.env.VITE_API_URL

export async function api(utvonal, { metodus = 'GET', adat, token } = {}) {
  const fejlecek = {}
  if (token) fejlecek.Authorization = `Bearer ${token}`
  if (adat) fejlecek['Content-Type'] = 'application/json'

  let valasz
  try {
    valasz = await fetch(API_CIM + utvonal, {
      method: metodus,
      headers: fejlecek,
      body: adat ? JSON.stringify(adat) : undefined,
    })
  } catch {
    throw new Error('Nem érhető el a szerver. Fut a backend?')
  }

  const szoveg = await valasz.text()
  const tartalom = jsonVagySzoveg(szoveg)

  if (!valasz.ok) {
    const hiba = new Error(hibaUzenet(tartalom, valasz.status))
    hiba.statusz = valasz.status
    throw hiba
  }

  return tartalom
}

// A backend hibaválasza lehet JSON vagy egyszerű szöveg, mindkettőt kezeljük
function jsonVagySzoveg(szoveg) {
  if (!szoveg) return null
  try {
    return JSON.parse(szoveg)
  } catch {
    return szoveg
  }
}

function hibaUzenet(tartalom, statusz) {
  if (typeof tartalom === 'string') return tartalom
  if (tartalom?.message) return tartalom.message
  if (statusz === 400) return 'Hibás vagy hiányzó adat.'
  if (statusz === 401) return 'Lejárt a bejelentkezésed, lépj be újra.'
  if (statusz === 403) return 'Ehhez nincs jogosultságod.'
  return `Váratlan hiba történt (${statusz}).`
}
