
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  ShieldCheck,
} from 'lucide-react';

import { CONFIG } from '../config.js';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();

  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim() || !password) {
      setError(
        'Enter your registered email or 10-digit mobile number and password.'
      );
      return;
    }

    setLoading(true);

    try {
      // Authenticate with the backend.
      const user = await login(identifier.trim(), password);

      showToast(`Welcome back, ${user.name}!`, 'success');

      // Open the dashboard belonging to this authenticated account.
      const dashboardByRole = {
        parent: '/parent-dashboard',
        tutor: '/tutor-dashboard',
        admin: '/admin',
      } as const;

      navigate(dashboardByRole[user.role], {
        replace: true,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-12rem)] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <LogIn className="w-5 h-5" />
          </div>

          <div>
            <p className="text-xs font-semibold text-indigo-600">
              {CONFIG.brandName}
            </p>

            <h1 className="font-display text-2xl font-bold text-slate-900">
              Login
            </h1>
          </div>
        </div>

        <p className="text-sm text-slate-600 mb-6">
          Login to access your personal dashboard and account.
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">

          <div>
            <label
              htmlFor="loginId"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Email or 10-Digit Mobile Number
            </label>

            <input
              id="loginId"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setError('');
              }}
              placeholder="name@example.in or 9876543210"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          <div>
            <label
              htmlFor="loginPassword"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Password
            </label>

            <div className="relative">
              <input
                id="loginPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-300 pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? 'Hide password' : 'Show password'
                }
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs sm:text-sm text-rose-800 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Logging In...</span>
              </>
            ) : (
              <span>Login</span>
            )}
          </button>

        </form>

        <div className="mt-6 pt-5 border-t border-slate-200 space-y-3 text-center text-sm">
          <p className="text-slate-600">
            New to {CONFIG.shortBrand}?{' '}
            <Link
              to="/signup"
              className="font-semibold text-indigo-600 hover:underline"
            >
              Create an account
            </Link>
          </p>

          <p className="text-xs text-slate-500 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Passwords are verified securely on the server</span>
          </p>
        </div>

      </div>
    </div>
  );
}
