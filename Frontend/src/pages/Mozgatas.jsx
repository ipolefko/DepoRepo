import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import KeresoMezo from '../components/KeresoMezo'
import { LEGNAGYOBB_MENNYISEG } from '../utils/urlap'

const BEALLITASOK = {
  bevetelezes: {
    cim: 'Bevételezés',
    vegpont: '/movements/receive',
    partnerFelirat: 'Beszállító',
    isDealer: 1,
    siker: 'Bevételezve',
  },
  kiadas: {
    cim: 'Kiadás',
    vegpont: '/movements/issue',
    partnerFelirat: 'Anyagfelhasználó',
    isDealer: 0,
    siker: 'Kiadva',
  },
}
const termekFelirat = (t) => `${t.itemNumber} – ${t.productName}`

export default function Mozgatas({ tipus }) {
  const { cim, vegpont, partnerFelirat, isDealer, siker } = BEALLITASOK[tipus]
  const kiadas = tipus === 'kiadas'

  const { hivas } = useAuth()
  const [termekek, setTermekek] = useState([])
  const [partnerek, setPartnerek] = useState([])
  const [termekSzoveg, setTermekSzoveg] = useState('')
  const [partnerSzoveg, setPartnerSzoveg] = useState('')
  const [mennyiseg, setMennyiseg] = useState('')
  const [megjegyzes, setMegjegyzes] = useState('')
  const [hiba, setHiba] = useState('')
  const [uzenet, setUzenet] = useState('')
  const [kuldes, setKuldes] = useState(false)

  async function betolt() {
    try {
      const [termekValasz, partnerValasz] = await Promise.all([
        hivas('/stock?activeOnly=true'),
        hivas('/partners/active'),
      ])
      setTermekek(termekValasz)
      setPartnerek(partnerValasz.filter((p) => p.isDealer === isDealer))
    } catch (h) {
      setHiba(h.message)
    }
  }

  useEffect(() => {
    betolt()
  }, [])

  // A beírt szöveghez tartozó termék és partner (undefined, ha nincs ilyen)
  const termek = termekek.find(
    (t) => termekFelirat(t) === termekSzoveg || String(t.itemNumber) === termekSzoveg.trim(),
  )
  const partner = partnerek.find((p) => p.partnerName === partnerSzoveg)
  const nincsKeszlet = kiadas && termek?.currentStock === 0

  async function bekuldes(esemeny) {
    esemeny.preventDefault()
    setHiba('')
    setUzenet('')
    if (!termek) return setHiba('Válassz terméket a listából.')
    if (!partner) return setHiba(`Válassz a listából: ${partnerFelirat.toLowerCase()}.`)

    setKuldes(true)
    try {
      const valasz = await hivas(vegpont, {
        metodus: 'POST',
        adat: {
          itemNumber: termek.itemNumber,
          quantity: Number(mennyiseg),
          partnerId: partner.partnerId,
          description: megjegyzes.trim() || null,
        },
      })
      setUzenet(
        `${siker}: ${mennyiseg} ${termek.unitsOfMeasure} ${termek.productName}. ` +
          `Új készlet: ${valasz.currentStock} ${termek.unitsOfMeasure}.`,
      )
      setTermekSzoveg('')
      setMennyiseg('')
      setMegjegyzes('')
    } catch (h) {
      setHiba(h.message)
    }
    await betolt()
    setKuldes(false)
  }

  return (
    <div className="mx-auto urlap">
      <h1 className="h3 mb-3">{cim}</h1>

      {hiba && <div className="alert alert-danger" role="alert">{hiba}</div>}
      {uzenet && <div className="alert alert-success" role="status">{uzenet}</div>}

      <form className="card shadow-sm" onSubmit={bekuldes}>
        <div className="card-body">
          <KeresoMezo
            id="termek"
            felirat="Termék (cikkszám vagy megnevezés)"
            elemek={termekek.map(termekFelirat)}
            ertek={termekSzoveg}
            onValtozas={setTermekSzoveg}
          >
            {termek && (
              <div className={`form-text ${nincsKeszlet ? 'text-danger' : ''}`}>
                {termek.productName} · {kiadas ? 'kiadható' : 'jelenlegi'} készlet:{' '}
                <strong>{termek.currentStock} {termek.unitsOfMeasure}</strong>
              </div>
            )}
          </KeresoMezo>

          <KeresoMezo
            id="partner"
            felirat={partnerFelirat}
            elemek={partnerek.map((p) => p.partnerName)}
            ertek={partnerSzoveg}
            onValtozas={setPartnerSzoveg}
          />

          <label className="form-label" htmlFor="mennyiseg">Mennyiség</label>
          <div className="input-group mb-3">
            <input
              id="mennyiseg"
              type="number"
              className="form-control"
              min={1}
              max={kiadas && termek ? Math.min(termek.currentStock, LEGNAGYOBB_MENNYISEG) : LEGNAGYOBB_MENNYISEG}
              step={1}
              value={mennyiseg}
              onChange={(e) => setMennyiseg(e.target.value)}
              required
            />
            {termek && <span className="input-group-text">{termek.unitsOfMeasure}</span>}
          </div>

          <label className="form-label" htmlFor="megjegyzes">Megjegyzés (nem kötelező)</label>
          <textarea
            id="megjegyzes"
            className="form-control mb-4"
            rows={2}
            maxLength={255}
            value={megjegyzes}
            onChange={(e) => setMegjegyzes(e.target.value)}
          />

          <button className="btn btn-primary w-100" disabled={kuldes || nincsKeszlet}>
            {kuldes ? 'Mentés…' : `${cim} rögzítése`}
          </button>
        </div>
      </form>
    </div>
  )
}
