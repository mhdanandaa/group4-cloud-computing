import { API_URL } from "../config";

export async function api(path, { method = "GET", body, token } = {}) {
  if (!API_URL) throw new Error("VITE_API_URL belum di-set");
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers,
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("Tidak dapat terhubung ke server");
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) {
    const error = new Error(data?.message || `Permintaan gagal (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}
