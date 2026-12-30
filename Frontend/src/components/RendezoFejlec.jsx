// Kattintható oszlopfejléc: első kattintásra növekvő, a másodikra csökkenő sorrend
export default function RendezoFejlec({ mezo, felirat, rendezes, onRendezes, className = '' }) {
  const aktiv = rendezes.mezo === mezo
  const nyil = rendezes.novekvo ? 'bi-caret-up-fill' : 'bi-caret-down-fill'

  function kattintas() {
    onRendezes({ mezo, novekvo: aktiv ? !rendezes.novekvo : true })
  }

  return (
    <th
      scope="col"
      className={className}
      aria-sort={aktiv ? (rendezes.novekvo ? 'ascending' : 'descending') : undefined}
    >
      <button type="button" className="btn btn-link p-0 fw-bold text-dark text-decoration-none" onClick={kattintas}>
        {felirat}
        {aktiv && <i className={`bi ${nyil} ms-1 small`} aria-hidden="true" />}
      </button>
    </th>
  )
}
