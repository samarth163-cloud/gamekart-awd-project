export const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? "https://api-production-ab7eeaec.up.railway.app"
    : "http://localhost:5000");
