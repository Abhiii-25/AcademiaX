import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center text-center" style={{ minHeight: '100vh', padding: '2rem' }}>
      <div className="ax-eyebrow justify-content-center">
        <span className="ax-eyebrow__mark">404</span>
      </div>
      <h1 style={{ fontSize: '2rem' }}>Page not found</h1>
      <p className="text-muted mb-4" style={{ maxWidth: 420 }}>
        The page you're looking for doesn't exist or may have been moved.
      </p>
      <Link to="/" className="btn btn-navy">Back to safety</Link>
    </div>
  );
}
