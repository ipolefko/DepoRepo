import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { LEGNAGYOBB_SZAM, NEM_URES } from '../utils/urlap'
import Ablak from './Ablak'
import Mezo from './Mezo'

const URES_TERMEK = { itemNumber: '', productName: '', unitsOfMeasure: '', minStockLevel: 0, category: '' }

export default function TermekAblak({ termek, kategoriak, egysegek, onBezar, onKesz }) {
  const { hivas } = useAuth()
  const [adatok, setAdatok] = useState(termek ?? URES_TERMEK)

  function valtozas(esemeny) {
    setAdatok({ ...adatok, [esemeny.target.name]: esemeny.target.value })
  }

  async function kuldes() {
    const nev = adatok.productName.trim()
    await hivas(termek ? `/products/${termek.itemNumber}` : '/products', {
      metodus: termek ? 'PUT' : 'POST',
      adat: {
        itemNumber: Number(adatok.itemNumber),
        productName: nev,
        unitsOfMeasure: adatok.unitsOfMeasure.trim(),
        minStockLevel: Number(adatok.minStockLevel),
        category: Number(adatok.category),
      },
    })
    onKesz(`Elmentve: ${adatok.itemNumber} – ${nev}.`)
  }

  return (
    <Ablak cim={termek ? 'Termék módosítása' : 'Új termék'} gomb="Mentés" onKuldes={kuldes} onBezar={onBezar}>
      <Mezo
        id="itemNumber"
        felirat="Cikkszám"
        type="number"
        min={1}
        max={LEGNAGYOBB_SZAM}
        value={adatok.itemNumber}
        onChange={valtozas}
        disabled={Boolean(termek)}
        required
      />
      <Mezo
        id="productName"
        felirat="Megnevezés"
        maxLength={255}
        value={adatok.productName}
        onChange={valtozas}
        {...NEM_URES}
      />

      <div className="mb-3">
        <label className="form-label" htmlFor="category">Kategória</label>
        <select id="category" name="category" className="form-select" value={adatok.category} onChange={valtozas} required>
          <option value="">Válassz…</option>
          {kategoriak.map((k) => (
            <option key={k.prdCategoryId} value={k.prdCategoryId}>{k.productCategory}</option>
          ))}
        </select>
      </div>

      <div className="row">
        <div className="col-6">
          <Mezo
            id="unitsOfMeasure"
            felirat="Egység"
            list="egyseg-lista"
            maxLength={6}
            autoComplete="off"
            value={adatok.unitsOfMeasure}
            onChange={valtozas}
            {...NEM_URES}
          />
          <datalist id="egyseg-lista">
            {egysegek.map((egyseg) => (
              <option key={egyseg} value={egyseg} />
            ))}
          </datalist>
        </div>
        <div className="col-6">
          <Mezo
            id="minStockLevel"
            felirat="Minimum készlet"
            type="number"
            min={0}
            max={LEGNAGYOBB_SZAM}
            value={adatok.minStockLevel}
            onChange={valtozas}
            required
          />
        </div>
      </div>
    </Ablak>
  )
}
