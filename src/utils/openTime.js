// Shared by CreateCapsule and EditCapsule.
const STEP_MS = 5 * 60 * 1000; // the minute dropdown moves in 5-minute steps
const MIN_LEAD_MS = 5 * 60 * 1000; // a capsule must open at least ~5 minutes from now

// Builds a LOCAL Date from the separate date + 12h time inputs
export function buildOpenDateTime(openDate, hour, minute, period) {
  if (!openDate) return null;
  let h = parseInt(hour, 10);
  if (period === 'AM' && h === 12) h = 0;
  if (period === 'PM' && h !== 12) h += 12;
  const [year, month, day] = openDate.split('-').map(Number);
  return new Date(year, month - 1, day, h, parseInt(minute, 10));
}

// Earliest allowed opening moment, rounded UP to the next 5-minute mark
export function getEarliestOpen() {
  return new Date(Math.ceil((Date.now() + MIN_LEAD_MS) / STEP_MS) * STEP_MS);
}

// Returns an error message, or null when the chosen moment is fine
export function getOpenTimeError(dt) {
  if (!dt) return null;

  const earliest = getEarliestOpen();
  if (dt.getTime() >= earliest.getTime()) return null;

  if (dt.toDateString() === earliest.toDateString()) {
    const t = earliest.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
    return `That time has already passed. Pick a time at or after ${t}, or choose a later day.`;
  }
  return 'That date has already passed. Choose a later day.';
}