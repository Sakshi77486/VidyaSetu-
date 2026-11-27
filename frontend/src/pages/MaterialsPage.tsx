import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Download,
  Eye,
  FileText,
  Lock,
  Search,
  Unlock,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { CONFIG } from '../config.js';
import { useToast } from '../context/ToastContext';
import {
  getAllMaterials,
  getUnlockedRegistrationId,
  isRegistrationEligibleForMaterials,
  setUnlockedRegistrationId,
} from '../utils/storage';
import type { StudyMaterial } from '../types';

const CATEGORIES = ['All', 'Books', 'PYQ', 'Notes', 'Worksheets', 'Sample Papers'] as const;

export function MaterialsPage() {
  const { showToast } = useToast();
  const materials = useMemo(() => getAllMaterials(), []);

  const [category, setCategory] = useState<string>('All');
  const [classFilter, setClassFilter] = useState<string>('All');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [boardFilter, setBoardFilter] = useState<string>('All');
  const [search, setSearch] = useState<string>('');

  const [unlockedId, setUnlockedId] = useState<string>(() => getUnlockedRegistrationId());
  const [idInput, setIdInput] = useState<string>(unlockedId);
  const [unlockError, setUnlockError] = useState<string>('');
  const [showUnlockModal, setShowUnlockModal] = useState<boolean>(false);
  const [previewItem, setPreviewItem] = useState<StudyMaterial | null>(null);

  const unlockStatus = useMemo(() => {
    if (!unlockedId) return { valid: false };
    return isRegistrationEligibleForMaterials(unlockedId);
  }, [unlockedId]);

  const classOptions = useMemo(
    () => Array.from(new Set(materials.map((m) => m.className))).sort(),
    [materials]
  );
  const subjectOptions = useMemo(
    () => Array.from(new Set(materials.map((m) => m.subject))).sort(),
    [materials]
  );
  const boardOptions = useMemo(
    () => Array.from(new Set(materials.map((m) => m.board))).sort(),
    [materials]
  );

  const filteredMaterials = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (classFilter !== 'All' && item.className !== classFilter) return false;
      if (subjectFilter !== 'All' && item.subject !== subjectFilter) return false;
      if (boardFilter !== 'All' && item.board !== boardFilter) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.subject.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [materials, category, classFilter, subjectFilter, boardFilter, search]);

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = isRegistrationEligibleForMaterials(idInput);
    if (!res.valid) {
      setUnlockError(res.reason || 'Invalid registration ID.');
      return;
    }
    const clean = idInput.trim().toUpperCase();
    setUnlockedRegistrationId(clean);
    setUnlockedId(clean);
    setUnlockError('');
    setShowUnlockModal(false);
    showToast(`Library unlocked for ${res.recordName} (${clean}).`, 'success');
  };

  const handleLockReset = () => {
    setUnlockedRegistrationId('');
    setUnlockedId('');
    setIdInput('');
    showToast('Registration ID cleared from this device.', 'info');
  };

  const handleDownload = (item: StudyMaterial) => {
    if (!unlockStatus.valid) {
      setShowUnlockModal(true);
      showToast('Enter a Paid/Verified Registration ID to unlock full downloads.', 'info');
      return;
    }
    // Trigger download using placeholder path from config
    const link = document.createElement('a');
    link.href = item.fileUrl;
    link.setAttribute('download', `${item.title.replace(/\s+/g, '-').toLowerCase()}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Downloading "${item.title}" (${item.fileUrl})`, 'success');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading & Unlock Status Bar */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-indigo-600">
                Curated Resource Bank · Included for Registered Members
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Study Materials: Books, Previous Year Questions (PYQ), Notes and Worksheets
              </h1>
              <p className="text-sm text-slate-600 mt-2">
                Anyone can browse and preview sample topics. Full PDF downloads unlock with a Paid
                or Verified Parent/Tutor registration ID.
              </p>
            </div>

            {/* Inline Unlock Box */}
            <div className="w-full lg:w-96 rounded-xl border border-slate-200 bg-slate-50 p-4 shrink-0">
              {unlockStatus.valid ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                      <Unlock className="w-4 h-4" />
                      <span>Downloads Unlocked</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleLockReset}
                      className="text-xs font-medium text-slate-500 hover:text-slate-800 underline cursor-pointer"
                    >
                      Switch ID
                    </button>
                  </div>
                  <p className="text-xs text-slate-600">
                    Active ID: <span className="font-mono font-semibold">{unlockedId}</span> ·{' '}
                    {unlockStatus.recordName}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleUnlockSubmit} className="space-y-2">
                  <label htmlFor="unlockIdInput" className="block text-xs font-semibold text-slate-700">
                    Enter Registration ID to Unlock Downloads
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="unlockIdInput"
                      type="text"
                      value={idInput}
                      onChange={(e) => {
                        setIdInput(e.target.value);
                        setUnlockError('');
                      }}
                      placeholder="e.g., PAR-0001 or TUT-0001"
                      className="flex-1 min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
                    >
                      Unlock
                    </button>
                  </div>
                  {unlockError && (
                    <p className="text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{unlockError}</span>
                    </p>
                  )}
                  <p className="text-[11px] text-slate-500">
                    New here?{' '}
                    <Link to="/parent" className="text-indigo-600 underline">
                      Register as Parent
                    </Link>{' '}
                    or{' '}
                    <Link to="/tutor" className="text-emerald-700 underline">
                      Tutor
                    </Link>{' '}
                    to get your ID.
                  </p>
                </form>
              )}
            </div>
          </div>

          {/* Category Tabs */}
          <div className="mt-6 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Filters + Search */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title or topic..."
                aria-label="Search study materials"
                className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              aria-label="Filter by Class"
              className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="All">All Classes</option>
              {classOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter by Subject"
              className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="All">All Subjects</option>
              {subjectOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={boardFilter}
              onChange={(e) => setBoardFilter(e.target.value)}
              aria-label="Filter by Board"
              className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="All">All Boards</option>
              {boardOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Result count */}
        <div className="mt-6 flex items-center justify-between text-xs sm:text-sm text-slate-600">
          <p className="tabular-nums">
            Showing <span className="font-semibold text-slate-900">{filteredMaterials.length}</span>{' '}
            of {materials.length} study packs
          </p>
          {(category !== 'All' ||
            classFilter !== 'All' ||
            subjectFilter !== 'All' ||
            boardFilter !== 'All' ||
            search) && (
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setClassFilter('All');
                setSubjectFilter('All');
                setBoardFilter('All');
                setSearch('');
              }}
              className="font-semibold text-indigo-600 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Grid */}
        {filteredMaterials.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              No matching study materials found
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Try clearing a subject or board filter to see all available packs.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMaterials.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {item.category} · {item.board} · {item.className}
                  </p>
                  <h2 className="font-display text-lg font-bold text-slate-900 mt-2 leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-xs font-medium text-indigo-700 mt-1">
                    {item.subject} · {item.year}
                  </p>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">{item.description}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                    <FileText className="w-3.5 h-3.5" />
                    {item.pages} pages
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownload(item)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        unlockStatus.valid
                          ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                          : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                      }`}
                    >
                      {unlockStatus.valid ? (
                        <Download className="w-3.5 h-3.5" />
                      ) : (
                        <Lock className="w-3.5 h-3.5" />
                      )}
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {previewItem.category} · {previewItem.board} · {previewItem.className}
                </p>
                <h2
                  id="preview-modal-title"
                  className="font-display text-xl font-bold text-slate-900 mt-1"
                >
                  {previewItem.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close preview"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              {previewItem.description}
            </p>

            <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-700 mb-2.5">
                Sample Contents ({previewItem.pages} pages · {previewItem.year}):
              </p>
              <ul className="space-y-2 text-sm text-slate-700">
                {previewItem.previewTopics.map((topic) => (
                  <li key={topic} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = previewItem;
                  setPreviewItem(null);
                  handleDownload(target);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
              >
                {unlockStatus.valid ? (
                  <Download className="w-4 h-4" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
                <span>{unlockStatus.valid ? 'Download Full PDF' : 'Unlock & Download'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unlock Prompt Modal */}
      {showUnlockModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Unlock Full Download
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowUnlockModal(false)}
                aria-label="Close unlock dialog"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 mt-3">
              Enter your Paid or Verified Registration ID (format <code className="font-mono">PAR-0001</code> or{' '}
              <code className="font-mono">TUT-0001</code>) to unlock all study packs on this
              browser.
            </p>

            <form onSubmit={handleUnlockSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                value={idInput}
                onChange={(e) => {
                  setIdInput(e.target.value);
                  setUnlockError('');
                }}
                placeholder="PAR-0001"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
              {unlockError && (
                <p className="text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{unlockError}</span>
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUnlockModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
                >
                  Verify & Unlock
                </button>
              </div>
            </form>

            <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
              Not registered yet?{' '}
              <Link to="/parent" className="text-indigo-600 font-medium underline">
                Register as Parent ({CONFIG.parentFee ? `₹${CONFIG.parentFee}` : ''})
              </Link>{' '}
              or{' '}
              <Link to="/tutor" className="text-emerald-700 font-medium underline">
                Register as Tutor
              </Link>
              .
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
