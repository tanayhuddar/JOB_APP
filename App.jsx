import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar             from "./components/Navbar";
import ProtectedRoute     from "./components/ProtectedRoute";
import LoginPage          from "./pages/LoginPage";
import SignupPage         from "./pages/SignupPage";
import JobsPage           from "./pages/JobsPage";
import AdminDashboard     from "./pages/AdminDashboard";
import MyApplicationsPage from "./pages/MyApplicationsPage";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/login"  element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Protected — any logged-in user */}
        <Route path="/jobs" element={
          <ProtectedRoute><JobsPage /></ProtectedRoute>
        } />

        <Route path="/my-applications" element={
          <ProtectedRoute><MyApplicationsPage /></ProtectedRoute>
        } />

        {/* Protected — admin only */}
        <Route path="/admin" element={
          <ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>
        } />

        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/jobs" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
