export default function StatCard({ icon, label, value, tone = 'navy' }) {
  const toneStyles = {
    navy: { background: 'var(--ax-navy-100)', color: 'var(--ax-navy-800)' },
    brass: { background: 'var(--ax-brass-100)', color: 'var(--ax-brass-600)' },
    success: { background: 'var(--ax-success-bg)', color: 'var(--ax-success)' },
    danger: { background: 'var(--ax-danger-bg)', color: 'var(--ax-danger)' },
    info: { background: 'var(--ax-info-bg)', color: 'var(--ax-info)' },
  };

  return (
    <div className="ax-stat-card h-100">
      <div className="ax-stat-card__icon" style={toneStyles[tone]}>
        <i className={`bi ${icon}`} />
      </div>
      <div>
        <div className="ax-stat-card__value">{value}</div>
        <div className="ax-stat-card__label">{label}</div>
      </div>
    </div>
  );
}
