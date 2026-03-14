import API from "./api";

// ─── Get current user's company ───
export const getMyCompany = () => API.get("/company/me");

// ─── Get company by ID (public) ───
export const getCompanyById = (id) => API.get(`/company/${id}`);

// ─── Create company profile ───
export const createCompany = (data) =>
  API.post("/company", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// ─── Update company profile ───
export const updateCompany = (data) =>
  API.put("/company", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// ─── Get all companies ───
export const getCompanies = () => API.get("/company");
