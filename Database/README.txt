# Depo – Adatbázis

## Technológia

- MySQL 8.4
- Relációs adatbázis
- InnoDB tárolómotor
- UTF-8 (utf8mb4) karakterkódolás

## Adatbázis telepítése

1. Indítsd el a MySQL szervert.
2. Nyisd meg a MySQL Workbench alkalmazást.
3. Csatlakozz a helyi MySQL szerverhez.
4. Nyisd meg és futtasd le a `raktarkeszlet.sql` fájlt.
5. Nyisd meg és futtasd le a `001_add_original_movement.sql` fájlt.

## Fájlok

### raktarkeszlet.sql

Az alkalmazás eredeti adatbázisa, amely tartalmazza a táblák szerkezetét, kapcsolatait és kezdeti mintaadatait.

### 001_add_original_movement.sql

Adatbázis-módosítás a készletmozgások sztornózásának támogatásához.

- OriginalMovementID mező létrehozása.
- Idegen kulcs létrehozása.
- Többszörös sztornózás megakadályozása egyedi kulccsal.

## Kapcsolódási adatok

- Adatbázis neve: `raktarkeszlet`
- Szerver: `localhost`
- Alapértelmezett port: `3306`

A backend az adatbázishoz Entity Framework Core és Pomelo MySQL provider segítségével kapcsolódik.

A kapcsolódáshoz szükséges jelszót minden fejlesztő saját környezetében állítja be.

## Fontos

Az SQL-fájlokat a megadott sorrendben kell futtatni, új fejlesztői adatbázis telepítésekor.

Az eredeti SQL-fájl meglévő táblákat törlő utasításokat is tartalmaz, ezért használatban lévő adatbázison nem szabad újra lefuttatni.

A módosító SQL-fájlt adatbázisonként egyszer kell futtatni.