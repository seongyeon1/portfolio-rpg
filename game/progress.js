export const SAVE_KEY = 'portfolio-rpg:stars:v1';
export function readProgress(storage) {
  try {
    const ids = JSON.parse(storage.getItem(SAVE_KEY));
    return new Set(Array.isArray(ids) ? ids.filter(id => Number.isInteger(id) && id >= 1 && id <= 6) : []);
  } catch { return new Set(); }
}
export function writeProgress(storage, cleared) {
  try { storage.setItem(SAVE_KEY, JSON.stringify([...cleared])); return true; }
  catch { return false; }
}
