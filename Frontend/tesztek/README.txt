A webes frontend automatikus tesztjei (Playwright)

Mi kell hozzá?
- futó MySQL 8.4 (a WampServer alapbeállításaival azonnal működik)
- .NET 10 SDK és Node.js
- Microsoft Edge böngésző

Futtatás a Frontend mappából:
  npm install          (csak első alkalommal)
  npm test             (minden teszt)
  npx playwright test 3-mozgatas      (egyetlen fájl)
  npx playwright test --headed        (látható böngészővel)
  npm run test:jelentes               (az utolsó futás részletes jelentése)

Nem kell előtte elindítani semmit a MySQL-en kívül: a tesztek maguk indítják a
backendet (5284-es port) és a frontendet (5174-es port), a végén pedig leállítják.

A tesztek a raktarkeszlet_teszt nevű ideiglenes adatbázist használják. Ezt minden
futás elején újra létrehozzák, a végén törlik. A raktarkeszlet adatbázishoz nem nyúlnak.

Eltérő beállítások környezeti változóval adhatók meg:
  TESZT_DB_HOST, TESZT_DB_PORT, TESZT_DB_USER, TESZT_DB_PASSWORD
  TESZT_BONGESZO (alapból msedge, lehet például chrome)
