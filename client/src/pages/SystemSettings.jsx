import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SidebarLayout from "../components/SidebarLayout";
import api from "../services/api";

export default function SystemSettings() {
  const [slots, setSlots] = useState([]);
  const [newSlot, setNewSlot] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSlots = async () => {
      try {
        const res = await api.get("/settings/timeslots");
        if (res.data && res.data.slots) setSlots(res.data.slots);
      } catch (err) {
        console.error("No slots setup yet.");
      }
    };
    fetchSlots();
  }, []);

  const handleAddSlot = () => {
    if (newSlot) {
      setSlots([...slots, newSlot]);
      setNewSlot("");
    }
  };

  const handleRemoveSlot = (index) => {
    setSlots(slots.filter((_, i) => i !== index));
  };

  const saveSettings = async () => {
    setLoading(true);
    try {
      await api.post("/settings/timeslots", { slots });
      alert("System Settings saved successfully! Ramadan/Custom timings updated.");
    } catch (err) {
      alert("Failed to save settings.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidebarLayout title="System Settings">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", padding: "24px", borderRadius: "16px", backdropFilter: "blur(10px)", maxWidth: "600px" }}>
        
        <h2 style={{ fontSize: "20px", margin: "0 0 16px" }}>Global Time Slots</h2>
        <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "14px", marginBottom: "24px" }}>
          Configure standard timings (e.g. 2 hours) or Ramadan schedules (1h 15m). This directly overrides the employee booking form globally.
        </p>

        <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
          <input 
            type="text" 
            placeholder="e.g. 09:00 AM - 10:15 AM (Ramadan)" 
            value={newSlot}
            onChange={e => setNewSlot(e.target.value)}
            style={{ flex: 1, padding: "12px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff" }}
          />
          <button 
            onClick={handleAddSlot}
            style={{ background: "#C5A059", border: "none", color: "#001229", fontWeight: "700", padding: "0 24px", borderRadius: "8px", cursor: "pointer" }}
          >
            Add
          </button>
        </div>

        <ul style={{ listStyle: "none", padding: 0, margin: "0 0 24px" }}>
          <AnimatePresence>
            {slots.map((s, i) => (
              <motion.li 
                key={i} 
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                style={{ background: "rgba(255,255,255,0.02)", padding: "12px 16px", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "8px", marginBottom: "8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}
              >
                <span>{s}</span>
                <span onClick={() => handleRemoveSlot(i)} style={{ color: "#f87171", cursor: "pointer", fontSize: "12px", fontWeight: "700" }}>Remove</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        <button 
          onClick={saveSettings} 
          disabled={loading}
          style={{ width: "100%", background: "linear-gradient(135deg, #10b981, #059669)", color: "#fff", border: "none", padding: "14px", borderRadius: "8px", fontWeight: "700", cursor: "pointer" }}
        >
          {loading ? "Saving..." : "Deploy Settings"}
        </button>

      </motion.div>
    </SidebarLayout>
  );
}
