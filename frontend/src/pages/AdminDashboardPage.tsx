
import { useCallback, useEffect, useState } from 'react';
import {
  Users,
  GraduationCap,
  IndianRupee,
  Clock,
  Link2,
  RefreshCw,
  LogOut,
  AlertCircle,
  ShieldCheck,
  BookOpen,
  CreditCard,
  ClipboardList,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CONFIG } from '../config.js';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface AdminOverview {
  totalParents: number;
  totalTutors: number;
  pendingVerifications: number;
  totalRegistrations: number;
  successfulPayments: number;
  pendingTuitionRequests: number;
  totalMatches: number;
}

const EMPTY_OVERVIEW: AdminOverview = {
  totalParents: 0,
  totalTutors: 0,
  pendingVerifications: 0,
  totalRegistrations: 0,
  successfulPayments: 0,
  pendingTuitionRequests: 0,
  totalMatches: 0,
};

const API = '/api';

export function AdminDashboardPage() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [overview, setOverview] =
    useState<AdminOverview>(EMPTY_OVERVIEW);

  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');

  const fetchOverview = useCallback(async () => {
    setLoadingData(true);
    setError('');

    try {
      const response = await fetch(`${API}/admin/overview`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to load admin dashboard.'
        );
      }

      setOverview({
        totalParents: data.totalParents ?? 0,
        totalTutors: data.totalTutors ?? 0,
        pendingVerifications: data.pendingVerifications ?? 0,
        totalRegistrations: data.totalRegistrations ?? 0,
        successfulPayments: data.successfulPayments ?? 0,
        pendingTuitionRequests: data.pendingTuitionRequests ?? 0,
        totalMatches: data.totalMatches ?? 0,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load dashboard data.'
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/login', { replace: true });
      return;
    }

    fetchOverview();
  }, [isLoading, isAuthenticated, user, navigate, fetchOverview]);

  const handleLogout = async () => {
    try {
      await logout();
      showToast('Logged out successfully.', 'success');
      navigate('/login', { replace: true });
    } catch {
      showToast('Unable to log out. Please try again.', 'error');
    }
  };

  if (isLoading || (loadingData && !error)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <RefreshCw className="w-7 h-7 animate-spin text-indigo-600 mx-auto" />
          <p className="mt-3 text-sm text-slate-600">
            Loading admin dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  const cards = [
    {
      title: 'Total Parents',
      value: overview.totalParents,
      icon: Users,
      color: 'text-indigo-600',
    },
    {
      title: 'Total Tutors',
      value: overview.totalTutors,
      icon: GraduationCap,
      color: 'text-emerald-600',
    },
    {
      title: 'Total Registrations',
      value: overview.totalRegistrations,
      icon: ClipboardList,
      color: 'text-blue-600',
    },
    {
      title: 'Pending Verifications',
      value: overview.pendingVerifications,
      icon: Clock,
      color: 'text-amber-600',
    },
    {
      title: 'Successful Payments',
      value: overview.successfulPayments,
      icon: IndianRupee,
      color: 'text-emerald-600',
    },
    {
      title: 'Pending Tuition Requests',
      value: overview.pendingTuitionRequests,
      icon: BookOpen,
      color: 'text-purple-600',
    },
    {
      title: 'Total Matches',
      value: overview.totalMatches,
      icon: Link2,
      color: 'text-indigo-600',
    },
  ];

  const modules = [
    {
      title: 'Parent Management',
      description: 'View and manage registered parents.',
      icon: Users,
    },
    {
      title: 'Tutor Management',
      description: 'Review tutor profiles and verification status.',
      icon: GraduationCap,
    },
    {
      title: 'Registrations',
      description: 'View parent and tutor registrations.',
      icon: ClipboardList,
    },
    {
      title: 'Payments',
      description: 'Review payment records and verification status.',
      icon: CreditCard,
    },
    {
      title: 'Matching',
      description: 'Review parent and tutor matching requests.',
      icon: Link2,
    },
    {
      title: 'Study Materials',
      description: 'Manage educational resources.',
      icon: BookOpen,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8 lg:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-indigo-600">
              {CONFIG.brandName}
            </p>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Admin Operations Dashboard
            </h1>

            <p className="text-sm text-slate-600 mt-1">
              Welcome, {user?.name}. Manage VidyaSetu operations.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchOverview}
              disabled={loadingData}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-sm font-semibold text-slate-700 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        {/* Admin identity */}
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4 flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-indigo-600" />

          <div>
            <p className="font-semibold text-slate-900">
              Administrator Account
            </p>
            <p className="text-xs text-slate-600">
              {user?.email} · Role: ADMIN
            </p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <p className="font-semibold text-rose-800">
                Dashboard data could not be loaded
              </p>
              <p className="text-sm text-rose-700">{error}</p>
              <button
                type="button"
                onClick={fetchOverview}
                className="mt-2 text-sm font-semibold text-rose-800 underline"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5"
              >
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium gap-2">
                  <span>{card.title}</span>
                  <Icon className={`w-5 h-5 ${card.color}`} />
                </div>

                <p className="font-display text-2xl font-bold text-slate-900 mt-3 tabular-nums">
                  {card.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Management modules */}
        <div>
          <div className="mb-4">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Management Modules
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Administrative sections available for backend integration.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {modules.map((module) => {
              const Icon = module.icon;

              return (
                <div
                  key={module.title}
                  className="rounded-2xl bg-white border border-slate-200 p-5"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>

                  <h3 className="font-semibold text-slate-900 mt-4">
                    {module.title}
                  </h3>

                  <p className="text-sm text-slate-600 mt-1">
                    {module.description}
                  </p>

                  <p className="text-xs text-amber-700 font-medium mt-4">
                    Backend API pending
                  </p>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
