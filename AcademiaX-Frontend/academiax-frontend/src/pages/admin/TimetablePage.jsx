import { useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { timetableApi } from '../../api/timetableApi';
import { departmentApi } from '../../api/departmentApi';
import { courseApi } from '../../api/courseApi';
import { facultyApi } from '../../api/facultyApi';
import { extractErrorMessage } from '../../api/axiosInstance';
import { useFetch } from '../../hooks/useFetch';
import { DAYS_OF_WEEK } from '../../utils/constants';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const EMPTY_FORM = {
  departmentId: '', year: '', semester: '', courseId: '', facultyId: '', dayOfWeek: 'MONDAY',
  startTime: '09:00', endTime: '10:00', room: '',
};

const DAY_ORDER = { MONDAY: 1, TUESDAY: 2, WEDNESDAY: 3, THURSDAY: 4, FRIDAY: 5, SATURDAY: 6, SUNDAY: 7 };

export default function TimetablePage() {
  const { data: departments } = useFetch(() => departmentApi.getAll(), []);
  const { data: courses } = useFetch(() => courseApi.filter(), []);
  const { data: facultyList } = useFetch(() => facultyApi.filter(), []);

  const [filters, setFilters] = useState({ departmentId: '', year: '', semester: '' });
  const params = useMemo(() => {
    const p = {};
    if (filters.departmentId) p.departmentId = filters.departmentId;
    if (filters.year) p.year = filters.year;
    if (filters.semester) p.semester = filters.semester;
    return p;
  }, [filters]);

  const { data, loading, error, refetch } = useFetch(
    () => timetableApi.filter(params),
    [params.departmentId, params.year, params.semester]
  );

  const sorted = useMemo(() => {
    const list = data || [];
    return [...list].sort((a, b) => (DAY_ORDER[a.dayOfWeek] - DAY_ORDER[b.dayOfWeek]) || a.startTime.localeCompare(b.startTime));
  }, [data]);

  // ---- Create ----
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setCreateOpen(true);
  };

  const validate = () => {
    const e = {};
    if (!form.departmentId) e.departmentId = 'Required';
    if (!form.year) e.year = 'Required';
    if (!form.semester) e.semester = 'Required';
    if (!form.courseId) e.courseId = 'Required';
    if (!form.facultyId) e.facultyId = 'Required';
    if (!form.room.trim()) e.room = 'Required';
    if (form.startTime >= form.endTime) e.endTime = 'End time must be after start time';
    return e;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      await timetableApi.create({
        ...form,
        departmentId: Number(form.departmentId),
        year: Number(form.year),
        semester: Number(form.semester),
        courseId: Number(form.courseId),
        facultyId: Number(form.facultyId),
        startTime: `${form.startTime}:00`,
        endTime: `${form.endTime}:00`,
      });
      toast.success('Timetable entry created successfully');
      setCreateOpen(false);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create timetable entry'));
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
      await timetableApi.remove(deleteTarget.id);
      toast.success('Timetable entry deleted successfully');
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete timetable entry'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <SectionHeader
        eyebrow="Academics"
        title="Timetable"
        subtitle="Weekly class schedule, filterable by department, year, and semester."
        actions={
          <button className="btn btn-brass" onClick={openCreate}>
            <i className="bi bi-plus-lg me-1" /> Add Entry
          </button>
        }
      />

      <div className="ax-card mb-3">
        <div className="ax-card__body py-3">
          <div className="row g-2 align-items-end">
            <div className="col-6 col-md-3">
              <label className="ax-label mb-1">Department</label>
              <select className="form-select form-select-sm" value={filters.departmentId} onChange={(e) => setFilters((f) => ({ ...f, departmentId: e.target.value }))}>
                <option value="">All</option>
                {(departments || []).map((d) => <option key={d.id} value={d.id}>{d.code}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-3">
              <label className="ax-label mb-1">Year</label>
              <select className="form-select form-select-sm" value={filters.year} onChange={(e) => setFilters((f) => ({ ...f, year: e.target.value }))}>
                <option value="">All</option>
                {[1, 2, 3, 4].map((y) => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-3">
              <label className="ax-label mb-1">Semester</label>
              <select className="form-select form-select-sm" value={filters.semester} onChange={(e) => setFilters((f) => ({ ...f, semester: e.target.value }))}>
                <option value="">All</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => <option key={s} value={s}>Sem {s}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-3">
              {(filters.departmentId || filters.year || filters.semester) && (
                <button className="btn btn-sm btn-outline-secondary w-100" onClick={() => setFilters({ departmentId: '', year: '', semester: '' })}>
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {loading && <Spinner label="Loading timetable…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        <div className="ax-table-wrap">
          {sorted.length === 0 ? (
            <EmptyState icon="bi-calendar-week" title="No timetable entries found" message="Try adjusting your filters or add a new entry." />
          ) : (
            <table className="table ax-table mb-0">
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Time</th>
                  <th>Course</th>
                  <th>Faculty</th>
                  <th>Department</th>
                  <th>Room</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((t) => (
                  <tr key={t.id}>
                    <td>{t.dayOfWeek}</td>
                    <td>{t.startTime?.slice(0, 5)} – {t.endTime?.slice(0, 5)}</td>
                    <td className="fw-semibold" style={{ color: 'var(--ax-navy-900)' }}>{t.courseCode} — {t.courseName}</td>
                    <td>{t.facultyName}</td>
                    <td>{t.departmentName} (Y{t.year}/S{t.semester})</td>
                    <td>{t.room}</td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteTarget(t)}>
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

      <Modal open={createOpen} title="Add Timetable Entry" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} noValidate>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="ax-label">Department</label>
              <select className={`form-select ${errors.departmentId ? 'is-invalid' : ''}`} value={form.departmentId} onChange={(e) => setForm((f) => ({ ...f, departmentId: e.target.value }))}>
                <option value="">Select</option>
                {(departments || []).map((d) => <option key={d.id} value={d.id}>{d.code}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="ax-label">Year</label>
              <select className={`form-select ${errors.year ? 'is-invalid' : ''}`} value={form.year} onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}>
                <option value="">—</option>
                {[1, 2, 3, 4].map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="ax-label">Semester</label>
              <select className={`form-select ${errors.semester ? 'is-invalid' : ''}`} value={form.semester} onChange={(e) => setForm((f) => ({ ...f, semester: e.target.value }))}>
                <option value="">—</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-md-6">
              <label className="ax-label">Course</label>
              <select className={`form-select ${errors.courseId ? 'is-invalid' : ''}`} value={form.courseId} onChange={(e) => setForm((f) => ({ ...f, courseId: e.target.value }))}>
                <option value="">Select</option>
                {(courses || []).map((c) => <option key={c.id} value={c.id}>{c.courseCode} — {c.courseName}</option>)}
              </select>
            </div>
            <div className="col-md-6">
              <label className="ax-label">Faculty</label>
              <select className={`form-select ${errors.facultyId ? 'is-invalid' : ''}`} value={form.facultyId} onChange={(e) => setForm((f) => ({ ...f, facultyId: e.target.value }))}>
                <option value="">Select</option>
                {(facultyList || []).map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
            <div className="col-md-4">
              <label className="ax-label">Day</label>
              <select className="form-select" value={form.dayOfWeek} onChange={(e) => setForm((f) => ({ ...f, dayOfWeek: e.target.value }))}>
                {DAYS_OF_WEEK.map((d) => <option key={d} value={d}>{d.charAt(0) + d.slice(1).toLowerCase()}</option>)}
              </select>
            </div>
            <div className="col-md-4">
              <label className="ax-label">Start Time</label>
              <input type="time" className="form-control" value={form.startTime} onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))} />
            </div>
            <div className="col-md-4">
              <label className="ax-label">End Time</label>
              <input type="time" className={`form-control ${errors.endTime ? 'is-invalid' : ''}`} value={form.endTime} onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))} />
              {errors.endTime && <div className="invalid-feedback">{errors.endTime}</div>}
            </div>
            <div className="col-12">
              <label className="ax-label">Room</label>
              <input className={`form-control ${errors.room ? 'is-invalid' : ''}`} placeholder="e.g. LH-101" value={form.room} onChange={(e) => setForm((f) => ({ ...f, room: e.target.value }))} />
              {errors.room && <div className="invalid-feedback">{errors.room}</div>}
            </div>
          </div>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <button type="button" className="btn btn-outline-navy" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-brass" disabled={saving}>{saving ? 'Saving…' : 'Add Entry'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete timetable entry?"
        message="This will permanently remove this class slot. This cannot be undone."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
