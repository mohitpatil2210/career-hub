import API from "./api";

// ─── Get employer's applications ───
export const getEmployerApplications = (employerId) =>
  API.get(`/employers/${employerId}/applications`);

// ─── Get user's own applications ───
export const getUserApplications = (userId) =>
  API.get(`/applications/user/${userId}`);

// ─── Update application status (employer) ───
export const updateApplicationStatus = (appId, status) =>
  API.post(`/applications/${appId}/status`, { status });
