import axios from "axios";

// Use relative URL — Vite proxy forwards /api/* to http://127.0.0.1:5000
// This means NO CORS issues at all. Both run on localhost:5173 from browser's perspective.
const API = axios.create({ baseURL: "/api" });

// Attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("grocery_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global error handler — log details for debugging
API.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error("API Error:", err.response?.status, err.response?.data || err.message);
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────
export const register = (data) => API.post("/auth/register", data);
export const login    = (data) => API.post("/auth/login", data);
export const getMe    = ()     => API.get("/auth/me");

// ── Grocery Items ─────────────────────────────────────────────────
export const getItems      = (params) => API.get("/items", { params });
export const createItem    = (data)   => API.post("/items", data);
export const updateItem    = (id, d)  => API.put(`/items/${id}`, d);
export const deleteItem    = (id)     => API.delete(`/items/${id}`);
export const patchQuantity = (id, d)  => API.patch(`/items/${id}/quantity`, d);

// ── Dashboard ─────────────────────────────────────────────────────
export const getDashboard = () => API.get("/dashboard");

// ── Alerts ────────────────────────────────────────────────────────
export const getLowStock = () => API.get("/alerts/low-stock");
export const getExpiry   = () => API.get("/alerts/expiry");

// ── Shopping List ─────────────────────────────────────────────────
export const getShopping      = ()      => API.get("/shopping");
export const addShopping      = (data)  => API.post("/shopping", data);
export const generateShopping = ()      => API.post("/shopping/generate");
export const checkShopping    = (id, d) => API.patch(`/shopping/${id}/check`, d);
export const deleteShopping   = (id)    => API.delete(`/shopping/${id}`);
export const clearChecked     = ()      => API.delete("/shopping/clear-checked");

// ── Categories ────────────────────────────────────────────────────
export const getCategories = () => API.get("/categories");

export default API;
