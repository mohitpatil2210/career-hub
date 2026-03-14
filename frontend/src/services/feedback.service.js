import API from "./api";

// ─── Submit feedback for a company (jobseeker) ───
export const submitFeedback = (companyId, feedbackData) =>
  API.post(`/feedback/${companyId}`, feedbackData);

// ─── Get all feedback for a company (public) ───
export const getFeedbackByCompany = (companyId) =>
  API.get(`/feedback/company/${companyId}`);

// ─── Check if current user already submitted feedback ───
export const checkFeedback = (companyId) =>
  API.get(`/feedback/check/${companyId}`);

// ─── Get feedback for employer's own company ───
export const getMyCompanyFeedback = () => API.get("/feedback/my-company");

// ─── Delete a feedback entry ───
export const deleteFeedback = (feedbackId) =>
  API.delete(`/feedback/${feedbackId}`);
