// A termékek és a partnerek sorainak két gombja
export default function SorGombok({ aktiv, onModositas, onAllapot }) {
  return (
    <>
      <button className="btn btn-link btn-sm d-block ms-auto p-0" onClick={onModositas}>
        Módosítás
      </button>
      <button className="btn btn-link btn-sm text-secondary d-block ms-auto p-0" onClick={onAllapot}>
        {aktiv ? 'Inaktiválás' : 'Aktiválás'}
      </button>
    </>
  )
}
