/** Format a timestamp to a human-readable date label (e.g. "25 June 2026") */
export function formatDateLabel(ts) {
  return new Date(ts).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

/** Format a timestamp to a short date (e.g. "25/06/2026") */
export function formatShortDate(ts) {
  return new Date(ts).toLocaleDateString('en-GB', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
}

/** Format a timestamp to HH:MM AM/PM */
export function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Format a millisecond duration to a human-readable wait string.
 * e.g. 3700000 → "1 hr 1 min"
 */
export function formatWait(ms) {
  const totalMins = Math.round(ms / 60000);
  const hrs  = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return hrs > 0 ? `${hrs} hr ${mins} min` : `${mins} min`;
}

/**
 * Check whether all completion statuses count as "served".
 * Handles legacy 'Completed' status alongside new named statuses.
 */
export function isCompletedStatus(status) {
  return (
    status === 'Completed (Driver Left)' ||
    status === 'Completed (Removed by Admin)' ||
    status === 'Completed'
  );
}
