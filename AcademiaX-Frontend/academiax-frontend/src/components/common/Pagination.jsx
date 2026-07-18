/**
 * Client-side pagination controller for lists returned in full by the
 * backend (the AcademiaX APIs return full filtered lists rather than
 * paged ones). Slices `items` and reports the current page slice back
 * via render props so pages stay in control of rendering rows.
 */
export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  const windowSize = 2;
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || (p >= page - windowSize && p <= page + windowSize)) {
      pages.push(p);
    } else if (pages[pages.length - 1] !== '…') {
      pages.push('…');
    }
  }

  return (
    <nav className="d-flex justify-content-end mt-3">
      <ul className="pagination pagination-sm mb-0">
        <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
          <button className="page-link" onClick={() => onPageChange(page - 1)}>
            <i className="bi bi-chevron-left" />
          </button>
        </li>
        {pages.map((p, idx) =>
          p === '…' ? (
            <li key={`ellipsis-${idx}`} className="page-item disabled">
              <span className="page-link">…</span>
            </li>
          ) : (
            <li key={p} className={`page-item ${p === page ? 'active' : ''}`}>
              <button
                className="page-link"
                onClick={() => onPageChange(p)}
                style={p === page ? { background: 'var(--ax-navy-900)', borderColor: 'var(--ax-navy-900)' } : {}}
              >
                {p}
              </button>
            </li>
          )
        )}
        <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
          <button className="page-link" onClick={() => onPageChange(page + 1)}>
            <i className="bi bi-chevron-right" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
