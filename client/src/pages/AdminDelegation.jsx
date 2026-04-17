import { useState } from "react";
import { motion } from "framer-motion";
import SidebarLayout from "../components/SidebarLayout";
import api from "../services/api";

export default function AdminDelegation() {
  const [formData, setFormData] = useState({ userId: "", startDate: "", endDate: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/admin/delegate", formData);
      alert("Role Successfully Delegated!");
      setFormData({ userId: "", startDate: "", endDate: "" });
    } catch (err) {
      alert("Failed to assign delegation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidebarLayout title="Admin Delegation">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ maxWidth: "500px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)", padding: "24px", borderRadius: "16px", backdropFilter: "blur(10px)" }}>
        
        <h2 style={{ fontSize: "20px", margin: "0 0 8px", color: "#63b3ed" }}>Assign Alternative Employee</h2>
        <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.6)", marginBottom: "24px" }}>
          Temporarily transfer administrative review clearance to another trusted employee during an emergency or vacation.
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.6)", marginBottom: "8px" }}>Employee User ID</label>
            <input 
              type="text" 
              value={formData.userId}
              onChange={e => setFormData({...formData, userId: e.target.value})}
              required
              style={{ width: "100%", padding: "12px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", boxSizing: "border-box", color: "#fff" }}
            />
          </div>

          <div style={{ display: "flex", gap: "16px", marginBottom: "32px" }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.6)", marginBottom: "8px" }}>Start Date</label>
              <input type="date" required value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} style={{ width: "100%", padding: "12px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", boxSizing: "border-box", color: "#fff" }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.6)", marginBottom: "8px" }}>End Date</label>
              <input type="date" required value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} style={{ width: "100%", padding: "12px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", boxSizing: "border-box", color: "#fff" }} />
            </div>
          </div>

          <button disabled={loading} style={{ width: "100%", background: "#C5A059", border: "none", color: "#001229", padding: "14px", borderRadius: "8px", fontWeight: "700", cursor: "pointer" }}>
            {loading ? "Delegating..." : "Confirm Delegation"}
          </button>
        </form>

      </motion.div>
    </SidebarLayout>
  );
}
