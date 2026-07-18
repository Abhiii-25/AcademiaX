import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export default function Topbar({ title, onMenuClick }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const menuRef = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const roleLabel = {
    ROLE_ADMIN: 'Administrator',
    ROLE_FACULTY: 'Faculty',
    ROLE_STUDENT: 'Student',
  }[user?.role] || '';

  return (
    <header className="ax-topbar">
      <div className="d-flex align-items-center gap-3">
        <button className="ax-topbar__menu-btn" onClick={onMenuClick} aria-label="Toggle menu">
          <i className="bi bi-list" />
        </button>
        <h1 className="ax-topbar__title">{title}</h1>
      </div>

      <div className="position-relative" ref={menuRef}>
        <div className="ax-topbar__user" onClick={() => setMenuOpen((o) => !o)}>
          <div className="ax-avatar">{initials(user?.name) || <i className="bi bi-person" />}</div>
          <div className="d-none d-sm-block">
            <div className="fw-semibold small" style={{ color: 'var(--ax-navy-900)', lineHeight: 1.2 }}>
              {user?.name}
            </div>
            <div className="text-muted" style={{ fontSize: '0.72rem' }}>{roleLabel}</div>
          </div>
          <i className="bi bi-chevron-down text-muted small ms-1" />
        </div>

        {menuOpen && (
          <div
            className="position-absolute end-0 mt-2 bg-white shadow-sm"
            style={{ minWidth: 180, borderRadius: 'var(--ax-radius-sm)', border: '1px solid var(--ax-border)', zIndex: 1050 }}
          >
            <button
              className="dropdown-item py-2 px-3 d-flex align-items-center gap-2 w-100 text-start border-0 bg-transparent"
              onClick={handleLogout}
            >
              <i className="bi bi-box-arrow-right" /> Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
