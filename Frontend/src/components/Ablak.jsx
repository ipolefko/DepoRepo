import { useEffect, useRef, useState } from 'react'

// Közös felugró űrlap: megnyitja az ablakot, elküldi az adatokat, és kiírja a hibát
export default function Ablak({ cim, gomb, gombSzin = 'btn-primary', onKuldes, onBezar, children }) {
  const ablak = useRef(null)
  const [hiba, setHiba] = useState('')
  const [kuldes, setKuldes] = useState(false)

  useEffect(() => {
    ablak.current.showModal()
  }, [])

  async function bekuldes(esemeny) {
    esemeny.preventDefault()
    setHiba('')
    setKuldes(true)
    try {
      await onKuldes()
    } catch (h) {
      setHiba(h.message)
      setKuldes(false)
    }
  }

  return (
    <dialog ref={ablak} className="card shadow border-0 p-0 ablak" aria-labelledby="ablak-cim" onClose={onBezar}>
      <form className="card-body p-4" onSubmit={bekuldes}>
        <h2 className="h5 mb-3" id="ablak-cim">{cim}</h2>
        {hiba && <div className="alert alert-danger" role="alert">{hiba}</div>}

        {children}

        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="btn btn-outline-secondary" onClick={() => ablak.current.close()}>
            Mégse
          </button>
          <button className={`btn ${gombSzin}`} disabled={kuldes}>
            {kuldes ? 'Mentés…' : gomb}
          </button>
        </div>
      </form>
    </dialog>
  )
}
