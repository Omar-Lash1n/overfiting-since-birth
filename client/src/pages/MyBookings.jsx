import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import SidebarLayout from "../components/SidebarLayout";
import api from "../services/api";
import "./MyBookings.css";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await api.get("/bookings/my");
        setBookings(res.data.data);
      } catch (err) {
        console.error("Failed to load bookings:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  return (
    <SidebarLayout title="My Bookings">
      <div className="bookings-header">
        <div>
          <h1 style={{ margin: "0 0 8px", fontSize: "24px" }}>Schedule History</h1>
          <p style={{ margin: 0, color: "rgba(255,255,255,0.5)" }}>
            Review the status of your hall requests.
          </p>
        </div>
        <Link to="/bookings/new" className="add-booking-btn">
          + New Booking
        </Link>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px", color: "rgba(255,255,255,0.4)" }}>
          Loading your bookings...
        </div>
      ) : bookings.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", background: "rgba(255,255,255,0.02)", borderRadius: "20px" }}>
          <h3 style={{ margin: "0 0 8px" }}>No Bookings Yet</h3>
          <p style={{ color: "rgba(255,255,255,0.5)", margin: "0 0 24px" }}>You haven't requested any rooms yet.</p>
          <Link to="/bookings/new" className="add-booking-btn">
            Create Your First Booking
          </Link>
        </div>
      ) : (
        <div className="bookings-list">
          <AnimatePresence>
            {bookings.map((booking, i) => (
              <motion.div 
                key={booking.bookingId}
                className="booking-card"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="booking-info">
                  <h3 className="b-title">{booking.roomName}</h3>
                  {booking.purpose && <p className="b-subtitle">Event Component: {booking.purpose}</p>}
                  
                  <div className="b-meta">
                    <span className="b-meta-item">
                      📅 {new Date(booking.date).toLocaleDateString()}
                    </span>
                    <span className="b-meta-item">
                      ⏰ {booking.timeSlot}
                    </span>
                  </div>
                </div>

                <div className="b-status-container">
                  <div className={`b-status-badge ${booking.status}`}>
                    {booking.status}
                  </div>
                  {booking.status === "rejected" && booking.rejectionReason && (
                    <div style={{ marginTop: "8px", fontSize: "12px", color: "rgba(248, 113, 113, 0.8)", maxWidth: "200px" }}>
                      <strong>Reason:</strong> {booking.rejectionReason}
                    </div>
                  )}
                  {booking.status === "rejected" && booking.suggestedRoom && (
                    <div style={{ marginTop: "4px", fontSize: "12px", color: "#34d399", maxWidth: "200px", padding: "6px", background: "rgba(52, 211, 153, 0.1)", borderRadius: "4px", border: "1px solid rgba(52, 211, 153, 0.2)" }}>
                      <strong>Suggestion:</strong> Try booking <b>{booking.suggestedRoom}</b> at this time instead.
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </SidebarLayout>
  );
}
