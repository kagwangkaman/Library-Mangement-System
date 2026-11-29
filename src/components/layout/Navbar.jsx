import { useState } from "react";
import { NavLink } from "react-router-dom";
import { LogIn, UserPlus, Menu, X } from "lucide-react";
import Logo from "../common/Logo";
import Button from "../common/Button";

const links = [
  { label: "Home", to: "/home" },
  { label: "About", to: "/about" },
  { label: "Browse Books", to: "/books" },
  { label: "Contact", to: "/contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="relative z-30 bg-slate-800/70 backdrop-blur-sm">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3 sm:px-6 sm:py-4">
        <Logo stacked />

        {/* desktop links */}
        <ul className="hidden items-center gap-10 lg:flex">
          {links.map(({ label, to }) => (
            <li key={label}>
              <NavLink
                to={to}
                end
                className={({ isActive }) =>
                  `border-b-2 pb-2 font-medium transition ${
                    isActive
                      ? "border-white text-white"
                      : "border-transparent text-white/80 hover:text-white"
                  }`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* desktop buttons */}
        <div className="hidden items-center gap-3 lg:flex">
          <Button to="/login" variant="outline">
            <LogIn className="h-4 w-4" /> Login
          </Button>
          <Button to="/register" variant="soft">
            <UserPlus className="h-4 w-4" /> Create Account
          </Button>
        </div>

        {/* mobile toggle */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="rounded-lg p-2 text-white transition hover:bg-white/10 lg:hidden"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* mobile menu */}
      {open && (
        <div className="absolute left-0 top-full w-full bg-slate-800/95 px-4 pb-5 pt-2 shadow-xl backdrop-blur lg:hidden">
          <ul className="flex flex-col">
            {links.map(({ label, to }) => (
              <li key={label}>
                <NavLink
                  to={to}
                  end
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-3 font-medium ${
                      isActive ? "bg-white/10 text-white" : "text-white/80 hover:bg-white/5"
                    }`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button to="/login" variant="outline" className="justify-center" onClick={() => setOpen(false)}>
              <LogIn className="h-4 w-4" /> Login
            </Button>
            <Button to="/register" variant="soft" className="justify-center" onClick={() => setOpen(false)}>
              <UserPlus className="h-4 w-4" /> Sign up
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}