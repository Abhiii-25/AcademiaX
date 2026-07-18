import { useMemo } from 'react';
import { attendanceApi } from '../../api/attendanceApi';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';

export default function StudentAttendancePage() {
  const { data: percentages, loading: loadingPct, error: errorPct } = useFetch(() => attendanceApi.getMyPercentage(), []);
  const { data: records, loading: loadingRecords, error: errorRecords, refetch } = useFetch(() => attendanceApi.getMyAttendance(), []);

  const overall = useMemo(() => {
    if (!percentages?.length) return 0;
    const totalClasses = percentages.reduce((s, p) => s + p.totalClasses, 0);
    const totalPresent = percentages.reduce((s, p) => s + p.presentCount, 0);
    return totalClasses === 0 ? 0 : Math.round((totalPresent / totalClasses) * 10000) / 100;
  }, [percentages]);

  const monthlySummary = useMemo(() => {
    const map = {};
    (records || []).forEach((r) => {
      const month = r.attendanceDate.slice(0, 7);
      map[month] = map[month] || { total: 0, present: 0 };
      map[month].total += 1;
      if (r.status === 'PRESENT') map[month].present += 1;
    });
    return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
  }, [records]);

  const loading = loadingPct || loadingRecords;
  const error = errorPct || errorRecords;

  return (
    <div>
      <SectionHeader eyebrow="Learning" title="My Attendance" subtitle="Attendance percentage by course and monthly summary." />

      {loading && <Spinner label="Loading attendance…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        <>
          <div className="ax-card mb-4">
            <div className="ax-card__body">
              <div className="d-flex align-items-baseline gap-2 mb-2">
                <span className="ax-stat-card__value" style={{ fontSize: '2.2rem' }}>{overall}%</span>
                <span className="text-muted">overall attendance</span>
                {overall < 75 && <Badge variant="danger">Below 75% minimum</Badge>}
              </div>
              <div className="ax-progress-track">
                <div className="ax-progress-fill" style={{ width: `${overall}%` }} />
              </div>
            </div>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-lg-6">
              <div className="ax-card h-100">
                <div className="ax-card__header"><h6 className="mb-0">Course-wise Attendance</h6></div>
                <div className="ax-card__body">
                  {(!percentages || percentages.length === 0) ? (
                    <EmptyState icon="bi-calendar-check" title="No attendance recorded yet" />
                  ) : (
                    percentages.map((p) => (
                      <div key={p.courseId} className="mb-3">
                        <div className="d-flex justify-content-between small mb-1">
                          <span className="fw-semibold" style={{ color: 'var(--ax-navy-900)' }}>{p.courseName}</span>
                          <span className="text-muted">{p.presentCount}/{p.totalClasses} · {p.percentage}%</span>
                        </div>
                        <div className="ax-progress-track">
                          <div className="ax-progress-fill" style={{ width: `${p.percentage}%` }} />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="ax-card h-100">
                <div className="ax-card__header"><h6 className="mb-0">Monthly Summary</h6></div>
                <div className="ax-card__body">
                  {monthlySummary.length === 0 ? (
                    <EmptyState icon="bi-calendar3" title="No records yet" />
                  ) : (
                    monthlySummary.map(([month, s]) => (
                      <div key={month} className="d-flex justify-content-between align-items-center py-2" style={{ borderBottom: '1px solid var(--ax-border)' }}>
                        <span className="small">{new Date(month + '-01').toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span>
                        <span className="small text-muted">{s.present}/{s.total} present ({Math.round((s.present / s.total) * 100)}%)</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            {(!records || records.length === 0) ? (
              <EmptyState icon="bi-calendar-check" title="No attendance records" />
            ) : (
              <table className="table ax-table mb-0">
                <thead>
                  <tr><th>Date</th><th>Course</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {[...records].sort((a, b) => b.attendanceDate.localeCompare(a.attendanceDate)).map((r) => (
                    <tr key={r.id}>
                      <td>{r.attendanceDate}</td>
                      <td>{r.courseName}</td>
                      <td><Badge>{r.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
