import { idopont, MOZGASTIPUSOK, SZTORNO } from '../utils/mozgas'

export default function NaploTabla({ sorok, sztornozhat, onSztorno }) {
  return (
    <table className="table table-hover align-middle mb-0">
      <thead className="table-light">
        <tr>
          <th scope="col" className="d-none d-lg-table-cell">Időpont</th>
          <th scope="col">Mozgás</th>
          <th scope="col" className="d-none d-lg-table-cell">Partner</th>
          <th scope="col" className="d-none d-lg-table-cell">Rögzítette</th>
          <th scope="col" className="text-end">Mennyiség</th>
        </tr>
      </thead>
      <tbody>
        {sorok.map((sor) => {
          const ido = idopont(sor.createdAt).toLocaleString('hu-HU', { dateStyle: 'short', timeStyle: 'short' })
          const tipus = MOZGASTIPUSOK[sor.mvmCode]

          return (
            <tr key={sor.trId}>
              <td className="d-none d-lg-table-cell text-nowrap">{ido}</td>
              <td>
                <span className={`badge ${tipus.szin} me-2`}>{tipus.nev}</span>
                {sor.termekNev}
                {sor.description && <small className="d-block text-secondary">„{sor.description}”</small>}
                <small className="d-block d-lg-none text-secondary">
                  {ido} · {sor.partnerNev} · {sor.rogzito}
                </small>
              </td>
              <td className="d-none d-lg-table-cell">{sor.partnerNev}</td>
              <td className="d-none d-lg-table-cell">{sor.rogzito}</td>
              <td className="text-end text-nowrap">
                <strong>{sor.quantity > 0 ? `+${sor.quantity}` : sor.quantity}</strong> {sor.egyseg}
                {sor.sztornozva && <small className="d-block text-secondary">sztornózva</small>}
                {sztornozhat && sor.mvmCode !== SZTORNO && !sor.sztornozva && (
                  <button className="btn btn-link btn-sm text-danger d-block ms-auto p-0" onClick={() => onSztorno(sor)}>
                    Sztornó
                  </button>
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
