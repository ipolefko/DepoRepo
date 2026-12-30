import { alacsonyKeszlet } from '../utils/keszlet'
import RendezoFejlec from './RendezoFejlec'

export default function KeszletTabla({ termekek, kategoriaNevek, rendezes, onRendezes, korrigalhat, onKorrekcio }) {
  const kozos = { rendezes, onRendezes }

  return (
    <table className="table table-hover align-middle mb-0">
      <thead className="table-light">
        <tr>
          <RendezoFejlec mezo="itemNumber" felirat="Cikkszám" className="d-none d-md-table-cell" {...kozos} />
          <RendezoFejlec mezo="productName" felirat="Megnevezés" {...kozos} />
          <th scope="col" className="d-none d-md-table-cell">Kategória</th>
          <RendezoFejlec mezo="minStockLevel" felirat="Minimum" className="d-none d-md-table-cell text-end" {...kozos} />
          <RendezoFejlec mezo="currentStock" felirat="Készlet" className="text-end" {...kozos} />
        </tr>
      </thead>
      <tbody>
        {termekek.map((termek) => (
          <tr key={termek.itemNumber}>
            <td className="d-none d-md-table-cell">{termek.itemNumber}</td>
            <td>
              {termek.productName}
              {termek.productStatus !== 1 && <span className="badge text-bg-secondary ms-2">inaktív</span>}
              <small className="d-block d-md-none text-secondary">
                {termek.itemNumber} · {kategoriaNevek[termek.category]}
              </small>
            </td>
            <td className="d-none d-md-table-cell">{kategoriaNevek[termek.category]}</td>
            <td className="d-none d-md-table-cell text-end text-nowrap">
              {termek.minStockLevel} {termek.unitsOfMeasure}
            </td>
            <td className="text-end text-nowrap">
              <strong>{termek.currentStock}</strong> {termek.unitsOfMeasure}
              {alacsonyKeszlet(termek) && (
                <span className="d-block">
                  <span className="badge text-bg-warning">alacsony</span>
                </span>
              )}
              {korrigalhat && termek.productStatus === 1 && (
                <button className="btn btn-link btn-sm d-block ms-auto p-0" onClick={() => onKorrekcio(termek)}>
                  Korrekció
                </button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
