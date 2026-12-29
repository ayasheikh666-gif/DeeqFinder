import React, { useState } from 'react';
import { Shield, User as UserIcon } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AuthPage: React.FC = () => {
  const { login, register, navigate, pushToast } = useStore();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nationality, setNationality] = useState('');
  const [countryOfResidence, setCountryOfResidence] = useState('');
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'login') {
      const res = login(email, password);
      if (!res.ok) {
        setError(res.error ?? 'Sign in failed.');
        return;
      }
      if (email.trim().toLowerCase() === 'admin@deeqfinder.org') {
        navigate('admin');
      } else {
        navigate('dashboard');
      }
      return;
    }

    if (mode === 'register') {
      const res = register({
        fullName,
        email,
        password,
        nationality,
        countryOfResidence,
      });
      if (!res.ok) {
        setError(res.error ?? 'Could not create account.');
        return;
      }
      navigate('dashboard');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setResetSent(true);
    pushToast('info', 'Password reset preview: no real email is sent in local demo mode.');
  };

  const quickLogin = (demoEmail: string, demoPassword: string, target: 'dashboard' | 'admin') => {
    const res = login(demoEmail, demoPassword);
    if (res.ok) {
      navigate(target);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 lg:py-16">
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 shadow-sm">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-white mb-1">
            {mode === 'login'
              ? 'Sign in to DeeqFinder'
              : mode === 'register'
                ? 'Create your student account'
                : 'Reset your password'}
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            {mode === 'login'
              ? 'Access saved scholarships, application tracking, documents, and matches.'
              : mode === 'register'
                ? 'Start organizing scholarships and application requirements.'
                : 'Enter your account email to request a reset link.'}
          </p>
        </div>

        {/* Mode Segmented Control */}
        {mode !== 'reset' && (
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F7F8FC] dark:bg-slate-800 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                mode === 'login'
                  ? 'bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white shadow-sm'
                  : 'text-[#64748B] dark:text-slate-400'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                mode === 'register'
                  ? 'bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white shadow-sm'
                  : 'text-[#64748B] dark:text-slate-400'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Amina Hassan"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
                    Nationality
                  </label>
                  <input
                    type="text"
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    placeholder="e.g. Somalia"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
                    Residence
                  </label>
                  <input
                    type="text"
                    value={countryOfResidence}
                    onChange={(e) => setCountryOfResidence(e.target.value)}
                    placeholder="e.g. Kenya"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
              Email address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.org"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
            />
          </div>

          {mode !== 'reset' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setResetSent(false);
                      setError('');
                    }}
                    className="text-xs font-medium text-[#7657E8] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
              />
            </div>
          )}

          {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
          {resetSent && (
            <p className="text-xs text-[#16B89A]">
              In local preview mode, email delivery is disabled. You can sign in using the demo credentials below or create a new student account.
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold transition-colors focus-ring"
          >
            {mode === 'login'
              ? 'Sign In'
              : mode === 'register'
                ? 'Create Free Account'
                : 'Send Reset Instructions'}
          </button>

          {mode === 'reset' && (
            <button
              type="button"
              onClick={() => setMode('login')}
              className="w-full text-center text-xs font-medium text-[#64748B] hover:text-[#111827] dark:hover:text-white pt-1"
            >
              Back to Sign In
            </button>
          )}
        </form>

        {/* Demo Quick Access */}
        <div className="mt-8 pt-6 border-t border-[#E5E7EB] dark:border-slate-800 space-y-2.5">
          <p className="text-xs font-medium text-[#64748B] dark:text-slate-400 text-center">
            Demo preview accounts (local browser session)
          </p>
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => quickLogin('student@deeqfinder.org', 'Student123!', 'dashboard')}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border border-[#E5E7EB] dark:border-slate-700 hover:bg-[#F7F8FC] dark:hover:bg-slate-800 text-xs font-medium text-[#111827] dark:text-slate-200 transition-colors"
            >
              <UserIcon className="w-3.5 h-3.5 text-[#16B89A]" />
              Continue as Demo Student (Amina Hassan)
            </button>
            <button
              type="button"
              onClick={() => quickLogin('admin@deeqfinder.org', 'Admin123!', 'admin')}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border border-[#E5E7EB] dark:border-slate-700 hover:bg-[#F7F8FC] dark:hover:bg-slate-800 text-xs font-medium text-[#111827] dark:text-slate-200 transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-[#7657E8]" />
              Continue as Demo Administrator
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
