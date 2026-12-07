export function encodeCapsule(capsule) {
  const json = JSON.stringify(capsule);
  return btoa(encodeURIComponent(json));
}

export function decodeCapsule(encoded) {
  try {
    const json = decodeURIComponent(atob(encoded));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function buildShareUrl(capsule) {
  const encoded = encodeCapsule(capsule);
  const url = new URL(window.location.href);
  url.searchParams.set('data', encoded);
  return url.toString();
}