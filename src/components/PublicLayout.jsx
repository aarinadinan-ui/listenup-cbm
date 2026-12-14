import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ArrowRight, Headphones, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const isLanding = location.pathname === '/';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Public Header — Distinct from Student & Admin Headers */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-sm">
              <Headphones className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight text-slate-900">
                ListenUp!
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                English · CBM Platform
              </span>
            </div>
          </Link>

          {/* Desktop Public Nav */}
          <nav className="hidden items-center gap-7 md:flex">
            {isLanding ? (
              <>
                <a href="#features" className="text-sm font-medium text-slate-600 hover:text-blue-600">
                  Activities
                </a>
                <a href="#cbm-method" className="text-sm font-medium text-slate-600 hover:text-blue-600">
                  CBM Method
                </a>
              </>
            ) : (
              <Link to="/" className="text-sm font-medium text-slate-600 hover:text-blue-600">
                Home
              </Link>
            )}
            <Link
              to="/about"
              className={`text-sm font-medium transition ${
                location.pathname === '/about'
                  ? 'text-blue-600'
                  : 'text-slate-600 hover:text-blue-600'
              }`}
            >
              About Us
            </Link>
          </nav>

          {/* Desktop Public CTA */}
          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn-primary">
                {isAdmin ? 'Open Admin Studio' : 'Go to Dashboard'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Log In
                </Link>
                <Link to="/register" className="btn-primary">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Public Dropdown */}
        {mobileOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Home
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                About Us
              </Link>
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                {isAuthenticated ? (
                  <Link
                    to={isAdmin ? '/admin' : '/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full"
                  >
                    {isAdmin ? 'Open Admin Studio' : 'Go to Dashboard'}
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="btn-outline w-full"
                    >
                      Log In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="btn-primary w-full"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/80 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Headphones className="h-4 w-4 text-blue-600" />
            <span>ListenUp! English Learning & CBM Assessment</span>
          </div>
          <p className="text-xs text-slate-500">
            Calm, calibrated English practice across Listening, Reading, and Speaking.
          </p>
        </div>
      </footer>
    </div>
  );
}