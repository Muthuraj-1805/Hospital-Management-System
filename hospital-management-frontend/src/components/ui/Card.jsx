export default function Card({ title, subtitle, icon, children, className = '' }) {
  return (
    <div className={`card shadow-sm border-0 h-100 ${className}`.trim()}>
      <div className="card-body">
        {(title || subtitle || icon) && (
          <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
            <div>
              {title && <h2 className="h5 mb-1">{title}</h2>}
              {subtitle && <p className="text-muted mb-0 small">{subtitle}</p>}
            </div>
            {icon && <div className="text-primary fs-4">{icon}</div>}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
