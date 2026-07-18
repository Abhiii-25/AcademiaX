export default function SectionHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <div className="d-flex align-items-end justify-content-between flex-wrap gap-3 mb-4">
      <div>
        {eyebrow && (
          <div className="ax-eyebrow">
            <span className="ax-eyebrow__mark">{eyebrow}</span>
            <span className="ax-eyebrow__rule" />
          </div>
        )}
        <h1 className="mb-0" style={{ fontSize: '1.55rem' }}>{title}</h1>
        {subtitle && <p className="text-muted mb-0 mt-1 small">{subtitle}</p>}
      </div>
      {actions && <div className="d-flex gap-2">{actions}</div>}
    </div>
  );
}
