
/**
 * StatusBadge — coloured pill badge.
 *
 * Props:
 *   label    — text to display
 *   variant  — 'success' | 'warning' | 'danger' | 'info' | 'neutral' (default: 'neutral')
 *   style    — extra inline styles
 */
const VARIANTS = {
  success: { background: 'var(--success, #10B981)',          color: '#fff' },
  warning: { background: '#F59E0B',                          color: '#fff' },
  danger:  { background: 'var(--danger, #EF4444)',           color: '#fff' },
  info:    { background: '#3B82F6',                          color: '#fff' },
  neutral: { background: '#E5E7EB',                          color: '#374151' },
  admin:   { background: '#F59E0B',                          color: '#fff' },
  driver:  { background: 'var(--success, #10B981)',          color: '#fff' },
};

export default function StatusBadge({ label, variant = 'neutral', style = {} }) {
  return (
    <span
      style={{
        fontSize:     '0.72rem',
        fontWeight:   '600',
        padding:      '3px 9px',
        borderRadius: 12,
        whiteSpace:   'nowrap',
        ...VARIANTS[variant] ?? VARIANTS.neutral,
        ...style,
      }}
    >
      {label}
    </span>
  );
}
