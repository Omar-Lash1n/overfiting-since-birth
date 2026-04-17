import React, { useState, useEffect } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import { motion } from "framer-motion";
import SidebarLayout from "../components/SidebarLayout";
import api from "../services/api";

import "react-big-calendar/lib/css/react-big-calendar.css";
import "./CalendarView.css";

// Setup moment localizer for the calendar
const localizer = momentLocalizer(moment);

export default function CalendarView() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await api.get("/bookings/all");
        const allBookings = res.data.data || [];
        
        // Filter out only confirmed bookings and map them to calendar events payload
        const confirmedBookings = allBookings
          .filter(b => b.status === "confirmed")
          .map(b => {
             // Basic timeSlot parser assuming format "HH:MM AM/PM - HH:MM AM/PM"
             // In a perfect system we would store start/end epochs, but we can reconstruct it from the Date string and timeSlot strings.
             let startDate = new Date(b.date);
             let endDate = new Date(b.date);
             let [startStr, endStr] = b.timeSlot.split(" - ");

             const parseTime = (dateObj, timeStr) => {
               if (!timeStr) return dateObj;
               const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
               if (match) {
                 let hours = parseInt(match[1]);
                 const mins = parseInt(match[2]);
                 const period = match[3].toUpperCase();
                 if (period === "PM" && hours !== 12) hours += 12;
                 if (period === "AM" && hours === 12) hours = 0;
                 dateObj.setHours(hours, mins, 0, 0);
               }
               return dateObj;
             };

             if (startStr && endStr) {
               parseTime(startDate, startStr);
               parseTime(endDate, endStr);
             } else {
               // Fallback if parsing fails
               startDate.setHours(9, 0, 0, 0);
               endDate.setHours(11, 0, 0, 0);
             }

              return {
               id: b.bookingId,
               title: `[${b.roomName}] ${b.purpose || "Reserved"}`,
               start: startDate,
               end: endDate,
               roomType: b.roomType || "lecture", // Fallback to lecture
               userName: b.userName,
               isStatic: b.isStatic,
               status: b.status
             };
          });
        
        setEvents(confirmedBookings);
      } catch (err) {
        console.error("Failed to load events:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const eventStyleGetter = (event) => {
    let backgroundColor = "#007bff"; 
    let borderColor = "#007bff";

    if (event.isStatic) {
      backgroundColor = "#28a745"; 
      borderColor = "#28a745";
    } else if (event.status === "exception") {
      backgroundColor = "#ffc107";
      borderColor = "#ffc107";
    }

    return {
      style: {
        backgroundColor,
        border: `1px solid ${borderColor}`,
        color: "#fff",
        borderRadius: "6px"
      }
    };
  };

  return (
    <SidebarLayout title="Interactive Calendar">
      <div className="calendar-page-container">
        <div style={{ marginBottom: "24px" }}>
          <h1 style={{ margin: "0 0 8px", fontSize: "24px" }}>Facility Live Schedule</h1>
          <p style={{ margin: 0, color: "rgba(255,255,255,0.5)" }}>
            A fully synchronized view of all confirmed bookings across the campus.
          </p>
          <div style={{ display: "flex", gap: "16px", marginTop: "16px" }}>
            <span style={{ fontSize: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
              <div style={{ width: "12px", height: "12px", background: "#007bff", borderRadius: "3px" }}></div>
              Regular Events (Blue)
            </span>
            <span style={{ fontSize: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
              <div style={{ width: "12px", height: "12px", background: "#28a745", borderRadius: "3px" }}></div>
              Static 16-Week Blocks (Green)
            </span>
            <span style={{ fontSize: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
              <div style={{ width: "12px", height: "12px", background: "#ffc107", borderRadius: "3px" }}></div>
              Exceptions (Yellow)
            </span>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "60px", color: "rgba(255,255,255,0.4)" }}>
            Synchronizing Schedule...
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Calendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              style={{ height: 700 }}
              eventPropGetter={eventStyleGetter}
              defaultView="work_week"
              views={["month", "work_week", "day", "agenda"]}
              popup
              onSelectEvent={(event) => alert(`Event: ${event.title}\nRoom Type: ${event.roomType}\nTime: ${event.start.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - ${event.end.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}\nReseved By: ${event.userName}`)}
            />
          </motion.div>
        )}
      </div>
    </SidebarLayout>
  );
}
