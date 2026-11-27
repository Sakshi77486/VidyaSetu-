
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  UserPlus,
  Users,
} from 'lucide-react';

import { CONFIG } from '../config.js';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  isValidEmail,
  isValidIndianMobile,
} from '../utils/validation';

export function SignupPage() {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState<'parent' | 'tutor'>('parent');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const hasMinLen = password.length >= 12;
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumber = /\d/.test(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!isValidIndianMobile(mobile)) {
      setError(
        'Enter a valid 10-digit Indian mobile number starting with 6–9.'
      );
      return;
    }

    if (!hasMinLen || !hasLetter || !hasNumber) {
      setError(
        'Password must be at least 12 characters with both letters and numbers.'
      );
      return;
    }

    if (password.length > 128) {
      setError('Password cannot exceed 128 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const user = await signup({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        mobile: mobile.trim(),
        password,
        role,
      });

      showToast(
        `Account created successfully for ${user.name}!`,
        'success'
      );

      navigate(role === 'parent' ? '/parent' : '/tutor', {
        replace: true,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create account.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-12rem)] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <UserPlus className="w-5 h-5" />
          </div>

          <div>
            <p className="text-xs font-semibold text-indigo-600">
              {CONFIG.brandName}
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Create Account
            </h1>
          </div>
        </div>

        <p className="text-sm text-slate-600 mb-5">
          Sign up to track your home tuition registration, access study
          materials, and view match updates.
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Role Picker */}
          <div>
            <span className="block text-sm font-medium text-slate-800 mb-2">
              I am signing up as
            </span>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('parent')}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 px-3 text-sm font-semibold transition-colors cursor-pointer ${
                  role === 'parent'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Parent</span>
              </button>

              <button
                type="button"
                onClick={() => setRole('tutor')}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 px-3 text-sm font-semibold transition-colors cursor-pointer ${
                  role === 'tutor'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Tutor</span>
              </button>
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label
              htmlFor="signupName"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Full Name
            </label>

            <input
              id="signupName"
              type="text"
              autoComplete="name"
              maxLength={80}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="e.g., Rohan Sharma"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          {/* Email and Mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="signupEmail"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Email Address
              </label>

              <input
                id="signupEmail"
                type="email"
                autoComplete="email"
                maxLength={254}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="you@example.in"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <label
                htmlFor="signupMobile"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Mobile (10 digits)
              </label>

              <input
                id="signupMobile"
                type="tel"
                maxLength={10}
                autoComplete="tel"
                value={mobile}
                onChange={(e) => {
                  setMobile(e.target.value.replace(/\D/g, ''));
                  setError('');
                }}
                placeholder="9876543210"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="signupPassword"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Password
            </label>

            <div className="relative">
              <input
                id="signupPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                maxLength={128}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Minimum 12 characters"
                className="w-full rounded-xl border border-slate-300 pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
              <span className={`inline-flex items-center gap-1 ${hasMinLen ? 'text-emerald-700' : 'text-slate-400'}`}>
                <CheckCircle2 className="w-3.5 h-3.5" />
                12+ chars
              </span>

              <span className={`inline-flex items-center gap-1 ${hasLetter ? 'text-emerald-700' : 'text-slate-400'}`}>
                <CheckCircle2 className="w-3.5 h-3.5" />
                Letter
              </span>

              <span className={`inline-flex items-center gap-1 ${hasNumber ? 'text-emerald-700' : 'text-slate-400'}`}>
                <CheckCircle2 className="w-3.5 h-3.5" />
                Number
              </span>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="signupConfirm"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Confirm Password
            </label>

            <input
              id="signupConfirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              maxLength={128}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setError('');
              }}
              placeholder="Re-enter password"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs sm:text-sm text-rose-800 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white text-sm font-semibold transition-colors cursor-pointer disabled:bg-slate-300 ${
              role === 'tutor'
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <span>
                Create {role === 'tutor' ? 'Tutor' : 'Parent'} Account
              </span>
            )}
          </button>
        </form>

        <p className="mt-6 pt-5 border-t border-slate-200 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-indigo-600 hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
