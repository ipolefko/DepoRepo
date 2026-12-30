import { Navigate, Outlet } from 'react-router-dom'
import Fejlec from '../components/Fejlec'
import { useAuth } from './AuthContext'

export default function VedettOldal() {
  const { felhasznalo } = useAuth()

  if (!felhasznalo) return <Navigate to="/bejelentkezes" replace />

  return (
    <>
      <Fejlec />
      <main className="container py-4">
        <Outlet />
      </main>
    </>
  )
}
