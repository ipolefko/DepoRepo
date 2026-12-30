import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { KORRIGALOK } from '../auth/szerepkorok'
import KeszletTabla from '../components/KeszletTabla'
import KorrekcioAblak from '../components/KorrekcioAblak'
import { rendez, szur } from '../utils/keszlet'

const URES_SZUROK = { kereses: '', kategoria: '', csakAlacsony: false }

export default function Keszlet() {
  const { felhasznalo, hivas } = useAuth()
  const [termekek, setTermekek] = useState([])
  const [kategoriak, setKategoriak] = useState([])
  const [partnerek, setPartnerek] = useState([])
  const [szurok, setSzurok] = useState(URES_SZUROK)
  const [rendezes, setRendezes] = useState({ mezo: 'productName', novekvo: true })
  const [toltes, setToltes] = useState(true)
  const [hiba, setHiba] = useState('')
  const [korrigalando, setKorrigalando] = useState(null)
  const [uzenet, setUzenet] = useState('')

  async function betolt() {
    setToltes(true)
    setHiba('')
    try {
      const [keszletValasz, kategoriaValasz, partnerValasz] = await Promise.all([
        hivas('/stock'),
        hivas('/categories'),
        hivas('/partners/active'),
      ])
      setTermekek(keszletValasz)
      setKategoriak(kategoriaValasz)
      setPartnerek(partnerValasz)
    } catch (h) {
      setHiba(h.message)
    } finally {
      setToltes(false)
    }
  }

  // Az üres tömb miatt csak az oldal megnyitásakor fut le
  useEffect(() => {
    betolt()
  }, [])

  function szuroValtozas(esemeny) {
    const { name, type, value, checked } = esemeny.target
    setSzurok({ ...szurok, [name]: type === 'checkbox' ? checked : value })
  }

  function korrekcioKesz(szoveg) {
    setKorrigalando(null)
    setUzenet(szoveg)
    betolt()
  }

  const kategoriaNevek = Object.fromEntries(
    kategoriak.map((k) => [k.prdCategoryId, k.productCategory]),
  )
  const lathato = rendez(szur(termekek, szurok), rendezes)

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Készlet</h1>
        <button className="btn btn-outline-primary btn-sm" onClick={betolt} disabled={toltes}>
          <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
          Frissítés
        </button>
      </div>

      {hiba && <div className="alert alert-danger" role="alert">{hiba}</div>}
      {uzenet && <div className="alert alert-success" role="status">{uzenet}</div>}

      <div className="card shadow-sm">
        <div className="card-body row g-3 align-items-end">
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

          <div className="col-md-4">
            <label className="form-label" htmlFor="kategoria">Kategória</label>
            <select
              id="kategoria"
              name="kategoria"
              className="form-select"
              value={szurok.kategoria}
              onChange={szuroValtozas}
            >
              <option value="">Összes</option>
              {kategoriak.map((k) => (
                <option key={k.prdCategoryId} value={k.prdCategoryId}>{k.productCategory}</option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <div className="form-check mb-md-2">
              <input
                id="csakAlacsony"
                name="csakAlacsony"
                type="checkbox"
                className="form-check-input"
                checked={szurok.csakAlacsony}
                onChange={szuroValtozas}
              />
              <label className="form-check-label" htmlFor="csakAlacsony">Csak alacsony készlet</label>
            </div>
          </div>
        </div>

        <div className="card-body border-top py-2 d-flex justify-content-between align-items-center">
          <span className="text-secondary" role="status">
            {toltes ? 'Betöltés…' : `${lathato.length} / ${termekek.length} termék`}
          </span>
          <button className="btn btn-link btn-sm" onClick={() => setSzurok(URES_SZUROK)}>
            Szűrők törlése
          </button>
        </div>

        {lathato.length > 0 && (
          <KeszletTabla
            termekek={lathato}
            kategoriaNevek={kategoriaNevek}
            rendezes={rendezes}
            onRendezes={setRendezes}
            korrigalhat={KORRIGALOK.includes(felhasznalo.userRole)}
            onKorrekcio={(termek) => {
              setUzenet('')
              setKorrigalando(termek)
            }}
          />
        )}
        {!toltes && !hiba && lathato.length === 0 && (
          <p className="text-center text-secondary py-4 mb-0">Nincs a szűrésnek megfelelő termék.</p>
        )}
      </div>

      {korrigalando && (
        <KorrekcioAblak
          termek={korrigalando}
          partnerek={partnerek}
          onBezar={() => setKorrigalando(null)}
          onKesz={korrekcioKesz}
        />
      )}
    </>
  )
}
