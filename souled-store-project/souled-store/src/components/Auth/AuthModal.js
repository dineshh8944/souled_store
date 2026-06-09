// src/components/Auth/AuthModal.js
// Auth modal (Login + Register tabs).
// Triggered by the existing account icon in Navbar — zero design changes to Navbar.

import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import "./AuthModal.css";

export default function AuthModal({ onClose }) {
  const { login, register, loading, error, clearError } = useAuth();
  const [tab,    setTab]    = useState("login"); // "login" | "register"
  const [form,   setForm]   = useState({ name: "", email: "", password: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [serverErr, setServerErr] = useState("");

  // Clear state on tab switch
  useEffect(() => {
    setForm({ name: "", email: "", password: "", phone: "" });
    setErrors({});
    setServerErr("");
    clearError();
  }, [tab, clearError]);

  // Propagate context error
  useEffect(() => {
    if (error) setServerErr(error);
  }, [error]);

  const handleChange = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
    setServerErr("");
  };

  const validate = () => {
    const e = {};
    if (tab === "register" && !form.name.trim()) e.name = "Full name is required";
    if (!/^\S+@\S+\.\S+$/.test(form.email))     e.email = "Valid email required";
    if (form.password.length < 8)                e.password = "Min 8 characters";
    if (tab === "register" && !/[A-Z]/.test(form.password)) e.password = "Include an uppercase letter";
    if (tab === "register" && !/[0-9]/.test(form.password)) e.password = "Include a number";
    if (tab === "register" && form.phone && !/^\d{10}$/.test(form.phone)) e.phone = "Valid 10-digit mobile";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    let result;
    if (tab === "login") {
      result = await login(form.email, form.password);
    } else {
      result = await register(form.name, form.email, form.password, form.phone);
    }
    if (result.success) {
      onClose();
    } else if (result.errors) {
      // Map server validation errors to fields
      const fe = {};
      result.errors.forEach(({ field, message }) => { fe[field] = message; });
      setErrors(fe);
    }
  };

  // Close on backdrop click
  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="auth-modal__backdrop" onClick={handleBackdrop}>
      <div className="auth-modal__card">
        {/* Close */}
        <button className="auth-modal__close" onClick={onClose} aria-label="Close">✕</button>

        {/* Logo */}
        <div className="auth-modal__logo">
          <svg viewBox="0 0 48 52" fill="none" width="38" height="42">
            <ellipse cx="24" cy="20" rx="15" ry="16" fill="none" stroke="#1a1a1a" strokeWidth="2.5"/>
            <circle cx="17" cy="15" r="3.5" fill="#1a1a1a"/>
            <circle cx="31" cy="15" r="3.5" fill="#1a1a1a"/>
            <path d="M17 25 Q24 31 31 25" stroke="#1a1a1a" strokeWidth="2" fill="none"/>
            <path d="M9 36 L24 36 L39 36 L39 52 L30 46 L24 52 L18 46 L9 52 Z" fill="#1a1a1a"/>
          </svg>
          <span>The Souled Store</span>
        </div>

        {/* Tabs */}
        <div className="auth-modal__tabs">
          <button
            className={`auth-modal__tab ${tab === "login" ? "auth-modal__tab--active" : ""}`}
            onClick={() => setTab("login")}>
            LOG IN
          </button>
          <button
            className={`auth-modal__tab ${tab === "register" ? "auth-modal__tab--active" : ""}`}
            onClick={() => setTab("register")}>
            REGISTER
          </button>
        </div>

        {/* Form */}
        <div className="auth-modal__body">
          {serverErr && <div className="auth-modal__server-err">{serverErr}</div>}

          {tab === "register" && (
            <div className={`auth-modal__field ${errors.name ? "auth-modal__field--err" : ""}`}>
              <input
                type="text"
                placeholder="Full Name *"
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                autoComplete="name"
              />
              {errors.name && <span className="auth-modal__err-text">{errors.name}</span>}
            </div>
          )}

          <div className={`auth-modal__field ${errors.email ? "auth-modal__field--err" : ""}`}>
            <input
              type="email"
              placeholder="Email Address *"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              autoComplete="email"
            />
            {errors.email && <span className="auth-modal__err-text">{errors.email}</span>}
          </div>

          <div className={`auth-modal__field ${errors.password ? "auth-modal__field--err" : ""}`}>
            <input
              type="password"
              placeholder="Password *"
              value={form.password}
              onChange={(e) => handleChange("password", e.target.value)}
              autoComplete={tab === "login" ? "current-password" : "new-password"}
            />
            {errors.password && <span className="auth-modal__err-text">{errors.password}</span>}
          </div>

          {tab === "register" && (
            <div className={`auth-modal__field ${errors.phone ? "auth-modal__field--err" : ""}`}>
              <input
                type="tel"
                placeholder="Mobile Number (optional)"
                value={form.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                maxLength={10}
                autoComplete="tel"
              />
              {errors.phone && <span className="auth-modal__err-text">{errors.phone}</span>}
            </div>
          )}

          <button
            className="auth-modal__submit"
            onClick={handleSubmit}
            disabled={loading}>
            {loading ? "Please wait…" : tab === "login" ? "LOG IN" : "CREATE ACCOUNT"}
          </button>

          {tab === "login" && (
            <p className="auth-modal__switch">
              New here?{" "}
              <button onClick={() => setTab("register")}>Create an account</button>
            </p>
          )}
          {tab === "register" && (
            <p className="auth-modal__switch">
              Already a member?{" "}
              <button onClick={() => setTab("login")}>Log in</button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
