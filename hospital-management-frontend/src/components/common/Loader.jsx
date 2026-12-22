export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="d-flex align-items-center justify-content-center py-5">
      <div className="spinner-border text-primary me-3" role="status" aria-hidden="true" />
      <span className="fw-medium">{label}</span>
    </div>
  );
}
