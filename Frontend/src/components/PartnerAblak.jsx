import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { PARTNERTIPUSOK, vanIlyenPartner } from '../utils/partner'
import { NEM_URES } from '../utils/urlap'
import Ablak from './Ablak'
import Mezo from './Mezo'

const URES_PARTNER = { partnerName: '', partnerEmail: '', isDealer: '' }

export default function PartnerAblak({ partner, partnerek, onBezar, onKesz }) {
  const { hivas } = useAuth()
  const [adatok, setAdatok] = useState(partner ?? URES_PARTNER)

  function valtozas(esemeny) {
    setAdatok({ ...adatok, [esemeny.target.name]: esemeny.target.value })
  }

  async function kuldes() {
    const adat = {
      partnerName: adatok.partnerName.trim(),
      partnerEmail: adatok.partnerEmail || null,
      isDealer: Number(adatok.isDealer),
    }
    if (vanIlyenPartner(partnerek, adat, partner?.partnerId)) {
      throw new Error('Ilyen nevű és típusú partner már van.')
    }
    await hivas(partner ? `/partners/${partner.partnerId}` : '/partners', {
      metodus: partner ? 'PUT' : 'POST',
      adat,
    })
    onKesz(`Elmentve: ${adat.partnerName}`)
  }

  return (
    <Ablak cim={partner ? 'Partner módosítása' : 'Új partner'} gomb="Mentés" onKuldes={kuldes} onBezar={onBezar}>
      <Mezo
        id="partnerName"
        felirat="Név"
        maxLength={150}
        value={adatok.partnerName}
        onChange={valtozas}
        {...NEM_URES}
      />

      <div className="mb-3">
        <label className="form-label" htmlFor="isDealer">Típus</label>
        <select id="isDealer" name="isDealer" className="form-select" value={adatok.isDealer} onChange={valtozas} required>
          <option value="">Válassz…</option>
          {Object.entries(PARTNERTIPUSOK).map(([kod, nev]) => (
            <option key={kod} value={kod}>{nev}</option>
          ))}
        </select>
      </div>

      <Mezo
        id="partnerEmail"
        felirat="E-mail (nem kötelező)"
        type="email"
        maxLength={100}
        value={adatok.partnerEmail ?? ''}
        onChange={valtozas}
      />
    </Ablak>
  )
}
