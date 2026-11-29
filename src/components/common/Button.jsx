import { Link } from "react-router-dom";

const variants = {
  primary: "bg-[#6f7fb0] text-white shadow-lg shadow-black/20 hover:bg-[#7f8fc0]",
  outline: "border border-white/90 text-white hover:bg-white/10",
  soft: "bg-indigo-300/80 text-slate-900 hover:bg-indigo-200",
};

const sizes = {
  md: "rounded-xl px-5 py-2.5",
  lg: "rounded-2xl px-7 py-3.5 text-lg",
};

export default function Button({ to, variant = "primary", size = "md", className = "", children, ...props }) {
  const styles = `inline-flex items-center gap-2 font-semibold transition ${sizes[size]} ${variants[variant]} ${className}`;

  return to ? (
    <Link to={to} className={styles} {...props}>{children}</Link>
  ) : (
    <button className={styles} {...props}>{children}</button>
  );
}