Depo – Backend

A Depo raktárkészlet-kezelő alkalmazás REST API-ja. A backend biztosítja a
termékek, kategóriák, partnerek, készletek, készletmozgások és felhasználók
kezelését, valamint a szerepköralapú hozzáférést. A webes frontend és a WPF
alkalmazás HTTP-kérésekkel kapcsolódik az API-hoz.

1. Szükséges eszközök

Visual Studio, ASP.NET és webfejlesztési munkaterheléssel

.NET 10 SDK

MySQL 8.4 szerver

MySQL Workbench (az adatbázis telepítéséhez)

Git

A projekt Entity Framework Core-t, Pomelo MySQL providert, JWT Bearer
hitelesítést és Swagger UI-t használ. A NuGet-csomagokat a projektfájl alapján
kell visszaállítani.

2. Adatbázis telepítése

Indítsd el a saját MySQL szerveredet.

Csatlakozz a szerverhez a MySQL Workbench alkalmazásban.

Új fejlesztői adatbázishoz futtasd le sorrendben:

Database/raktarkeszlet.sql

Database/001_add_original_movement.sql

Frissítsd a Schemas listát. Az adatbázis neve raktarkeszlet.

Figyelem: az eredeti dump táblákat törlő utasításokat is tartalmaz.
Meglévő, használatban lévő adatbázison ne futtasd újra. A módosító SQL-t
adatbázisonként egyszer kell futtatni. A migráció az
OriginalMovementID mezőt, az egyedi kulcsot és az idegen kulcsot hozza
létre a sztornózáshoz.

3. Backend megnyitása

A repository gyökérmappájából navigálj a Backend/DepoApi mappába.
Nyisd meg a DepoApi.csproj projektet Visual Studióban.

Parancssorból ugyanebben a mappában:

dotnet restore
dotnet build

A fejlesztés az átadásig a backend-gina ágon történik. Ha az ág még nincs
beolvasztva a main ágba, erről az ágról kell letölteni a backend kódját.

4. Helyi titkos beállítások (User Secrets)

Az adatbázis-jelszó, a JWT aláírókulcs és az első adminisztrátor jelszava
nem része a repositorynak. Minden fejlesztő saját helyi értékeket állít be.

Visual Studióban a Solution Explorerben kattints jobb egérgombbal a
DepoApi projektre, majd válaszd a Manage User Secrets menüpontot.

A JWT-kulcshoz generálj 32 véletlen bájtot Base64-formában. A Windows
PowerShellben futtatható:

$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$rng.Dispose()
[Convert]::ToBase64String($bytes)

A megnyíló secrets.json fájlba írd be az alábbi JSON-t, a példában szereplő
helyőrzők helyett a saját értékeidet megadva:

{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=raktarkeszlet;User ID=SAJAT_MYSQL_FELHASZNALO;Password=SAJAT_MYSQL_JELSZO;"
  },
  "Jwt": {
    "Key": "IDE_A_GENERALT_BASE64_KULCS"
  },
  "BootstrapAdmin": {
    "Password": "IDE_A_SAJAT_ADMIN_JELSZO"
  }
}

A MySQL-felhasználónak hozzáféréssel kell rendelkeznie a raktarkeszlet
adatbázishoz. Külön fejlesztői felhasználó ajánlott.

Ha a jelszó speciális karaktereket tartalmaz, a kapcsolat karakterláncában
és a JSON-ban szükség szerint megfelelően idézőjelezni/escape-elni kell.

A bootstrap admin jelszava legalább 12 karakter hosszú legyen.

A JWT-kulcsot ne oszd meg a frontenddel vagy a WPF alkalmazással.

Ne tölts fel valódi jelszavakat, JWT-kulcsokat vagy tokeneket a GitHubra.

A User Secrets fejlesztési célra szolgál; nem titkosított éles tároló.

5. Backend indítása

Ha a böngésző nem fogadja el a helyi fejlesztői HTTPS-tanúsítványt,
futtasd a terminálban:

dotnet dev-certs https --trust

Visual Studióban válaszd a HTTPS indítási profilt és indítsd a projektet
(F5 vagy Ctrl+F5). A környezet legyen Development.

A teszteléskor használt címek:

Swagger: https://localhost:7062/swagger/index.html

API alapcím: https://localhost:7062/api

Ha eltérő porton indul a szerver, a tényleges címet használd.
A port a projekt indítási beállításaiban és a konzolon ellenőrizhető.

Development környezetben az alkalmazás elindulásakor létrejön a
depo_admin nevű, aktív adminisztrátor, ha még nem létezik, és az előző
pontban beállított jelszó legalább 12 karakteres. Ha a felhasználó már
létezik, az indulás nem írja felül a meglévő jelszavát.

6. Bejelentkezés és Swagger

A bejelentkezési végpont:

POST /api/auth/login

Példa kérés:

{
  "userName": "depo_admin",
  "password": "SAJAT_ADMIN_JELSZO"
}

Siker esetén a válasz a következő mezőket tartalmazza: token, userId,
userName, userRole, expires.

A Swaggerben futtasd a login végpontot.

Másold ki a válasz token mezőjének értékét (idézőjelek nélkül).

Kattints az Authorize gombra, és illeszd be a tokent (Bearer előtag nélkül).

Indítsd el például a GET /api/stock/13042 lekérdezést.

A JWT egy óráig érvényes. Lejárat után újra be kell jelentkezni.
A backend minden hitelesített kérésnél ellenőrzi a felhasználó aktív
állapotát és aktuális szerepkörét is.

7. Szerepkörök

Azonosító

Szerepkör

Tervezett hozzáférés

1

Adminisztrátor

Raktári funkciók és felhasználókezelés

2

Raktáros

Lekérdezések, termék- és partnerkezelés, bevételezés, kiadás, korrekció, sztornó

3

Leltárellenőr

Lekérdezések és készletkorrekció

4

Csak olvasó

Lekérdezések, módosítás nélkül

A felhasználókezelési végpontok az adminisztrátorhoz tartoznak.
Az alkalmazásfelület a visszakapott userRole alapján jelenítheti meg a
funkciókat, de a tényleges jogosultságellenőrzés mindig a backend feladata.

8. Fontosabb végpontok

Metódus

Útvonal

Funkció

POST

/api/auth/login

Bejelentkezés

GET

/api/products

Terméklista

POST

/api/products

Új termék

GET

/api/partners

Partnerlista

POST

/api/partners

Új partner

GET

/api/stock/{itemNumber}

Egy termék aktuális készlete

POST

/api/movements/receive

Bevételezés

POST

/api/movements/issue

Kiadás

POST

/api/movements/correction

Leltárkorrekció

POST

/api/movements/{id}/reverse

Sztornózás

GET

/api/users

Felhasználólista (admin)

Ez nem a teljes végpontlista. A pontos útvonalak, paraméterek és
kérésmodellek a futó Swagger felületen tekinthetők meg.

Példa bevételezési kérés (csak tesztadatbázison futtatandó, készletet módosít):

{
  "itemNumber": 13042,
  "quantity": 10,
  "partnerId": 3,
  "description": "Teszt bevételezés"
}

Kiadásnál anyagfelhasználó, bevételezésnél beszállító szükséges.
A korrekció newStock mezője a leltár szerinti új készletet jelenti,
nem a különbséget. A mozgást rögzítő felhasználó azonosítóját a backend
a JWT-ből nyeri ki; nem kell userId-t küldeni.

9. Frontend és WPF integráció

Mindkét kliens az API alapcímére küldi a kéréseket. A login végpont
kivételével a védett kérésekhez csatolni kell a JWT-t:

Authorization: Bearer A_BEJELENTKEZESKOR_KAPOTT_TOKEN
Content-Type: application/json

A JSON-törzs nélküli GET-kéréseknél a Content-Type nem szükséges.

Webes frontend

Ha a frontend más originről fut, a backend CORS-beállításában engedélyezni
kell a pontos frontend origint. Az előkészített CORS-megoldás használatakor
a Backend/DepoApi/appsettings.Development.json fájlban a meglévő Logging
beállítások mellé kerül például:

{
  "Cors": {
    "AllowedOrigins": [
      "http://localhost:5173"
    ]
  }
}

A fenti port csak példa; a frontend tényleges címét kell megadni,
záró perjel és útvonal nélkül. A CORS-konfiguráció működését véglegesíteni
és a webes klienssel ellenőrizni kell.

WPF

A WPF alkalmazás HttpClient segítségével csatlakozhat az API-hoz.
A bejelentkezéskor kapott token a védett kérések Authorization fejlécébe
kerül. A natív WPF HTTP-kérésekre a böngésző CORS-szabályai nem vonatkoznak.
A fejlesztői HTTPS-tanúsítványnak a kliens gépén megbízhatónak kell lennie.

Különböző gépeken végzett fejlesztés

A localhost mindig az adott gépet jelenti. A legegyszerűbb helyi
integrációs megoldás, ha minden fejlesztő saját gépén indítja a backendet
és a saját tesztadatbázisát. Más gépen futó backendhez külön hálózati
elérhetőség, megfelelő HTTPS és API-alapcím szükséges.

10. HTTP-válaszok kezelése

Kód

Jelentés

200

Sikeres lekérdezés vagy művelet

201

Új rekord létrejött

204

Sikeres művelet választest nélkül

400

Hibás adat vagy üzleti szabály megsértése

401

Hiányzó, hibás, lejárt hitelesítés vagy sikertelen login

403

Nincs megfelelő jogosultság

404

A keresett erőforrás nem található

409

Ütközés, például elégtelen készlet vagy ismételt sztornó

A szerver hibaválasza lehet szöveges üzenet vagy JSON validációs hiba.
A kliensnek mindkettőt kezelnie kell.

11. Tesztelési állapot és további teendők

A Swaggerben a fő készletmozgási funkciókat, a szerepkörök több engedélyezett
és tiltott műveletét, valamint több hibás bemeneti esetet manuálisan
ellenőriztük. A további szélső esetek tesztelése, a tiszta telepítés más
gépen, a webes CORS és a teljes frontend/WPF integráció még ellenőrizendő.
Ez az útmutató helyi fejlesztéshez készült, nem éles telepítési leírás.

További dokumentáció

ASP.NET Core User Secrets

Helyi HTTPS-tanúsítvány