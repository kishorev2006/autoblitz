
/**
 * Button — reusable button component.
 *
 * Props:
 *   variant   — 'primary' | 'danger' | 'ghost' | 'hero' (default: 'primary')
 *   size      — 'sm' | 'md' | 'lg' (default: 'md')
 *   fullWidth — boolean
 *   icon      — React node (placed before children)
 *   disabled, onClick, type, className, style — standard button props
 */
export default function Button({
  children,
  variant   = 'primary',
  size      = 'md',
  fullWidth = false,
  icon      = null,
  className = '',
  style     = {},
  ...rest
}) {
  const sizeClass  = size === 'lg' ? 'btn-hero' : '';
  const varClass   = `btn-${variant}`;
  const widthStyle = fullWidth ? { width: '100%' } : {};

  return (
    <button
      className={`btn ${varClass} ${sizeClass} ${className}`.trim()}
      style={{ ...widthStyle, ...style }}
      {...rest}
    >
      {icon && <span style={{ marginRight: children ? 6 : 0, display: 'flex', alignItems: 'center' }}>{icon}</span>}
      {children}
    </button>
  );
}
