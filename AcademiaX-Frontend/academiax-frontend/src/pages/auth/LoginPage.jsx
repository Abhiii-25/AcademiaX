import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_HOME_ROUTE } from '../../utils/constants';

function validate({ email, password }) {
  const errors = {};
  if (!email.trim()) {
    errors.email = 'Email is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address';
  }
  if (!password) {
    errors.password = 'Password is required';
  }
  return errors;
}

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || ROLE_HOME_ROUTE[user.role] || '/';
    return <Navigate to={redirectTo} replace />;
  }

  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((errs) => ({ ...errs, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate(form);
    setErrors(validationErrors);
    setFormError('');
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    const result = await login(form.email.trim(), form.password);
    setSubmitting(false);

    if (result.success) {
      navigate(ROLE_HOME_ROUTE[result.user.role] || '/', { replace: true });
    } else {
      setFormError(result.message);
    }
  };

  return (
    <div className="ax-auth-shell">
      <aside className="ax-auth-shell__aside">
        <div className="d-flex align-items-center gap-2 position-relative" style={{ zIndex: 1 }}>
          <div className="ax-sidebar__brand-mark">Ax</div>
          <div>
            <div className="ax-sidebar__brand-text">AcademiaX</div>
            <div className="ax-sidebar__brand-sub">Academic Suite</div>
          </div>
        </div>

        <blockquote className="ax-auth-quote">
          "Attendance, coursework, and results — kept the way a good registrar
          keeps a ledger: current, accurate, and easy to open."
          <small>Smart Learning &amp; Academic Management System</small>
        </blockquote>

        <div className="position-relative small" style={{ zIndex: 1, color: 'rgba(238,240,247,0.5)' }}>
          &copy; {new Date().getFullYear()} AcademiaX. For Admin, Faculty &amp; Student use.
        </div>
      </aside>

      <div className="ax-auth-shell__form">
        <div className="ax-auth-card">
          <div className="ax-eyebrow">
            <span className="ax-eyebrow__mark">Sign In</span>
            <span className="ax-eyebrow__rule" />
          </div>
          <h2 className="mb-1">Welcome back</h2>
          <p className="text-muted mb-4">Sign in with your AcademiaX account to continue.</p>

          {formError && (
            <div className="alert d-flex align-items-center gap-2" style={{ background: 'var(--ax-danger-bg)', color: 'var(--ax-danger)' }}>
              <i className="bi bi-exclamation-circle" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label className="ax-label" htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                placeholder="you@academiax.com"
                value={form.email}
                onChange={handleChange('email')}
                autoComplete="username"
                disabled={submitting}
              />
              {errors.email && <div className="invalid-feedback">{errors.email}</div>}
            </div>

            <div className="mb-4">
              <label className="ax-label" htmlFor="password">Password</label>
              <div className="input-group">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange('password')}
                  autoComplete="current-password"
                  disabled={submitting}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  style={{ borderColor: 'var(--ax-border-strong)' }}
                  onClick={() => setShowPassword((s) => !s)}
                  tabIndex={-1}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                </button>
                {errors.password && <div className="invalid-feedback">{errors.password}</div>}
              </div>
            </div>

            <button type="submit" className="btn btn-brass w-100 py-2" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Signing in…
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
