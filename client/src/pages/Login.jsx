/**
 * Login Page
 * ────────────
 * Flow:
 *  1. User signs in with Firebase Auth (email + password)
 *  2. AuthContext fetches Firestore profile
 *  3. If status === "approved"  → redirect to /dashboard
 *  4. If status === "pending"   → show animated warning overlay
 *  5. If status === "rejected"  → show rejection overlay
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import "./Login.css";

const cardVariants = {
  hidden: { opacity: 0, y: 36, scale: 0.96 },
  show: {
    opacity: 1, y: 0, scale: 1,
    transition: { type: "spring", stiffness: 200, damping: 24, delay: 0.05 },
  },
};

const fieldVariants = {
  hidden: { opacity: 0, y: 20 },
  show: (i) => ({
    opacity: 1, y: 0,
    transition: { type: "spring", stiffness: 260, damping: 22, delay: 0.15 + i * 0.08 },
  }),
};

const buttonVariants = {
  idle: { scale: 1 },
  hover: { scale: 1.02, transition: { duration: 0.2 } },
  tap: { scale: 0.97 },
};

export default function Login() {
  const { login, userProfile, currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusOverlay, setStatusOverlay] = useState(null); // "pending" | "rejected" | null

  // ── Watch profile changes (after login) ──────────────────────
  useEffect(() => {
    if (currentUser && userProfile) {
      if (userProfile.status === "approved") {
        navigate("/dashboard", { replace: true });
      } else if (userProfile.status === "pending") {
        setStatusOverlay("pending");
        setLoading(false);
      } else if (userProfile.status === "rejected") {
        setStatusOverlay("rejected");
        setLoading(false);
      }
    }
  }, [currentUser, userProfile, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) return setError("Please enter your email address.");
    if (!password) return setError("Please enter your password.");

    setLoading(true);
    try {
      await login(email, password);
      // Profile will be fetched by AuthContext → useEffect above handles redirect
    } catch (err) {
      const code = err?.code || "";
      if (code === "auth/user-not-found" || code === "auth/invalid-credential") {
        setError("Invalid email or password. Please try again.");
      } else if (code === "auth/wrong-password") {
        setError("Incorrect password. Please try again.");
      } else if (code === "auth/too-many-requests") {
        setError("Too many failed attempts. Please wait and try again later.");
      } else {
        setError(err.message || "Login failed. Please try again.");
      }
      setLoading(false);
    }
  };

  const handleDismissOverlay = async () => {
    await logout();
    setStatusOverlay(null);
  };

  // ── Status Overlays ─────────────────────────────────────────
  return (
    <>
      <AnimatePresence>
        {statusOverlay === "pending" && (
          <motion.div
            className="pending-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="pending-backdrop" />
            <motion.div
              className="pending-content"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
            >
              <div className="pending-icon">⏳</div>
              <h2 className="pending-title">Account Pending Approval</h2>
              <p className="pending-message">
                Your registration has been received. An administrator will review
                and approve your account shortly. Please check back later.
              </p>
              <div className="pending-badge">
                <span className="dot" />
                Status: Pending Review
              </div>
              <br />
              <button className="pending-back-btn" onClick={handleDismissOverlay}>
                ← Back to Login
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {statusOverlay === "rejected" && (
          <motion.div
            className="pending-overlay rejected-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="pending-backdrop" />
            <motion.div
              className="pending-content"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
            >
              <div className="pending-icon rejected-icon">✕</div>
              <h2 className="pending-title">Access Denied</h2>
              <p className="pending-message">
                Your registration was reviewed and could not be approved at this time.
                Please contact your department administrator for assistance.
              </p>
              <div className="pending-badge rejected-badge">
                <span className="dot" />
                Status: Rejected
              </div>
              <br />
              <button className="pending-back-btn" onClick={handleDismissOverlay}>
                ← Back to Login
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Login Form ───────────────────────────────────────────── */}
      <div className="login-page">
        <div className="orb orb--gold" />
        <div className="orb orb--blue" />

        <motion.div
          className="login-card"
          variants={cardVariants}
          initial="hidden"
          animate="show"
        >
          <motion.div
            className="login-header"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <div className="login-logo-wrapper">
              <img src={logo} alt="AASTMT Logo" />
            </div>
            <h1 className="login-title">
              Welcome <span className="gold">Back</span>
            </h1>
            <p className="login-subtitle">
              Sign in to the AASTMT Hall Management System
            </p>
          </motion.div>

          <AnimatePresence>
            {error && (
              <motion.div
                className="login-error"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form className="login-form" onSubmit={handleSubmit}>
            <motion.div
              className="login-floating"
              custom={0}
              variants={fieldVariants}
              initial="hidden"
              animate="show"
            >
              <input
                id="login-email"
                type="email"
                className="l-input"
                placeholder="Email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                autoComplete="email"
              />
              <label htmlFor="login-email" className="l-label">Email Address</label>
            </motion.div>

            <motion.div
              className="login-floating"
              custom={1}
              variants={fieldVariants}
              initial="hidden"
              animate="show"
            >
              <input
                id="login-password"
                type="password"
                className="l-input"
                placeholder="Password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                autoComplete="current-password"
              />
              <label htmlFor="login-password" className="l-label">Password</label>
            </motion.div>

            <motion.div
              custom={2}
              variants={fieldVariants}
              initial="hidden"
              animate="show"
            >
              <motion.button
                type="submit"
                className="login-btn"
                disabled={loading}
                variants={buttonVariants}
                initial="idle"
                whileHover="hover"
                whileTap="tap"
              >
                {loading && <span className="login-spinner" />}
                {loading ? "Signing In…" : "Sign In"}
              </motion.button>
            </motion.div>
          </form>

          <motion.p
            className="login-footer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            Don&apos;t have an account?{" "}
            <Link to="/register">Create Account</Link>
          </motion.p>
        </motion.div>
      </div>
    </>
  );
}
