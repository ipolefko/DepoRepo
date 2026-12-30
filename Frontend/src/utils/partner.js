// A backend isDealer mezője: 1 = beszállító, 0 = anyagfelhasználó
export const PARTNERTIPUSOK = { 1: 'Beszállító', 0: 'Anyagfelhasználó' }

export function szurPartnerek(partnerek, { kereses, tipus, allapot }) {
  const keresett = kereses.trim().toLowerCase()

  return partnerek.filter((partner) => {
    const szoveg = `${partner.partnerName} ${partner.partnerEmail ?? ''}`.toLowerCase()
    if (!szoveg.includes(keresett)) return false
    if (tipus && partner.isDealer !== Number(tipus)) return false
    if (allapot && partner.partnerStatus !== Number(allapot)) return false
    return true
  })
}

// A bevételezés és a kiadás név alapján választ, ezért egy típuson belül nem lehet két azonos név
export function vanIlyenPartner(partnerek, adat, sajatId) {
  return partnerek.some(
    (p) =>
      p.partnerId !== sajatId &&
      p.isDealer === adat.isDealer &&
      p.partnerName.toLowerCase() === adat.partnerName.toLowerCase(),
  )
}
