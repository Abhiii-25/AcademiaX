import { useAuth } from '../../hooks/useAuth';
import SectionHeader from '../../components/common/SectionHeader';

function initials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('');
}

export default function AdminProfilePage() {
  const { user } = useAuth();

  return (
    <div>
      <SectionHeader eyebrow="Account" title="Profile" subtitle="Your administrator account details." />

      <div className="ax-card" style={{ maxWidth: 480 }}>
        <div className="ax-card__body text-center py-4">
          <div
            className="ax-avatar mx-auto mb-3"
            style={{ width: 72, height: 72, fontSize: '1.5rem' }}
          >
            {initials(user?.name)}
          </div>
          <h5 className="mb-1">{user?.name}</h5>
          <span className="ax-badge ax-badge--info mb-3">Administrator</span>

          <div className="text-start mt-3 pt-3" style={{ borderTop: '1px solid var(--ax-border)' }}>
            <div className="d-flex justify-content-between py-2">
              <span className="text-muted small">Email</span>
              <span className="fw-semibold small">{user?.email}</span>
            </div>
            <div className="d-flex justify-content-between py-2" style={{ borderTop: '1px solid var(--ax-border)' }}>
              <span className="text-muted small">User ID</span>
              <span className="fw-semibold small">#{user?.id}</span>
            </div>
            <div className="d-flex justify-content-between py-2" style={{ borderTop: '1px solid var(--ax-border)' }}>
              <span className="text-muted small">Role</span>
              <span className="fw-semibold small">System Administrator</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
