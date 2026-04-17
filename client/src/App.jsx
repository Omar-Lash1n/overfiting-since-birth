import { Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Register from "./pages/Register";
import Login from "./pages/Login";
import AdminUsers from "./pages/AdminUsers";
import AdminAnalytics from "./pages/AdminAnalytics";
import ManageBookings from "./pages/ManageBookings";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import ManageRooms from "./pages/ManageRooms";
import MyBookings from "./pages/MyBookings";
import BookRoom from "./pages/BookRoom";
import CalendarView from "./pages/CalendarView";
import AdminDelegation from "./pages/AdminDelegation";
import SystemSettings from "./pages/SystemSettings";
import AdminSearch from "./pages/AdminSearch";
import DailyReport from "./pages/DailyReport";

/* ── App Router ────────────────────────────────────────────────── */
export default function App() {
  return (
    <Routes>
      {/* ── Public Routes ── */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      {/* ── Protected Routes (Approved Employees/Secretaries/Admins) ── */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/calendar" element={<CalendarView />} />
        <Route path="/rooms" element={<ManageRooms />} />
        <Route path="/bookings" element={<MyBookings />} />
        <Route path="/bookings/new" element={<BookRoom />} />
      </Route>

      {/* ── Admin-Only Routes ── */}
      <Route element={<ProtectedRoute requiredRole="admin" />}>
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/bookings" element={<ManageBookings />} />
        <Route path="/admin/analytics" element={<AdminAnalytics />} />
        <Route path="/admin/delegation" element={<AdminDelegation />} />
        <Route path="/admin/settings" element={<SystemSettings />} />
        <Route path="/admin/search" element={<AdminSearch />} />
        <Route path="/admin/daily-report" element={<DailyReport />} />
      </Route>

      {/* ── Default Redirect ── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
