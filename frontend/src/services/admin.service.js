import API from "./api";

// ─── Admin: get dashboard stats ───
export const getDashboardStats = () => API.get("/admin/stats");

// ─── Admin: get all jobs ───
export const getAllJobs = () => API.get("/admin/jobs");

// ─── Admin: approve / reject a job ───
export const updateJobStatus = (jobId, action) =>
  API.post(`/admin/jobs/${jobId}/${action}`);

// ─── Admin: get all users ───
export const getAllUsers = () => API.get("/admin/users");

// ─── Admin: block / unblock a user ───
export const toggleBlockUser = (userId, block) =>
  API.post(`/admin/users/${userId}/block`, { block });

// ─── Admin: delete a user ───
export const deleteUser = (userId) => API.delete(`/admin/users/${userId}`);

// ─── Admin: get all applications ───
export const getAllApplications = () => API.get("/admin/applications");

// ─── Admin: get all contact messages ───
export const getContactMessages = () => API.get("/contact");

// ─── Admin: Reports ───
export const getApplicationStats = () =>
  API.get("/admin/reports/applications-stats");

export const getCompanyStats = () => API.get("/admin/reports/company-stats");

export const getJobseekerStats = () =>
  API.get("/admin/reports/jobseeker-stats");

// ─── Admin: get all companies ───
export const getAllCompanies = () => API.get("/admin/companies");

// ─── Admin: approve / reject a company ───
export const updateCompanyStatus = (companyId, action) =>
  API.post(`/admin/companies/${companyId}/${action}`);

// ─── Admin: get audit logs ───
export const getAuditLogs = () => API.get("/admin/audit-logs");

// ─── Admin: get all scheduled interviews ───
export const getAllInterviews = () => API.get("/admin/interviews");

// ─── Admin: Reply to contact message ───
export const replyToContact = (contactId, replyMessage) =>
  API.post(`/admin/contacts/${contactId}/reply`, { replyMessage });
