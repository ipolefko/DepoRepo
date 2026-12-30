import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { KESZLETMOZGATOK } from '../auth/szerepkorok'
import NaploTabla from '../components/NaploTabla'
import SztornoAblak from '../components/SztornoAblak'
import { MOZGASTIPUSOK, szurMozgasok } from '../utils/mozgas'

const URES_SZUROK = { tipus: '', tol: '', ig: '' }

export default function Naplo() {
  const { felhasznalo, hivas } = useAuth()
  const [mozgasok, setMozgasok] = useState([])
  const [termekek, setTermekek] = useState([])
  const [partnerek, setPartnerek] = useState([])
  const [szurok, setSzurok] = useState(URES_SZUROK)
  const [sztornozando, setSztornozando] = useState(null)
  const [toltes, setToltes] = useState(true)
  const [hiba, setHiba] = useState('')
  const [uzenet, setUzenet] = useState('')

  async function betolt() {
    setToltes(true)
    setHiba('')
    try {
      const [mozgasValasz, termekValasz, partnerValasz] = await Promise.all([
        hivas('/movements'),
        hivas('/products'),
        hivas('/partners'),
      ])
      setMozgasok(mozgasValasz)
      setTermekek(termekValasz)
      setPartnerek(partnerValasz)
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

  function sztornoKesz(valasz) {
    setUzenet(
      `Sztornózva: ${sztornozando.termekNev}. Új készlet: ${valasz.currentStock} ${sztornozando.egyseg}.`,
    )
    setSztornozando(null)
    betolt()
  }

  // A mozgásban csak azonosítók vannak, itt kapcsoljuk hozzájuk a neveket
  const termekSzotar = Object.fromEntries(termekek.map((t) => [t.itemNumber, t]))
  const partnerSzotar = Object.fromEntries(partnerek.map((p) => [p.partnerId, p.partnerName]))
  const sztornozottak = new Set(mozgasok.map((m) => m.originalMovementId))

  const sorok = szurMozgasok(mozgasok, szurok).map((m) => ({
    ...m,
    termekNev: `${m.itemNumber} – ${termekSzotar[m.itemNumber]?.productName}`,
    egyseg: termekSzotar[m.itemNumber]?.unitsOfMeasure,
    partnerNev: partnerSzotar[m.partnerId],
    rogzito: m.createdBy === felhasznalo.userId ? felhasznalo.userName : `#${m.createdBy}`,
    sztornozva: sztornozottak.has(m.trId),
  }))

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Mozgásnapló</h1>
        <button className="btn btn-outline-primary btn-sm" onClick={betolt} disabled={toltes}>
          <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
          Frissítés
        </button>
      </div>

      {hiba && <div className="alert alert-danger" role="alert">{hiba}</div>}
      {uzenet && <div className="alert alert-success" role="status">{uzenet}</div>}

      <div className="card shadow-sm">
        <div className="card-body row g-3">
          <div className="col-md-4">
            <label className="form-label" htmlFor="tipus">Típus</label>
            <select id="tipus" name="tipus" className="form-select" value={szurok.tipus} onChange={szuroValtozas}>
              <option value="">Összes</option>
              {Object.entries(MOZGASTIPUSOK).map(([kod, tipus]) => (
                <option key={kod} value={kod}>{tipus.nev}</option>
              ))}
            </select>
          </div>
          <div className="col-6 col-md-4">
            <label className="form-label" htmlFor="tol">Ettől a naptól</label>
            <input id="tol" name="tol" type="date" className="form-control" value={szurok.tol} onChange={szuroValtozas} />
          </div>
          <div className="col-6 col-md-4">
            <label className="form-label" htmlFor="ig">Eddig a napig</label>
            <input id="ig" name="ig" type="date" className="form-control" value={szurok.ig} onChange={szuroValtozas} />
          </div>
        </div>

        <div className="card-body border-top py-2 d-flex justify-content-between align-items-center">
          <span className="text-secondary">
            {toltes ? 'Betöltés…' : `${sorok.length} / ${mozgasok.length} mozgás`}
          </span>
          <button className="btn btn-link btn-sm" onClick={() => setSzurok(URES_SZUROK)}>
            Szűrők törlése
          </button>
        </div>

        {sorok.length > 0 && (
          <NaploTabla
            sorok={sorok}
            sztornozhat={KESZLETMOZGATOK.includes(felhasznalo.userRole)}
            onSztorno={(sor) => {
              setUzenet('')
              setSztornozando(sor)
            }}
          />
        )}
        {!toltes && !hiba && sorok.length === 0 && (
          <p className="text-center text-secondary py-4 mb-0">Nincs a szűrésnek megfelelő mozgás.</p>
        )}
      </div>

      {sztornozando && (
        <SztornoAblak
          mozgas={sztornozando}
          leiras={`${MOZGASTIPUSOK[sztornozando.mvmCode].nev}: ${sztornozando.termekNev}, ${Math.abs(sztornozando.quantity)} ${sztornozando.egyseg}`}
          onBezar={() => setSztornozando(null)}
          onKesz={sztornoKesz}
        />
      )}
    </>
  )
}
