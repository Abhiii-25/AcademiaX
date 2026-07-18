import { useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { facultyApi } from '../../api/facultyApi';
import { departmentApi } from '../../api/departmentApi';
import { courseApi } from '../../api/courseApi';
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

const EMPTY_CREATE_FORM = {
  name: '', email: '', phone: '', password: '', employeeCode: '', departmentId: '', designation: '',
};

export default function FacultyPage() {
  const { data: departments } = useFetch(() => departmentApi.getAll(), []);
  const { data: courses } = useFetch(() => courseApi.filter(), []);

  const [departmentFilter, setDepartmentFilter] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const { data, loading, error, refetch } = useFetch(
    () => facultyApi.filter(departmentFilter ? { departmentId: departmentFilter } : {}),
    [departmentFilter]
  );

  const filtered = useMemo(() => {
    const list = data || [];
    if (!debouncedSearch.trim()) return list;
    const q = debouncedSearch.trim().toLowerCase();
    return list.filter(
      (f) => f.name.toLowerCase().includes(q) || f.employeeCode.toLowerCase().includes(q) || f.email.toLowerCase().includes(q)
    );
  }, [data, debouncedSearch]);

  const { page, setPage, totalPages, pageItems } = usePagination(filtered, 8);

  // ---- Create ----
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
    if (!createForm.employeeCode.trim()) e.employeeCode = 'Employee code is required';
    if (!createForm.departmentId) e.departmentId = 'Select a department';
    if (!createForm.designation.trim()) e.designation = 'Designation is required';
    return e;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const errs = validateCreate();
    setCreateErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setCreating(true);
    try {
      await facultyApi.create({ ...createForm, departmentId: Number(createForm.departmentId) });
      toast.success('Faculty created successfully');
      setCreateOpen(false);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create faculty'));
    } finally {
      setCreating(false);
    }
  };

  // ---- Edit ----
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', phone: '', designation: '' });
  const [editErrors, setEditErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const openEdit = (f) => {
    setEditTarget(f);
    setEditForm({ name: f.name, phone: f.phone, designation: f.designation });
    setEditErrors({});
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!editForm.name.trim()) errs.name = 'Name is required';
    if (!/^[0-9]{10}$/.test(editForm.phone)) errs.phone = 'Phone must be exactly 10 digits';
    if (!editForm.designation.trim()) errs.designation = 'Designation is required';
    setEditErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      await facultyApi.update(editTarget.id, editForm);
      toast.success('Faculty updated successfully');
      setEditTarget(null);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update faculty'));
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
      await facultyApi.remove(deleteTarget.id);
      toast.success('Faculty deleted successfully');
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete faculty'));
    } finally {
      setDeleting(false);
    }
  };

  // ---- Assign Course ----
  const [assignTarget, setAssignTarget] = useState(null);
  const [assignCourseId, setAssignCourseId] = useState('');
  const [assigning, setAssigning] = useState(false);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!assignCourseId) return;
    setAssigning(true);
    try {
      await courseApi.assignFaculty({ facultyId: assignTarget.id, courseId: Number(assignCourseId) });
      toast.success('Course assigned successfully');
      setAssignTarget(null);
      setAssignCourseId('');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to assign course'));
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div>
      <SectionHeader
        eyebrow="People"
        title="Faculty"
        subtitle="Manage faculty accounts and course assignments."
        actions={
          <button className="btn btn-brass" onClick={openCreate}>
            <i className="bi bi-plus-lg me-1" /> Add Faculty
          </button>
        }
      />

      <div className="ax-card mb-3">
        <div className="ax-card__body py-3">
          <div className="row g-2 align-items-end">
            <div className="col-md-5">
              <SearchInput value={search} onChange={setSearch} placeholder="Search name, code, email…" />
            </div>
            <div className="col-6 col-md-3">
              <label className="ax-label mb-1">Department</label>
              <select
                className="form-select form-select-sm"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
              >
                <option value="">All departments</option>
                {(departments || []).map((d) => (
                  <option key={d.id} value={d.id}>{d.code}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {loading && <Spinner label="Loading faculty…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        <div className="ax-table-wrap">
          {pageItems.length === 0 ? (
            <EmptyState icon="bi-person-badge" title="No faculty found" />
          ) : (
            <table className="table ax-table mb-0">
              <thead>
                <tr>
                  <th>Employee Code</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((f) => (
                  <tr key={f.id}>
                    <td><span className="ax-roll">{f.employeeCode}</span></td>
                    <td className="fw-semibold" style={{ color: 'var(--ax-navy-900)' }}>{f.name}</td>
                    <td>{f.departmentName}</td>
                    <td>{f.designation}</td>
                    <td className="text-muted">{f.email}</td>
                    <td className="text-muted">{f.phone}</td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-navy me-2" onClick={() => setAssignTarget(f)} title="Assign course">
                        <i className="bi bi-journal-plus" />
                      </button>
                      <button className="btn btn-sm btn-outline-navy me-2" onClick={() => openEdit(f)}>
                        <i className="bi bi-pencil" />
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteTarget(f)}>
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

      {/* Create Modal */}
      <Modal open={createOpen} title="Add Faculty" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} noValidate>
          <div className="row g-3">
            <div className="col-12">
              <label className="ax-label">Full Name</label>
              <input className={`form-control ${createErrors.name ? 'is-invalid' : ''}`} value={createForm.name}
                onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))} />
              {createErrors.name && <div className="invalid-feedback">{createErrors.name}</div>}
            </div>
            <div className="col-md-6">
              <label className="ax-label">Email</label>
              <input type="email" className={`form-control ${createErrors.email ? 'is-invalid' : ''}`} value={createForm.email}
                onChange={(e) => setCreateForm((f) => ({ ...f, email: e.target.value }))} />
              {createErrors.email && <div className="invalid-feedback">{createErrors.email}</div>}
            </div>
            <div className="col-md-6">
              <label className="ax-label">Phone</label>
              <input className={`form-control ${createErrors.phone ? 'is-invalid' : ''}`} value={createForm.phone}
                onChange={(e) => setCreateForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '') }))} maxLength={10} />
              {createErrors.phone && <div className="invalid-feedback">{createErrors.phone}</div>}
            </div>
            <div className="col-md-6">
              <label className="ax-label">Password</label>
              <input type="password" className={`form-control ${createErrors.password ? 'is-invalid' : ''}`} value={createForm.password}
                onChange={(e) => setCreateForm((f) => ({ ...f, password: e.target.value }))} />
              {createErrors.password && <div className="invalid-feedback">{createErrors.password}</div>}
            </div>
            <div className="col-md-6">
              <label className="ax-label">Employee Code</label>
              <input className={`form-control ${createErrors.employeeCode ? 'is-invalid' : ''}`} value={createForm.employeeCode}
                onChange={(e) => setCreateForm((f) => ({ ...f, employeeCode: e.target.value }))} placeholder="e.g. FAC001" />
              {createErrors.employeeCode && <div className="invalid-feedback">{createErrors.employeeCode}</div>}
            </div>
            <div className="col-md-6">
              <label className="ax-label">Department</label>
              <select className={`form-select ${createErrors.departmentId ? 'is-invalid' : ''}`} value={createForm.departmentId}
                onChange={(e) => setCreateForm((f) => ({ ...f, departmentId: e.target.value }))}>
                <option value="">Select department</option>
                {(departments || []).map((d) => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}
              </select>
              {createErrors.departmentId && <div className="invalid-feedback">{createErrors.departmentId}</div>}
            </div>
            <div className="col-12">
              <label className="ax-label">Designation</label>
              <input className={`form-control ${createErrors.designation ? 'is-invalid' : ''}`} value={createForm.designation}
                onChange={(e) => setCreateForm((f) => ({ ...f, designation: e.target.value }))} placeholder="e.g. Associate Professor" />
              {createErrors.designation && <div className="invalid-feedback">{createErrors.designation}</div>}
            </div>
          </div>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <button type="button" className="btn btn-outline-navy" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-brass" disabled={creating}>{creating ? 'Creating…' : 'Create Faculty'}</button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editTarget} title={`Edit ${editTarget?.employeeCode || ''}`} onClose={() => setEditTarget(null)}>
        <form onSubmit={handleEdit} noValidate>
          <div className="mb-3">
            <label className="ax-label">Full Name</label>
            <input className={`form-control ${editErrors.name ? 'is-invalid' : ''}`} value={editForm.name}
              onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} />
            {editErrors.name && <div className="invalid-feedback">{editErrors.name}</div>}
          </div>
          <div className="mb-3">
            <label className="ax-label">Phone</label>
            <input className={`form-control ${editErrors.phone ? 'is-invalid' : ''}`} value={editForm.phone}
              onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '') }))} maxLength={10} />
            {editErrors.phone && <div className="invalid-feedback">{editErrors.phone}</div>}
          </div>
          <div className="mb-4">
            <label className="ax-label">Designation</label>
            <input className={`form-control ${editErrors.designation ? 'is-invalid' : ''}`} value={editForm.designation}
              onChange={(e) => setEditForm((f) => ({ ...f, designation: e.target.value }))} />
            {editErrors.designation && <div className="invalid-feedback">{editErrors.designation}</div>}
          </div>
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-outline-navy" onClick={() => setEditTarget(null)}>Cancel</button>
            <button type="submit" className="btn btn-brass" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
          </div>
        </form>
      </Modal>

      {/* Assign Course Modal */}
      <Modal open={!!assignTarget} title={`Assign Course to ${assignTarget?.name || ''}`} onClose={() => setAssignTarget(null)}>
        <form onSubmit={handleAssign} noValidate>
          <div className="mb-4">
            <label className="ax-label">Course</label>
            <select className="form-select" value={assignCourseId} onChange={(e) => setAssignCourseId(e.target.value)}>
              <option value="">Select a course</option>
              {(courses || []).map((c) => (
                <option key={c.id} value={c.id}>{c.courseName} ({c.courseCode})</option>
              ))}
            </select>
          </div>
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-outline-navy" onClick={() => setAssignTarget(null)}>Cancel</button>
            <button type="submit" className="btn btn-brass" disabled={assigning || !assignCourseId}>
              {assigning ? 'Assigning…' : 'Assign Course'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete faculty?"
        message={`This will permanently remove ${deleteTarget?.name} (${deleteTarget?.employeeCode}).`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
