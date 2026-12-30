export const MOZGASTIPUSOK = {
  1: { nev: 'Bevételezés', szin: 'text-bg-success' },
  2: { nev: 'Kiadás', szin: 'text-bg-primary' },
  3: { nev: 'Korrekció', szin: 'text-bg-warning' },
  4: { nev: 'Sztornó', szin: 'text-bg-secondary' },
}
export const SZTORNO = 4

// A backend UTC időt küld. A „Z” jelöli az UTC-t; ha hiányzik, pótoljuk.
export function idopont(szoveg) {
  return new Date(szoveg.endsWith('Z') ? szoveg : `${szoveg}Z`)
}

// Helyi dátum ÉÉÉÉ-HH-NN alakban, ahogy a dátumválasztó mező is adja
function helyiNap(szoveg) {
  return idopont(szoveg).toLocaleDateString('sv-SE')
}

export function szurMozgasok(mozgasok, { tipus, tol, ig }) {
  return mozgasok.filter((mozgas) => {
    const nap = helyiNap(mozgas.createdAt)
    if (tipus && mozgas.mvmCode !== Number(tipus)) return false
    if (tol && nap < tol) return false
    if (ig && nap > ig) return false
    return true
  })
}
