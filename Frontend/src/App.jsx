import { Navigate, Route, Routes } from 'react-router-dom'
import SzerepkorVedelem from './auth/SzerepkorVedelem'
import VedettOldal from './auth/VedettOldal'
import { KESZLETMOZGATOK } from './auth/szerepkorok'
import Bejelentkezes from './pages/Bejelentkezes'
import Keszlet from './pages/Keszlet'
import Mozgatas from './pages/Mozgatas'

export default function App() {
  return (
    <Routes>
      <Route path="/bejelentkezes" element={<Bejelentkezes />} />

      <Route element={<VedettOldal />}>
        <Route path="/" element={<Keszlet />} />

        <Route element={<SzerepkorVedelem szerepkorok={KESZLETMOZGATOK} />}>
          <Route path="/bevetelezes" element={<Mozgatas key="be" tipus="bevetelezes" />} />
          <Route path="/kiadas" element={<Mozgatas key="ki" tipus="kiadas" />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
