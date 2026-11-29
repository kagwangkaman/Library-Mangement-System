import { Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardLayout from "./components/layout/DashboardLayout";
import MemberDashboard from "./pages/member/MemberDashboard";
import { memberLinks } from "./config/navLink";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/home" element={<LandingPage />} />

      <Route path="/member" element={<DashboardLayout links={memberLinks} />}>
        <Route index element={<MemberDashboard />} />
      </Route>

      <Route path="*" element={<h1 className="p-10 text-2xl">Page not found</h1>} />
    </Routes>
  );
}