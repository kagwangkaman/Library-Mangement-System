import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import InputField from "../components/auth/InputField";
import { authAPI } from "../api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setError("An internet connection is required to reset your password. Connect and try again.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await authAPI.forgotPassword(email.trim());
      setMessage(data.message);
    } catch (err) {
      const isConnectionError = !err.response && ["ERR_NETWORK", "ECONNABORTED"].includes(err.code);
      setError(
        err.response?.data?.message ||
          (isConnectionError
            ? "Could not connect to the server. Check your internet connection and try again."
            : "Could not request a reset email. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      heading="Reset Your Password"
      text="We’ll send a secure link to the email address on your library account."
    >
      <div className="text-center">
        <Mail className="mx-auto h-14 w-14 text-slate-800" strokeWidth={1.6} />
        <h2 className="mt-3 text-3xl font-extrabold text-slate-900">Forgot password?</h2>
        <p className="mt-2 text-slate-700">Enter your account email to request a reset link.</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <InputField
          Icon={Mail}
          type="email"
          name="email"
          placeholder="Email Address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          required
        />
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{message}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-slate-800 py-3.5 text-lg font-semibold text-white shadow-md transition hover:bg-slate-900 disabled:opacity-60"
        >
          {loading ? "Sending request…" : "Send reset link"}
        </button>
      </form>

      <Link to="/login" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Back to login
      </Link>
    </AuthLayout>
  );
}
