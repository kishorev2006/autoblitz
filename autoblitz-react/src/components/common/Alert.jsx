
/**
 * Alert — inline alert / banner.
 *
 * Props:
 *   variant  — 'error' | 'success' | 'warning' | 'info' (default: 'error')
 *   children
 */
const VARIANT_STYLES = {
  error:   { background: '#FEF2F2', border: '1px solid rgba(239,68,68,0.3)', color: '#B91C1C' },
  success: { background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)', color: '#065F46' },
  warning: { background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', color: '#92400E' },
  info:    { background: '#EFF6FF', border: '1px solid rgba(59,130,246,0.3)', color: '#1E40AF' },
};

export default function Alert({ variant = 'error', children, style = {} }) {
  return (
    <div
      style={{
        borderRadius: 10,
        padding: '10px 14px',
        fontSize: '0.88rem',
        fontWeight: 500,
        ...VARIANT_STYLES[variant],
        ...style,
      }}
    >
      {children}
    </div>
  );
}
