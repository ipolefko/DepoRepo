import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { TORZSADAT_SZERKESZTOK } from '../auth/szerepkorok'
import AllapotSzuro from '../components/AllapotSzuro'
import SorGombok from '../components/SorGombok'
import TermekAblak from '../components/TermekAblak'
import { rendez, szur } from '../utils/keszlet'

const URES_SZUROK = { kereses: '', kategoria: '', allapot: '' }

export default function Termekek() {
  const { felhasznalo, hivas } = useAuth()
  const [termekek, setTermekek] = useState([])
  const [kategoriak, setKategoriak] = useState([])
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
      // A /stock a termék adatai mellett a készletet is adja
      const [termekValasz, kategoriaValasz] = await Promise.all([hivas('/stock'), hivas('/categories')])
      setTermekek(termekValasz)
      setKategoriak(kategoriaValasz)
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

  function ablakNyitas(termek) {
    setUzenet('')
    setAblak({ termek })
  }

  function mentesKesz(szoveg) {
    setAblak(null)
    setUzenet(szoveg)
    betolt()
  }

  async function allapotValtas(termek) {
    const aktiv = termek.productStatus === 1
    setUzenet('')
    try {
      await hivas(`/products/${termek.itemNumber}/status?active=${!aktiv}`, { metodus: 'PATCH' })
    } catch (h) {
      setHiba(h.message)
      return
    }
    const maradt = aktiv && termek.currentStock > 0
      ? ` Még ${termek.currentStock} ${termek.unitsOfMeasure} van belőle, de amíg inaktív, nem adható ki.`
      : ''
    setUzenet(`${aktiv ? 'Inaktiválva' : 'Aktiválva'}: ${termek.productName}.${maradt}`)
    betolt()
  }

  const kategoriaNevek = Object.fromEntries(kategoriak.map((k) => [k.prdCategoryId, k.productCategory]))
  const egysegek = [...new Set(termekek.map((t) => t.unitsOfMeasure))]
  const lathato = rendez(szur(termekek, szurok), { mezo: 'productName', novekvo: true }).filter(
    (t) => !szurok.allapot || t.productStatus === Number(szurok.allapot),
  )

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Termékek</h1>
        {szerkeszthet && (
          <button className="btn btn-primary btn-sm" onClick={() => ablakNyitas(null)} disabled={toltes}>
            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
            Új termék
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
              placeholder="Megnevezés vagy cikkszám"
              value={szurok.kereses}
              onChange={szuroValtozas}
            />
          </div>
          <div className="col-7 col-md-4">
            <label className="form-label" htmlFor="kategoria">Kategória</label>
            <select id="kategoria" name="kategoria" className="form-select" value={szurok.kategoria} onChange={szuroValtozas}>
              <option value="">Összes</option>
              {kategoriak.map((k) => (
                <option key={k.prdCategoryId} value={k.prdCategoryId}>{k.productCategory}</option>
              ))}
            </select>
          </div>
          <div className="col-5 col-md-3">
            <AllapotSzuro ertek={szurok.allapot} onValtozas={szuroValtozas} />
          </div>
        </div>

        <div className="card-body border-top py-2 d-flex justify-content-between align-items-center">
          <span className="text-secondary">
            {toltes ? 'Betöltés…' : `${lathato.length} / ${termekek.length} termék`}
          </span>
          <button className="btn btn-link btn-sm" onClick={() => setSzurok(URES_SZUROK)}>
            Szűrők törlése
          </button>
        </div>

        {lathato.length > 0 && (
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col" className="d-none d-md-table-cell">Cikkszám</th>
                <th scope="col">Megnevezés</th>
                <th scope="col" className="d-none d-md-table-cell">Kategória</th>
                <th scope="col" className="d-none d-md-table-cell">Egység</th>
                <th scope="col" className="d-none d-md-table-cell text-end">Minimum</th>
                {szerkeszthet && <th scope="col" className="text-end">Műveletek</th>}
              </tr>
            </thead>
            <tbody>
              {lathato.map((termek) => (
                <tr key={termek.itemNumber}>
                  <td className="d-none d-md-table-cell">{termek.itemNumber}</td>
                  <td>
                    {termek.productName}
                    {termek.productStatus !== 1 && <span className="badge text-bg-secondary ms-2">inaktív</span>}
                    <small className="d-block d-md-none text-secondary">
                      {termek.itemNumber} · {kategoriaNevek[termek.category]} · min. {termek.minStockLevel}{' '}
                      {termek.unitsOfMeasure}
                    </small>
                  </td>
                  <td className="d-none d-md-table-cell">{kategoriaNevek[termek.category]}</td>
                  <td className="d-none d-md-table-cell">{termek.unitsOfMeasure}</td>
                  <td className="d-none d-md-table-cell text-end">{termek.minStockLevel}</td>
                  {szerkeszthet && (
                    <td>
                      <SorGombok
                        aktiv={termek.productStatus === 1}
                        onModositas={() => ablakNyitas(termek)}
                        onAllapot={() => allapotValtas(termek)}
                      />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!toltes && !hiba && lathato.length === 0 && (
          <p className="text-center text-secondary py-4 mb-0">Nincs a szűrésnek megfelelő termék.</p>
        )}
      </div>

      {ablak && (
        <TermekAblak
          termek={ablak.termek}
          kategoriak={kategoriak}
          egysegek={egysegek}
          onBezar={() => setAblak(null)}
          onKesz={mentesKesz}
        />
      )}
    </>
  )
}
