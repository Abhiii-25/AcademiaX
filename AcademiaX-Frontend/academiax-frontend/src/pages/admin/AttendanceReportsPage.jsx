import { useState } from 'react';
import { attendanceApi } from '../../api/attendanceApi';
import { courseApi } from '../../api/courseApi';
import { extractErrorMessage } from '../../api/axiosInstance';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';

export default function AttendanceReportsPage() {
  const { data: courses } = useFetch(() => courseApi.filter(), []);

  const [courseId, setCourseId] = useState('');
  const [date, setDate] = useState('');
  const [records, setRecords] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const runReport = async () => {
    if (!courseId) return;
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const res = await attendanceApi.getCourseReport(courseId, date || undefined);
      setRecords(res.data.data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load attendance report'));
    } finally {
      setLoading(false);
    }
  };

  const presentCount = records?.filter((r) => r.status === 'PRESENT').length || 0;
  const absentCount = records?.filter((r) => r.status === 'ABSENT').length || 0;

  return (
    <div>
      <SectionHeader
        eyebrow="Operations"
        title="Attendance Reports"
        subtitle="Pick a course (and optionally a date) to view attendance records."
      />

      <div className="ax-card mb-3">
        <div className="ax-card__body py-3">
          <div className="row g-2 align-items-end">
            <div className="col-md-5">
              <label className="ax-label mb-1">Course</label>
              <select className="form-select" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                <option value="">Select a course</option>
                {(courses || []).map((c) => (
                  <option key={c.id} value={c.id}>{c.courseCode} — {c.courseName}</option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="ax-label mb-1">Date (optional)</label>
              <input type="date" className="form-control" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="col-md-3">
              <button className="btn btn-brass w-100" onClick={runReport} disabled={!courseId || loading}>
                <i className="bi bi-search me-1" /> View Report
              </button>
            </div>
          </div>
        </div>
      </div>

      {loading && <Spinner label="Loading report…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={runReport} />}

      {!loading && !error && searched && (
        <>
          <div className="row g-3 mb-3">
            <div className="col-4">
              <div className="ax-card ax-card__body text-center py-3">
                <div className="ax-stat-card__value">{records?.length || 0}</div>
                <div className="ax-stat-card__label">Total Records</div>
              </div>
            </div>
            <div className="col-4">
              <div className="ax-card ax-card__body text-center py-3">
                <div className="ax-stat-card__value" style={{ color: 'var(--ax-success)' }}>{presentCount}</div>
                <div className="ax-stat-card__label">Present</div>
              </div>
            </div>
            <div className="col-4">
              <div className="ax-card ax-card__body text-center py-3">
                <div className="ax-stat-card__value" style={{ color: 'var(--ax-danger)' }}>{absentCount}</div>
                <div className="ax-stat-card__label">Absent</div>
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            {(!records || records.length === 0) ? (
              <EmptyState icon="bi-calendar-check" title="No attendance records found" message="Try a different course or date." />
            ) : (
              <table className="table ax-table mb-0">
                <thead>
                  <tr>
                    <th>Roll No.</th>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.id}>
                      <td><span className="ax-roll">{r.rollNumber}</span></td>
                      <td>{r.studentName}</td>
                      <td>{r.courseName}</td>
                      <td>{r.attendanceDate}</td>
                      <td><Badge>{r.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {!searched && (
        <EmptyState icon="bi-calendar-check" title="Select a course to begin" message="Choose a course above and click View Report." />
      )}
    </div>
  );
}
