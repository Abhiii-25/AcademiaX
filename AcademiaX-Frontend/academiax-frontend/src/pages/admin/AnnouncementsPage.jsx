import { useState } from 'react';
import { toast } from 'react-toastify';
import { announcementApi } from '../../api/announcementApi';
import { departmentApi } from '../../api/departmentApi';
import { extractErrorMessage } from '../../api/axiosInstance';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const EMPTY_FORM = { title: '', content: '', departmentId: '' };

export default function AnnouncementsPage() {
  const { data: departments } = useFetch(() => departmentApi.getAll(), []);
  const { data, loading, error, refetch } = useFetch(() => announcementApi.getAll(), []);

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setCreateOpen(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.content.trim()) errs.content = 'Content is required';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      await announcementApi.create({
        title: form.title,
        content: form.content,
        departmentId: form.departmentId ? Number(form.departmentId) : null,
      });
      toast.success('Announcement posted successfully');
      setCreateOpen(false);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to post announcement'));
    } finally {
      setSaving(false);
    }
  };

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await announcementApi.remove(deleteTarget.id);
      toast.success('Announcement deleted successfully');
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete announcement'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <SectionHeader
        eyebrow="Operations"
        title="Announcements"
        subtitle="Post updates visible to the whole institution or a single department."
        actions={
          <button className="btn btn-brass" onClick={openCreate}>
            <i className="bi bi-plus-lg me-1" /> New Announcement
          </button>
        }
      />

      {loading && <Spinner label="Loading announcements…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        (data || []).length === 0 ? (
          <EmptyState icon="bi-megaphone" title="No announcements yet" message="Post your first announcement to get started." />
        ) : (
          <div className="row g-3">
            {data.map((a) => (
              <div className="col-md-6" key={a.id}>
                <div className="ax-card h-100">
                  <div className="ax-card__body">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h6 className="mb-0">{a.title}</h6>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteTarget(a)}>
                        <i className="bi bi-trash" />
                      </button>
                    </div>
                    <p className="text-muted small mb-3">{a.content}</p>
                    <div className="d-flex justify-content-between small text-muted" style={{ fontSize: '0.75rem' }}>
                      <span><i className="bi bi-diagram-3 me-1" />{a.departmentName}</span>
                      <span>{new Date(a.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      <Modal open={createOpen} title="New Announcement" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} noValidate>
          <div className="mb-3">
            <label className="ax-label">Title</label>
            <input
              className={`form-control ${errors.title ? 'is-invalid' : ''}`}
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
            {errors.title && <div className="invalid-feedback">{errors.title}</div>}
          </div>
          <div className="mb-3">
            <label className="ax-label">Content</label>
            <textarea
              rows={4}
              className={`form-control ${errors.content ? 'is-invalid' : ''}`}
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            />
            {errors.content && <div className="invalid-feedback">{errors.content}</div>}
          </div>
          <div className="mb-3">
            <label className="ax-label">Audience</label>
            <select className="form-select" value={form.departmentId} onChange={(e) => setForm((f) => ({ ...f, departmentId: e.target.value }))}>
              <option value="">All Departments</option>
              {(departments || []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <button type="button" className="btn btn-outline-navy" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-brass" disabled={saving}>{saving ? 'Posting…' : 'Post Announcement'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete announcement?"
        message={`This will permanently remove "${deleteTarget?.title}". This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
