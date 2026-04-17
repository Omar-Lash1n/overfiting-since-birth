/**
 * Register Page — Elite Design
 * ─────────────────────────────
 * Framer Motion animations, floating labels, live validation,
 * password strength meter, and animated success overlay.
 */

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import "./Register.css";

/* ================================================================
   Validation Helpers
   ================================================================ */
const validators = {
  fullName(v) {
    const parts = v.trim().split(/\s+/);
    if (!v.trim()) return "Full name is required";
    if (parts.length < 3) return "Enter at least 3 names (e.g. First Middle Last)";
    return "";
  },
  employeeId(v) {
    if (!v.trim()) return "Employee ID is required";
    if (!/^\d{7}$/.test(v.trim())) return "Must be exactly 7 digits";
    return "";
  },
  email(v) {
    if (!v.trim()) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
      return "Enter a valid email address";
    if (!/@aast\.edu$/i.test(v))
      return "Must use an @aast.edu academic email";
    return "";
  },
  password(v) {
    if (!v) return "Password is required";
    if (v.length < 8) return "Minimum 8 characters";
    if (!/\d/.test(v)) return "Must include at least one number";
    if (!/[!@#$%^&*(),.?":{}|<>_\-+=~`[\]\\/;']/.test(v))
      return "Must include at least one special character";
    return "";
  },
};

function getPasswordStrength(pw) {
  if (!pw) return { level: 0, label: "", cls: "" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/\d/.test(pw)) score++;
  if (/[!@#$%^&*(),.?":{}|<>_\-+=~`[\]\\/;']/.test(pw)) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;

  if (score <= 1) return { level: 1, label: "Weak", cls: "weak" };
  if (score <= 2) return { level: 2, label: "Fair", cls: "fair" };
  if (score <= 3) return { level: 3, label: "Good", cls: "good" };
  return { level: 4, label: "Strong", cls: "strong" };
}

/* ================================================================
   Animation Variants
   ================================================================ */
const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
};

const fieldVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 260, damping: 22 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.96 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 200, damping: 24, delay: 0.05 },
  },
};

const buttonVariants = {
  idle: { scale: 1 },
  hover: { scale: 1.02, transition: { duration: 0.2 } },
  tap: { scale: 0.97 },
};

/* ================================================================
   Component
   ================================================================ */
export default function Register() {
  const { signup, registerProfile } = useAuth();

  const [form, setForm] = useState({
    fullName: "",
    employeeId: "",
    email: "",
    password: "",
    role: "employee",
  });

  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // ── Live validation on change ────────────────────────────────
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (touched[name] && validators[name]) {
      setErrors((prev) => ({ ...prev, [name]: validators[name](value) }));
    }
    if (serverError) setServerError("");
  }, [touched, serverError]);

  // ── Mark field as touched on blur & validate ─────────────────
  const handleBlur = useCallback((e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    if (validators[name]) {
      setErrors((prev) => ({ ...prev, [name]: validators[name](value) }));
    }
  }, []);

  // ── Full validation ──────────────────────────────────────────
  const validateAll = () => {
    const newErrors = {};
    for (const key of Object.keys(validators)) {
      const msg = validators[key](form[key]);
      if (msg) newErrors[key] = msg;
    }
    setErrors(newErrors);
    setTouched({ fullName: true, employeeId: true, email: true, password: true });
    return Object.keys(newErrors).length === 0;
  };

  // ── Submit ───────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validateAll()) return;

    setLoading(true);
    try {
      await signup(form.email, form.password);
      await registerProfile({
        fullName: form.fullName.trim(),
        employeeId: form.employeeId.trim(),
        role: form.role,
      });
      setSuccess(true);
    } catch (err) {
      const code = err?.code || "";
      if (code === "auth/email-already-in-use") {
        setServerError("This email is already registered. Please sign in instead.");
      } else if (code === "auth/weak-password") {
        setServerError("Password is too weak — try adding numbers and symbols.");
      } else if (code === "auth/invalid-email") {
        setServerError("Please enter a valid email address.");
      } else {
        setServerError(err.message || "Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const pwStrength = getPasswordStrength(form.password);

  // Helper: field status class
  const fieldStatus = (name) => {
    if (!touched[name]) return "";
    return errors[name] ? "has-error" : "is-valid";
  };

  // ── Success Overlay ──────────────────────────────────────────
  return (
    <>
      <AnimatePresence>
        {success && (
          <motion.div
            className="success-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="success-backdrop" />
            <motion.div
              className="success-content"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
            >
              <div className="success-check">
                <svg viewBox="0 0 24 24">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="success-title">Registration Complete!</h2>
              <p className="success-message">
                Your account has been created successfully. An administrator will
                review your credentials and approve your access. You'll receive
                confirmation once your account is active.
              </p>
              <div className="success-badge">
                <span className="pulse-dot" />
                Pending Approval
              </div>
              <Link to="/login" className="success-login-link">
                Return to <span>Sign In →</span>
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Registration Form ──────────────────────────────────── */}
      <div className="register-page">
        <div className="orb orb--gold" />
        <div className="orb orb--blue" />
        <div className="orb orb--accent" />

        <motion.div
          className="register-card"
          variants={cardVariants}
          initial="hidden"
          animate="show"
        >
          {/* Header */}
          <motion.div
            className="register-header"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <div className="register-logo-wrapper">
              <img src={logo} alt="AASTMT Logo" />
            </div>
            <h1 className="register-title">
              Create <span className="gold">Account</span>
            </h1>
            <p className="register-subtitle">
              AASTMT Hall Management System — Staff Registration
            </p>
          </motion.div>

          {/* Server Error */}
          <AnimatePresence>
            {serverError && (
              <motion.div
                className="register-error-banner"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
              >
                {serverError}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <motion.form
            className="register-form"
            onSubmit={handleSubmit}
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            {/* Full Name */}
            <motion.div
              className={`floating-group ${fieldStatus("fullName")}`}
              variants={fieldVariants}
            >
              <input
                id="reg-fullName"
                name="fullName"
                type="text"
                className="field-input"
                placeholder="Full Name"
                value={form.fullName}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="name"
              />
              <label htmlFor="reg-fullName" className="field-label">
                Full Name
              </label>
              <AnimatePresence>
                {touched.fullName && errors.fullName && (
                  <motion.p
                    className="field-error"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                  >
                    {errors.fullName}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Employee ID */}
            <motion.div
              className={`floating-group ${fieldStatus("employeeId")}`}
              variants={fieldVariants}
            >
              <input
                id="reg-employeeId"
                name="employeeId"
                type="text"
                className="field-input"
                placeholder="Employee ID"
                value={form.employeeId}
                onChange={handleChange}
                onBlur={handleBlur}
                maxLength={7}
              />
              <label htmlFor="reg-employeeId" className="field-label">
                Employee ID
              </label>
              <AnimatePresence>
                {touched.employeeId && errors.employeeId && (
                  <motion.p
                    className="field-error"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                  >
                    {errors.employeeId}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Email */}
            <motion.div
              className={`floating-group ${fieldStatus("email")}`}
              variants={fieldVariants}
            >
              <input
                id="reg-email"
                name="email"
                type="email"
                className="field-input"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="email"
              />
              <label htmlFor="reg-email" className="field-label">
                Academic Email
              </label>
              <AnimatePresence>
                {touched.email && errors.email && (
                  <motion.p
                    className="field-error"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                  >
                    {errors.email}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Password */}
            <motion.div
              className={`floating-group ${fieldStatus("password")}`}
              variants={fieldVariants}
            >
              <input
                id="reg-password"
                name="password"
                type="password"
                className="field-input"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="new-password"
              />
              <label htmlFor="reg-password" className="field-label">
                Password
              </label>

              {/* Strength meter */}
              {form.password && (
                <>
                  <div className="password-strength">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`bar ${i <= pwStrength.level ? `active ${pwStrength.cls}` : ""}`}
                      />
                    ))}
                  </div>
                  <p className={`password-strength-label ${pwStrength.cls}`}>
                    {pwStrength.label}
                  </p>
                </>
              )}

              <AnimatePresence>
                {touched.password && errors.password && (
                  <motion.p
                    className="field-error"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                  >
                    {errors.password}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Role */}
            <motion.div
              className="floating-group"
              variants={fieldVariants}
            >
              <select
                id="reg-role"
                name="role"
                className={`field-select ${form.role ? "has-value" : ""}`}
                value={form.role}
                onChange={handleChange}
              >
                <option value="employee">Employee</option>
                <option value="secretary">Secretary</option>
              </select>
              <label htmlFor="reg-role" className="field-label">
                Role
              </label>
            </motion.div>

            {/* Submit */}
            <motion.div variants={fieldVariants}>
              <motion.button
                type="submit"
                className="register-btn"
                disabled={loading}
                variants={buttonVariants}
                initial="idle"
                whileHover="hover"
                whileTap="tap"
              >
                {loading && <span className="btn-spinner" />}
                {loading ? "Creating Account…" : "Create Account"}
              </motion.button>
            </motion.div>
          </motion.form>

          {/* Footer */}
          <motion.p
            className="register-footer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            Already have an account?{" "}
            <Link to="/login">Sign In</Link>
          </motion.p>
        </motion.div>
      </div>
    </>
  );
}
