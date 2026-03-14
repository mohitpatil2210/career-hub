import axios from "axios";

// Handle different base URLs logic as per previous conventions
const BASE_URL = "http://localhost:5000/api/resume";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      "Content-Type": "application/json",
      "x-auth-token": token,
      Authorization: `Bearer ${token}`,
    },
  };
};

const getMultiAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      "Content-Type": "multipart/form-data",
      "x-auth-token": token,
      Authorization: `Bearer ${token}`,
    },
  };
};

export const getMyResume = async () => {
  return await axios.get(`${BASE_URL}/me`, getAuthHeaders());
};

export const buildResume = async (resumeData) => {
  return await axios.post(`${BASE_URL}/build`, resumeData, getAuthHeaders());
};

export const uploadResumeFile = async (formData) => {
  return await axios.post(
    `${BASE_URL}/upload`,
    formData,
    getMultiAuthHeaders(),
  );
};
