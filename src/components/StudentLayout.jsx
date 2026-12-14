import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Headphones,
  Info,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Mic,
  Shield,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { stopSpeaking } from '../lib/speech';

export default function StudentLayout() {
  const { profile, isGuest, isAdmin, signOut } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Prevent leaked TTS audio whenever navigating between student pages
  useEffect(() => {
    stopSpeaking();
    setDrawerOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    stopSpeaking();
    await signOut();
    navigate('/');
  };

  const displayName = isGuest ? 'Guest Learner' : profile?.full_name || 'Student';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('');

  const quickLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/listening', label: 'Listening', icon: Headphones },
    { to: '/reading', label: 'Reading', icon: BookOpen },
    { to: '/speaking', label: 'Speaking', icon: Mic },
  ];

  const drawerLinks = [
    { to: '/dashboard', label: 'Home Dashboard', desc: 'Choose your English activity', icon: LayoutDashboard },
    { to: '/progress', label: 'Progress', desc: 'Scores, history & CBM insights', icon: BarChart3 },
    { to: '/account', label: 'My Account', desc: 'Profile photo, details & password', icon: User },
    { to: '/app-about', label: 'About Us', desc: 'Meet our team & CBM mission', icon: Info },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Authenticated Student Header — Distinct from Landing Page */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-sm">
              <Headphones className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">ListenUp!</span>
          </Link>

          {/* Calm Center Activity Switcher on Desktop */}
          <nav className="hidden items-center gap-1 rounded-xl bg-slate-100/80 p-1 md:flex">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Right User Badge + Prominent 3-Line Menu Trigger */}
          <div className="flex items-center gap-3">
            {isGuest && (
              <Link
                to="/login"
                className="hidden items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100 sm:inline-flex"
              >
                Guest Mode · Sign In
              </Link>
            )}

            <div className="hidden items-center gap-2.5 sm:flex">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={displayName}
                  className="h-8 w-8 rounded-full border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                  {initials || 'S'}
                </div>
              )}
              <div className="hidden text-left lg:block">
                <p className="max-w-[130px] truncate text-xs font-bold text-slate-800">{displayName}</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {isAdmin ? 'Admin' : isGuest ? 'Guest' : 'Student'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              aria-label="Open Navigation Menu"
              title="Menu (Progress, My Account, About Us)"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-Over Hamburger Drawer (Garis 3) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />

          <aside className="relative z-10 flex h-full w-full max-w-xs flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <span className="text-sm font-extrabold uppercase tracking-wider text-blue-600">
                Menu & Settings
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                aria-label="Close Menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Profile Card inside Drawer */}
            <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-4">
              <div className="flex items-center gap-3">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={displayName}
                    className="h-11 w-11 rounded-full border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                    {initials || 'S'}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">{displayName}</p>
                  <p className="truncate text-xs text-slate-500">
                    {isGuest ? 'Local preview session' : profile?.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Primary Drawer Links: Progress, My Account, About Us */}
            <div className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
              {drawerLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-start gap-3 rounded-xl px-3.5 py-3 transition ${
                        isActive
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-slate-700 hover:bg-slate-100/80'
                      }`
                    }
                  >
                    <Icon className="mt-0.5 h-5 w-5 shrink-0" />
                    <div>
                      <p className="text-sm font-bold leading-tight">{item.label}</p>
                      <p className="mt-0.5 text-xs opacity-75">{item.desc}</p>
                    </div>
                  </NavLink>
                );
              })}

              {/* Quick mobile activity links */}
              <div className="mt-4 border-t border-slate-100 pt-4 md:hidden">
                <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Activities
                </p>
                {quickLinks.slice(1).map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                          isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </NavLink>
                  );
                })}
              </div>

              {/* Admin Shortcut if Admin */}
              {isAdmin && (
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <Link
                    to="/admin"
                    className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50/80 px-3.5 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
                  >
                    <Shield className="h-5 w-5" />
                    Open Admin Panel
                  </Link>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="border-t border-slate-100 p-4">
              {isGuest ? (
                <Link to="/login" className="btn-primary w-full">
                  <LogIn className="h-4 w-4" />
                  Log In / Create Account
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                  Log Out
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/70 bg-white/70 py-5 text-center text-xs text-slate-500">
        ListenUp! · Practice English with Confidence-Based Marking (CBM)
      </footer>
    </div>
  );
}