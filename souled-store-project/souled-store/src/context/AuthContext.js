// src/context/AuthContext.js
import React, { createContext, useContext, useReducer, useEffect, useCallback } from "react";
import { authAPI, setAccessToken, clearAccessToken } from "../services/api";

const AuthContext = createContext();

const initialState = {
  user:        null,
  isLoggedIn:  false,
  loading:     true,  // true while checking session on app mount
  error:       null,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case "SET_USER":
      return { ...state, user: action.user, isLoggedIn: true, loading: false, error: null };
    case "LOGOUT":
      return { ...state, user: null, isLoggedIn: false, loading: false, error: null };
    case "SET_ERROR":
      return { ...state, error: action.error, loading: false };
    case "SET_LOADING":
      return { ...state, loading: action.loading };
    case "CLEAR_ERROR":
      return { ...state, error: null };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // ── Restore session on mount (try refresh cookie) ──────────────────────────
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const data = await authAPI.refresh();
        if (data?.data?.accessToken) {
          setAccessToken(data.data.accessToken);
          const meData = await authAPI.me();
          dispatch({ type: "SET_USER", user: meData.data.user });
        } else {
          dispatch({ type: "LOGOUT" });
        }
      } catch {
        // No valid refresh token — user is logged out
        dispatch({ type: "LOGOUT" });
      }
    };
    restoreSession();
  }, []);

  // ── Listen for forced logout from api.js (expired refresh token) ──────────
  useEffect(() => {
    const handleForceLogout = () => {
      clearAccessToken();
      dispatch({ type: "LOGOUT" });
    };
    window.addEventListener("auth:logout", handleForceLogout);
    return () => window.removeEventListener("auth:logout", handleForceLogout);
  }, []);

  // ── Register ───────────────────────────────────────────────────────────────
  const register = useCallback(async (name, email, password, phone = "") => {
    dispatch({ type: "CLEAR_ERROR" });
    dispatch({ type: "SET_LOADING", loading: true });
    try {
      const data = await authAPI.register({ name, email, password, phone });
      setAccessToken(data.data.accessToken);
      dispatch({ type: "SET_USER", user: data.data.user });
      return { success: true };
    } catch (err) {
      dispatch({ type: "SET_ERROR", error: err.message });
      return { success: false, error: err.message, errors: err.errors };
    }
  }, []);

  // ── Login ──────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    dispatch({ type: "CLEAR_ERROR" });
    dispatch({ type: "SET_LOADING", loading: true });
    try {
      const data = await authAPI.login({ email, password });
      setAccessToken(data.data.accessToken);
      dispatch({ type: "SET_USER", user: data.data.user });
      return { success: true };
    } catch (err) {
      dispatch({ type: "SET_ERROR", error: err.message });
      return { success: false, error: err.message };
    }
  }, []);

  // ── Logout ─────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } catch {
      // ignore errors during logout
    } finally {
      clearAccessToken();
      dispatch({ type: "LOGOUT" });
    }
  }, []);

  // ── Update user in state (after profile edit) ──────────────────────────────
  const setUser = useCallback((user) => {
    dispatch({ type: "SET_USER", user });
  }, []);

  const clearError = useCallback(() => dispatch({ type: "CLEAR_ERROR" }), []);

  return (
    <AuthContext.Provider value={{
      ...state,
      register,
      login,
      logout,
      setUser,
      clearError,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
