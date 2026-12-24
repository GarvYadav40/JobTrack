import { createContext, useContext, useState, useEffect } from "react";
import api, {
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
  clearStoredAuth,
} from "../services/api";

// Create the Context object that will hold auth state and functions
const AuthContext = createContext(null);

// Reads the token expiration timestamp (exp) from a JWT without verifying
// the signature. The backend ALWAYS verifies the JWT securely on every call;
// we only use this locally to avoid keeping an obviously expired session open.
function isTokenExpired(token) {
  try {
    const payloadBase64 = token.split(".")[1];
    if (!payloadBase64) return true;

    // Convert base64url (used by JWT) to standard base64
    const base64 = payloadBase64.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));

    if (!payload.exp) return false;

    // payload.exp is in seconds; Date.now() is in milliseconds
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

// Safely reads the saved user object from localStorage
function getStoredUser() {
  try {
    const rawUser = localStorage.getItem(USER_STORAGE_KEY);
    return rawUser ? JSON.parse(rawUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  // True while checking localStorage on initial page load
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    const savedUser = getStoredUser();

    if (savedToken && savedUser && !isTokenExpired(savedToken)) {
      setToken(savedToken);
      setUser(savedUser);
    } else {
      // Remove missing, corrupt, or expired session data
      clearStoredAuth();
    }

    setLoading(false);
  }, []);

  // Calls POST /api/auth/login and stores the JWT + user profile
  const login = async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    const { token: newToken, user: loggedInUser } = response.data;

    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(loggedInUser));

    setToken(newToken);
    setUser(loggedInUser);

    return response.data;
  };

  // Calls POST /api/auth/register (backend returns 201 with user, no token)
  const register = async (name, email, password) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
    });

    return response.data;
  };

  // Clears auth state and localStorage so the user is logged out
  const logout = () => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    loading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Convenience hook so components can write `const { user, logout } = useAuth()`
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}
