import axios from "axios";

const API = axios.create({
  baseURL: "http://192.168.11.38:5000/api",
});

// Attach JWT token automatically
API.interceptors.request.use((config) => {

  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default API;