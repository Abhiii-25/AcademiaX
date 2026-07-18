import { useEffect } from 'react';

/**
 * A simple, self-contained confirmation modal. Used before every
 * destructive action (delete student, delete course, etc.) as
 * required by the spec.
 */
export default function ConfirmDialog({
  open,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <>
      <div className="modal d-block" tabIndex="-1" role="dialog" style={{ background: 'rgba(19,27,48,0.5)' }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0" style={{ borderRadius: 'var(--ax-radius)' }}>
            <div className="modal-body p-4">
              <div className="d-flex gap-3">
                <div
                  className="d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: 44, height: 44, borderRadius: 10,
                    background: tone === 'danger' ? 'var(--ax-danger-bg)' : 'var(--ax-warning-bg)',
                    color: tone === 'danger' ? 'var(--ax-danger)' : 'var(--ax-warning)',
                  }}
                >
                  <i className="bi bi-exclamation-triangle fs-5" />
                </div>
                <div>
                  <h5 className="mb-1">{title}</h5>
                  <p className="text-muted mb-0 small">{message}</p>
                </div>
              </div>
            </div>
            <div className="modal-footer border-0 pt-0 px-4 pb-4">
              <button className="btn btn-outline-navy" onClick={onCancel} disabled={loading}>
                {cancelLabel}
              </button>
              <button
                className={`btn ${tone === 'danger' ? 'btn-danger' : 'btn-brass'}`}
                onClick={onConfirm}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Please wait…
                  </>
                ) : (
                  confirmLabel
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
