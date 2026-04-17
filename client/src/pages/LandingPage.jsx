import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import logo from "../assets/logo.png";
import "./LandingPage.css";

export default function LandingPage() {
  return (
    <div className="landing-page">
      
      {/* ── Navigation ── */}
      <nav className="landing-nav">
        <motion.div 
          className="landing-logo"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <img src={logo} alt="AASTMT Logo" />
          <span>AASTMT <span className="gold">Booking</span></span>
        </motion.div>

        <motion.div 
          className="landing-nav-links"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link to="/login" className="nav-btn login">Sign In</Link>
          <Link to="/register" className="nav-btn register">Get Started</Link>
        </motion.div>
      </nav>

      {/* ── Hero Section ── */}
      <div className="hero-section">
        <motion.div 
          className="hero-content"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          <span className="hero-tagline">Zero-Conflict Scheduling</span>
          <h1 className="hero-title">
            Smart Facility Management for the <span className="gold">Academy</span>.
          </h1>
          <p className="hero-desc">
            Instantly reserve lecture halls and multipurpose rooms. 
            Enjoy conflict-free booking, automated approval flows, and comprehensive
            visibility for staff and administration.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="hero-btn primary">Join the Platform</Link>
            <Link to="/login" className="hero-btn secondary">Staff Dashboard</Link>
          </div>
        </motion.div>

        {/* ── Graphic ── */}
        <div className="hero-graphics">
          <div className="hero-blob" />
          <motion.div 
            className="hero-card"
            initial={{ opacity: 0, scale: 0.8, rotateY: -15, rotateX: 10 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0, rotateX: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.4 }}
          >
            <div className="hero-card-header">
              <h3>Live Schedule</h3>
            </div>
            <div className="hero-card-body">
              <div className="mock-slot" style={{ background: "rgba(197, 160, 89, 0.2)", border: "1px solid rgba(197, 160, 89, 0.5)" }} />
              <div className="mock-slot" />
              <div className="mock-slot" />
              <div className="mock-slot" />
            </div>
          </motion.div>
        </div>
      </div>

    </div>
  );
}
