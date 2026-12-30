export default function AllapotSzuro({ ertek, onValtozas }) {
  return (
    <>
      <label className="form-label" htmlFor="allapot">Állapot</label>
      <select id="allapot" name="allapot" className="form-select" value={ertek} onChange={onValtozas}>
        <option value="">Összes</option>
        <option value="1">Aktív</option>
        <option value="0">Inaktív</option>
      </select>
    </>
  )
}
