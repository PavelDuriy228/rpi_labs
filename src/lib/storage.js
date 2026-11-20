export const REQUESTS_KEY = "learning-platform:requests:v1";
export const FAVORITES_KEY = "learning-platform:favorites:v1";

export function readList(key, storage) {
  try {
    storage ??= window.localStorage;
    const value = JSON.parse(storage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function writeList(key, value, storage) {
  try {
    storage ??= window.localStorage;
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
