// Small, crash-proof wrapper around the browser's local storage.
// (Private browsing modes can block storage, so every call is protected.)
const PREFIX = "sawtlb:";

export function readSetting(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeSetting(key, value) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage is unavailable; the app keeps working without remembering this.
  }
}
