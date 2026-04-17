/**
 * Axios API Instance
 * --------------------
 * Pre-configured Axios client that:
 *  - Points to the Express backend
 *  - Automatically attaches the Firebase ID Token to every request
 */

import axios from "axios";
import { auth } from "../config/firebase.config";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ── Request Interceptor — Attach ID Token ──────────────────────────
api.interceptors.request.use(
  async (config) => {
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor — Normalise errors ────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || "Network error";
    return Promise.reject(new Error(message));
  }
);

export default api;
