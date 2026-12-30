import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function Bejelentkezes() {
  const { felhasznalo, bejelentkezes } = useAuth()
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [hiba, setHiba] = useState('')
  const [folyamatban, setFolyamatban] = useState(false)

  if (felhasznalo) return <Navigate to="/" replace />

  async function bekuldes(esemeny) {
    esemeny.preventDefault()
    setHiba('')
    setFolyamatban(true)
    try {
      await bejelentkezes(userName, password)
    } catch (h) {
      setHiba(h.message)
      setFolyamatban(false)
    }
  }

  return (
    <main className="container min-vh-100 d-flex align-items-center justify-content-center py-4">
      <div className="card shadow-sm w-100 belepo-kartya">
        <div className="card-body p-4">
          <h1 className="h3 text-center mb-4">
            <i className="bi bi-box-seam me-2" aria-hidden="true" />
            Depo
          </h1>

          {hiba && (
            <div className="alert alert-danger" role="alert">
              {hiba}
            </div>
          )}

          <form onSubmit={bekuldes}>
            <label className="form-label" htmlFor="userName">Felhasználónév</label>
            <input
              id="userName"
              className="form-control mb-3"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              autoComplete="username"
              maxLength={50}
              required
            />

            <label className="form-label" htmlFor="password">Jelszó</label>
            <input
              id="password"
              type="password"
              className="form-control mb-4"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              maxLength={256}
              required
            />

            <button className="btn btn-primary w-100" disabled={folyamatban}>
              {folyamatban ? 'Belépés…' : 'Belépés'}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
