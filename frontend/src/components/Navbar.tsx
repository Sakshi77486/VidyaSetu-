
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut } from 'lucide-react';
import { CONFIG } from '../config.js';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();

  // Close mobile menu whenever the page changes
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // How It Works navigation
  const handleHowItWorks = () => {
    setMobileOpen(false);

    if (location.pathname === '/') {
      const el = document.getElementById('how-it-works');

      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }

    navigate('/#how-it-works');

    setTimeout(() => {
      document
        .getElementById('how-it-works')
        ?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  // Logout functionality
  const handleLogout = async () => {
    setMobileOpen(false);

    await logout();

    showToast('Signed out.', 'info');

    navigate('/');
  };

  // Active navigation link styling
  const navLinkClass = (path: string) => {
    const active = location.pathname === path;

    return `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
      active
        ? 'text-indigo-600 underline underline-offset-8 decoration-2'
        : 'text-slate-600 hover:text-slate-900'
    }`;
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-6">

        {/* Brand Logo & Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-center gap-2.5 font-display text-base sm:text-lg md:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600 rounded"
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="w-8 h-8 shrink-0"
          >
            <rect width="36" height="36" rx="9" fill="#4F46E5" />

            <path
              d="M8.5 16.5L18 9L27.5 16.5"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <path
              d="M11 16V25.5C11 26.0523 11.4477 26.5 12 26.5H18V19.5C18 18.6716 17.3284 18 16.5 18H11"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <path
              d="M25 16V25.5C25 26.0523 24.5523 26.5 24 26.5H18V19.5C18 18.6716 18.6716 18 19.5 18H25"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <circle cx="18" cy="14" r="1.75" fill="#F59E0B" />
          </svg>

          <span>{CONFIG.brandName}</span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden md:flex items-center gap-3.5 lg:gap-5"
          aria-label="Main navigation"
        >
          <Link to="/" className={navLinkClass('/')}>
            Home
          </Link>

          <Link to="/about" className={navLinkClass('/about')}>
            About
          </Link>

          <button
            type="button"
            onClick={handleHowItWorks}
            className="text-sm font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
          >
            How It Works
          </button>

          <Link to="/materials" className={navLinkClass('/materials')}>
            Materials
          </Link>

          <Link to="/contact" className={navLinkClass('/contact')}>
            Contact
          </Link>
        </nav>

        {/* Desktop Authentication Controls */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">

          {isAuthenticated && user ? (
            <>
              {/* Account */}
              <Link
                to="/account"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs sm:text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 transition-colors"
              >
                <User className="w-4 h-4 text-indigo-600" />

                <span className="max-w-[100px] truncate">
                  {user.name.split(' ')[0]}
                </span>
              </Link>

              {/* Sign Out */}
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign Out"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-slate-600 hover:text-rose-600 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />

                <span className="hidden lg:inline">
                  Sign Out
                </span>
              </button>
            </>
          ) : (
            <>
              {/* Login */}
              <Link to="/login" className={navLinkClass('/login')}>
                Login
              </Link>

              {/* Sign Up */}
              <Link
                to="/signup"
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Sign Up
              </Link>
            </>
          )}

        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="md:hidden inline-flex items-center justify-center p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>

      </div>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-3 shadow-lg">

          <nav
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
            aria-label="Mobile navigation"
          >
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass('/')}
            >
              Home
            </Link>

            <Link
              to="/about"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass('/about')}
            >
              About
            </Link>

            <button
              type="button"
              onClick={handleHowItWorks}
              className="text-sm font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
            >
              How It Works
            </button>

            <Link
              to="/materials"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass('/materials')}
            >
              Materials
            </Link>

            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass('/contact')}
            >
              Contact
            </Link>
          </nav>

          {/* Mobile Authentication Controls */}
          <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-2.5">

            {isAuthenticated && user ? (
              <>
                {/* Account */}
                <Link
                  to="/account"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-3 py-2 text-sm font-semibold text-indigo-800 bg-indigo-50 border border-indigo-200 rounded-xl"
                >
                  Account
                </Link>

                {/* Sign Out */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3.5 py-2 text-sm font-semibold text-slate-700 border border-slate-300 rounded-xl cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                {/* Login */}
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  Login
                </Link>

                {/* Sign Up */}
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl"
                >
                  Sign Up
                </Link>
              </>
            )}

          </div>
        </div>
      )}

    </header>
  );
}
