import { randomBytes } from 'node:crypto'
import { defineConfig } from '@playwright/test'
import { API_CIM, DB, DB_NEV, FRONTEND_CIM } from './tesztek/kornyezet.js'

// Minden futás új, véletlen jelszót és kulcsot kap, ezért titok nem kerül a kódba
process.env.TESZT_JELSZO ??= randomBytes(16).toString('hex')
process.env.TESZT_JWT_KULCS ??= randomBytes(32).toString('base64')

export default defineConfig({
  testDir: './tesztek',
  // A tesztek közös adatbázist használnak, ezért egymás után futnak
  workers: 1,
  timeout: 20_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  globalSetup: './tesztek/elokeszites.js',
  globalTeardown: './tesztek/takaritas.js',
  use: {
    baseURL: FRONTEND_CIM,
    channel: process.env.TESZT_BONGESZO ?? 'msedge',
    locale: 'hu-HU',
    timezoneId: 'Europe/Budapest',
    viewport: { width: 1200, height: 800 },
    screenshot: 'only-on-failure',
  },
  // A Playwright ezt a két programot indítja el a tesztek előtt, és a végén leállítja őket
  webServer: [
    {
      name: 'backend',
      command:
        'node ../../Frontend/tesztek/adatbazis.js && dotnet build -c Release -v quiet && dotnet bin/Release/net10.0/DepoApi.dll',
      cwd: '../Backend/DepoApi',
      url: `${API_CIM}/stock`,
      timeout: 120_000,
      env: {
        ASPNETCORE_ENVIRONMENT: 'Development',
        ASPNETCORE_URLS: new URL(API_CIM).origin,
        Cors__AllowedOrigins__0: FRONTEND_CIM,
        ConnectionStrings__DefaultConnection: `Server=${DB.host};Port=${DB.port};Database=${DB_NEV};User ID=${DB.user};Password=${DB.password};TreatTinyAsBoolean=false;`,
        Jwt__Key: process.env.TESZT_JWT_KULCS,
        BootstrapAdmin__Password: process.env.TESZT_JELSZO,
      },
    },
    {
      name: 'frontend',
      command:
        'npx vite build --outDir tesztek/.dist --emptyOutDir && npx vite preview --outDir tesztek/.dist --port 5174 --strictPort',
      url: FRONTEND_CIM,
      env: { VITE_API_URL: API_CIM },
    },
  ],
})
