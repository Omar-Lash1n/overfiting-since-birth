import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import SidebarLayout from "../components/SidebarLayout";
import api from "../services/api";

const COLORS = ["#C5A059", "#63b3ed", "#f87171", "#34d399", "#818cf8"];

export default function AdminAnalytics() {
  const [bookingData, setBookingData] = useState([]);
  const [userStats, setUserStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        // Fetch users
        const usersRes = await api.get("/admin/all-users");
        const users = usersRes.data.data || [];
        
        const approvedCount = users.filter(u => u.status === "approved").length;
        const pendingCount = users.filter(u => u.status === "pending").length;
        const rejectedCount = users.filter(u => u.status === "rejected").length;

        setUserStats([
          { name: "Approved", value: approvedCount },
          { name: "Pending", value: pendingCount },
          { name: "Rejected", value: rejectedCount },
        ].filter(d => d.value > 0));

        // Fetch bookings
        const bookingsRes = await api.get("/bookings/all");
        const bookings = bookingsRes.data.data || [];

        // Aggregate bookings by roomName
        const roomCounts = {};
        bookings.forEach(b => {
          roomCounts[b.roomName] = (roomCounts[b.roomName] || 0) + 1;
        });

        const formattedBookingData = Object.keys(roomCounts).map(roomName => ({
          name: roomName,
          Bookings: roomCounts[roomName]
        }));

        setBookingData(formattedBookingData);

      } catch (err) {
        console.error("Failed to load analytics:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  return (
    <SidebarLayout title="Analytics Dashboard">
      <div style={{ paddingBottom: "40px" }}>
        
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ margin: "0 0 8px", fontSize: "24px" }}>Platform Insights</h1>
          <p style={{ margin: 0, color: "rgba(255,255,255,0.5)" }}>
            Visual overview of system usage and user registrations.
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "60px", color: "rgba(255,255,255,0.4)" }}>
            Loading metrics...
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "24px" }}>
            
            {/* ── Booking Distribution Chart ── */}
            <motion.div 
              style={{
                background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: "20px", padding: "24px", backdropFilter: "blur(10px)"
              }}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <h3 style={{ fontSize: "16px", marginBottom: "24px", color: "#fff" }}>Booking Distribution per Room</h3>
              <div style={{ height: "300px", width: "100%" }}>
                {bookingData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bookingData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                      <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" tick={{fill: "rgba(255,255,255,0.6)"}} />
                      <YAxis stroke="rgba(255,255,255,0.5)" tick={{fill: "rgba(255,255,255,0.6)"}} allowDecimals={false} />
                      <Tooltip cursor={{fill: "rgba(255,255,255,0.05)"}} contentStyle={{background: "#001a3a", border: "1px solid #1a2744", borderRadius: "8px"}} />
                      <Bar dataKey="Bookings" fill="#C5A059" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.3)" }}>
                    No booking data available.
                  </div>
                )}
              </div>
            </motion.div>

            {/* ── User Status Chart ── */}
            <motion.div 
              style={{
                background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: "20px", padding: "24px", backdropFilter: "blur(10px)"
              }}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <h3 style={{ fontSize: "16px", marginBottom: "24px", color: "#fff" }}>User Approval Status</h3>
              <div style={{ height: "300px", width: "100%" }}>
                {userStats.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={userStats}
                        cx="50%" cy="50%"
                        innerRadius={60} outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {userStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{background: "#001a3a", border: "1px solid #1a2744", borderRadius: "8px"}} />
                      <Legend verticalAlign="bottom" height={36} wrapperStyle={{color: "rgba(255,255,255,0.8)"}} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.3)" }}>
                    No users found.
                  </div>
                )}
              </div>
            </motion.div>

          </div>
        )}
      </div>
    </SidebarLayout>
  );
}
