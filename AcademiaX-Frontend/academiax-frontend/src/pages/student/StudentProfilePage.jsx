import { studentApi } from '../../api/studentApi';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';

function initials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('');
}

export default function StudentProfilePage() {
  const { data, loading, error, refetch } = useFetch(() => studentApi.getMyProfile(), []);

  return (
    <div>
      <SectionHeader eyebrow="Account" title="Profile" subtitle="Your student account details." />

      {loading && <Spinner label="Loading profile…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && data && (
        <div className="ax-card" style={{ maxWidth: 480 }}>
          <div className="ax-card__body text-center py-4">
            <div className="ax-avatar mx-auto mb-3" style={{ width: 72, height: 72, fontSize: '1.5rem' }}>
              {initials(data.name)}
            </div>
            <h5 className="mb-1">{data.name}</h5>
            <span className="ax-roll">{data.rollNumber}</span>

            <div className="text-start mt-3 pt-3" style={{ borderTop: '1px solid var(--ax-border)' }}>
              <Row label="Email" value={data.email} />
              <Row label="Phone" value={data.phone} />
              <Row label="Department" value={data.departmentName} />
              <Row label="Year" value={data.year} />
              <Row label="Semester" value={data.semester} />
              <Row label="Status" value={data.status} last />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, last }) {
  return (
    <div
      className="d-flex justify-content-between py-2"
      style={!last ? { borderBottom: '1px solid var(--ax-border)' } : {}}
    >
      <span className="text-muted small">{label}</span>
      <span className="fw-semibold small">{value}</span>
    </div>
  );
}
