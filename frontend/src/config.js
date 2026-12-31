// Base URL API (sudah berakhiran /api), diisi lewat environment VITE_API_URL.
export const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
