import { useState } from "react";

export default function AuthBar({
  user,
  quota,
  apiBase,
  onAuthSuccess,
  onLogout,
  onError,
}) {
  const [openForm, setOpenForm] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    onError("");
    setSubmitting(true);
    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const res = await fetch(`${apiBase}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Authentication failed.");
      }
      onAuthSuccess(data.token, data.user);
      setUsername("");
      setPassword("");
      setOpenForm(false);
    } catch (err) {
      onError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-800">
            {user ? `Signed in as ${user.username}` : "Guest Mode"}
          </span>
          {user?.role === "admin" && (
            <span className="rounded bg-purple-100 px-2 py-0.5 font-bold text-purple-700">
              ADMIN
            </span>
          )}
          <span className="rounded-full bg-blue-100 px-2.5 py-0.5 font-medium text-blue-800">
            Today: {quota.used}/{quota.limit} clips
          </span>
        </div>

        {user ? (
          <button
            type="button"
            onClick={onLogout}
            className="font-semibold text-red-600 hover:underline cursor-pointer"
          >
            Sign Out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setOpenForm((prev) => !prev)}
            className="font-semibold text-blue-600 hover:underline cursor-pointer"
          >
            {openForm ? "Close" : "Sign In / Register"}
          </button>
        )}
      </div>

      {!user && openForm && (
        <form onSubmit={handleSubmit} className="mt-3 pt-3 border-t border-slate-200 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              required
              minLength={3}
              placeholder="Username (letters/numbers)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password (min 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsRegister((prev) => !prev)}
              className="text-xs text-slate-600 hover:underline cursor-pointer"
            >
              {isRegister ? "Already have an account? Sign In" : "Need an account? Register"}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              {submitting ? "Please wait..." : isRegister ? "Create Account" : "Sign In"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
