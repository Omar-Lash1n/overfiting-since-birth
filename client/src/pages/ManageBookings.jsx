import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import SidebarLayout from "../components/SidebarLayout";
import api from "../services/api";
import { utils, writeFile } from "xlsx";

export default function ManageBookings() {
  const { userProfile } = useAuth();
  
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState({ open: false, bookingId: null, reason: "", suggestedRoom: "" });
  const [suggestedRooms, setSuggestedRooms] = useState([]);
  const [editModal, setEditModal] = useState({ open: false, bookingId: null, date: "", timeSlot: "" });
  const [eFormModal, setEFormModal] = useState({ open: false, details: null });

  const fetchBookings = async () => {
    setLoading(true);
    try {
      // Admin/Secretary can fetch pending bookings
      const res = await api.get("/bookings/pending");
      setBookings(res.data.data || []);
    } catch (err) {
      console.error("Failed to load pending bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleApprove = async (bookingId) => {
    try {
      await api.patch(`/admin/bookings/${bookingId}/approve`);
      alert("Booking successfully approved. Conflict check passed.");
      fetchBookings();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to approve booking.";
      alert(`Approval Failed: ${msg}`);
      // Refresh to see if another user took it
      fetchBookings();
    }
  };

  const handleRejectClick = async (b) => {
    setRejectModal({ open: true, bookingId: b.bookingId, reason: "", suggestedRoom: "" });
    setSuggestedRooms([]);
    try {
      const res = await api.get(`/rooms/available?date=${b.date}&timeSlot=${b.timeSlot}`);
      if (res.data.data) setSuggestedRooms(res.data.data);
    } catch(e) {}
  };

  const submitReject = async () => {
    try {
      await api.patch(`/admin/bookings/${rejectModal.bookingId}/reject`, { 
        reason: rejectModal.reason,
        suggestedRoom: rejectModal.suggestedRoom || null 
      });
      setRejectModal({ open: false, bookingId: null, reason: "", suggestedRoom: "" });
      fetchBookings();
    } catch (err) {
      alert("Failed to reject booking.");
    }
  };

  const handleEditClick = (b) => {
    setEditModal({ open: true, bookingId: b.bookingId, date: b.date, timeSlot: b.timeSlot });
  };

  const submitEdit = async () => {
    try {
      await api.patch(`/admin/bookings/${editModal.bookingId}/edit`, { 
        updates: { date: editModal.date, timeSlot: editModal.timeSlot } 
      });
      setEditModal({ open: false, bookingId: null, date: "", timeSlot: "" });
      fetchBookings();
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      alert(`Failed to edit booking: ${msg}`);
    }
  };

  return (
    <SidebarLayout title="Manage Bookings">
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ margin: "0 0 8px", fontSize: "24px" }}>Pending Requests</h1>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <p style={{ margin: 0, color: "rgba(255,255,255,0.5)" }}>
            Review and process facility reservation requests.
          </p>
          <button 
            onClick={() => {
              if (bookings.length === 0) return alert("No records to export.");
              const exportData = bookings.map(b => ({
                "User Name": b.userName || "Unknown",
                "Room": b.roomName,
                "Date": new Date(b.date).toLocaleDateString(),
                "Time": b.timeSlot,
                "Status": b.status
              }));
              const worksheet = utils.json_to_sheet(exportData);
              const workbook = utils.book_new();
              utils.book_append_sheet(workbook, worksheet, "Pending Bookings");
              writeFile(workbook, "AASTMT_Pending_Bookings.xlsx");
            }}
            style={{ 
              background: "linear-gradient(135deg, #10b981, #059669)", color: "#fff", 
              border: "none", padding: "10px 20px", borderRadius: "8px", 
              fontWeight: "600", cursor: "pointer", display: "flex", gap: "8px", alignItems: "center", boxShadow: "0 4px 12px rgba(16,185,129,0.3)" 
            }}
          >
            <span>📊</span> Export to Excel
          </button>
        </div>
      </div>

      <AnimatePresence>
        {rejectModal.open && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.6)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              style={{ background: "#001229", padding: "24px", borderRadius: "16px", border: "1px solid rgba(197, 160, 89, 0.3)", width: "100%", maxWidth: "400px" }}
            >
              <h3 style={{ margin: "0 0 16px", color: "#f87171" }}>Provide Rejection Reason</h3>
              
              <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.6)", marginBottom: "4px" }}>Suggested Alternative Free Room</label>
              <select 
                value={rejectModal.suggestedRoom} 
                onChange={e => setRejectModal({...rejectModal, suggestedRoom: e.target.value})}
                style={{ width: "100%", padding: "8px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", borderRadius: "8px", boxSizing: "border-box", marginBottom: "12px" }}
              >
                <option value="">-- No Suggestion --</option>
                {suggestedRooms.map(r => (
                  <option key={r.roomId} value={r.name}>{r.name} (Capacity: {r.capacity})</option>
                ))}
              </select>

              <textarea 
                value={rejectModal.reason}
                onChange={e => setRejectModal({ ...rejectModal, reason: e.target.value })}
                placeholder="Suggest alternative time or explain rejection..."
                style={{ width: "100%", height: "100px", padding: "12px", boxSizing: "border-box", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", borderRadius: "8px", marginBottom: "16px", resize: "none" }}
              />
              <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
                <button 
                  onClick={() => setRejectModal({ open: false, bookingId: null, reason: "" })}
                  style={{ background: "transparent", color: "rgba(255,255,255,0.6)", border: "none", cursor: "pointer", fontWeight: "600" }}
                >
                  Cancel
                </button>
                <button 
                  onClick={submitReject}
                  style={{ background: "rgba(248, 113, 113, 0.2)", color: "#f87171", border: "1px solid rgba(248, 113, 113, 0.4)", padding: "8px 16px", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}
                >
                  Confirm Rejection
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {editModal.open && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.6)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              style={{ background: "#001229", padding: "24px", borderRadius: "16px", border: "1px solid rgba(197, 160, 89, 0.3)", width: "100%", maxWidth: "400px" }}
            >
              <h3 style={{ margin: "0 0 16px", color: "#63b3ed" }}>Manager Modification</h3>
              <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)", marginBottom: "16px" }}>
                Secretaries will be notified of this modification.
              </p>

              <div style={{ marginBottom: "12px" }}>
                <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.6)", marginBottom: "4px" }}>Date</label>
                <input 
                  type="date" 
                  value={editModal.date}
                  onChange={e => setEditModal({ ...editModal, date: e.target.value })}
                  style={{ width: "100%", padding: "8px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", borderRadius: "8px", boxSizing: "border-box" }}
                />
              </div>

              <div style={{ marginBottom: "24px" }}>
                <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.6)", marginBottom: "4px" }}>Time Slot</label>
                <input 
                  type="text" 
                  value={editModal.timeSlot}
                  onChange={e => setEditModal({ ...editModal, timeSlot: e.target.value })}
                  placeholder="e.g. 08:30 AM - 10:30 AM"
                  style={{ width: "100%", padding: "8px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", borderRadius: "8px", boxSizing: "border-box" }}
                />
              </div>

              <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
                <button 
                  onClick={() => setEditModal({ open: false, bookingId: null, date: "", timeSlot: "" })}
                  style={{ background: "transparent", color: "rgba(255,255,255,0.6)", border: "none", cursor: "pointer", fontWeight: "600" }}
                >
                  Cancel
                </button>
                <button 
                  onClick={submitEdit}
                  style={{ background: "rgba(99, 179, 237, 0.2)", color: "#63b3ed", border: "1px solid rgba(99, 179, 237, 0.4)", padding: "8px 16px", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}
                >
                  Save Changes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {eFormModal.open && (
           <motion.div 
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           exit={{ opacity: 0 }}
           style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.6)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}
         >
           <motion.div 
             initial={{ scale: 0.9, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             exit={{ scale: 0.9, opacity: 0 }}
             style={{ background: "#001229", padding: "24px", borderRadius: "16px", border: "1px solid rgba(197, 160, 89, 0.3)", width: "100%", maxWidth: "400px" }}
           >
             <h3 style={{ margin: "0 0 16px", color: "#C5A059" }}>Multipurpose Technical Needs</h3>
             
             {eFormModal.details ? (
               <div style={{ color: "#fff", fontSize: "14px", lineHeight: "1.6" }}>
                 <p><strong>Name:</strong> {eFormModal.details.eventManagerName || "N/A"}</p>
                 <p><strong>Job Title:</strong> {eFormModal.details.eventManagerJob || "N/A"}</p>
                 <p><strong>Mobile:</strong> {eFormModal.details.eventManagerMobile || "N/A"}</p>
                 <hr style={{ borderColor: "rgba(255,255,255,0.1)", margin: "12px 0" }}/>
                 <p><strong>Wireless Mics:</strong> {eFormModal.details.wirelessMics ? `Yes (${eFormModal.details.micsCount})` : "No"}</p>
                 <p><strong>Laptop Setup:</strong> {eFormModal.details.laptopRequired ? "Required" : "No"}</p>
                 <p><strong>Video Conf:</strong> {eFormModal.details.videoConfRequired ? "Required" : "No"}</p>
               </div>
             ) : (
               <p style={{ color: "rgba(255,255,255,0.5)" }}>No E-Form data provided.</p>
             )}

             <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "24px" }}>
               <button 
                 onClick={() => setEFormModal({ open: false, details: null })}
                 style={{ background: "rgba(255,255,255,0.1)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)", padding: "8px 16px", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}
               >
                 Close
               </button>
             </div>
           </motion.div>
         </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px", color: "rgba(255,255,255,0.4)" }}>
          Loading requests...
        </div>
      ) : (
        <div style={{
          background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "16px", overflow: "hidden", backdropFilter: "blur(10px)"
        }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                <th style={{ padding: "16px", textAlign: "left", fontSize: "14px", color: "rgba(255,255,255,0.6)" }}>User Name</th>
                <th style={{ padding: "16px", textAlign: "left", fontSize: "14px", color: "rgba(255,255,255,0.6)" }}>Room</th>
                <th style={{ padding: "16px", textAlign: "left", fontSize: "14px", color: "rgba(255,255,255,0.6)" }}>Date</th>
                <th style={{ padding: "16px", textAlign: "left", fontSize: "14px", color: "rgba(255,255,255,0.6)" }}>Time</th>
                <th style={{ padding: "16px", textAlign: "right", fontSize: "14px", color: "rgba(255,255,255,0.6)" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.4)" }}>
                      No pending requests.
                    </td>
                  </tr>
                ) : (
                  bookings.map((b, i) => (
                    <motion.tr 
                      key={b.bookingId}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
                    >
                      <td style={{ padding: "16px", fontWeight: "700", color: "#C5A059" }}>{b.userName || "Unknown"}</td>
                      <td style={{ padding: "16px", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px" }}>
                        {b.roomName}
                        {userProfile?.role === "branch_manager" && b.roomType === "multipurpose" && (
                          <span style={{ background: "rgba(245, 158, 11, 0.2)", color: "#f59e0b", padding: "2px 6px", borderRadius: "6px", fontSize: "11px", fontWeight: "700", textTransform: "uppercase" }}>Priority</span>
                        )}
                      </td>
                      <td style={{ padding: "16px" }}>{new Date(b.date).toLocaleDateString()}</td>
                      <td style={{ padding: "16px", fontSize: "13px", color: "rgba(255,255,255,0.8)" }}>{b.timeSlot}</td>
                      <td style={{ padding: "16px", textAlign: "right", display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                        {b.roomType === "multipurpose" && (
                          <button 
                            onClick={() => setEFormModal({ open: true, details: b.eFormDetails })}
                            style={{ background: "rgba(197, 160, 89, 0.1)", color: "#C5A059", border: "1px solid rgba(197, 160, 89, 0.3)", padding: "8px 16px", borderRadius: "8px", fontWeight: "600", cursor: "pointer", transition: "all 0.2s" }}
                          >
                            View Form
                          </button>
                        )}
                        {userProfile?.role === "branch_manager" && (
                          <button 
                            onClick={() => handleEditClick(b)}
                            style={{ background: "rgba(99, 179, 237, 0.1)", color: "#63b3ed", border: "1px solid rgba(99, 179, 237, 0.3)", padding: "8px 16px", borderRadius: "8px", fontWeight: "600", cursor: "pointer", transition: "all 0.2s" }}
                          >
                            Edit
                          </button>
                        )}
                        <button 
                          onClick={() => handleApprove(b.bookingId)}
                          style={{ background: "rgba(52, 211, 153, 0.1)", color: "#34d399", border: "1px solid rgba(52, 211, 153, 0.3)", padding: "8px 16px", borderRadius: "8px", fontWeight: "600", cursor: "pointer", transition: "all 0.2s" }}
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => handleRejectClick(b)}
                          style={{ background: "rgba(248, 113, 113, 0.1)", color: "#f87171", border: "1px solid rgba(248, 113, 113, 0.3)", padding: "8px 16px", borderRadius: "8px", fontWeight: "600", cursor: "pointer", transition: "all 0.2s" }}
                        >
                          Reject
                        </button>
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
