import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../api/kliens'

const TAROLO_KULCS = 'depo_felhasznalo'
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [felhasznalo, setFelhasznalo] = useState(mentettFelhasznalo)

  async function bejelentkezes(userName, password) {
    const valasz = await api('/auth/login', {
      metodus: 'POST',
      adat: { userName, password },
    })
    sessionStorage.setItem(TAROLO_KULCS, JSON.stringify(valasz))
    setFelhasznalo(valasz)
  }

  function kijelentkezes() {
    sessionStorage.removeItem(TAROLO_KULCS)
    setFelhasznalo(null)
  }

  // Hívás a bejelentkezett felhasználó tokenjével; ha a backend már nem fogadja el, kiléptetünk
  async function hivas(utvonal, beallitasok) {
    try {
      return await api(utvonal, { ...beallitasok, token: felhasznalo.token })
    } catch (hiba) {
      if (hiba.statusz === 401) kijelentkezes()
      throw hiba
    }
  }

  // A token egy óráig érvényes: amikor lejár, automatikusan kiléptetünk
  useEffect(() => {
    if (!felhasznalo) return
    const hatralevoIdo = new Date(felhasznalo.expires) - Date.now()
    const idozito = setTimeout(kijelentkezes, hatralevoIdo)
    return () => clearTimeout(idozito)
  }, [felhasznalo])

  return (
    <AuthContext.Provider value={{ felhasznalo, bejelentkezes, kijelentkezes, hivas }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

// Oldalfrissítés után innen tudjuk, ki volt bejelentkezve
function mentettFelhasznalo() {
  const mentett = JSON.parse(sessionStorage.getItem(TAROLO_KULCS))
  if (!mentett || new Date(mentett.expires) <= new Date()) return null
  return mentett
}
