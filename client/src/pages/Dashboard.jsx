import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import SidebarLayout from "../components/SidebarLayout";
import api from "../services/api";

export default function Dashboard() {
  const { userProfile } = useAuth();
  
  const [stats, setStats] = useState({
    rooms: 0,
    totalUsers: 0,
    totalBookings: 0,
    pendingManagerApprovals: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    rejectedRequests: 0
  });

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const roomRes = await api.get("/rooms");
        let basicStats = { rooms: roomRes.data.count || 0 };

        const myBookingsRes = await api.get("/bookings/my");
        const myBookings = myBookingsRes.data.data || [];
        basicStats.pendingRequests = myBookings.filter(b => b.status === "pending" || b.status === "pending_manager_approval").length;
        basicStats.approvedRequests = myBookings.filter(b => b.status === "confirmed").length;
        basicStats.rejectedRequests = myBookings.filter(b => b.status === "rejected").length;

        setStats(prev => ({ ...prev, ...basicStats }));
        
        if (userProfile.role === "admin") {
          const usersRes = await api.get("/admin/users/count");
          const bookingsRes = await api.get("/bookings/all");
          setStats(prev => ({ 
            ...prev, 
            totalUsers: usersRes.data.count || 0,
            totalBookings: bookingsRes.data.count || 0 
          }));
        } else if (userProfile.role === "branch_manager") {
          const pendingRes = await api.get("/bookings/pending");
          // Count logic natively inside array
          const managerPendingCount = pendingRes.data.data.filter(b => b.status === "pending_manager_approval").length;
          setStats(prev => ({
            ...prev,
            pendingManagerApprovals: managerPendingCount
          }));
        }
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      }
    };
    fetchDashboardStats();
  }, [userProfile.role]);

  return (
    <SidebarLayout title="Overview">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 style={{ fontSize: "28px", margin: "0 0 8px", fontWeight: 800 }}>
          Welcome back, <span style={{ color: "#C5A059" }}>{userProfile?.fullName.split(" ")[0]}</span>!
        </h1>
        <p style={{ color: "rgba(255,255,255,0.5)", marginBottom: "40px" }}>
          Here is your AASTMT Hall Booking summary.
        </p>

        {/* ── Stats Grid ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" }}>
          
          <div style={{
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)",
            padding: "24px", borderRadius: "20px", backdropFilter: "blur(10px)"
          }}>
            <div style={{ fontSize: "40px", marginBottom: "8px" }}>🏛️</div>
            <h3 style={{ fontSize: "32px", margin: "0 0 4px", color: "#C5A059" }}>{stats.rooms}</h3>
            <p style={{ margin: 0, color: "rgba(255,255,255,0.4)", fontSize: "14px", textTransform: "uppercase" }}>Total Rooms</p>
          </div>

          {userProfile.role === "admin" && (
            <>
              <div style={{
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)",
                padding: "24px", borderRadius: "20px", backdropFilter: "blur(10px)"
              }}>
                <div style={{ fontSize: "40px", marginBottom: "8px" }}>💼</div>
                <h3 style={{ fontSize: "32px", margin: "0 0 4px", color: "#63b3ed" }}>{stats.totalBookings || 0}</h3>
                <p style={{ margin: 0, color: "rgba(255,255,255,0.4)", fontSize: "14px", textTransform: "uppercase" }}>Total Bookings</p>
              </div>

              <div style={{
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)",
                padding: "24px", borderRadius: "20px", backdropFilter: "blur(10px)"
              }}>
                <div style={{ fontSize: "40px", marginBottom: "8px" }}>👥</div>
                <h3 style={{ fontSize: "32px", margin: "0 0 4px", color: "#fbbf24" }}>{stats.totalUsers}</h3>
                <p style={{ margin: 0, color: "rgba(255,255,255,0.4)", fontSize: "14px", textTransform: "uppercase" }}>Total Users</p>
              </div>
            </>
          )}

          {userProfile.role === "branch_manager" && (
            <div style={{
              background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)",
              padding: "24px", borderRadius: "20px", backdropFilter: "blur(10px)"
            }}>
              <div style={{ fontSize: "40px", marginBottom: "8px" }}>⌛</div>
              <h3 style={{ fontSize: "32px", margin: "0 0 4px", color: "#f59e0b" }}>{stats.pendingManagerApprovals}</h3>
              <p style={{ margin: 0, color: "rgba(255,255,255,0.4)", fontSize: "14px", textTransform: "uppercase" }}>Awaiting Final Approval</p>
            </div>
          )}

          {/* User Request Overview */}
          <div style={{
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)",
            padding: "24px", borderRadius: "20px", backdropFilter: "blur(10px)"
          }}>
            <div style={{ fontSize: "40px", marginBottom: "8px" }}>⏳</div>
            <h3 style={{ fontSize: "32px", margin: "0 0 4px", color: "#f59e0b" }}>{stats.pendingRequests}</h3>
            <p style={{ margin: 0, color: "rgba(255,255,255,0.4)", fontSize: "14px", textTransform: "uppercase" }}>My Pending Requests</p>
          </div>

          <div style={{
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)",
            padding: "24px", borderRadius: "20px", backdropFilter: "blur(10px)"
          }}>
            <div style={{ fontSize: "40px", marginBottom: "8px" }}>✅</div>
            <h3 style={{ fontSize: "32px", margin: "0 0 4px", color: "#10b981" }}>{stats.approvedRequests}</h3>
            <p style={{ margin: 0, color: "rgba(255,255,255,0.4)", fontSize: "14px", textTransform: "uppercase" }}>My Approved Requests</p>
          </div>

          <div style={{
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)",
            padding: "24px", borderRadius: "20px", backdropFilter: "blur(10px)"
          }}>
            <div style={{ fontSize: "40px", marginBottom: "8px" }}>❌</div>
            <h3 style={{ fontSize: "32px", margin: "0 0 4px", color: "#f87171" }}>{stats.rejectedRequests}</h3>
            <p style={{ margin: 0, color: "rgba(255,255,255,0.4)", fontSize: "14px", textTransform: "uppercase" }}>My Rejected Requests</p>
          </div>

        </div>
      </motion.div>
    </SidebarLayout>
  );
}
