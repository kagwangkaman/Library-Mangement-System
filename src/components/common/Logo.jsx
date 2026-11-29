import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";

export default function Logo({ stacked = false }) {
  return (
    <Link to="/home" className="flex items-center gap-3 text-white">
      <BookOpen className="h-9 w-9" strokeWidth={1.8} />
      <span className="border-l border-white/30 pl-3 font-semibold leading-tight">
        {stacked ? (
          <>Library Management<br />System</>
        ) : (
          "Library Management System"
        )}
      </span>
    </Link>
  );
}