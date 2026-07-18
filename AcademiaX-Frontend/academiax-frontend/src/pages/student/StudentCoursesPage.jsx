import { studentApi } from '../../api/studentApi';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';

export default function StudentCoursesPage() {
  const { data, loading, error, refetch } = useFetch(() => studentApi.getMyCourses(), []);

  return (
    <div>
      <SectionHeader eyebrow="Learning" title="My Courses" subtitle="Courses you're currently enrolled in." />

      {loading && <Spinner label="Loading courses…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        (data || []).length === 0 ? (
          <EmptyState icon="bi-journal-bookmark" title="Not enrolled in any courses yet" message="Your administrator will enroll you into courses for this semester." />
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
                      <span>Sem {c.semester} · {c.credits} credits</span>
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
