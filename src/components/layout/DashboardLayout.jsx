import { Suspense, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { useAuthStore } from "../../store/useAuthStore";
import PageSkeleton from "../common/PageSkeleton";

export default function DashboardLayout({ links }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = useAuthStore((s) => s.user);

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800">
      <Sidebar links={links} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-64">
        <Topbar
          onMenuClick={() => setSidebarOpen(true)}
          searchPath={user.role === "admin" ? "/admin/books" : "/member/books"}
          profilePath={user?.role === "admin" ? "/admin/profile" : "/member/profile"}
        />
        <main className="px-4 pb-10 sm:px-6">
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}