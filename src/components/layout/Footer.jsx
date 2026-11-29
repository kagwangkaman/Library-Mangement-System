import { BookOpen, Mail } from "lucide-react";

function FacebookIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.79-4.67 4.53-4.67 1.31 0 2.69.23 2.69.23v2.95h-1.51c-1.49 0-1.96.93-1.96 1.88V12h3.33l-.53 3.47h-2.8v8.38A12 12 0 0 0 24 12z" />
    </svg>
  );
}

function YoutubeIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-2 py-1">
        <div className="flex items-center gap-4">
          <BookOpen className="h-7 w-7 text-white" />
          <span>Library Management System</span>
          <span className="hidden h-5 w-px bg-slate-600 sm:block" />
          <span className="hidden sm:block">Knowledge Today, A Brighter Tomorrow</span>
        </div>
        <div className="flex items-center gap-5 text-white">
          <a href="#" aria-label="Facebook" className="hover:text-indigo-300">
            <FacebookIcon className="h-6 w-6" />
          </a>
          <a href="#" aria-label="YouTube" className="hover:text-indigo-300">
            <YoutubeIcon className="h-6 w-6" />
          </a>
          <a href="#" aria-label="Email" className="hover:text-indigo-300">
            <Mail className="h-6 w-6" />
          </a>
        </div>
      </div>
    </footer>
  );
}