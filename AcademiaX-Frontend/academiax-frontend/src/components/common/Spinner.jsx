export default function Spinner({ label = 'Loading…', size = 'md' }) {
  const dim = size === 'sm' ? '1.4rem' : '2.4rem';
  return (
    <div className="ax-spinner-wrap flex-column">
      <div
        className="spinner-border"
        role="status"
        style={{ width: dim, height: dim, color: 'var(--ax-brass-500)' }}
      >
        <span className="visually-hidden">{label}</span>
      </div>
      {size !== 'sm' && <div className="mt-2 text-muted small">{label}</div>}
    </div>
  );
}
