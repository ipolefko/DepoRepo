// Egyszer fut le, a tesztek után: törli a tesztadatbázist
import mysql from 'mysql2/promise'
import { DB, DB_NEV } from './kornyezet.js'

export default async function takaritas() {
  const kapcsolat = await mysql.createConnection(DB)
  await kapcsolat.query(`DROP DATABASE IF EXISTS ${DB_NEV}`)
  await kapcsolat.end()
}
