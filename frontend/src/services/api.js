import axios from "axios";

// ─── Base Axios Instance ───
const API = axios.create({
  // In production, set REACT_APP_API_URL to your backend URL (e.g. https://your-app.onrender.com)
  // If not set, it defaults to '/api' for local proxy development
  baseURL: process.env.REACT_APP_API_URL 
    ? `${process.env.REACT_APP_API_URL}/api` 
    : "/api",
  headers: { "Content-Type": "application/json" },
});

// ─── Request Interceptor: attach JWT token automatically ───
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ─── Response Interceptor: unwrap data + central error handling ───
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.msg ||
      error.response?.data?.message ||
      error.message ||
      "Something went wrong";

    // ⭐ Force logout if User is Blocked (403) or Token Expired (401)
    if (status === 401 || status === 403) {
      // Don't logout if it's a login attempt failing
      if (!error.config.url.includes("/auth/login")) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.dispatchEvent(new Event("auth-changed"));

        // Only redirect if we're not already on the auth page
        if (!window.location.pathname.includes("/auth")) {
          const reason = status === 403 ? "blocked" : "session_expired";
          window.location.href = `/auth?reason=${reason}`;
        }
      }
    }

    console.error("[API Error]", message);
    return Promise.reject(error);
  },
);

export default API;
