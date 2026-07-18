import { useState } from 'react';
import { toast } from 'react-toastify';
import { facultyApi } from '../../api/facultyApi';
import { studyMaterialApi } from '../../api/studyMaterialApi';
import { extractErrorMessage } from '../../api/axiosInstance';
import { useFetch } from '../../hooks/useFetch';
import { MATERIAL_TYPES } from '../../utils/constants';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const EMPTY_FORM = { title: '', courseId: '', materialType: 'PDF', videoUrl: '' };

const TYPE_ICON = { PDF: 'bi-file-earmark-pdf', PPT: 'bi-file-earmark-slides', NOTES: 'bi-file-earmark-text', VIDEO_LINK: 'bi-play-btn' };

export default function FacultyMaterialsPage() {
  const { data: myCourses } = useFetch(() => facultyApi.getMyCourses(), []);
  const { data, loading, error, refetch } = useFetch(() => studyMaterialApi.getMine(), []);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);

  const openUpload = () => {
    setForm(EMPTY_FORM);
    setFile(null);
    setErrors({});
    setUploadOpen(true);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.courseId) errs.courseId = 'Select a course';
    if (form.materialType === 'VIDEO_LINK' && !form.videoUrl.trim()) errs.videoUrl = 'Video URL is required';
    if (form.materialType !== 'VIDEO_LINK' && !file) errs.file = 'Please choose a file to upload';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setUploading(true);
    try {
      await studyMaterialApi.upload(
        {
          title: form.title,
          courseId: Number(form.courseId),
          materialType: form.materialType,
          ...(form.materialType === 'VIDEO_LINK' ? { videoUrl: form.videoUrl } : {}),
        },
        form.materialType === 'VIDEO_LINK' ? null : file
      );
      toast.success('Study material uploaded successfully');
      setUploadOpen(false);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to upload study material'));
    } finally {
      setUploading(false);
    }
  };

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await studyMaterialApi.remove(deleteTarget.id);
      toast.success('Study material deleted successfully');
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete study material'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <SectionHeader
        eyebrow="Teaching"
        title="Study Materials"
        subtitle="Upload PDFs, PPTs, notes, or video links for your courses."
        actions={
          <button className="btn btn-brass" onClick={openUpload}>
            <i className="bi bi-upload me-1" /> Upload Material
          </button>
        }
      />

      {loading && <Spinner label="Loading materials…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        (data || []).length === 0 ? (
          <EmptyState icon="bi-file-earmark-pdf" title="No materials uploaded yet" message="Upload your first PDF, notes, or video link for a course." />
        ) : (
          <div className="ax-table-wrap">
            <table className="table ax-table mb-0">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Course</th>
                  <th>Type</th>
                  <th>Uploaded</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((m) => (
                  <tr key={m.id}>
                    <td className="fw-semibold" style={{ color: 'var(--ax-navy-900)' }}>
                      <i className={`bi ${TYPE_ICON[m.materialType]} me-2 text-muted`} />{m.title}
                    </td>
                    <td>{m.courseName}</td>
                    <td><Badge variant="neutral">{m.materialType.replace('_', ' ')}</Badge></td>
                    <td className="text-muted">{new Date(m.uploadedAt).toLocaleDateString()}</td>
                    <td className="text-end">
                      {m.materialType === 'VIDEO_LINK' ? (
                        <a href={m.filePathOrUrl} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-navy me-2">
                          <i className="bi bi-play-btn" />
                        </a>
                      ) : (
                        <span className="btn btn-sm btn-outline-navy me-2 disabled">
                          <i className="bi bi-file-earmark" />
                        </span>
                      )}
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteTarget(m)}>
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      <Modal open={uploadOpen} title="Upload Study Material" onClose={() => setUploadOpen(false)}>
        <form onSubmit={handleUpload} noValidate>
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
            <label className="ax-label">Course</label>
            <select
              className={`form-select ${errors.courseId ? 'is-invalid' : ''}`}
              value={form.courseId}
              onChange={(e) => setForm((f) => ({ ...f, courseId: e.target.value }))}
            >
              <option value="">Select a course</option>
              {(myCourses || []).map((c) => <option key={c.id} value={c.id}>{c.courseCode} — {c.courseName}</option>)}
            </select>
            {errors.courseId && <div className="invalid-feedback">{errors.courseId}</div>}
          </div>
          <div className="mb-3">
            <label className="ax-label">Material Type</label>
            <select
              className="form-select"
              value={form.materialType}
              onChange={(e) => setForm((f) => ({ ...f, materialType: e.target.value }))}
            >
              {MATERIAL_TYPES.map((t) => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
            </select>
          </div>

          {form.materialType === 'VIDEO_LINK' ? (
            <div className="mb-3">
              <label className="ax-label">Video URL</label>
              <input
                className={`form-control ${errors.videoUrl ? 'is-invalid' : ''}`}
                placeholder="https://youtube.com/watch?v=…"
                value={form.videoUrl}
                onChange={(e) => setForm((f) => ({ ...f, videoUrl: e.target.value }))}
              />
              {errors.videoUrl && <div className="invalid-feedback">{errors.videoUrl}</div>}
            </div>
          ) : (
            <div className="mb-3">
              <label className="ax-label">File</label>
              <input
                type="file"
                className={`form-control ${errors.file ? 'is-invalid' : ''}`}
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              {errors.file && <div className="invalid-feedback">{errors.file}</div>}
            </div>
          )}

          <div className="d-flex justify-content-end gap-2 mt-4">
            <button type="button" className="btn btn-outline-navy" onClick={() => setUploadOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-brass" disabled={uploading}>
              {uploading ? 'Uploading…' : 'Upload'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this material?"
        message={`This will permanently remove "${deleteTarget?.title}". This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
