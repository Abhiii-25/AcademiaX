import { useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { studentApi } from '../../api/studentApi';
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
import Badge from '../../components/common/Badge';

const EMPTY_CREATE_FORM = {
  name: '', email: '', phone: '', password: '', departmentId: '', year: '', semester: '',
};

export default function StudentsPage() {
  const { data: departments } = useFetch(() => departmentApi.getAll(), []);

  const [filters, setFilters] = useState({ departmentId: '', year: '', semester: '' });
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const params = useMemo(() => {
    const p = {};
    if (filters.departmentId) p.departmentId = filters.departmentId;
    if (filters.year) p.year = filters.year;
    if (filters.semester) p.semester = filters.semester;
    return p;
  }, [filters]);

  const { data, loading, error, refetch } = useFetch(
    () => studentApi.filter(params),
    [params.departmentId, params.year, params.semester]
  );

  const filtered = useMemo(() => {
    const list = data || [];
    if (!debouncedSearch.trim()) return list;
    const q = debouncedSearch.trim().toLowerCase();
    return list.filter(
      (s) => s.name.toLowerCase().includes(q) || s.rollNumber.toLowerCase().includes(q) || s.email.toLowerCase().includes(q)
    );
  }, [data, debouncedSearch]);

  const { page, setPage, totalPages, pageItems } = usePagination(filtered, 8);

  // ---- Create modal ----
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_CREATE_FORM);
  const [createErrors, setCreateErrors] = useState({});
  const [creating, setCreating] = useState(false);

  const openCreate = () => {
    setCreateForm(EMPTY_CREATE_FORM);
    setCreateErrors({});
    setCreateOpen(true);
  };

  const validateCreate = () => {
    const e = {};
    if (!createForm.name.trim()) e.name = 'Name is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(createForm.email)) e.email = 'Enter a valid email';
    if (!/^[0-9]{10}$/.test(createForm.phone)) e.phone = 'Phone must be exactly 10 digits';
    if (!createForm.password || createForm.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (!createForm.departmentId) e.departmentId = 'Select a department';
    if (!createForm.year) e.year = 'Select a year';
    if (!createForm.semester) e.semester = 'Select a semester';
    return e;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const errs = validateCreate();
    setCreateErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setCreating(true);
    try {
      await studentApi.create({
        ...createForm,
        departmentId: Number(createForm.departmentId),
        year: Number(createForm.year),
        semester: Number(createForm.semester),
      });
      toast.success('Student created successfully — roll number generated automatically');
      setCreateOpen(false);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create student'));
    } finally {
      setCreating(false);
    }
  };

  // ---- Edit modal ----
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', phone: '', year: '', semester: '' });
  const [editErrors, setEditErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const openEdit = (student) => {
    setEditTarget(student);
    setEditForm({ name: student.name, phone: student.phone, year: student.year, semester: student.semester });
    setEditErrors({});
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!editForm.name.trim()) errs.name = 'Name is required';
    if (!/^[0-9]{10}$/.test(editForm.phone)) errs.phone = 'Phone must be exactly 10 digits';
    setEditErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      await studentApi.update(editTarget.id, {
        ...editForm,
        year: Number(editForm.year),
        semester: Number(editForm.semester),
      });
      toast.success('Student updated successfully');
      setEditTarget(null);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update student'));
    } finally {
      setSaving(false);
    }
  };

  // ---- Delete ----
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await studentApi.remove(deleteTarget.id);
      toast.success('Student deleted successfully');
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete student'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <SectionHeader
        eyebrow="People"
        title="Students"
        subtitle="Roll numbers are generated automatically based on department."
        actions={
          <button className="btn btn-brass" onClick={openCreate}>
            <i className="bi bi-plus-lg me-1" /> Add Student
          </button>
        }
      />

      <div className="ax-card mb-3">
        <div className="ax-card__body py-3">
          <div className="row g-2 align-items-end">
            <div className="col-md-4">
              <SearchInput value={search} onChange={setSearch} placeholder="Search name, roll no, email…" />
            </div>
            <div className="col-6 col-md-2">
              <label className="ax-label mb-1">Department</label>
              <select
                className="form-select form-select-sm"
                value={filters.departmentId}
                onChange={(e) => setFilters((f) => ({ ...f, departmentId: e.target.value }))}
              >
                <option value="">All</option>
                {(departments || []).map((d) => (
                  <option key={d.id} value={d.id}>{d.code}</option>
                ))}
              </select>
            </div>
            <div className="col-6 col-md-2">
              <label className="ax-label mb-1">Year</label>
              <select
                className="form-select form-select-sm"
                value={filters.year}
                onChange={(e) => setFilters((f) => ({ ...f, year: e.target.value }))}
              >
                <option value="">All</option>
                {[1, 2, 3, 4].map((y) => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-2">
              <label className="ax-label mb-1">Semester</label>
              <select
                className="form-select form-select-sm"
                value={filters.semester}
                onChange={(e) => setFilters((f) => ({ ...f, semester: e.target.value }))}
              >
                <option value="">All</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => <option key={s} value={s}>Sem {s}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-2">
              {(filters.departmentId || filters.year || filters.semester) && (
                <button
                  className="btn btn-sm btn-outline-secondary w-100"
                  onClick={() => setFilters({ departmentId: '', year: '', semester: '' })}
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {loading && <Spinner label="Loading students…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        <div className="ax-table-wrap">
          {pageItems.length === 0 ? (
            <EmptyState icon="bi-mortarboard" title="No students found" message="Try adjusting your filters or search." />
          ) : (
            <table className="table ax-table mb-0">
              <thead>
                <tr>
                  <th>Roll No.</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>Sem</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((s) => (
                  <tr key={s.id}>
                    <td><span className="ax-roll">{s.rollNumber}</span></td>
                    <td className="fw-semibold" style={{ color: 'var(--ax-navy-900)' }}>{s.name}</td>
                    <td>{s.departmentName}</td>
                    <td>{s.year}</td>
                    <td>{s.semester}</td>
                    <td className="text-muted">{s.email}</td>
                    <td className="text-muted">{s.phone}</td>
                    <td><Badge>{s.status}</Badge></td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-navy me-2" onClick={() => openEdit(s)}>
                        <i className="bi bi-pencil" />
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteTarget(s)}>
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

      {/* Create Student Modal */}
      <Modal open={createOpen} title="Add Student" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} noValidate>
          <div className="row g-3">
            <div className="col-12">
              <label className="ax-label">Full Name</label>
              <input
                className={`form-control ${createErrors.name ? 'is-invalid' : ''}`}
                value={createForm.name}
                onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))}
              />
              {createErrors.name && <div className="invalid-feedback">{createErrors.name}</div>}
            </div>
            <div className="col-md-6">
              <label className="ax-label">Email</label>
              <input
                type="email"
                className={`form-control ${createErrors.email ? 'is-invalid' : ''}`}
                value={createForm.email}
                onChange={(e) => setCreateForm((f) => ({ ...f, email: e.target.value }))}
              />
              {createErrors.email && <div className="invalid-feedback">{createErrors.email}</div>}
            </div>
            <div className="col-md-6">
              <label className="ax-label">Phone</label>
              <input
                className={`form-control ${createErrors.phone ? 'is-invalid' : ''}`}
                value={createForm.phone}
                onChange={(e) => setCreateForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '') }))}
                maxLength={10}
              />
              {createErrors.phone && <div className="invalid-feedback">{createErrors.phone}</div>}
            </div>
            <div className="col-md-6">
              <label className="ax-label">Password</label>
              <input
                type="password"
                className={`form-control ${createErrors.password ? 'is-invalid' : ''}`}
                value={createForm.password}
                onChange={(e) => setCreateForm((f) => ({ ...f, password: e.target.value }))}
              />
              {createErrors.password && <div className="invalid-feedback">{createErrors.password}</div>}
            </div>
            <div className="col-md-6">
              <label className="ax-label">Department</label>
              <select
                className={`form-select ${createErrors.departmentId ? 'is-invalid' : ''}`}
                value={createForm.departmentId}
                onChange={(e) => setCreateForm((f) => ({ ...f, departmentId: e.target.value }))}
              >
                <option value="">Select department</option>
                {(departments || []).map((d) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                ))}
              </select>
              {createErrors.departmentId && <div className="invalid-feedback">{createErrors.departmentId}</div>}
            </div>
            <div className="col-md-3">
              <label className="ax-label">Year</label>
              <select
                className={`form-select ${createErrors.year ? 'is-invalid' : ''}`}
                value={createForm.year}
                onChange={(e) => setCreateForm((f) => ({ ...f, year: e.target.value }))}
              >
                <option value="">—</option>
                {[1, 2, 3, 4].map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="ax-label">Semester</label>
              <select
                className={`form-select ${createErrors.semester ? 'is-invalid' : ''}`}
                value={createForm.semester}
                onChange={(e) => setCreateForm((f) => ({ ...f, semester: e.target.value }))}
              >
                <option value="">—</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="alert mt-3 mb-0 py-2 small" style={{ background: 'var(--ax-info-bg)', color: 'var(--ax-info)' }}>
            <i className="bi bi-info-circle me-1" /> Roll number is generated automatically based on department — no need to enter it.
          </div>

          <div className="d-flex justify-content-end gap-2 mt-4">
            <button type="button" className="btn btn-outline-navy" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-brass" disabled={creating}>
              {creating ? 'Creating…' : 'Create Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Student Modal */}
      <Modal open={!!editTarget} title={`Edit ${editTarget?.rollNumber || ''}`} onClose={() => setEditTarget(null)}>
        <form onSubmit={handleEdit} noValidate>
          <div className="row g-3">
            <div className="col-12">
              <label className="ax-label">Full Name</label>
              <input
                className={`form-control ${editErrors.name ? 'is-invalid' : ''}`}
                value={editForm.name}
                onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
              />
              {editErrors.name && <div className="invalid-feedback">{editErrors.name}</div>}
            </div>
            <div className="col-md-6">
              <label className="ax-label">Phone</label>
              <input
                className={`form-control ${editErrors.phone ? 'is-invalid' : ''}`}
                value={editForm.phone}
                onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '') }))}
                maxLength={10}
              />
              {editErrors.phone && <div className="invalid-feedback">{editErrors.phone}</div>}
            </div>
            <div className="col-md-3">
              <label className="ax-label">Year</label>
              <select
                className="form-select"
                value={editForm.year}
                onChange={(e) => setEditForm((f) => ({ ...f, year: e.target.value }))}
              >
                {[1, 2, 3, 4].map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="ax-label">Semester</label>
              <select
                className="form-select"
                value={editForm.semester}
                onChange={(e) => setEditForm((f) => ({ ...f, semester: e.target.value }))}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <button type="button" className="btn btn-outline-navy" onClick={() => setEditTarget(null)}>Cancel</button>
            <button type="submit" className="btn btn-brass" disabled={saving}>
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete student?"
        message={`This will permanently remove ${deleteTarget?.name} (${deleteTarget?.rollNumber}). This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
