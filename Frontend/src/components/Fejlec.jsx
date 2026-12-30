import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { KESZLETMOZGATOK, SZEREPKOROK } from '../auth/szerepkorok'

const MENU = [
  { cim: '/', felirat: 'Készlet' },
  { cim: '/bevetelezes', felirat: 'Bevételezés', szerepkorok: KESZLETMOZGATOK },
  { cim: '/kiadas', felirat: 'Kiadás', szerepkorok: KESZLETMOZGATOK },
  { cim: '/naplo', felirat: 'Mozgásnapló' },
  { cim: '/termekek', felirat: 'Termékek' },
  { cim: '/partnerek', felirat: 'Partnerek' },
]

export default function Fejlec() {
  const { felhasznalo, kijelentkezes } = useAuth()
  const [nyitva, setNyitva] = useState(false)

  const lathatoMenu = MENU.filter(
    (pont) => !pont.szerepkorok || pont.szerepkorok.includes(felhasznalo.userRole),
  )

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand" to="/">
          <i className="bi bi-box-seam me-2" aria-hidden="true" />
          Depo
        </Link>

        <button
          type="button"
          className="navbar-toggler"
          aria-label="Menü"
          aria-expanded={nyitva}
          onClick={() => setNyitva(!nyitva)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className={`collapse navbar-collapse ${nyitva ? 'show' : ''}`}>
          <div className="navbar-nav me-auto">
            {lathatoMenu.map((pont) => (
              <NavLink key={pont.cim} className="nav-link" to={pont.cim} onClick={() => setNyitva(false)}>
                {pont.felirat}
              </NavLink>
            ))}
          </div>

          <div className="d-flex align-items-center justify-content-between gap-3 py-2 py-lg-0">
            <div className="text-white text-lg-end lh-sm">
              {felhasznalo.userName}
              <small className="d-block text-white-50">
                {SZEREPKOROK[felhasznalo.userRole]}
              </small>
            </div>
            <button className="btn btn-outline-light btn-sm" onClick={kijelentkezes}>
              Kilépés
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
