const PREFIX = 'dismissed-capsules';

function getKey(userId) {
  return `${PREFIX}:${userId}`;
}

export function getDismissedIds(userId) {
  try {
    const raw = localStorage.getItem(getKey(userId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function dismissCapsule(userId, capsuleId) {
  const current = getDismissedIds(userId);
  if (current.includes(capsuleId)) return;
  const updated = [...current, capsuleId];
  localStorage.setItem(getKey(userId), JSON.stringify(updated));
}