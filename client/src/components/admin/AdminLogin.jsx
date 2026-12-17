import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';

export default function AdminLogin({ onSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || 'Sign-in failed.');
      }

      onSuccess(payload.token, payload.user);
    } catch (err) {
      setError(
        err.message || 'Unable to verify credentials. Check that the Express server is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ice px-5 py-12">
      <div className="w-full max-w-md rounded-[24px] border border-[#DCE8F3] bg-white p-7 shadow-[0_22px_48px_rgba(11,25,44,0.10)] sm:p-9">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-ocean text-white shadow-sm">
            <Lock className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-navy">AquaCore Admin</h1>
            <p className="text-xs text-slate-500">Sign in to manage purifiers, AMS plans &amp; bookings</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-user" className="text-xs font-semibold text-navy sm:text-sm">
              Admin Username
            </label>
            <input
              id="admin-user"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ADMIN_USER (default: admin)"
              autoComplete="username"
              required
              className="h-11 rounded-[10px] border border-[#C2D7EA] bg-ice px-3.5 text-sm text-navy focus:border-ocean focus:bg-white focus:ring-3 focus:ring-ocean/15 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-pass" className="text-xs font-semibold text-navy sm:text-sm">
              Password
            </label>
            <input
              id="admin-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter ADMIN_PASS"
              autoComplete="current-password"
              required
              className="h-11 rounded-[10px] border border-[#C2D7EA] bg-ice px-3.5 text-sm text-navy focus:border-ocean focus:bg-white focus:ring-3 focus:ring-ocean/15 focus:outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700 sm:text-sm"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-ocean font-display text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ocean-hover disabled:opacity-65"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Verifying...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-[#E6EFF7] pt-4 text-xs text-slate-500">
          <Link to="/" className="inline-flex items-center gap-1.5 font-semibold text-ocean hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </Link>
          <span>Configured in server/.env</span>
        </div>
      </div>
    </div>
  );
}
