// A backend a szerepkört számként küldi (userRole)
export const SZEREPKOROK = {
  1: 'Adminisztrátor',
  2: 'Raktáros',
  3: 'Leltárellenőr',
  4: 'Csak olvasó',
}

// Ők rögzíthetnek bevételezést és kiadást (a backend is ezt ellenőrzi)
export const KESZLETMOZGATOK = [1, 2]

// Ők vehetnek fel és módosíthatnak terméket vagy partnert
export const TORZSADAT_SZERKESZTOK = [1, 2]

// A leltárellenőr is korrigálhatja a készletet
export const KORRIGALOK = [1, 2, 3]
