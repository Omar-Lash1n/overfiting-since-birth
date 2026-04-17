import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SidebarLayout from "../components/SidebarLayout";
import api from "../services/api";

export default function AdminSearch() {
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [roomType, setRoomType] = useState("all");
  const [timeSlots, setTimeSlots] = useState([ "08:30 AM - 10:30 AM", "10:30 AM - 12:30 PM", "12:30 PM - 02:30 PM", "02:30 PM - 04:30 PM" ]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    // dynamically load system timeslots
    const fetchSlots = async () => {
      try {
        const res = await api.get("/settings/timeslots");
        if (res.data && res.data.slots) setTimeSlots(res.data.slots);
      } catch (err) {}
    };
    fetchSlots();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!date || !timeSlot) return alert("Date and TimeSlot are required!");
    setLoading(true);
    try {
      const res = await api.get(`/rooms/available?date=${date}&timeSlot=${timeSlot}`);
      let availableRooms = res.data.data || [];
      if (roomType !== "all") {
        availableRooms = availableRooms.filter(r => r.type === roomType);
      }
      setResults(availableRooms);
      setSearched(true);
    } catch (err) {
      alert("Failed to perform advanced search.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidebarLayout title="Advanced Availability Search">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", padding: "24px", borderRadius: "16px", backdropFilter: "blur(10px)", marginBottom: "32px" }}>
        
        <h2 style={{ fontSize: "20px", margin: "0 0 16px" }}>Filter Operations</h2>
        
        <form onSubmit={handleSearch} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: "16px", alignItems: "end" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.6)", marginBottom: "8px" }}>Date</label>
            <input 
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              required
              style={{ width: "100%", padding: "12px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", boxSizing: "border-box", color: "#fff" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.6)", marginBottom: "8px" }}>Time Slot</label>
            <select 
              value={timeSlot}
              onChange={e => setTimeSlot(e.target.value)}
              required
              style={{ width: "100%", padding: "12px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", boxSizing: "border-box", color: "#fff" }}
            >
              <option value="">-- Select Slot --</option>
              {timeSlots.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.6)", marginBottom: "8px" }}>Room Type</label>
            <select 
              value={roomType}
              onChange={e => setRoomType(e.target.value)}
              style={{ width: "100%", padding: "12px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", boxSizing: "border-box", color: "#fff" }}
            >
              <option value="all">All Types</option>
              <option value="lecture">Lecture Hall</option>
              <option value="multipurpose">Multipurpose Room</option>
            </select>
          </div>
          <button type="submit" disabled={loading} style={{ background: "linear-gradient(135deg, #10b981, #059669)", color: "#fff", border: "none", padding: "12px 24px", borderRadius: "8px", height: "45px", fontWeight: "700", cursor: "pointer" }}>
            {loading ? "Searching..." : "Search"}
          </button>
        </form>
      </motion.div>

      {searched && (
        <h3 style={{ marginBottom: "16px", color: "rgba(255,255,255,0.7)" }}>Results Map ({results.length} blocks found)</h3>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "20px" }}>
        <AnimatePresence>
          {results.map(room => (
            <motion.div 
              key={room.roomId}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(197, 160, 89, 0.2)", padding: "16px", borderRadius: "12px", borderTop: `4px solid ${room.type === 'multipurpose' ? '#34d399' : '#63b3ed'}` }}
            >
              <h4 style={{ margin: "0 0 8px", color: "#C5A059" }}>{room.name}</h4>
              <p style={{ margin: "0 0 4px", fontSize: "12px", color: "rgba(255,255,255,0.6)" }}>Type: {room.type.toUpperCase()}</p>
              <p style={{ margin: 0, fontSize: "12px", color: "rgba(255,255,255,0.6)" }}>Capacity: {room.capacity}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </SidebarLayout>
  );
}
