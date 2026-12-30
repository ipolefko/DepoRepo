import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { PARTNERTIPUSOK } from '../utils/partner'
import { LEGNAGYOBB_MENNYISEG, NEM_URES } from '../utils/urlap'
import Ablak from './Ablak'
import Mezo from './Mezo'

export default function KorrekcioAblak({ termek, partnerek, onBezar, onKesz }) {
  const { hivas } = useAuth()
  const [keszlet, setKeszlet] = useState(termek.currentStock)
  const [ujKeszlet, setUjKeszlet] = useState(termek.currentStock)
  const [partnerId, setPartnerId] = useState('')
  const [indok, setIndok] = useState('')

  const egyseg = termek.unitsOfMeasure
  const elteres = Number(ujKeszlet) - keszlet

  async function kuldes() {
    // Ha közben más mozgatta a terméket, a beírt szám már nem biztos, hogy jó
    const friss = await hivas(`/stock/${termek.itemNumber}`)
    if (friss.currentStock !== keszlet) {
      setKeszlet(friss.currentStock)
      throw new Error(`Közben megváltozott a készlet: most ${friss.currentStock} ${egyseg}. Ellenőrizd az új értéket.`)
    }

    const valasz = await hivas('/movements/correction', {
      metodus: 'POST',
      adat: {
        itemNumber: termek.itemNumber,
        newStock: Number(ujKeszlet),
        partnerId: Number(partnerId),
        description: indok.trim(),
      },
    })
    onKesz(`Korrigálva: ${termek.productName}. Készlet: ${valasz.oldStock} → ${valasz.newStock} ${egyseg}.`)
  }

  return (
    <Ablak cim="Készletkorrekció" gomb="Korrekció rögzítése" onKuldes={kuldes} onBezar={onBezar}>
      <p>
        {termek.itemNumber} – {termek.productName}
        <br />
        Nyilvántartott készlet: <strong>{keszlet} {egyseg}</strong>
      </p>

      <Mezo
        id="ujKeszlet"
        felirat={`Valódi készlet (${egyseg})`}
        type="number"
        min={Math.max(0, keszlet - LEGNAGYOBB_MENNYISEG)}
        max={keszlet + LEGNAGYOBB_MENNYISEG}
        value={ujKeszlet}
        onChange={(e) => setUjKeszlet(e.target.value)}
        required
      />
      <p className="text-secondary" role="status">
        Eltérés: <strong>{elteres > 0 ? `+${elteres}` : elteres} {egyseg}</strong>
      </p>

      <div className="mb-3">
        <label className="form-label" htmlFor="partner">Partner</label>
        <select id="partner" className="form-select" value={partnerId} onChange={(e) => setPartnerId(e.target.value)} required>
          <option value="">Válassz…</option>
          {Object.entries(PARTNERTIPUSOK).map(([kod, nev]) => (
            <optgroup key={kod} label={nev}>
              {partnerek.filter((p) => p.isDealer === Number(kod)).map((p) => (
                <option key={p.partnerId} value={p.partnerId}>{p.partnerName}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      <Mezo
        id="indok"
        felirat="Indoklás (kötelező)"
        placeholder="Például: selejt, leltárhiány"
        maxLength={255}
        value={indok}
        onChange={(e) => setIndok(e.target.value)}
        {...NEM_URES}
      />
    </Ablak>
  )
}
