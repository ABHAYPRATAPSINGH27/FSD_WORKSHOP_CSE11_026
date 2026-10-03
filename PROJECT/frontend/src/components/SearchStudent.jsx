export default function SearchStudent({ value, onChange }) {
  return (
    <label className="search-box">
      <span className="search-icon" aria-hidden="true">⌕</span>
      <input type="search" placeholder="Search ID or name" value={value} onChange={(event) => onChange(event.target.value)} aria-label="Search by student ID or name" />
      {value && <button type="button" onClick={() => onChange('')} aria-label="Clear search">×</button>}
    </label>
  )
}
