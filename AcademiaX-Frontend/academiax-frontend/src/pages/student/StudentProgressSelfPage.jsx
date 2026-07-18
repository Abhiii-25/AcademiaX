import { studentApi } from '../../api/studentApi';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import StatCard from '../../components/common/StatCard';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';

export default function StudentProgressSelfPage() {
  const { data, loading, error, refetch } = useFetch(() => studentApi.getMyProgress(), []);

  return (
    <div>
      <SectionHeader eyebrow="Learning" title="My Progress" subtitle="Your overall learning progress across all enrolled courses." />

      {loading && <Spinner label="Loading progress…" />}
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
              <StatCard icon="bi-journal-bookmark" label="Courses Enrolled" value={data.coursesEnrolled} tone="navy" />
            </div>
            <div className="col-6 col-md-3">
              <StatCard icon="bi-patch-question" label="Quizzes Completed" value={data.completedQuizzes} tone="brass" />
            </div>
            <div className="col-6 col-md-3">
              <StatCard icon="bi-award" label="Avg. Quiz Score" value={`${data.averageQuizScorePercentage}%`} tone="info" />
            </div>
          </div>

          <div className="row g-3">
            <div className="col-lg-6">
              <div className="ax-card h-100">
                <div className="ax-card__header"><h6 className="mb-0">Course-wise Performance</h6></div>
                <div className="ax-card__body">
                  {(!data.courseWiseAttendance || data.courseWiseAttendance.length === 0) ? (
                    <EmptyState icon="bi-calendar-check" title="No attendance records yet" />
                  ) : (
                    data.courseWiseAttendance.map((c) => (
                      <div key={c.courseId} className="mb-3">
                        <div className="d-flex justify-content-between small mb-1">
                          <span className="fw-semibold" style={{ color: 'var(--ax-navy-900)' }}>{c.courseName}</span>
                          <span className="text-muted">{c.percentage}% attendance</span>
                        </div>
                        <div className="ax-progress-track">
                          <div className="ax-progress-fill" style={{ width: `${c.percentage}%` }} />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="ax-card h-100">
                <div className="ax-card__header"><h6 className="mb-0">Quiz History</h6></div>
                <div className="ax-card__body">
                  {(!data.quizHistory || data.quizHistory.length === 0) ? (
                    <EmptyState icon="bi-patch-question" title="No quiz attempts yet" />
                  ) : (
                    <ul className="list-unstyled mb-0">
                      {data.quizHistory.map((q, idx) => (
                        <li key={q.id} className={idx > 0 ? 'pt-3 mt-3' : ''} style={idx > 0 ? { borderTop: '1px solid var(--ax-border)' } : {}}>
                          <div className="d-flex justify-content-between">
                            <span className="fw-semibold small" style={{ color: 'var(--ax-navy-900)' }}>{q.quizTitle}</span>
                            <span className="small">{q.marksObtained}/{q.totalMarks} ({q.percentage}%)</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            <div className="col-12">
              <div className="ax-card">
                <div className="ax-card__body d-flex gap-4 flex-wrap">
                  <div><span className="text-muted small">Study materials available</span><div className="fw-semibold" style={{ color: 'var(--ax-navy-900)' }}>{data.studyMaterialsAvailable}</div></div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
