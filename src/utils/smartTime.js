import { formatDistanceToNow, isPast } from 'date-fns';

export function getSmartCountdown(dateStr) {
  const date = new Date(dateStr);
  if (isPast(date)) {
    return 'ready now';
  }
  return formatDistanceToNow(date, { addSuffix: true });
}