import API from "./api";

// ─── Login ───
export const loginUser = (credentials) => API.post("/auth/login", credentials);

// ─── Register ───
export const registerUser = (formData) => API.post("/auth/register", formData);

// ─── Forgot Password (request reset link) ───
export const requestPasswordReset = (email) =>
  API.post("/auth/request-reset", { email });

// ─── Reset Password ───
export const resetPassword = ({ email, token, newPassword }) =>
  API.post("/auth/reset", { email, token, newPassword });
