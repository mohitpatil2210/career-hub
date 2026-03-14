import API from "./api";

// ─── Submit a contact form message ───
export const submitContactForm = (data) => API.post("/contact", data);
