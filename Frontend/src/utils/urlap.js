// Kötelező szövegmező: legalább egy olyan karakter kell bele, amely nem szóköz
export const NEM_URES = {
  required: true,
  pattern: '.*\\S.*',
  title: 'Nem állhat csak szóközökből.',
}
export const LEGNAGYOBB_SZAM = 2147483647
// Egy mozgás legnagyobb mennyisége (smallint az adatbázisban)
export const LEGNAGYOBB_MENNYISEG = 32767
