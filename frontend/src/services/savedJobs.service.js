import API from "./api";

// ─── Get all saved jobs ───
export const getSavedJobs = () => API.get("/saved-jobs");

// ─── Save a job ───
export const saveJob = (jobId) => API.post(`/saved-jobs/${jobId}`);

// ─── Unsave (remove) a job ───
export const unsaveJob = (jobId) => API.delete(`/saved-jobs/${jobId}`);

// ─── Check if a job is already saved ───
export const checkSaved = (jobId) => API.get(`/saved-jobs/check/${jobId}`);
