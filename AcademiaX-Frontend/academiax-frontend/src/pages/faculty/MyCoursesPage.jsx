import { facultyApi } from '../../api/facultyApi';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';

export default function MyCoursesPage() {
  const { data, loading, error, refetch } = useFetch(() => facultyApi.getMyCourses(), []);

  return (
    <div>
      <SectionHeader eyebrow="Teaching" title="My Courses" subtitle="Courses you are currently assigned to teach." />

      {loading && <Spinner label="Loading courses…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        (data || []).length === 0 ? (
          <EmptyState icon="bi-journal-bookmark" title="No courses assigned" message="Contact your administrator to get courses assigned to you." />
        ) : (
          <div className="row g-3">
            {data.map((c) => (
              <div className="col-md-6 col-lg-4" key={c.id}>
                <div className="ax-card h-100">
                  <div className="ax-card__body">
                    <div className="ax-roll small mb-1">{c.courseCode}</div>
                    <h6 className="mb-2">{c.courseName}</h6>
                    <p className="text-muted small mb-3">{c.description || 'No description provided.'}</p>
                    <div className="d-flex justify-content-between small text-muted">
                      <span><i className="bi bi-diagram-3 me-1" />{c.departmentName}</span>
                      <span>Sem {c.semester}</span>
                    </div>
                    <div className="d-flex justify-content-between small text-muted mt-1">
                      <span><i className="bi bi-people me-1" />{c.enrolledStudentCount} enrolled</span>
                      <span>{c.credits} credits</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
