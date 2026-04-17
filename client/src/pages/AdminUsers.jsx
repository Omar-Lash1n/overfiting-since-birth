/**
 * Admin Users Management Page
 * ──────────────────────────────
 * Displays pending users in an animated table.
 * Admin can Approve or Reject each user.
 */

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import SidebarLayout from "../components/SidebarLayout";
import "./AdminUsers.css";

const rowVariants = {
  hidden: { opacity: 0, x: -16 },
  show: (i) => ({
    opacity: 1,
    x: 0,
    transition: { type: "spring", stiffness: 260, damping: 22, delay: i * 0.06 },
  }),
  exit: { opacity: 0, x: 16, transition: { duration: 0.2 } },
};

export default function AdminUsers() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({}); // { [uid]: "approve"|"reject" }
  const [toast, setToast] = useState(null); // { type, message }

  // ── Fetch pending users ──────────────────────────────────────
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/pending-users");
      setUsers(res.data.data);
    } catch (err) {
      showToast("error", err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // ── Update user status ─────────────────────────────────────
  const handleStatusUpdate = async (uid, status) => {
    setActionLoading((prev) => ({ ...prev, [uid]: status }));
    try {
      await api.patch("/admin/update-user-status", { uid, status });
      // Remove from list with animation
      setUsers((prev) => prev.filter((u) => u.uid !== uid));
      showToast(
        "success",
        status === "approved"
          ? "User approved successfully ✓"
          : "User rejected ✗"
      );
    } catch (err) {
      showToast("error", err.message || "Failed to update status");
    } finally {
      setActionLoading((prev) => {
        const copy = { ...prev };
        delete copy[uid];
        return copy;
      });
    }
  };

  // ── Toast ──────────────────────────────────────────────────
  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <SidebarLayout title="Manage Users">
      {/* ── Content ────────────────────────────────────────────── */}
      <div className="admin-content">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="admin-heading" style={{ margin: 0, fontSize: "24px" }}>
            User <span className="gold">Management</span>
          </h1>
          <p className="admin-subheading" style={{ margin: "0 0 24px", color: "rgba(255,255,255,0.5)" }}>
            Review and approve new staff registrations
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="admin-stats"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
        >
          <div className="stat-card">
            <p className="stat-number">{users.length}</p>
            <p className="stat-label">Pending Requests</p>
          </div>
        </motion.div>

        {/* Table Card */}
        <motion.div
          className="admin-table-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.4 }}
        >
          <div className="admin-table-header">
            <h3 className="admin-table-title">Pending Approvals</h3>
            <button className="admin-refresh-btn" onClick={fetchUsers}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 2v6h-6" />
                <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
                <path d="M3 22v-6h6" />
                <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
              </svg>
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="admin-loading">
              <div className="admin-loading-spinner" />
              <p>Loading pending users…</p>
            </div>
          ) : users.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✓</div>
              <h3 className="empty-title">All Caught Up!</h3>
              <p className="empty-msg">No pending registrations at this time</p>
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Employee ID</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <AnimatePresence>
                <tbody>
                  {users.map((user, i) => (
                    <motion.tr
                      key={user.uid}
                      custom={i}
                      variants={rowVariants}
                      initial="hidden"
                      animate="show"
                      exit="exit"
                      layout
                    >
                      <td className="name-cell">{user.fullName}</td>
                      <td>{user.employeeId}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`role-tag ${user.role}`}>
                          {user.role}
                        </span>
                      </td>
                      <td>
                        <div className="action-btns">
                          <button
                            className="approve-btn"
                            disabled={!!actionLoading[user.uid]}
                            onClick={() => handleStatusUpdate(user.uid, "approved")}
                          >
                            {actionLoading[user.uid] === "approved" ? (
                              <span className="action-spinner" />
                            ) : (
                              "✓"
                            )}
                            Approve
                          </button>
                          <button
                            className="reject-btn"
                            disabled={!!actionLoading[user.uid]}
                            onClick={() => handleStatusUpdate(user.uid, "rejected")}
                          >
                            {actionLoading[user.uid] === "rejected" ? (
                              <span className="action-spinner" />
                            ) : (
                              "✕"
                            )}
                            Reject
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </AnimatePresence>
            </table>
          )}
        </motion.div>
      </div>

      {/* ── Toast ──────────────────────────────────────────────── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className={`admin-toast ${toast.type}`}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25 }}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </SidebarLayout>
  );
}
