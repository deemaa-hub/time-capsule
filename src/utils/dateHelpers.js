const EDIT_WINDOW_HOURS = 24;
const OPENING_SOON_HOURS = 24;

export function isCapsuleUnlocked(capsule) {
  return new Date() >= new Date(capsule.openDate);
}

export function isCapsuleEditable(capsule) {
  const hoursSinceCreation =
    (new Date() - new Date(capsule.createdAt)) / (1000 * 60 * 60);
  return hoursSinceCreation < EDIT_WINDOW_HOURS;
}

export function hoursLeftToEdit(capsule) {
  const hoursSinceCreation =
    (new Date() - new Date(capsule.createdAt)) / (1000 * 60 * 60);
  const left = EDIT_WINDOW_HOURS - hoursSinceCreation;
  return Math.max(0, Math.ceil(left));
}

export function isOpeningSoon(capsule) {
  if (isCapsuleUnlocked(capsule)) return false;
  const hoursUntilOpen =
    (new Date(capsule.openDate) - new Date()) / (1000 * 60 * 60);
  return hoursUntilOpen <= OPENING_SOON_HOURS;
}

export function getTimeRemaining(openDate) {
  const total = new Date(openDate) - new Date();
  if (total <= 0) {
    return { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((total / (1000 * 60)) % 60);
  const seconds = Math.floor((total / 1000) % 60);
  return { total, days, hours, minutes, seconds };
}

export function getProgressRatio(capsule) {
  const created = new Date(capsule.createdAt).getTime();
  const open = new Date(capsule.openDate).getTime();
  const now = Date.now();
  if (open <= created) return 1;
  const ratio = (now - created) / (open - created);
  return Math.min(1, Math.max(0, ratio));
}

export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}