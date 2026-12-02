import { Link } from "react-router-dom";

const variants = {
  primary: "bg-emerald-950 text-white shadow-md shadow-black/15 hover:bg-emerald-900",
  outline: "border border-white/90 text-white hover:bg-white/10",
  soft: "bg-[#f3e7d0] text-emerald-950 hover:bg-[#f8eedc]",
};

const sizes = {
  md: "rounded-lg px-5 py-2.5",
  lg: "rounded-xl px-6 py-3 text-base",
};

export default function Button({ to, variant = "primary", size = "md", className = "", children, ...props }) {
  const styles = `inline-flex items-center gap-2 font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${sizes[size]} ${variants[variant]} ${className}`;

  return to ? (
    <Link to={to} className={styles} {...props}>{children}</Link>
  ) : (
    <button className={styles} {...props}>{children}</button>
  );
}