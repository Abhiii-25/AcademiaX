import { announcementApi } from '../../api/announcementApi';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';

export default function StudentAnnouncementsPage() {
  const { data, loading, error, refetch } = useFetch(() => announcementApi.getAll(), []);

  return (
    <div>
      <SectionHeader eyebrow="Learning" title="Announcements" subtitle="Updates from your institution and department." />

      {loading && <Spinner label="Loading announcements…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        (data || []).length === 0 ? (
          <EmptyState icon="bi-megaphone" title="No announcements yet" />
        ) : (
          <div className="row g-3">
            {data.map((a) => (
              <div className="col-md-6" key={a.id}>
                <div className="ax-card h-100">
                  <div className="ax-card__body">
                    <h6 className="mb-2">{a.title}</h6>
                    <p className="text-muted small mb-3">{a.content}</p>
                    <div className="d-flex justify-content-between small text-muted" style={{ fontSize: '0.75rem' }}>
                      <span><i className="bi bi-diagram-3 me-1" />{a.departmentName}</span>
                      <span>{new Date(a.createdAt).toLocaleDateString()}</span>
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
