import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  KeyRound,
  Link2,
  LogOut,
  UserCheck,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  getParentById,
  getParents,
  getTutorById,
  getTutors,
} from '../utils/storage';
import { formatDateShort } from '../utils/validation';

export function AccountPage() {
  const { user, logout, updateProfile, changePassword } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [regIdInput, setRegIdInput] = useState(user?.linkedRegistrationId || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  // Locate linked registration or matching mobile/email record in localStorage
  const matchedRegistration = useMemo(() => {
    if (!user) return null;
    if (user.linkedRegistrationId) {
      const p = getParentById(user.linkedRegistrationId);
      if (p) return p;
      const t = getTutorById(user.linkedRegistrationId);
      if (t) return t;
    }
    const pByContact = getParents().find(
      (p) => p.mobile === user.mobile || p.email.toLowerCase() === user.email.toLowerCase()
    );
    if (pByContact) return pByContact;
    const tByContact = getTutors().find(
      (t) => t.mobile === user.mobile || t.email.toLowerCase() === user.email.toLowerCase()
    );
    return tByContact || null;
  }, [user]);

  if (!user) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({
        name: name.trim(),
        mobile: mobile.trim(),
        linkedRegistrationId: regIdInput.trim().toUpperCase(),
      });
      showToast('Profile updated.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      await changePassword(currentPw, newPw);
      setCurrentPw('');
      setNewPw('');
      showToast('Password updated successfully.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to change password.', 'error');
    } finally {
      setSavingPw(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    showToast('Signed out.', 'info');
    navigate('/');
  };

  const isTutor = user.role === 'tutor';

  return (
    <div className="min-h-screen bg-slate-50 py-10 lg:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Account Overview */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                isTutor ? 'bg-emerald-50 text-emerald-700' : 'bg-indigo-50 text-indigo-700'
              }`}
            >
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 capitalize">
                {user.role} Account · Joined {formatDateShort(user.createdAt)}
              </p>
              <h1 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                {user.name}
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                {user.email} · <span className="font-mono">{user.mobile}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-sm font-semibold text-slate-700 self-start sm:self-auto cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Linked Registration Status Card */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Home Tuition Registration Status
              </h2>
              {matchedRegistration ? (
                <div className="mt-2 space-y-1 text-sm text-slate-600">
                  <p className="flex items-center gap-2 font-semibold text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>
                      Linked ID: <span className="font-mono">{matchedRegistration.id}</span> ·{' '}
                      {matchedRegistration.status}
                    </span>
                  </p>
                  <p>
                    Area: {matchedRegistration.area} ({matchedRegistration.pincode}) · Payment:{' '}
                    <strong>{matchedRegistration.paymentStatus}</strong>
                  </p>
                </div>
              ) : (
                <p className="text-sm text-slate-600 mt-1">
                  You have not completed a {isTutor ? 'Tutor' : 'Parent'} home tuition registration
                  yet, or you can link an existing ID below.
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                to={isTutor ? '/tutor-dashboard' : '/parent-dashboard'}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-sm font-semibold ${
                  isTutor
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                <span>Open {isTutor ? 'Tutor' : 'Parent'} Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              {matchedRegistration ? (
                <Link
                  to={`/success?id=${matchedRegistration.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold"
                >
                  <span>Registration Summary</span>
                </Link>
              ) : (
                <Link
                  to={isTutor ? '/tutor' : '/parent'}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold"
                >
                  <span>Complete {isTutor ? 'Tutor' : 'Parent'} Form</span>
                </Link>
              )}

              <Link
                to="/materials"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-sm font-semibold"
              >
                <BookOpen className="w-4 h-4" />
                <span>Study Materials</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Profile & Security Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Edit Profile */}
          <form
            onSubmit={handleSaveProfile}
            className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-xs"
          >
            <div className="flex items-center gap-2">
              <Link2 className="w-5 h-5 text-indigo-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Profile & Registration Link
              </h2>
            </div>

            <div>
              <label htmlFor="accName" className="block text-sm font-medium text-slate-800 mb-1">
                Full Name
              </label>
              <input
                id="accName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <label htmlFor="accMobile" className="block text-sm font-medium text-slate-800 mb-1">
                Mobile Number
              </label>
              <input
                id="accMobile"
                type="tel"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <label htmlFor="accRegId" className="block text-sm font-medium text-slate-800 mb-1">
                Linked Registration ID (Optional)
              </label>
              <input
                id="accRegId"
                type="text"
                value={regIdInput}
                onChange={(e) => setRegIdInput(e.target.value)}
                placeholder="e.g., PAR-0001 or TUT-0001"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
            >
              {savingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Save Profile</span>
            </button>
          </form>

          {/* Change Password */}
          <form
            onSubmit={handleChangePassword}
            className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-xs"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-indigo-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">Change Password</h2>
            </div>

            <div>
              <label htmlFor="currPw" className="block text-sm font-medium text-slate-800 mb-1">
                Current Password
              </label>
              <input
                id="currPw"
                type="password"
                autoComplete="current-password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <label htmlFor="newPw" className="block text-sm font-medium text-slate-800 mb-1">
                New Password (8+ chars, letter & number)
              </label>
              <input
                id="newPw"
                type="password"
                autoComplete="new-password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <button
              type="submit"
              disabled={savingPw}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
            >
              {savingPw && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Update Password</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
