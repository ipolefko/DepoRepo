import { Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'

// A benne lévő oldalakat csak a felsorolt szerepkörök láthatják
export default function SzerepkorVedelem({ szerepkorok }) {
  const { felhasznalo } = useAuth()

  if (!szerepkorok.includes(felhasznalo.userRole)) {
    return <div className="alert alert-warning">Ehhez az oldalhoz nincs jogosultságod.</div>
  }

  return <Outlet />
}
