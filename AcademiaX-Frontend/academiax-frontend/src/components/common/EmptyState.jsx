export default function EmptyState({ icon = 'bi-inbox', title = 'Nothing here yet', message, action }) {
  return (
    <div className="ax-empty-state">
      <i className={`bi ${icon}`} />
      <div className="fw-semibold" style={{ color: 'var(--ax-navy-900)' }}>{title}</div>
      {message && <div className="small mt-1">{message}</div>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
