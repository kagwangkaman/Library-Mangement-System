import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { BookOpen, LogOut, X } from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";
import ConfirmModal from "../common/ConfirmModal";

export default function Sidebar({ links, open, onClose }) {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleLogout = () => {
    setConfirmOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* dark backdrop on mobile */}
      {open && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-800 text-slate-200 transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>

        {/* logo */}
        <div className="flex flex-col items-center px-6 pb-6 pt-8 text-center text-white">
          <BookOpen className="h-12 w-12" strokeWidth={1.6} />
          <p className="mt-3 text-xl font-semibold leading-tight">
            Library
            <br />
            Management
            <br />
            System
          </p>
        </div>

        {/* links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pt-4">
          {links.map(({ label, to, Icon, end }) => (
            <NavLink
              key={label}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-4 rounded-lg px-4 py-3 font-medium transition ${
                  isActive
                    ? "bg-slate-600/60 text-white"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* logout */}
        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="flex w-full items-center gap-4 rounded-lg px-4 py-3 font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>

      <ConfirmModal
        open={confirmOpen}
        title="Log out?"
        message="Are you sure you want to log out of your account?"
        confirmText="Log out"
        onConfirm={handleLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}