// Egyszer fut le, a tesztek előtt: felveszi a három további szerepkör tesztfelhasználóját
import { apiHivas, FELHASZNALOK } from './segedek.js'

export default async function elokeszites() {
  for (const [userName, userRole] of Object.entries(FELHASZNALOK)) {
    await apiHivas('/users', 'POST', {
      userName,
      userRole,
      firstName: 'Teszt',
      lastName: 'Elek',
      userEmail: 'teszt@example.com',
      password: process.env.TESZT_JELSZO,
    })
  }
}
