import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { NEM_URES } from '../utils/urlap'
import Ablak from './Ablak'
import Mezo from './Mezo'

export default function SztornoAblak({ mozgas, leiras, onBezar, onKesz }) {
  const { hivas } = useAuth()
  const [indok, setIndok] = useState('')

  async function kuldes() {
    const valasz = await hivas(`/movements/${mozgas.trId}/reverse`, {
      metodus: 'POST',
      adat: { description: indok.trim() },
    })
    onKesz(valasz)
  }

  return (
    <Ablak cim="Sztornózod ezt a mozgást?" gomb="Sztornózás" gombSzin="btn-danger" onKuldes={kuldes} onBezar={onBezar}>
      <p>{leiras}</p>
      <p className="text-secondary small">
        Az eredeti tétel megmarad, és egy ellentétes mennyiségű új tétel kerül a naplóba.
      </p>
      <Mezo
        id="indok"
        felirat="Indoklás (kötelező)"
        maxLength={255}
        value={indok}
        onChange={(e) => setIndok(e.target.value)}
        {...NEM_URES}
      />
    </Ablak>
  )
}
