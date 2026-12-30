// A tesztek külön portokat és külön adatbázist használnak, így a fejlesztői példányt nem zavarják
export const FRONTEND_CIM = 'http://localhost:5174'
export const API_CIM = 'http://localhost:5284/api'
export const DB_NEV = 'raktarkeszlet_teszt'

// Alapból a Wamp beállításai; más gépen környezeti változóval írhatók felül
export const DB = {
  host: process.env.TESZT_DB_HOST ?? '127.0.0.1',
  port: Number(process.env.TESZT_DB_PORT ?? 3306),
  user: process.env.TESZT_DB_USER ?? 'root',
  password: process.env.TESZT_DB_PASSWORD ?? '',
}
