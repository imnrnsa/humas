const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

export const DATA_CHANGED_EVENT = "sirhumas:data-changed";

async function request(path, { method = "GET", body } = {}) {
  const options = { method, headers: { Accept: "application/json" } };
  if (body !== undefined) {
    if (body instanceof FormData) {
      options.body = body;
    } else {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
  } catch {
    throw new Error("Tidak dapat terhubung ke API. Pastikan server backend dan MySQL Laragon aktif.");
  }

  const contentType = response.headers.get("content-type") || "";
  const result = response.status === 204
    ? null
    : contentType.includes("application/json")
      ? await response.json()
      : null;

  if (!response.ok) {
    throw new Error(result?.message || `Permintaan API gagal (${response.status}).`);
  }
  return result;
}

function notifyDataChanged() {
  window.dispatchEvent(new Event(DATA_CHANGED_EVENT));
}

async function mutate(path, options) {
  const result = await request(path, options);
  notifyDataChanged();
  return result;
}

function makeNewsBody(payload, wordFile) {
  if (!wordFile) return payload;
  const formData = new FormData();
  formData.append("payload", JSON.stringify(payload));
  formData.append("wordFile", wordFile);
  return formData;
}

export const getNews = () => request("/berita");
export const getActivities = () => request("/kegiatan");
export const getPublications = () => request("/publikasi");
export const getCategories = () => request("/kategori");

export const createNews = (payload, wordFile) =>
  mutate("/berita", { method: "POST", body: makeNewsBody(payload, wordFile) });
export const updateNews = (id, payload, wordFile) =>
  mutate(`/berita/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: makeNewsBody(payload, wordFile),
  });
export const deleteNews = (id) =>
  mutate(`/berita/${encodeURIComponent(id)}`, { method: "DELETE" });

export const createActivity = (payload) =>
  mutate("/kegiatan", { method: "POST", body: payload });
export const updateActivity = (id, payload) =>
  mutate(`/kegiatan/${encodeURIComponent(id)}`, { method: "PUT", body: payload });
export const deleteActivity = (id) =>
  mutate(`/kegiatan/${encodeURIComponent(id)}`, { method: "DELETE" });

export const createPublication = (payload) =>
  mutate("/publikasi", { method: "POST", body: payload });
export const updatePublication = (id, payload) =>
  mutate(`/publikasi/${encodeURIComponent(id)}`, { method: "PUT", body: payload });
export const deletePublication = (id) =>
  mutate(`/publikasi/${encodeURIComponent(id)}`, { method: "DELETE" });

export async function downloadNewsWordFile(id) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/berita/${encodeURIComponent(id)}/word-file`);
  } catch {
    throw new Error("Tidak dapat terhubung ke API untuk mengunduh file Word.");
  }

  if (!response.ok) {
    const result = await response.json();
    throw new Error(result.message || `Unduhan gagal (${response.status}).`);
  }
  return response.blob();
}
