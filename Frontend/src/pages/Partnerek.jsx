import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { TORZSADAT_SZERKESZTOK } from '../auth/szerepkorok'
import AllapotSzuro from '../components/AllapotSzuro'
import PartnerAblak from '../components/PartnerAblak'
import SorGombok from '../components/SorGombok'
import { PARTNERTIPUSOK, szurPartnerek } from '../utils/partner'

const URES_SZUROK = { kereses: '', tipus: '', allapot: '' }

export default function Partnerek() {
  const { felhasznalo, hivas } = useAuth()
  const [partnerek, setPartnerek] = useState([])
  const [szurok, setSzurok] = useState(URES_SZUROK)
  const [ablak, setAblak] = useState(null)
  const [toltes, setToltes] = useState(true)
  const [hiba, setHiba] = useState('')
  const [uzenet, setUzenet] = useState('')
  const szerkeszthet = TORZSADAT_SZERKESZTOK.includes(felhasznalo.userRole)

  async function betolt() {
    setToltes(true)
    setHiba('')
    try {
      setPartnerek(await hivas('/partners'))
    } catch (h) {
      setHiba(h.message)
    } finally {
      setToltes(false)
    }
  }

  useEffect(() => {
    betolt()
  }, [])

  function szuroValtozas(esemeny) {
    setSzurok({ ...szurok, [esemeny.target.name]: esemeny.target.value })
  }

  function ablakNyitas(partner) {
    setUzenet('')
    setAblak({ partner })
  }

  function mentesKesz(szoveg) {
    setAblak(null)
    setUzenet(szoveg)
    betolt()
  }

  async function allapotValtas(partner) {
    const aktiv = partner.partnerStatus === 1
    setUzenet('')
    try {
      await hivas(`/partners/${partner.partnerId}/status?active=${!aktiv}`, { metodus: 'PATCH' })
    } catch (h) {
      setHiba(h.message)
      return
    }
    setUzenet(`${aktiv ? 'Inaktiválva' : 'Aktiválva'}: ${partner.partnerName}`)
    betolt()
  }

  const lathato = szurPartnerek(partnerek, szurok)

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Partnerek</h1>
        {szerkeszthet && (
          <button className="btn btn-primary btn-sm" onClick={() => ablakNyitas(null)} disabled={toltes}>
            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
            Új partner
          </button>
        )}
      </div>

      {hiba && <div className="alert alert-danger" role="alert">{hiba}</div>}
      {uzenet && <div className="alert alert-success" role="status">{uzenet}</div>}

      <div className="card shadow-sm">
        <div className="card-body row g-3">
          <div className="col-md-5">
            <label className="form-label" htmlFor="kereses">Keresés</label>
            <input
              id="kereses"
              name="kereses"
              type="search"
              className="form-control"
              placeholder="Név vagy e-mail"
              value={szurok.kereses}
              onChange={szuroValtozas}
            />
          </div>
          <div className="col-7 col-md-4">
            <label className="form-label" htmlFor="tipus">Típus</label>
            <select id="tipus" name="tipus" className="form-select" value={szurok.tipus} onChange={szuroValtozas}>
              <option value="">Összes</option>
              {Object.entries(PARTNERTIPUSOK).map(([kod, nev]) => (
                <option key={kod} value={kod}>{nev}</option>
              ))}
            </select>
          </div>
          <div className="col-5 col-md-3">
            <AllapotSzuro ertek={szurok.allapot} onValtozas={szuroValtozas} />
          </div>
        </div>

        <div className="card-body border-top py-2 d-flex justify-content-between align-items-center">
          <span className="text-secondary">
            {toltes ? 'Betöltés…' : `${lathato.length} / ${partnerek.length} partner`}
          </span>
          <button className="btn btn-link btn-sm" onClick={() => setSzurok(URES_SZUROK)}>
            Szűrők törlése
          </button>
        </div>

        {lathato.length > 0 && (
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col">Név</th>
                <th scope="col" className="d-none d-md-table-cell">Típus</th>
                <th scope="col" className="d-none d-md-table-cell">E-mail</th>
                {szerkeszthet && <th scope="col" className="text-end">Műveletek</th>}
              </tr>
            </thead>
            <tbody>
              {lathato.map((partner) => (
                <tr key={partner.partnerId}>
                  <td className="text-break">
                    {partner.partnerName}
                    {partner.partnerStatus !== 1 && <span className="badge text-bg-secondary ms-2">inaktív</span>}
                    <small className="d-block d-md-none text-secondary">
                      {PARTNERTIPUSOK[partner.isDealer]}
                      {partner.partnerEmail && ` · ${partner.partnerEmail}`}
                    </small>
                  </td>
                  <td className="d-none d-md-table-cell">{PARTNERTIPUSOK[partner.isDealer]}</td>
                  <td className="d-none d-md-table-cell text-break">{partner.partnerEmail ?? '–'}</td>
                  {szerkeszthet && (
                    <td>
                      <SorGombok
                        aktiv={partner.partnerStatus === 1}
                        onModositas={() => ablakNyitas(partner)}
                        onAllapot={() => allapotValtas(partner)}
                      />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!toltes && !hiba && lathato.length === 0 && (
          <p className="text-center text-secondary py-4 mb-0">Nincs a szűrésnek megfelelő partner.</p>
        )}
      </div>

      {ablak && (
        <PartnerAblak
          partner={ablak.partner}
          partnerek={partnerek}
          onBezar={() => setAblak(null)}
          onKesz={mentesKesz}
        />
      )}
    </>
  )
}
