import axios from "axios";

const configuredBase = import.meta.env.VITE_API_BASE_URL || "";
let resolvedBase = configuredBase || "";

export const api = axios.create({
  // Local dev: empty base uses same-origin (`/api`) and Vite proxy.
  // Production: set VITE_API_BASE_URL to deployed backend URL.
  baseURL: resolvedBase,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export function getResolvedApiBase() {
  return resolvedBase;
}

