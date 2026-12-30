// Alacsony a készlet, ha egy aktív termékből kevesebb van a megadott minimumnál
export function alacsonyKeszlet(termek) {
  return termek.productStatus === 1 && termek.currentStock < termek.minStockLevel
}

export function szur(termekek, { kereses, kategoria, csakAlacsony }) {
  const keresett = kereses.trim().toLowerCase()

  return termekek.filter((termek) => {
    const szoveg = `${termek.itemNumber} ${termek.productName}`.toLowerCase()
    if (!szoveg.includes(keresett)) return false
    if (kategoria && termek.category !== Number(kategoria)) return false
    if (csakAlacsony && !alacsonyKeszlet(termek)) return false
    return true
  })
}

export function rendez(termekek, { mezo, novekvo }) {
  const irany = novekvo ? 1 : -1

  return [...termekek].sort((a, b) => {
    if (mezo === 'productName') {
      return irany * a.productName.localeCompare(b.productName, 'hu', { numeric: true })
    }
    return irany * (a[mezo] - b[mezo])
  })
}
