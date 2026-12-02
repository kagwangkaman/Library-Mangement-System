import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Lock } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import InputField from "../components/auth/InputField";
import { authAPI } from "../api";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!token) {
      setError("This reset link is missing its token. Request a new link.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await authAPI.resetPassword(token, password);
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Could not reset your password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      heading="Choose a New Password"
      text="Set a new password to safely return to your library account."
    >
      <div className="text-center">
        <Lock className="mx-auto h-14 w-14 text-slate-800" strokeWidth={1.6} />
        <h2 className="mt-3 text-3xl font-extrabold text-slate-900">Reset password</h2>
        <p className="mt-2 text-slate-700">Use at least 8 characters for your new password.</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <InputField
          Icon={Lock}
          type="password"
          name="password"
          placeholder="New password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          minLength={8}
          required
        />
        <InputField
          Icon={Lock}
          type="password"
          name="confirmPassword"
          placeholder="Confirm new password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          autoComplete="new-password"
          minLength={8}
          required
        />
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{message}</p>}
        <button
          type="submit"
          disabled={loading || !!message}
          className="w-full rounded-xl bg-slate-800 py-3.5 text-lg font-semibold text-white shadow-md transition hover:bg-slate-900 disabled:opacity-60"
        >
          {loading ? "Updating password…" : "Update password"}
        </button>
      </form>

      <Link to="/login" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Back to login
      </Link>
    </AuthLayout>
  );
}
