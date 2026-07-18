import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { facultyApi } from '../../api/facultyApi';
import { courseApi } from '../../api/courseApi';
import { attendanceApi } from '../../api/attendanceApi';
import { extractErrorMessage } from '../../api/axiosInstance';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';

const todayISO = () => new Date().toISOString().slice(0, 10);

export default function MarkAttendancePage() {
  const { data: myCourses } = useFetch(() => facultyApi.getMyCourses(), []);

  const [courseId, setCourseId] = useState('');
  const [date, setDate] = useState(todayISO());
  const [enrollments, setEnrollments] = useState(null);
  const [statusMap, setStatusMap] = useState({});
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [rosterError, setRosterError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!courseId) {
      setEnrollments(null);
      return;
    }
    setLoadingRoster(true);
    setRosterError('');
    courseApi.getEnrollmentsByCourse(courseId)
      .then((res) => {
        const list = res.data.data;
        setEnrollments(list);
        const initial = {};
        list.forEach((e) => { initial[e.studentId] = 'PRESENT'; });
        setStatusMap(initial);
      })
      .catch((err) => setRosterError(extractErrorMessage(err, 'Failed to load class roster')))
      .finally(() => setLoadingRoster(false));
  }, [courseId]);

  const toggleStatus = (studentId, status) => {
    setStatusMap((m) => ({ ...m, [studentId]: status }));
  };

  const markAll = (status) => {
    const next = {};
    (enrollments || []).forEach((e) => { next[e.studentId] = status; });
    setStatusMap(next);
  };

  const handleSubmit = async () => {
    if (!courseId || !enrollments?.length) return;
    setSubmitting(true);
    try {
      await attendanceApi.mark({
        courseId: Number(courseId),
        attendanceDate: date,
        records: enrollments.map((e) => ({ studentId: e.studentId, status: statusMap[e.studentId] || 'PRESENT' })),
      });
      toast.success('Attendance marked successfully');
      setCourseId('');
      setEnrollments(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to mark attendance'));
    } finally {
      setSubmitting(false);
    }
  };

  const presentCount = Object.values(statusMap).filter((s) => s === 'PRESENT').length;

  return (
    <div>
      <SectionHeader eyebrow="Teaching" title="Mark Attendance" subtitle="Select a course and date, then mark each student present or absent." />

      <div className="ax-card mb-3">
        <div className="ax-card__body py-3">
          <div className="row g-2 align-items-end">
            <div className="col-md-7">
              <label className="ax-label mb-1">Course</label>
              <select className="form-select" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                <option value="">Select a course</option>
                {(myCourses || []).map((c) => (
                  <option key={c.id} value={c.id}>{c.courseCode} — {c.courseName}</option>
                ))}
              </select>
            </div>
            <div className="col-md-5">
              <label className="ax-label mb-1">Date</label>
              <input type="date" className="form-control" value={date} max={todayISO()} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
        </div>
      </div>

      {loadingRoster && <Spinner label="Loading class roster…" />}
      {!loadingRoster && rosterError && <ErrorAlert message={rosterError} />}

      {!loadingRoster && !rosterError && courseId && enrollments && (
        enrollments.length === 0 ? (
          <EmptyState icon="bi-people" title="No students enrolled in this course" />
        ) : (
          <>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <div className="small text-muted">{presentCount} of {enrollments.length} marked present</div>
              <div className="d-flex gap-2">
                <button className="btn btn-sm btn-outline-navy" onClick={() => markAll('PRESENT')}>Mark all present</button>
                <button className="btn btn-sm btn-outline-navy" onClick={() => markAll('ABSENT')}>Mark all absent</button>
              </div>
            </div>

            <div className="ax-table-wrap mb-3">
              <table className="table ax-table mb-0">
                <thead>
                  <tr>
                    <th>Roll No.</th>
                    <th>Student</th>
                    <th className="text-end">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {enrollments.map((e) => (
                    <tr key={e.studentId}>
                      <td><span className="ax-roll">{e.rollNumber}</span></td>
                      <td className="fw-semibold" style={{ color: 'var(--ax-navy-900)' }}>{e.studentName}</td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm" role="group">
                          <button
                            type="button"
                            className={`btn ${statusMap[e.studentId] === 'PRESENT' ? 'btn-navy' : 'btn-outline-navy'}`}
                            onClick={() => toggleStatus(e.studentId, 'PRESENT')}
                          >
                            Present
                          </button>
                          <button
                            type="button"
                            className={`btn ${statusMap[e.studentId] === 'ABSENT' ? 'btn-danger' : 'btn-outline-danger'}`}
                            onClick={() => toggleStatus(e.studentId, 'ABSENT')}
                          >
                            Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="d-flex justify-content-end">
              <button className="btn btn-brass px-4" onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit Attendance'}
              </button>
            </div>
          </>
        )
      )}

      {!courseId && <EmptyState icon="bi-calendar-check" title="Select a course to begin" message="Choose a course above to load its class roster." />}
    </div>
  );
}
