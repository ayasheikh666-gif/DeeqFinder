import React, { useState } from 'react';
import { Menu, Moon, Sun, X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AppView } from '../types';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    view,
    navigate,
    currentUser,
    theme,
    toggleTheme,
    toasts,
    dismissToast,
    unreadNotificationCount,
    subscribeNewsletter,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [footerEmail, setFooterEmail] = useState('');
  const [footerError, setFooterError] = useState('');

  const handleNav = (next: AppView) => {
    setMobileOpen(false);
    navigate(next);
  };

  const handleFooterSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(footerEmail);
    if (!res.ok) {
      setFooterError(res.error ?? 'Subscription failed.');
      return;
    }
    setFooterError('');
    setFooterEmail('');
  };

  const navItems: { label: string; target: AppView }[] = [
    { label: 'Scholarships', target: 'directory' },
    { label: 'Guides', target: 'guides' },
    { label: 'About', target: 'about' },
    { label: 'Contact', target: 'contact' },
  ];

  if (currentUser?.role === 'admin') {
    navItems.push({ label: 'Admin', target: 'admin' });
  } else if (currentUser) {
    navItems.push({ label: 'Dashboard', target: 'dashboard' });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FC] text-[#111827] dark:bg-[#0B1120] dark:text-[#F1F5F9] transition-colors duration-200">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#E5E7EB] dark:border-slate-800 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-xl font-bold tracking-tight text-[#111827] dark:text-white whitespace-nowrap shrink-0 focus-ring rounded-md"
          >
            Deeq<span className="text-[#7657E8]">Finder</span>
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64748B] dark:text-slate-300"
          >
            {navItems.map((item) => {
              const active = view === item.target || (item.target === 'directory' && view === 'detail');
              return (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => handleNav(item.target)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-ring rounded ${
                    active
                      ? 'text-[#111827] dark:text-white font-semibold'
                      : 'hover:text-[#111827] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {item.target === 'dashboard' && unreadNotificationCount > 0 && (
                    <span className="ml-1.5 font-mono text-[11px] tabular-nums text-[#7657E8]">
                      ({unreadNotificationCount})
                    </span>
                  )}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[19px] h-0.5 bg-[#7657E8]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action + mobile menu trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-10 h-10 flex items-center justify-center rounded-lg text-[#64748B] dark:text-slate-300 hover:bg-[#F7F8FC] dark:hover:bg-slate-800 transition-colors focus-ring shrink-0"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {currentUser ? (
              <button
                type="button"
                onClick={() => handleNav(currentUser.role === 'admin' ? 'admin' : 'dashboard')}
                className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#7657E8] hover:bg-[#6343D9] transition-colors whitespace-nowrap shrink-0 focus-ring"
              >
                {currentUser.role === 'admin' ? 'Admin Panel' : 'My Workspace'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleNav('auth')}
                className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#7657E8] hover:bg-[#6343D9] transition-colors whitespace-nowrap shrink-0 focus-ring"
              >
                Sign In
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg text-[#111827] dark:text-white hover:bg-[#F7F8FC] dark:hover:bg-slate-800 transition-colors focus-ring"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-b border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#0F172A] px-4 py-4 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => handleNav(item.target)}
                className="w-full text-left px-3 py-3 rounded-lg text-sm font-medium text-[#111827] dark:text-slate-100 hover:bg-[#F7F8FC] dark:hover:bg-slate-800 transition-colors"
              >
                {item.label}
                {item.target === 'dashboard' && unreadNotificationCount > 0 && (
                  <span className="ml-2 text-xs font-mono text-[#7657E8]">
                    ({unreadNotificationCount} unread)
                  </span>
                )}
              </button>
            ))}
            <div className="pt-2 mt-2 border-t border-[#E5E7EB] dark:border-slate-800">
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => handleNav(currentUser.role === 'admin' ? 'admin' : 'dashboard')}
                  className="w-full py-3 rounded-lg text-sm font-medium text-white bg-[#7657E8] hover:bg-[#6343D9]"
                >
                  {currentUser.role === 'admin' ? 'Open Admin Panel' : 'Open My Workspace'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNav('auth')}
                  className="w-full py-3 rounded-lg text-sm font-medium text-white bg-[#7657E8] hover:bg-[#6343D9]"
                >
                  Sign In / Create Account
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Toast notifications */}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-2.5 px-4 py-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#1E293B] shadow-lg text-sm text-[#111827] dark:text-slate-100"
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 mt-0.5 text-[#16B89A] shrink-0" />}
            {toast.type === 'error' && <AlertCircle className="w-4 h-4 mt-0.5 text-rose-600 dark:text-rose-400 shrink-0" />}
            {toast.type === 'info' && <Info className="w-4 h-4 mt-0.5 text-[#7657E8] shrink-0" />}
            <span className="flex-1 leading-snug">{toast.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#64748B] hover:text-[#111827] dark:hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Footer */}
      <footer className="border-t border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#0F172A] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-4 space-y-3">
              <div className="font-display text-xl font-bold tracking-tight text-[#111827] dark:text-white">
                Deeq<span className="text-[#7657E8]">Finder</span>
              </div>
              <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed max-w-xs">
                Discover Opportunities. Apply with Confidence. A structured workspace helping international students evaluate legitimate scholarships and track applications.
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-500 pt-1">
                DeeqFinder does not submit applications on behalf of universities. Always verify final requirements and deadlines directly on the official institutional website.
              </p>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="text-sm font-semibold text-[#111827] dark:text-white">Explore</h3>
              <ul className="space-y-2 text-sm text-[#64748B] dark:text-slate-400">
                <li>
                  <button type="button" onClick={() => navigate('directory')} className="hover:text-[#7657E8] transition-colors">
                    All Scholarships
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('directory', { filters: { fundingType: 'Fully Funded' } })}
                    className="hover:text-[#7657E8] transition-colors"
                  >
                    Fully Funded
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('guides')} className="hover:text-[#7657E8] transition-colors">
                    Application Guides
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="text-sm font-semibold text-[#111827] dark:text-white">Platform</h3>
              <ul className="space-y-2 text-sm text-[#64748B] dark:text-slate-400">
                <li>
                  <button type="button" onClick={() => navigate('about')} className="hover:text-[#7657E8] transition-colors">
                    About Us
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('contact')} className="hover:text-[#7657E8] transition-colors">
                    Contact
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('auth')} className="hover:text-[#7657E8] transition-colors">
                    Student Account
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="text-sm font-semibold text-[#111827] dark:text-white">
                Scholarship Cycle Alerts
              </h3>
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                Receive periodic reminders on upcoming international scholarship windows and new guides.
              </p>
              <form onSubmit={handleFooterSubscribe} className="flex gap-2">
                <input
                  type="email"
                  value={footerEmail}
                  onChange={(e) => setFooterEmail(e.target.value)}
                  placeholder="you@university.edu"
                  aria-label="Email for newsletter alerts"
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-slate-900 text-sm text-[#111827] dark:text-slate-100 placeholder:text-[#64748B] focus-ring"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-[#111827] dark:bg-[#7657E8] text-white text-sm font-medium hover:bg-[#1E293B] dark:hover:bg-[#6343D9] transition-colors whitespace-nowrap shrink-0 focus-ring"
                >
                  Subscribe
                </button>
              </form>
              {footerError && <p className="text-xs text-rose-600 dark:text-rose-400">{footerError}</p>}
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#E5E7EB] dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B] dark:text-slate-400">
            <span>© {new Date().getFullYear()} DeeqFinder. All rights reserved.</span>
            <span>Listings marked as Demo are illustrative records for preview purposes.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
