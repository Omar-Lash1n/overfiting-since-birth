import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SidebarLayout from "../components/SidebarLayout";
import api from "../services/api";

export default function DailyReport() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Today's date rounded format
  const todayStr = new Date().toDateString();

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await api.get("/admin/daily-report");
        setReports(res.data.data || []);
      } catch (err) {
        console.error("Failed to load daily report:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, []);

  return (
    <SidebarLayout title="Daily Morning Report">
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ margin: "0 0 8px", fontSize: "24px" }}>Events Summary for Today</h1>
        <p style={{ margin: 0, color: "rgba(255,255,255,0.5)" }}>
          {todayStr} - Here are all confirmed non-static activities scheduled across the campus today.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px", color: "rgba(255,255,255,0.4)" }}>
          Compiling today's events...
        </div>
      ) : (
        <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "16px", overflow: "hidden", backdropFilter: "blur(10px)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                <th style={{ padding: "16px", textAlign: "left", fontSize: "14px", color: "rgba(255,255,255,0.6)" }}>Room</th>
                <th style={{ padding: "16px", textAlign: "left", fontSize: "14px", color: "rgba(255,255,255,0.6)" }}>Time</th>
                <th style={{ padding: "16px", textAlign: "left", fontSize: "14px", color: "rgba(255,255,255,0.6)" }}>User</th>
                <th style={{ padding: "16px", textAlign: "left", fontSize: "14px", color: "rgba(255,255,255,0.6)" }}>Event Type</th>
                <th style={{ padding: "16px", textAlign: "left", fontSize: "14px", color: "rgba(255,255,255,0.6)" }}>Technical Requirements</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {reports.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.4)" }}>
                      No isolated events confirmed today.
                    </td>
                  </tr>
                ) : (
                  reports.map((b, i) => (
                    <motion.tr 
                      key={b.bookingId}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
                    >
                      <td style={{ padding: "16px", fontWeight: "700", color: "#C5A059" }}>{b.roomName}</td>
                      <td style={{ padding: "16px", fontWeight: "700", color: "#63b3ed" }}>{b.timeSlot}</td>
                      <td style={{ padding: "16px" }}>{b.userName || "Unknown"}</td>
                      <td style={{ padding: "16px" }}>{b.purpose || "General Reservation"}</td>
                      <td style={{ padding: "16px", fontSize: "13px", color: "rgba(255,255,255,0.8)" }}>
                        {b.roomType === "multipurpose" && Object.keys(b.eFormDetails || {}).length > 0 ? (
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                            {b.eFormDetails.wirelessMics && <span style={{ background: "rgba(255,255,255,0.1)", padding: "2px 6px", borderRadius: "4px" }}>🎤 {b.eFormDetails.micsCount} Mics</span>}
                            {b.eFormDetails.laptopRequired && <span style={{ background: "rgba(255,255,255,0.1)", padding: "2px 6px", borderRadius: "4px" }}>💻 Laptop</span>}
                            {b.eFormDetails.videoConfRequired && <span style={{ background: "rgba(255,255,255,0.1)", padding: "2px 6px", borderRadius: "4px" }}>📹 Video Conf</span>}
                            {b.eFormDetails.eventManagerName && <span style={{ background: "rgba(255,255,255,0.1)", padding: "2px 6px", borderRadius: "4px" }}>Manager: {b.eFormDetails.eventManagerName}</span>}
                          </div>
                        ) : (
                          <span style={{ color: "rgba(255,255,255,0.3)" }}>Standard Utilities</span>
                        )}
                      </td>
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}
    </SidebarLayout>
  );
}
