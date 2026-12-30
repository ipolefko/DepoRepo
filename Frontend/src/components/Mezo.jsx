// Felirat és beviteli mező együtt; a többi tulajdonságot változatlanul továbbadja
export default function Mezo({ id, felirat, ...tobbi }) {
  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={id}>{felirat}</label>
      <input id={id} name={id} className="form-control" {...tobbi} />
    </div>
  )
}
