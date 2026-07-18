import { dashboardApi } from '../../api/dashboardApi';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import StatCard from '../../components/common/StatCard';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';

export default function StudentDashboardPage() {
  const { data, loading, error, refetch } = useFetch(() => dashboardApi.getStudentDashboard(), []);

  return (
    <div>
      <SectionHeader eyebrow="Overview" title="Student Dashboard" subtitle="Your academic snapshot for this semester." />

      {loading && <Spinner label="Loading dashboard…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && data && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-md-3">
              <StatCard
                icon="bi-calendar-check"
                label="Attendance"
                value={`${data.overallAttendancePercentage}%`}
                tone={data.overallAttendancePercentage < 75 ? 'danger' : 'success'}
              />
            </div>
            <div className="col-6 col-md-3">
              <StatCard icon="bi-journal-bookmark" label="Courses Enrolled" value={data.enrolledCoursesCount} tone="navy" />
            </div>
            <div className="col-6 col-md-3">
              <StatCard icon="bi-file-earmark-pdf" label="Study Materials" value={data.studyMaterialsCount} tone="info" />
            </div>
            <div className="col-6 col-md-3">
              <StatCard icon="bi-patch-question" label="Upcoming Quizzes" value={data.upcomingQuizzesCount} tone="brass" />
            </div>
          </div>

          <div className="row g-3">
            <div className="col-lg-5">
              <div className="ax-card h-100">
                <div className="ax-card__header"><h6 className="mb-0">Quiz Performance</h6></div>
                <div className="ax-card__body">
                  <div className="d-flex align-items-baseline gap-2 mb-2">
                    <span className="ax-stat-card__value">{data.averageQuizScorePercentage}%</span>
                    <span className="text-muted small">average score</span>
                  </div>
                  <div className="ax-progress-track">
                    <div className="ax-progress-fill" style={{ width: `${data.averageQuizScorePercentage}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="ax-card h-100">
                <div className="ax-card__header"><h6 className="mb-0">Announcements</h6></div>
                <div className="ax-card__body">
                  {(!data.recentAnnouncements || data.recentAnnouncements.length === 0) ? (
                    <EmptyState icon="bi-megaphone" title="No recent announcements" />
                  ) : (
                    <ul className="list-unstyled mb-0">
                      {data.recentAnnouncements.map((a, idx) => (
                        <li key={idx} className={idx > 0 ? 'pt-3 mt-3' : ''} style={idx > 0 ? { borderTop: '1px solid var(--ax-border)' } : {}}>
                          <div className="fw-semibold small" style={{ color: 'var(--ax-navy-900)' }}>{a.title}</div>
                          <div className="text-muted small">{a.content}</div>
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
