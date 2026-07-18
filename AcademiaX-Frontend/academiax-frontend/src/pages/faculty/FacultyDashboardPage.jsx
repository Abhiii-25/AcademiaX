import { Link } from 'react-router-dom';
import { dashboardApi } from '../../api/dashboardApi';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import StatCard from '../../components/common/StatCard';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';

export default function FacultyDashboardPage() {
  const { data, loading, error, refetch } = useFetch(() => dashboardApi.getFacultyDashboard(), []);

  return (
    <div>
      <SectionHeader eyebrow="Overview" title="Faculty Dashboard" subtitle="Your teaching load and activity at a glance." />

      {loading && <Spinner label="Loading dashboard…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && data && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-md-3">
              <StatCard icon="bi-journal-bookmark" label="Assigned Courses" value={data.assignedCourses?.length || 0} tone="navy" />
            </div>
            <div className="col-6 col-md-3">
              <StatCard icon="bi-people" label="Total Students" value={data.totalStudentCount} tone="brass" />
            </div>
            <div className="col-6 col-md-3">
              <StatCard icon="bi-calendar-check" label="Classes Marked Today" value={data.todaysClassesMarked} tone="success" />
            </div>
            <div className="col-6 col-md-3">
              <StatCard icon="bi-file-earmark-pdf" label="Materials Uploaded" value={data.uploadedMaterialsCount} tone="info" />
            </div>
          </div>

          <div className="ax-card">
            <div className="ax-card__header">
              <h6 className="mb-0">My Assigned Courses</h6>
              <Link to="/faculty/courses" className="small">View all</Link>
            </div>
            <div className="ax-card__body">
              {(!data.assignedCourses || data.assignedCourses.length === 0) ? (
                <EmptyState icon="bi-journal-bookmark" title="No courses assigned yet" message="Contact your administrator to get courses assigned." />
              ) : (
                <div className="row g-3">
                  {data.assignedCourses.slice(0, 6).map((c) => (
                    <div className="col-md-4" key={c.id}>
                      <div className="p-3" style={{ border: '1px solid var(--ax-border)', borderRadius: 'var(--ax-radius-sm)' }}>
                        <div className="ax-roll small mb-1">{c.courseCode}</div>
                        <div className="fw-semibold small mb-1" style={{ color: 'var(--ax-navy-900)' }}>{c.courseName}</div>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>{c.enrolledStudentCount} students enrolled</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
