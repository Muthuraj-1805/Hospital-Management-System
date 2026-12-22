import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container py-5">
      <div className="card shadow-sm border-0 mx-auto" style={{ maxWidth: 540 }}>
        <div className="card-body text-center p-5">
          <div className="display-1 fw-bold text-primary">404</div>
          <h1 className="h3 mb-3">Page not found</h1>
          <p className="text-muted mb-4">The page you requested is not available.</p>
          <Link className="btn btn-primary" to="/login">
            Go to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
