import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ requiredRole }) {
  const { currentUser, userProfile, loading } = useAuth();

  // ── 1. Loading State (Navy Blue & Gold Spinner) ──────────
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(160deg, #001229 0%, #002147 35%, #001a3a 70%, #000d1f 100%)",
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            border: "4px solid rgba(197, 160, 89, 0.15)",
            borderTopColor: "#C5A059",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <style>
          {`@keyframes spin { 100% { transform: rotate(360deg); } }`}
        </style>
      </div>
    );
  }

  // ── 2. Not Logged In ────────────────────────────────────
  if (!currentUser || !userProfile) {
    return <Navigate to="/login" replace />;
  }

  // ── 3. Profile Not Approved ─────────────────────────────
  // If status is pending or rejected, send them to login
  // so the Login.jsx component can render the appropriate 
  // warning/denial overlay visually.
  if (userProfile.status !== "approved") {
    return <Navigate to="/login" replace />;
  }

  // ── 4. Role Guard ───────────────────────────────────────
  if (requiredRole && userProfile.role !== requiredRole) {
    // Non-admins trying to access admin pages get kicked to dashboard
    return <Navigate to="/dashboard" replace />;
  }

  // ── 5. All Checks Passed ────────────────────────────────
  return <Outlet />;
}
