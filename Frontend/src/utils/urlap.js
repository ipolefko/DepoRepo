// Kötelező szövegmező: legalább egy olyan karakter kell bele, amely nem szóköz
export const NEM_URES = {
  required: true,
  pattern: '.*\\S.*',
  title: 'Nem állhat csak szóközökből.',
}
export const LEGNAGYOBB_SZAM = 2147483647
