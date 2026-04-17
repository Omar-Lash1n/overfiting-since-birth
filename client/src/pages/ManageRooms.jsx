import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import SidebarLayout from "../components/SidebarLayout";
import api from "../services/api";
import "./ManageRooms.css";

export default function ManageRooms() {
  const { userProfile } = useAuth();
  
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentRoomId, setCurrentRoomId] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    type: "lecture",
    capacity: "",
    location: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const res = await api.get("/rooms");
      setRooms(res.data.data);
    } catch (err) {
      console.error("Failed to fetch rooms:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (isEditMode) {
        const res = await api.put(`/rooms/${currentRoomId}`, {
          name: formData.name,
          type: formData.type,
          capacity: Number(formData.capacity),
          location: formData.location || "Main Building",
        });
        setRooms(prev => prev.map(r => r.roomId === currentRoomId ? { ...r, ...res.data.data } : r));
      } else {
        const res = await api.post("/rooms", {
          name: formData.name,
          type: formData.type,
          capacity: Number(formData.capacity),
          location: formData.location || "Main Building",
        });
        setRooms(prev => [...prev, res.data.data]);
      }
      closeModal();
    } catch (err) {
      console.error("Failed to save room:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    setCurrentRoomId(null);
    setFormData({ name: "", type: "lecture", capacity: "", location: "" });
  };

  const handleDeleteRoom = async (roomId) => {
    if (!window.confirm("Are you sure you want to delete this room?")) return;
    try {
      await api.delete(`/rooms/${roomId}`);
      setRooms(prev => prev.filter(r => r.roomId !== roomId));
    } catch (err) {
      console.error("Failed to delete room:", err);
    }
  };

  const handleEditRoom = (room) => {
    setIsEditMode(true);
    setCurrentRoomId(room.roomId);
    setFormData({
      name: room.name,
      type: room.type,
      capacity: room.capacity,
      location: room.location || "Main Building"
    });
    setIsModalOpen(true);
  };

  return (
    <SidebarLayout title="Manage Rooms">
      
      <div className="rooms-header">
        <div>
          <h1 style={{ margin: "0 0 8px", fontSize: "24px" }}>Academy Facilities</h1>
          <p style={{ margin: 0, color: "rgba(255,255,255,0.5)" }}>
            View and manage available rooms for booking.
          </p>
        </div>
        
        {/* Only admins can add rooms */}
        {userProfile?.role === "admin" && (
          <button className="rooms-btn" onClick={() => { setFormData({ name: "", type: "lecture", capacity: "", location: "" }); setIsEditMode(false); setIsModalOpen(true); }}>
            + Add New Room
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px", color: "rgba(255,255,255,0.4)" }}>
          Loading rooms...
        </div>
      ) : (
        <div className="rooms-grid">
          <AnimatePresence>
            {rooms.map((room, i) => (
              <motion.div 
                key={room.roomId}
                className="room-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className={`room-type-tag ${room.type}`}>
                  {room.type}
                </div>
                <h3 className="room-name">{room.name}</h3>
                
                <div className="room-detail">
                  <span>👥</span> Capacity: {room.capacity}
                </div>
                
                <div className="room-detail">
                  <span>📍</span> {room.location || "Main Building"}
                </div>
                
                {userProfile?.role === "admin" && (
                  <div style={{ display: "flex", gap: "8px", marginTop: "16px" }}>
                    <button 
                      onClick={() => handleEditRoom(room)}
                      style={{ flex: 1, padding: "8px", background: "rgba(99, 179, 237, 0.1)", color: "#63b3ed", border: "1px solid rgba(99, 179, 237, 0.2)", borderRadius: "8px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}
                    >
                      ✏️ Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteRoom(room.roomId)}
                      style={{ flex: 1, padding: "8px", background: "rgba(248, 113, 113, 0.1)", color: "#f87171", border: "1px solid rgba(248, 113, 113, 0.2)", borderRadius: "8px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* ── Add Room Modal ── */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="modal-content"
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
            >
              <h3>{isEditMode ? "Edit Room" : "Add New Room"}</h3>
              <form onSubmit={handleSaveRoom}>
                <div className="form-group">
                  <label>Room Name</label>
                  <input 
                    required autoFocus placeholder="e.g. Hall A, Lab 402"
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                
                <div style={{ display: "flex", gap: "16px" }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Type</label>
                    <select 
                      value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}
                    >
                      <option value="lecture">Lecture Hall</option>
                      <option value="multipurpose">Multipurpose</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Capacity</label>
                    <input 
                      required type="number" min="1" placeholder="Max attendees"
                      value={formData.capacity} onChange={e => setFormData({...formData, capacity: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Location</label>
                  <input 
                    required placeholder="e.g. Main Building, 3rd Floor"
                    value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})}
                  />
                </div>

                <div className="modal-actions">
                  <button type="button" className="btn-cancel" onClick={closeModal}>
                    Cancel
                  </button>
                  <button type="submit" className="rooms-btn" disabled={isSubmitting}>
                    {isSubmitting ? "Saving..." : "Save Room"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </SidebarLayout>
  );
}
