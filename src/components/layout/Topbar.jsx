import { Search, Bell, ChevronDown, Menu, User } from "lucide-react";

export default function Topbar({ user, onMenuClick }) {
  return (
    <header className="flex items-center gap-3 px-4 py-4 sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open menu"
        className="rounded-lg p-2 text-slate-700 hover:bg-slate-200 lg:hidden"
      >
        <Menu className="h-6 w-6" />
      </button>

      <div className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
        <input
          type="search"
          placeholder="Search books..."
          className="w-full rounded-xl bg-slate-200/70 py-3 pl-12 pr-4 text-slate-800 outline-none placeholder:text-slate-500 focus:bg-white focus:ring-2 focus:ring-slate-300"
        />
      </div>

      <div className="ml-auto flex items-center gap-4">
        <button type="button" aria-label="Notifications" className="relative rounded-lg p-2 text-slate-700 hover:bg-slate-200">
          <Bell className="h-6 w-6" />
          {user.notifications > 0 && (
            <span className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
              {user.notifications}
            </span>
          )}
        </button>

        <button type="button" className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-200">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-300 text-slate-600">
            <User className="h-6 w-6" />
          </span>
          <span className="hidden font-medium text-slate-900 sm:block">{user.name}</span>
          <ChevronDown className="hidden h-4 w-4 sm:block" />
        </button>
      </div>
    </header>
  );
}