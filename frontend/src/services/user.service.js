import API from "./api";

// ─── Get current user profile ───
export const getMe = () => API.get("/users/me");

// ─── Update current user profile ───
export const updateMe = (data) => API.put("/users/me", data);

// ─── Change Password ───
export const changePassword = (data) => API.put("/users/change-password", data);
