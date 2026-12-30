// Létrehozza az üres tesztadatbázist a közös SQL-fájlokból
import { readFile } from 'node:fs/promises'
import mysql from 'mysql2/promise'
import { DB, DB_NEV } from './kornyezet.js'

const SQL_FAJLOK = ['raktarkeszlet.sql', '001_add_original_movement.sql']

const kapcsolat = await mysql.createConnection({ ...DB, multipleStatements: true })
await kapcsolat.query(`DROP DATABASE IF EXISTS ${DB_NEV}`)
for (const fajl of SQL_FAJLOK) {
  const sql = await readFile(new URL(`../../Database/${fajl}`, import.meta.url), 'utf8')
  // A név cseréje miatt az eredeti adatbázishoz nem nyúl
  await kapcsolat.query(sql.replaceAll('raktarkeszlet', DB_NEV))
}
await kapcsolat.end()
