export default function ErrorAlert({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="alert d-flex align-items-center justify-content-between" style={{ background: 'var(--ax-danger-bg)', color: 'var(--ax-danger)', border: '1px solid rgba(179,69,47,0.25)' }}>
      <span><i className="bi bi-exclamation-triangle me-2" />{message}</span>
      {onRetry && (
        <button className="btn btn-sm btn-outline-navy" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
