import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/",
});

const publicPaths = [
  "/api/advocate/register/",
  "/api/advocate/verify-otp/",
  "/api/advocate/list/",
  "/api/super_user/login/",
  "/api/super_user/verify-otp/",
  "/api/client/login/",
  "/api/client/verify-otp/",
  "/api/client/hire/",
];

// Attach token automatically
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("access");
    const requestUrl = config.url || "";

    const isPublic = publicPaths.some((path) => requestUrl.includes(path));
    if (token && !isPublic) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default API;