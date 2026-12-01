import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, User, Mail, Lock, ArrowRight, Home } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import InputField from "../components/auth/InputField";
import { useAuthStore } from "../store/useAuthStore";

export default function RegisterPage() {
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email || !form.password || !form.confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      // TEMPORARY: saves in the browser. Later replace with:
      // await api.post("/auth/register", { name: form.name, email: form.email, password: form.password });
      const result = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      if (!result.ok) {
        setError(result.message);
        return;
      }
      navigate("/login");
    } catch {
      setError("Could not create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout heading="Join Us!" text="Create an account to borrow books and keep track of your loans.">
      <div className="text-center">
        <UserPlus className="mx-auto h-16 w-16 text-slate-800" strokeWidth={1.6} />
        <h2 className="mt-3 text-4xl font-extrabold text-slate-900">Create Account</h2>
        <p className="mt-2 text-slate-700">Fill in your details to get started.</p>
      </div>

      <form
        onSubmit={handleSubmit}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          const form = e.currentTarget;
          const inputs = Array.from(form.querySelectorAll("input, select, textarea"));
          const currentIndex = inputs.indexOf(document.activeElement);
          if (currentIndex === -1) return;
          e.preventDefault();
          if (currentIndex === inputs.length - 1) {
            handleSubmit(e);
          } else {
            inputs[currentIndex + 1].focus();
          }
        }}
        className="mt-8 space-y-4"
      >
        <InputField Icon={User} name="name" placeholder="Full Name" value={form.name} onChange={handleChange} autoComplete="name"/>
        <InputField Icon={Mail} type="email" name="email" placeholder="Email Address" value={form.email} onChange={handleChange} autoComplete="email"/>
        <InputField Icon={Lock} type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} autoComplete="new-password"/>
        <InputField Icon={Lock} type="password" name="confirmPassword" placeholder="Confirm Password" value={form.confirmPassword} onChange={handleChange} autoComplete="new-password"/>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-800 py-3.5 text-lg font-semibold text-white shadow-md transition hover:bg-slate-900 disabled:opacity-60">
          {loading ? "Creating account..." : "Create Account"} <ArrowRight className="h-5 w-5" />
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-700">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-slate-900 underline">
          Login
        </Link>
      </p>

      <div className="my-5 flex items-center gap-4 text-sm text-slate-600">
        <span className="h-px flex-1 bg-slate-300" />
        or
        <span className="h-px flex-1 bg-slate-300" />
      </div>

      <Link
        to="/home"
        className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
      >
        <Home className="h-5 w-5" /> Back to Home
      </Link>
    </AuthLayout>
  );
}