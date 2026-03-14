import API from "./api";

// ─── Get all jobs (public, with optional query params) ───
export const getJobs = (params = {}) => API.get("/jobs", { params });

// ─── Get single job by ID (public) ───
export const getJobById = (id) => API.get(`/jobs/${id}`);

// ─── Get jobs posted by a specific employer ───
export const getJobsByEmployer = (employerId) =>
  API.get(`/jobs/employer/${employerId}`);

// ─── Post a new job (employer) ───
export const createJob = (jobData) => API.post("/jobs", jobData);

// ─── Apply to a job (jobseeker) ───
export const applyToJob = (jobId, applicationData) =>
  API.post(`/jobs/${jobId}/apply`, applicationData);

// ─── Check if current user already applied ───
export const checkApplied = (jobId) => API.get(`/jobs/${jobId}/check-applied`);

// ─── Get employer's own jobs ───
export const getMyJobs = () => API.get("/employers/me/jobs");

// ─── Update job ───
export const updateJob = (id, data) => API.put(`/jobs/${id}`, data);

// ─── Delete job ───
export const deleteJob = (id) => API.delete(`/jobs/${id}`);

// ─── Get unique categories ───
export const getCategories = () => API.get("/jobs/categories");
