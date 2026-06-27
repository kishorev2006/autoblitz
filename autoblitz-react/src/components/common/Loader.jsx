
/**
 * Loader — inline spinner.
 *
 * Props:
 *   size    — 'sm' | 'md' | 'lg' (default: 'md')
 *   color   — CSS color string (default: '#fff')
 *   message — optional text to display below the spinner
 */
const SIZES = { sm: 16, md: 22, lg: 32 };

export default function Loader({ size = 'md', color = '#fff', message = '' }) {
  const px = SIZES[size] ?? SIZES.md;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <span
        style={{
          display:     'inline-block',
          width:        px,
          height:       px,
          border:       `3px solid ${color}40`,
          borderTopColor: color,
          borderRadius: '50%',
          animation:    'fp-spin 0.7s linear infinite',
        }}
      />
      {message && <span style={{ fontSize: '0.85rem', color }}>{message}</span>}
    </div>
  );
}
