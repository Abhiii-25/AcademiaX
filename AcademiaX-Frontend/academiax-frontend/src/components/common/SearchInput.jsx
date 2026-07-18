export default function SearchInput({ value, onChange, placeholder = 'Search…' }) {
  return (
    <div className="input-group" style={{ maxWidth: 320 }}>
      <span className="input-group-text bg-white" style={{ borderColor: 'var(--ax-border-strong)' }}>
        <i className="bi bi-search text-muted" />
      </span>
      <input
        type="text"
        className="form-control"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          className="btn btn-outline-secondary"
          style={{ borderColor: 'var(--ax-border-strong)' }}
          onClick={() => onChange('')}
          type="button"
          aria-label="Clear search"
        >
          <i className="bi bi-x" />
        </button>
      )}
    </div>
  );
}
