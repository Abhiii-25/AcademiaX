import { useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { courseApi } from '../../api/courseApi';
import { departmentApi } from '../../api/departmentApi';
import { facultyApi } from '../../api/facultyApi';
import { studentApi } from '../../api/studentApi';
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

const EMPTY_FORM = {
  courseName: '', courseCode: '', description: '', credits: '', departmentId: '', semester: '',
};

export default function CoursesPage() {
  const { data: departments } = useFetch(() => departmentApi.getAll(), []);
  const { data: facultyList } = useFetch(() => facultyApi.filter(), []);
  const { data: studentList } = useFetch(() => studentApi.filter(), []);

  const [filters, setFilters] = useState({ departmentId: '', semester: '' });
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const params = useMemo(() => {
    const p = {};
    if (filters.departmentId) p.departmentId = filters.departmentId;
    if (filters.semester) p.semester = filters.semester;
    return p;
  }, [filters]);

  const { data, loading, error, refetch } = useFetch(
    () => courseApi.filter(params),
    [params.departmentId, params.semester]
  );

  const filtered = useMemo(() => {
    const list = data || [];
    if (!debouncedSearch.trim()) return list;
    const q = debouncedSearch.trim().toLowerCase();
    return list.filter(
      (c) => c.courseName.toLowerCase().includes(q) || c.courseCode.toLowerCase().includes(q)
    );
  }, [data, debouncedSearch]);

  const { page, setPage, totalPages, pageItems } = usePagination(filtered, 8);

  // ---- Create ----
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_FORM);
  const [createErrors, setCreateErrors] = useState({});
  const [creating, setCreating] = useState(false);

  const openCreate = () => {
    setCreateForm(EMPTY_FORM);
    setCreateErrors({});
    setCreateOpen(true);
  };

  const validate = (form) => {
    const e = {};
    if (!form.courseName.trim()) e.courseName = 'Course name is required';
    if (!form.courseCode.trim()) e.courseCode = 'Course code is required';
    if (!form.credits || form.credits < 1 || form.credits > 10) e.credits = 'Credits must be between 1 and 10';
    if (!form.departmentId) e.departmentId = 'Select a department';
    if (!form.semester) e.semester = 'Select a semester';
    return e;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const errs = validate(createForm);
    setCreateErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setCreating(true);
    try {
      await courseApi.create({
        ...createForm,
        credits: Number(createForm.credits),
        departmentId: Number(createForm.departmentId),
        semester: Number(createForm.semester),
      });
      toast.success('Course created successfully');
      setCreateOpen(false);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create course'));
    } finally {
      setCreating(false);
    }
  };

  // ---- Edit ----
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [editErrors, setEditErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const openEdit = (c) => {
    setEditTarget(c);
    setEditForm({
      courseName: c.courseName, courseCode: c.courseCode, description: c.description || '',
      credits: c.credits, departmentId: c.departmentId, semester: c.semester,
    });
    setEditErrors({});
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    const errs = validate(editForm);
    setEditErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      await courseApi.update(editTarget.id, {
        ...editForm,
        credits: Number(editForm.credits),
        departmentId: Number(editForm.departmentId),
        semester: Number(editForm.semester),
      });
      toast.success('Course updated successfully');
      setEditTarget(null);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update course'));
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
      await courseApi.remove(deleteTarget.id);
      toast.success('Course deleted successfully');
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete course'));
    } finally {
      setDeleting(false);
    }
  };

  // ---- Assign Faculty ----
  const [assignTarget, setAssignTarget] = useState(null);
  const [assignFacultyId, setAssignFacultyId] = useState('');
  const [assigning, setAssigning] = useState(false);

  const handleAssignFaculty = async (e) => {
    e.preventDefault();
    if (!assignFacultyId) return;
    setAssigning(true);
    try {
      await courseApi.assignFaculty({ facultyId: Number(assignFacultyId), courseId: assignTarget.id });
      toast.success('Faculty assigned to course successfully');
      setAssignTarget(null);
      setAssignFacultyId('');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to assign faculty'));
    } finally {
      setAssigning(false);
    }
  };

  // ---- Enroll Students ----
  const [enrollTarget, setEnrollTarget] = useState(null);
  const [enrollStudentIds, setEnrollStudentIds] = useState([]);
  const [enrolling, setEnrolling] = useState(false);

  const toggleEnrollStudent = (id) => {
    setEnrollStudentIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  };

  const handleEnroll = async (e) => {
    e.preventDefault();
    if (enrollStudentIds.length === 0) return;
    setEnrolling(true);
    try {
      await courseApi.enrollStudents({ courseId: enrollTarget.id, studentIds: enrollStudentIds });
      toast.success(`${enrollStudentIds.length} student(s) enrolled successfully`);
      setEnrollTarget(null);
      setEnrollStudentIds([]);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to enroll students'));
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div>
      <SectionHeader
        eyebrow="Academics"
        title="Courses"
        subtitle="Create courses, assign faculty, and enroll students."
        actions={
          <button className="btn btn-brass" onClick={openCreate}>
            <i className="bi bi-plus-lg me-1" /> Add Course
          </button>
        }
      />

      <div className="ax-card mb-3">
        <div className="ax-card__body py-3">
          <div className="row g-2 align-items-end">
            <div className="col-md-5">
              <SearchInput value={search} onChange={setSearch} placeholder="Search course name or code…" />
            </div>
            <div className="col-6 col-md-3">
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
              {(filters.departmentId || filters.semester) && (
                <button
                  className="btn btn-sm btn-outline-secondary w-100"
                  onClick={() => setFilters({ departmentId: '', semester: '' })}
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {loading && <Spinner label="Loading courses…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        <div className="ax-table-wrap">
          {pageItems.length === 0 ? (
            <EmptyState icon="bi-journal-bookmark" title="No courses found" message="Try adjusting your filters or search." />
          ) : (
            <table className="table ax-table mb-0">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Course Name</th>
                  <th>Department</th>
                  <th>Sem</th>
                  <th>Credits</th>
                  <th>Enrolled</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((c) => (
                  <tr key={c.id}>
                    <td><span className="ax-roll">{c.courseCode}</span></td>
                    <td className="fw-semibold" style={{ color: 'var(--ax-navy-900)' }}>{c.courseName}</td>
                    <td>{c.departmentName}</td>
                    <td>{c.semester}</td>
                    <td>{c.credits}</td>
                    <td>{c.enrolledStudentCount}</td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-navy me-2"
                        title="Assign Faculty"
                        onClick={() => { setAssignTarget(c); setAssignFacultyId(''); }}
                      >
                        <i className="bi bi-person-badge" />
                      </button>
                      <button
                        className="btn btn-sm btn-outline-navy me-2"
                        title="Enroll Students"
                        onClick={() => { setEnrollTarget(c); setEnrollStudentIds([]); }}
                      >
                        <i className="bi bi-people" />
                      </button>
                      <button className="btn btn-sm btn-outline-navy me-2" onClick={() => openEdit(c)}>
                        <i className="bi bi-pencil" />
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteTarget(c)}>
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
      <Modal open={createOpen} title="Add Course" onClose={() => setCreateOpen(false)}>
        <CourseForm form={createForm} setForm={setCreateForm} errors={createErrors} departments={departments} />
        <div className="d-flex justify-content-end gap-2 mt-4">
          <button type="button" className="btn btn-outline-navy" onClick={() => setCreateOpen(false)}>Cancel</button>
          <button type="button" className="btn btn-brass" disabled={creating} onClick={handleCreate}>
            {creating ? 'Creating…' : 'Create Course'}
          </button>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editTarget} title={`Edit ${editTarget?.courseCode || ''}`} onClose={() => setEditTarget(null)}>
        <CourseForm form={editForm} setForm={setEditForm} errors={editErrors} departments={departments} />
        <div className="d-flex justify-content-end gap-2 mt-4">
          <button type="button" className="btn btn-outline-navy" onClick={() => setEditTarget(null)}>Cancel</button>
          <button type="button" className="btn btn-brass" disabled={saving} onClick={handleEdit}>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </Modal>

      {/* Assign Faculty Modal */}
      <Modal open={!!assignTarget} title={`Assign Faculty — ${assignTarget?.courseCode || ''}`} onClose={() => setAssignTarget(null)}>
        <form onSubmit={handleAssignFaculty}>
          <label className="ax-label">Faculty Member</label>
          <select className="form-select" value={assignFacultyId} onChange={(e) => setAssignFacultyId(e.target.value)}>
            <option value="">Select faculty</option>
            {(facultyList || []).map((f) => (
              <option key={f.id} value={f.id}>{f.name} ({f.employeeCode})</option>
            ))}
          </select>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <button type="button" className="btn btn-outline-navy" onClick={() => setAssignTarget(null)}>Cancel</button>
            <button type="submit" className="btn btn-brass" disabled={assigning || !assignFacultyId}>
              {assigning ? 'Assigning…' : 'Assign'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Enroll Students Modal */}
      <Modal open={!!enrollTarget} title={`Enroll Students — ${enrollTarget?.courseCode || ''}`} onClose={() => setEnrollTarget(null)} size="modal-lg">
        <form onSubmit={handleEnroll}>
          <p className="text-muted small">Select one or more students to enroll in this course.</p>
          <div style={{ maxHeight: 320, overflowY: 'auto', border: '1px solid var(--ax-border)', borderRadius: 'var(--ax-radius-sm)' }}>
            {(studentList || []).map((s) => (
              <label key={s.id} className="d-flex align-items-center gap-2 px-3 py-2" style={{ borderBottom: '1px solid var(--ax-border)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  className="form-check-input m-0"
                  checked={enrollStudentIds.includes(s.id)}
                  onChange={() => toggleEnrollStudent(s.id)}
                />
                <span className="ax-roll">{s.rollNumber}</span>
                <span>{s.name}</span>
                <span className="text-muted small ms-auto">{s.departmentName}</span>
              </label>
            ))}
          </div>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <button type="button" className="btn btn-outline-navy" onClick={() => setEnrollTarget(null)}>Cancel</button>
            <button type="submit" className="btn btn-brass" disabled={enrolling || enrollStudentIds.length === 0}>
              {enrolling ? 'Enrolling…' : `Enroll (${enrollStudentIds.length})`}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete course?"
        message={`This will permanently remove ${deleteTarget?.courseName}. This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function CourseForm({ form, setForm, errors, departments }) {
  return (
    <div className="row g-3">
      <div className="col-md-8">
        <label className="ax-label">Course Name</label>
        <input
          className={`form-control ${errors.courseName ? 'is-invalid' : ''}`}
          value={form.courseName}
          onChange={(e) => setForm((f) => ({ ...f, courseName: e.target.value }))}
        />
        {errors.courseName && <div className="invalid-feedback">{errors.courseName}</div>}
      </div>
      <div className="col-md-4">
        <label className="ax-label">Course Code</label>
        <input
          className={`form-control ${errors.courseCode ? 'is-invalid' : ''}`}
          value={form.courseCode}
          onChange={(e) => setForm((f) => ({ ...f, courseCode: e.target.value.toUpperCase() }))}
        />
        {errors.courseCode && <div className="invalid-feedback">{errors.courseCode}</div>}
      </div>
      <div className="col-12">
        <label className="ax-label">Description</label>
        <textarea
          className="form-control"
          rows={2}
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
        />
      </div>
      <div className="col-md-4">
        <label className="ax-label">Department</label>
        <select
          className={`form-select ${errors.departmentId ? 'is-invalid' : ''}`}
          value={form.departmentId}
          onChange={(e) => setForm((f) => ({ ...f, departmentId: e.target.value }))}
        >
          <option value="">Select</option>
          {(departments || []).map((d) => (
            <option key={d.id} value={d.id}>{d.code}</option>
          ))}
        </select>
        {errors.departmentId && <div className="invalid-feedback">{errors.departmentId}</div>}
      </div>
      <div className="col-md-4">
        <label className="ax-label">Semester</label>
        <select
          className={`form-select ${errors.semester ? 'is-invalid' : ''}`}
          value={form.semester}
          onChange={(e) => setForm((f) => ({ ...f, semester: e.target.value }))}
        >
          <option value="">Select</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {errors.semester && <div className="invalid-feedback">{errors.semester}</div>}
      </div>
      <div className="col-md-4">
        <label className="ax-label">Credits</label>
        <input
          type="number" min={1} max={10}
          className={`form-control ${errors.credits ? 'is-invalid' : ''}`}
          value={form.credits}
          onChange={(e) => setForm((f) => ({ ...f, credits: e.target.value }))}
        />
        {errors.credits && <div className="invalid-feedback">{errors.credits}</div>}
      </div>
    </div>
  );
}
