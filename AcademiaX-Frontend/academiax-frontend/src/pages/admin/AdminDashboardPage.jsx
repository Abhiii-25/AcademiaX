import { dashboardApi } from '../../api/dashboardApi';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import StatCard from '../../components/common/StatCard';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';

export default function AdminDashboardPage() {
  const { data, loading, error, refetch } = useFetch(() => dashboardApi.getAdminDashboard(), []);

  return (
    <div>
      <SectionHeader eyebrow="Overview" title="Admin Dashboard" subtitle="A snapshot of the entire institution, updated in real time." />

      {loading && <Spinner label="Loading dashboard…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && data && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-md-3">
              <StatCard icon="bi-mortarboard" label="Total Students" value={data.totalStudents} tone="navy" />
            </div>
            <div className="col-6 col-md-3">
              <StatCard icon="bi-person-badge" label="Total Faculty" value={data.totalFaculty} tone="brass" />
            </div>
            <div className="col-6 col-md-3">
              <StatCard icon="bi-diagram-3" label="Departments" value={data.totalDepartments} tone="info" />
            </div>
            <div className="col-6 col-md-3">
              <StatCard icon="bi-journal-bookmark" label="Courses" value={data.totalCourses} tone="success" />
            </div>
          </div>

          <div className="row g-3">
            <div className="col-lg-5">
              <div className="ax-card h-100">
                <div className="ax-card__header">
                  <h6 className="mb-0">Today's Attendance</h6>
                </div>
                <div className="ax-card__body">
                  <div className="d-flex align-items-baseline gap-2 mb-2">
                    <span className="ax-stat-card__value">{data.todayAttendancePercentage}%</span>
                    <span className="text-muted small">present today</span>
                  </div>
                  <div className="ax-progress-track mb-3">
                    <div className="ax-progress-fill" style={{ width: `${data.todayAttendancePercentage}%` }} />
                  </div>
                  <div className="d-flex justify-content-between small">
                    <span><i className="bi bi-check-circle text-success me-1" />{data.presentTodayCount} Present</span>
                    <span><i className="bi bi-x-circle text-danger me-1" />{data.absentTodayCount} Absent</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="ax-card h-100">
                <div className="ax-card__header">
                  <h6 className="mb-0">Recent Activity</h6>
                </div>
                <div className="ax-card__body">
                  {(!data.recentAnnouncements || data.recentAnnouncements.length === 0) ? (
                    <EmptyState icon="bi-megaphone" title="No recent announcements" />
                  ) : (
                    <ul className="list-unstyled mb-0">
                      {data.recentAnnouncements.map((a, idx) => (
                        <li key={idx} className={idx > 0 ? 'pt-3 mt-3' : ''} style={idx > 0 ? { borderTop: '1px solid var(--ax-border)' } : {}}>
                          <div className="fw-semibold small" style={{ color: 'var(--ax-navy-900)' }}>{a.title}</div>
                          <div className="text-muted small">{a.content}</div>
                          <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                            {a.departmentName} &middot; {a.postedByName}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
