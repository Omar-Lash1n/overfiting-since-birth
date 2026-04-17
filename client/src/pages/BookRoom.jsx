import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import SidebarLayout from "../components/SidebarLayout";
import api from "../services/api";
import "./BookRoom.css";

// Time Slots dynamically loaded
import "./BookRoom.css";

export default function BookRoom() {
  const { userProfile } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [busySlots, setBusySlots] = useState([]);
  
  const [formData, setFormData] = useState({
    roomId: "",
    date: "",
    timeSlot: "",
    purpose: ""
  });
  
  const [eForm, setEForm] = useState({
    eventManagerName: "",
    eventManagerJob: "",
    eventManagerMobile: "",
    wirelessMics: false,
    micsCount: 0,
    laptopRequired: false,
    videoConfRequired: false
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [isCustomRange, setIsCustomRange] = useState(false);
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const formatCustomTime = (h24) => {
    const [h, m] = h24.split(":");
    let hours = parseInt(h);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours < 10 ? '0'+hours : hours}:${m} ${ampm}`;
  };

  useEffect(() => {
    if (isCustomRange && customStart && customEnd) {
      setFormData(prev => ({ ...prev, timeSlot: `${formatCustomTime(customStart)} - ${formatCustomTime(customEnd)}` }));
    } else if (isCustomRange) {
      setFormData(prev => ({ ...prev, timeSlot: "" }));
    }
  }, [isCustomRange, customStart, customEnd]);

  const calculateMinDate = () => {
    const d = new Date();
    if (userProfile?.role === "secretary") {
      d.setHours(d.getHours() + 48);
    } else if (userProfile?.role === "employee") {
      d.setHours(d.getHours() + 24);
    } 
    return d.toISOString().split("T")[0];
  };
  const minDateStr = calculateMinDate();

  useEffect(() => {
    if (formData.roomId && formData.date) {
      api.get(`/bookings/busy-slots?roomId=${formData.roomId}&date=${formData.date}`)
        .then(res => {
           setBusySlots(res.data.busySlots || []);
        });
    } else {
      setBusySlots([]);
    }
  }, [formData.roomId, formData.date]);

  useEffect(() => {
    // Fetch rooms to populate the dropdown
    const fetchRooms = async () => {
      try {
        const setRes = await api.get("/settings/timeslots");
        if (setRes.data.slots && setRes.data.slots.length > 0) {
           setTimeSlots(setRes.data.slots);
        }

        const res = await api.get("/rooms");
        if (userProfile?.role === "secretary") {
          setRooms(res.data.data.filter(r => r.type === "multipurpose"));
        } else {
          setRooms(res.data.data);
        }
      } catch (err) {
        console.error("Failed to load rooms:", err);
      }
    };
    fetchRooms();
  }, []);

  const handleCheckAvailability = async () => {
    if (!formData.date || !formData.timeSlot) {
      setErrorMsg("Please select a date and time slot first to check availability.");
      setSuccessMsg("");
      return;
    }
    setCheckingAvailability(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await api.get(`/rooms/available?date=${formData.date}&timeSlot=${formData.timeSlot}`);
      setRooms(res.data.data);
      setFormData(prev => ({ ...prev, roomId: "" })); // Reset selection
      setSuccessMsg(`Found ${res.data.data.length} available rooms.`);
    } catch (err) {
      setErrorMsg("Failed to check availability.");
    } finally {
      setCheckingAvailability(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");

    if (!formData.roomId || !formData.date || !formData.timeSlot) {
      setErrorMsg("Please fill out all required fields.");
      setIsSubmitting(false);
      return;
    }

    try {
      const selectedObj = rooms.find(r => r.roomId === formData.roomId);
      const isMulti = selectedObj?.type === "multipurpose";
      const payload = { ...formData };
      if (isMulti) {
        payload.eFormDetails = eForm;
      }
      
      const res = await api.post("/bookings", payload);
      setSuccessMsg(res.data.message);
      // Reset form
      setFormData({ roomId: "", date: "", timeSlot: "", purpose: "" });
      setEForm({ eventManagerName: "", eventManagerJob: "", eventManagerMobile: "", wirelessMics: false, micsCount: 0, laptopRequired: false, videoConfRequired: false });
      // Re-fetch all rooms
      const refresh = await api.get("/rooms");
      if (userProfile?.role === "secretary") {
        setRooms(refresh.data.data.filter(r => r.type === "multipurpose"));
      } else {
        setRooms(refresh.data.data);
      }
    } catch (err) {
      // Axios stores raw response from backend zero-conflict algorithm in response.data.message
      const message = err.response?.data?.message || err.message || "Failed to submit booking.";
      setErrorMsg(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const canViewAvailable = userProfile?.role === "admin" || userProfile?.role === "branch_manager" || userProfile?.canViewAvailable;
  const selectedRoomObj = rooms.find(r => r.roomId === formData.roomId);
  const isMultipurpose = selectedRoomObj?.type === "multipurpose";

  return (
    <SidebarLayout title="New Booking">
      <motion.div 
        className="book-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 style={{ margin: "0 0 8px", fontSize: "24px" }}>Request Facility</h2>
        <p style={{ margin: "0 0 32px", color: "rgba(255,255,255,0.5)", fontSize: "14px" }}>
          Reserve a lecture hall or multipurpose room. Select your desired time slot below.
        </p>

        <form className="book-form" onSubmit={handleSubmit}>
          
          <div className="book-form-group">
            <label>Select Workspace *</label>
            <select 
              className="book-input" 
              value={formData.roomId} 
              onChange={e => setFormData({ ...formData, roomId: e.target.value })}
              required
            >
              <option value="" disabled>-- Choose a Room --</option>
              {rooms.map(room => (
                <option key={room.roomId} value={room.roomId}>
                  {room.name} (Capacity: {room.capacity})
                </option>
              ))}
            </select>
          </div>

          <div className="book-form-group">
            <label>Date *</label>
            <input 
              type="date" 
              className="book-input" 
              min={minDateStr}
              value={formData.date}
              onChange={e => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <div className="book-form-group">
            <label>Time Slot *</label>
            <div style={{marginBottom: "12px"}}>
              <label style={{ fontSize: "14px", display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", color: "rgba(255,255,255,0.8)" }}>
                <input 
                  type="checkbox" 
                  checked={isCustomRange} 
                  onChange={e => {
                    setIsCustomRange(e.target.checked);
                    setFormData(prev => ({...prev, timeSlot: ""}));
                  }} 
                  style={{ width: "16px", height: "16px", cursor: "pointer" }}
                /> Use Custom Range
              </label>
            </div>
            
            {isCustomRange ? (
              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <input type="time" className="book-input" value={customStart} onChange={e => setCustomStart(e.target.value)} required />
                <span style={{ color: "rgba(255,255,255,0.6)" }}>to</span>
                <input type="time" className="book-input" value={customEnd} onChange={e => setCustomEnd(e.target.value)} required />
              </div>
            ) : (
              <div className="timeslot-grid">
                {timeSlots.filter(s => !busySlots.includes(s)).length === 0 && formData.date && formData.roomId ? (
                   <span style={{ fontSize: "13px", color: "rgba(248,113,113,0.8)" }}>All slots are solidly booked today.</span>
                ) : (
                  timeSlots.filter(s => !busySlots.includes(s)).map(slot => (
                    <div 
                      key={slot}
                      className={`timeslot-chip ${formData.timeSlot === slot ? "selected" : ""}`}
                      onClick={() => setFormData({ ...formData, timeSlot: slot })}
                    >
                      {slot}
                    </div>
                  ))
                )}
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px" }}>
              {!formData.timeSlot ? (
                <span style={{fontSize: "12px", color: "rgba(255,255,255,0.4)"}}>Please click a time slot.</span>
              ) : <span></span>}
              
              {canViewAvailable && (
                <button 
                  type="button"
                  onClick={handleCheckAvailability}
                  disabled={checkingAvailability}
                  style={{ 
                    background: "rgba(197, 160, 89, 0.15)", color: "#C5A059", border: "1px solid rgba(197, 160, 89, 0.4)", 
                    padding: "6px 12px", borderRadius: "100px", fontSize: "12px", fontWeight: "700", cursor: "pointer", transition: "all 0.2s" 
                  }}
                >
                  {checkingAvailability ? "Scanning..." : "Check Availability"}
                </button>
              )}
            </div>
          </div>

          <div className="book-form-group">
            <label>Purpose / Event Name (Optional)</label>
            <input 
              type="text" 
              className="book-input" 
              placeholder="e.g. CS101 Revision Session"
              value={formData.purpose}
              onChange={e => setFormData({ ...formData, purpose: e.target.value })}
            />
          </div>

          <AnimatePresence>
            {isMultipurpose && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: "auto" }} 
                exit={{ opacity: 0, height: 0 }}
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", padding: "16px", borderRadius: "12px", marginBottom: "24px", overflow: "hidden" }}
              >
                <h3 style={{ margin: "0 0 12px", fontSize: "16px", color: "#63b3ed", borderBottom: "1px solid rgba(99, 179, 237, 0.2)", paddingBottom: "8px" }}>Extra E-Form Requirements</h3>
                
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.6)", marginBottom: "4px" }}>Event Manager Name *</label>
                    <input type="text" className="book-input" value={eForm.eventManagerName} onChange={e => setEForm({...eForm, eventManagerName: e.target.value})} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.6)", marginBottom: "4px" }}>Job Title *</label>
                    <input type="text" className="book-input" value={eForm.eventManagerJob} onChange={e => setEForm({...eForm, eventManagerJob: e.target.value})} />
                  </div>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.6)", marginBottom: "4px" }}>Mobile Number *</label>
                  <input type="text" className="book-input" value={eForm.eventManagerMobile} onChange={e => setEForm({...eForm, eventManagerMobile: e.target.value})} />
                </div>

                <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", alignItems: "center" }}>
                  <label style={{ fontSize: "13px", display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", color: "rgba(255,255,255,0.8)" }}>
                    <input type="checkbox" checked={eForm.wirelessMics} onChange={e => setEForm({...eForm, wirelessMics: e.target.checked})} /> Wireless Mics
                  </label>

                  {eForm.wirelessMics && (
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <label style={{ fontSize: "12px", color: "rgba(255,255,255,0.8)" }}>Count:</label>
                      <input type="number" min="1" max="10" className="book-input" style={{ width: "60px", padding: "4px" }} value={eForm.micsCount} onChange={e => setEForm({...eForm, micsCount: parseInt(e.target.value) || 0})} />
                    </div>
                  )}
                  
                  <label style={{ fontSize: "13px", display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", color: "rgba(255,255,255,0.8)" }}>
                    <input type="checkbox" checked={eForm.laptopRequired} onChange={e => setEForm({...eForm, laptopRequired: e.target.checked})} /> Laptop Setup
                  </label>

                  <label style={{ fontSize: "13px", display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", color: "rgba(255,255,255,0.8)" }}>
                    <input type="checkbox" checked={eForm.videoConfRequired} onChange={e => setEForm({...eForm, videoConfRequired: e.target.checked})} /> Video Conferencia
                  </label>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {errorMsg && (
              <motion.div className="conflict-msg" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                <strong>❌ Error:</strong> {errorMsg}
              </motion.div>
            )}
            {successMsg && (
              <motion.div className="success-msg" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                <strong>✅ Success:</strong> {successMsg}
              </motion.div>
            )}
          </AnimatePresence>

          <button type="submit" className="submit-btn" disabled={isSubmitting}>
            {isSubmitting ? "Validating & Submitting..." : "Confirm Booking"}
          </button>
        </form>
      </motion.div>
    </SidebarLayout>
  );
}
