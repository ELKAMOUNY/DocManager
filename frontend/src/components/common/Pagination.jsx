export default function Pagination({ page, totalPages, onPage }) {
  if (totalPages <= 1) return null
  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1)
  return (
    <div className="pagination">
      <button className="pag-btn" onClick={() => onPage(Math.max(1, page - 1))} disabled={page === 1}>
        <i className="ti ti-chevron-left" style={{fontSize:13}}></i> Précédent
      </button>
      {pages.map(p => (
        <button key={p} className={`pag-btn ${p === page ? 'active' : ''}`} onClick={() => onPage(p)}>{p}</button>
      ))}
      {totalPages > 5 && <span style={{color:'#94A3B8',fontSize:12}}>...</span>}
      <button className="pag-btn" onClick={() => onPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}>
        Suivant <i className="ti ti-chevron-right" style={{fontSize:13}}></i>
      </button>
    </div>
  )
}
