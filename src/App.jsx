import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "./components/layout/DashboardLayout";
import ProtectedRoute from "./components/common/ProtectedRoute";
import { memberLinks, adminLinks } from "./config/navLink";

const LandingPage = lazy(() => import("./pages/LandingPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("./pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const BrowseBooks = lazy(() => import("./pages/BrowseBooks"));
const MemberDashboard = lazy(() => import("./pages/member/MemberDashboard"));
const MemberBooks = lazy(() => import("./pages/member/MemberBooks"));
const MemberLoans = lazy(() => import("./pages/member/MemberLoans"));
const MemberProfile = lazy(() => import("./pages/member/MemberProfile"));
const BookDetails = lazy(() => import("./pages/member/BookDetails"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminBooks = lazy(() => import("./pages/admin/AdminBooks"));
const AdminMembers = lazy(() => import("./pages/admin/AdminMembers"));
const AdminLoans = lazy(() => import("./pages/admin/AdminLoans"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminProfile = lazy(() => import("./pages/admin/AdminProfile"));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Suspense fallback={null}><LandingPage /></Suspense>} />
      <Route path="/login" element={<Suspense fallback={null}><LoginPage /></Suspense>} />
      <Route path="/register" element={<Suspense fallback={null}><RegisterPage /></Suspense>} />
      <Route path="/forgot-password" element={<Suspense fallback={null}><ForgotPasswordPage /></Suspense>} />
      <Route path="/reset-password" element={<Suspense fallback={null}><ResetPasswordPage /></Suspense>} />
      <Route path="/about" element={<Suspense fallback={null}><AboutPage /></Suspense>} />
      <Route path="/books" element={<Suspense fallback={null}><BrowseBooks /></Suspense>} />
      <Route path="/contact" element={<Suspense fallback={null}><ContactPage /></Suspense>} />

      <Route element={<ProtectedRoute role="member" />}>
        <Route path="/member" element={<DashboardLayout links={memberLinks} />}>
          <Route index element={<MemberDashboard />} />
          <Route path="books" element={<MemberBooks />} />
          <Route path="loans" element={<MemberLoans />} />
          <Route path="fines" element={<Navigate to="/member/loans" replace />} />
          <Route path="profile" element={<MemberProfile />} />
          <Route path="books/:id" element={<BookDetails />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<DashboardLayout links={adminLinks} />}>
          <Route index element={<AdminDashboard />} />
          <Route path="books" element={<AdminBooks />} />
          <Route path="members" element={<AdminMembers />} />
          <Route path="loans" element={<AdminLoans />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="profile" element={<AdminProfile />} />
        </Route>
      </Route>

      <Route path="/unauthorized" element={<h1 className="p-10 text-2xl">Unauthorized</h1>} />
      <Route path="*" element={<h1 className="p-10 text-2xl">Page not found</h1>} />
    </Routes>
  );
}