const VARIANT_MAP = {
  ACTIVE: 'success',
  PRESENT: 'success',
  INACTIVE: 'neutral',
  SUSPENDED: 'danger',
  ABSENT: 'danger',
  PENDING: 'warning',
};

export default function Badge({ children, variant }) {
  const resolved = variant || VARIANT_MAP[String(children).toUpperCase()] || 'neutral';
  return <span className={`ax-badge ax-badge--${resolved}`}>{children}</span>;
}
