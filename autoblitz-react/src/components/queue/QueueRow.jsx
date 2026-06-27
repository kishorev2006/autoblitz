
/**
 * QueueRow — a single driver row in the live queue list.
 *
 * Props:
 *   position — 0-based index
 *   driver   — { name, auto, id }
 *   isMe     — boolean (highlights the logged-in driver)
 */
export default function QueueRow({ position, driver, isMe }) {
  const isFirst  = position === 0;
  const isSecond = position === 1;

  return (
    <div className={`db-queue-row ${isMe ? 'me' : ''} ${isFirst ? 'first' : ''}`}>
      <div className={`db-queue-num ${isFirst ? 'first' : ''}`}>{position + 1}</div>
      <div className="db-queue-row-info">
        <div className="db-queue-row-name">
          {driver.name}
          {isMe && <span className="db-you-tag">You</span>}
        </div>
        <div className="db-queue-row-auto">{driver.auto}</div>
      </div>
      {isFirst  && <span className="db-next-tag" style={{ background: '#10B981' }}>🟢 NEXT</span>}
      {isSecond && <span className="db-next-tag" style={{ background: '#F59E0B' }}>🟡 2nd</span>}
    </div>
  );
}
