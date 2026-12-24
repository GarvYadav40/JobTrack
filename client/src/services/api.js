import axios from "axios";

// Base URL of the deployed JobTrack backend API
const API_BASE_URL = "https://jobtrack-api-byvw.onrender.com/api";

// Keys used to persist authentication data in localStorage
export const TOKEN_STORAGE_KEY = "jobtrack_token";
export const USER_STORAGE_KEY = "jobtrack_user";

// Create a single reusable Axios instance for the whole frontend
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  // Gives Render's free-tier server time to wake up from sleep
  timeout: 30000,
});

// Helper to remove saved login data
export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

// Request Interceptor: runs BEFORE every API request is sent.
// If a JWT exists in localStorage, attach it as a Bearer token header.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: runs AFTER every API response comes back.
// If a protected request fails with 401 (expired/invalid token),
// clear auth data and send the user back to /login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";

    // Do NOT redirect for login/register calls — a 401 on /auth/login
    // simply means "wrong email or password" and should show on the form.
    const isAuthRequest =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register");

    if (status === 401 && !isAuthRequest) {
      clearStoredAuth();

      if (window.location.pathname !== "/login") {
        window.location.href = "/login?expired=true";
      }
    }

    return Promise.reject(error);
  }
);

// Turns Axios/backend errors into clear, user-friendly messages.
// Checks both `error` and `message` fields because the backend uses both.
export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error.response) {
    if (error.code === "ECONNABORTED") {
      return "The server took too long to respond. If it was asleep, please try again in a moment.";
    }
    return "Unable to reach the server. Please check your internet connection and try again.";
  }

  const { status, data } = error.response;
  const serverMessage = data?.error || data?.message;

  if (serverMessage) {
    return serverMessage;
  }

  switch (status) {
    case 400:
      return "Please check your input and try again.";
    case 401:
      return "Your session has expired. Please sign in again.";
    case 404:
      return "The requested resource was not found.";
    case 409:
      return "This email is already registered.";
    case 429:
      return "Too many attempts. Please wait 15 minutes and try again.";
    case 500:
      return "Server error. Please try again later.";
    default:
      return fallback;
  }
}

export default api;
