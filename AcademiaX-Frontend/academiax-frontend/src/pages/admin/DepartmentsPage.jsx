import { useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { departmentApi } from '../../api/departmentApi';
import { extractErrorMessage } from '../../api/axiosInstance';
import { useFetch } from '../../hooks/useFetch';
import { useDebounce } from '../../hooks/useDebounce';
import { usePagination } from '../../hooks/usePagination';
import SectionHeader from '../../components/common/SectionHeader';
import SearchInput from '../../components/common/SearchInput';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const EMPTY_FORM = { name: '', code: '' };

export default function DepartmentsPage() {
  const { data, loading, error, refetch } = useFetch(() => departmentApi.getAll(), []);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const list = data || [];
    if (!debouncedSearch.trim()) return list;
    const q = debouncedSearch.trim().toLowerCase();
    return list.filter((d) => d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q));
  }, [data, debouncedSearch]);

  const { page, setPage, totalPages, pageItems } = usePagination(filtered, 8);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (dept) => {
    setEditing(dept);
    setForm({ name: dept.name, code: dept.code });
    setFormErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Department name is required';
    if (!form.code.trim()) errs.code = 'Department code is required';
    else if (form.code.trim().length > 10) errs.code = 'Code must not exceed 10 characters';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      if (editing) {
        await departmentApi.update(editing.id, form);
        toast.success('Department updated successfully');
      } else {
        await departmentApi.create(form);
        toast.success('Department created successfully');
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save department'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await departmentApi.remove(deleteTarget.id);
      toast.success('Department deleted successfully');
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete department'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <SectionHeader
        eyebrow="Academics"
        title="Departments"
        subtitle="Manage the academic departments offered by your institution."
        actions={
          <button className="btn btn-brass" onClick={openCreate}>
            <i className="bi bi-plus-lg me-1" /> Add Department
          </button>
        }
      />

      <div className="d-flex justify-content-between align-items-center mb-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search departments…" />
        <span className="text-muted small">{filtered.length} department{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {loading && <Spinner label="Loading departments…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        <div className="ax-table-wrap">
          {pageItems.length === 0 ? (
            <EmptyState icon="bi-diagram-3" title="No departments found" message="Try a different search, or add a new department." />
          ) : (
            <table className="table ax-table mb-0">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Department Name</th>
                  <th>Students</th>
                  <th>Courses</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((dept) => (
                  <tr key={dept.id}>
                    <td><span className="ax-badge ax-badge--neutral">{dept.code}</span></td>
                    <td className="fw-semibold" style={{ color: 'var(--ax-navy-900)' }}>{dept.name}</td>
                    <td>{dept.totalStudents}</td>
                    <td>{dept.totalCourses}</td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-navy me-2" onClick={() => openEdit(dept)}>
                        <i className="bi bi-pencil" />
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteTarget(dept)}>
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      <Modal open={modalOpen} title={editing ? 'Edit Department' : 'Add Department'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label className="ax-label">Department Name</label>
            <input
              className={`form-control ${formErrors.name ? 'is-invalid' : ''}`}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Computer Science and Engineering"
            />
            {formErrors.name && <div className="invalid-feedback">{formErrors.name}</div>}
          </div>
          <div className="mb-4">
            <label className="ax-label">Department Code</label>
            <input
              className={`form-control ${formErrors.code ? 'is-invalid' : ''}`}
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
              placeholder="e.g. CSE"
              maxLength={10}
            />
            {formErrors.code && <div className="invalid-feedback">{formErrors.code}</div>}
          </div>
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-outline-navy" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-brass" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Department'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete department?"
        message={`This will permanently remove "${deleteTarget?.name}". This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
