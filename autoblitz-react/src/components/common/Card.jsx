
/**
 * Card — reusable card wrapper.
 *
 * Props:
 *   header    — React node (optional, renders in a card-header bar)
 *   className — additional classes
 *   style     — additional inline styles
 *   children
 */
export default function Card({ header, className = '', style = {}, children }) {
  return (
    <div className={`card ${className}`.trim()} style={style}>
      {header && <div className="db-card-header">{header}</div>}
      {children}
    </div>
  );
}
