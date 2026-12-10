export function readStoredList(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (error) {
    console.error(`Gagal membaca ${key} dari localStorage:`, error);
  }

  return fallback;
}
