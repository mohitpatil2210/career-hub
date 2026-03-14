import api from "./api";

export const scheduleInterview = (data) => api.post("/interviews", data);

export const getMyInterviews = () => api.get("/interviews/me");

export const updateInterview = (id, data) => api.put(`/interviews/${id}`, data);

export const getInterviewByApplication = (appId) => api.get(`/interviews/application/${appId}`);
