// Szövegmező, amely gépelés közben találatokat kínál fel a megadott listából
export default function KeresoMezo({ id, felirat, elemek, ertek, onValtozas, children }) {
  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={id}>{felirat}</label>
      <input
        id={id}
        className="form-control"
        list={`${id}-lista`}
        value={ertek}
        onChange={(e) => onValtozas(e.target.value)}
        placeholder="Kezdj el gépelni…"
        autoComplete="off"
        required
      />
      <datalist id={`${id}-lista`}>
        {elemek.map((elem) => (
          <option key={elem} value={elem} />
        ))}
      </datalist>
      {children}
    </div>
  )
}
