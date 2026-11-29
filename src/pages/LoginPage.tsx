import React, { useEffect, useState } from 'react';
import { KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { apiRequest } from '../lib/api.ts';
import type { AuthUser } from '../types/index.ts';

export const LoginPage: React.FC = () => {
  const { setSession, navigate, showToast } = useApp();
  const [mode, setMode] = useState<'login' | 'customer' | 'recover' | 'bootstrap'>('login');
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false);
  const [envPasscodeRequired, setEnvPasscodeRequired] = useState(false);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Customer / Bootstrap fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [bootstrapPasscode, setBootstrapPasscode] = useState('');

  // Password recovery fields
  const [resetEmail, setResetEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiRequest<{ needsAdminSetup: boolean; envPasscodeConfigured: boolean }>(
      '/api/auth/bootstrap-status'
    )
      .then((res) => {
        setNeedsAdminSetup(res.needsAdminSetup);
        setEnvPasscodeRequired(res.envPasscodeConfigured);
      })
      .catch(() => {});
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      setSession(res.token, res.user);
      showToast(`Welcome back, ${res.user.full_name}`, 'success');
      if (['super_admin', 'admin', 'regional_manager'].includes(res.user.role)) {
        navigate('admin');
      } else if (res.user.memberId) {
        navigate('erp');
      } else {
        navigate('product');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Login failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBootstrapAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/bootstrap-admin', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, mobile, password, bootstrapPasscode }),
      });
      setSession(res.token, res.user);
      setNeedsAdminSetup(false);
      showToast('Super Admin account initialized securely.', 'success');
      navigate('admin');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Admin setup failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: AuthUser }>(
        '/api/auth/register-customer',
        {
          method: 'POST',
          body: JSON.stringify({ fullName, email, mobile, password }),
        }
      );
      setSession(res.token, res.user);
      showToast('Customer account created.', 'success');
      navigate('product');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Registration failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest<{ message: string; previewResetToken?: string }>(
        '/api/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({ email: resetEmail }),
        }
      );
      setResetMessage(
        res.previewResetToken
          ? `${res.message} Recovery Token: ${res.previewResetToken}`
          : res.message
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Request failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: resetToken, newPassword }),
      });
      showToast(res.message, 'success');
      setMode('login');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Reset failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      {needsAdminSetup && (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-300 space-y-2">
          <div className="flex items-center gap-2 text-amber-950 font-semibold text-sm">
            <ShieldCheck className="w-5 h-5 text-amber-700" />
            <span>First-Run Super Admin Setup Available</span>
          </div>
          <p className="text-xs text-amber-900">
            No Super Admin account has been claimed on this deployment yet. Claim the initial Super Admin account now before sharing the portal.
          </p>
          <button
            type="button"
            onClick={() => setMode('bootstrap')}
            className="px-3 py-1.5 bg-[#0B162C] text-white text-xs font-semibold rounded"
          >
            Claim Super Admin Account
          </button>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`px-3 py-1.5 text-xs font-semibold rounded ${
              mode === 'login' ? 'bg-[#0B162C] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Portal Login
          </button>
          <button
            type="button"
            onClick={() => setMode('customer')}
            className={`px-3 py-1.5 text-xs font-semibold rounded ${
              mode === 'customer' ? 'bg-[#0B162C] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Customer Sign-Up
          </button>
          <button
            type="button"
            onClick={() => setMode('recover')}
            className={`px-3 py-1.5 text-xs font-semibold rounded ${
              mode === 'recover' ? 'bg-[#0B162C] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Password Recovery
          </button>
          {needsAdminSetup && (
            <button
              type="button"
              onClick={() => setMode('bootstrap')}
              className={`px-3 py-1.5 text-xs font-semibold rounded ${
                mode === 'bootstrap'
                  ? 'bg-[#B91C1C] text-white'
                  : 'text-[#B91C1C] hover:bg-red-50'
              }`}
            >
              Super Admin Setup
            </button>
          )}
        </div>

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900">Member &amp; Admin Login</h1>
              <p className="text-xs text-slate-600 mt-1">
                ভারতের প্রথম ডুয়েল-লেগ ডিজিটাল ভিডিও অ্যাড ও কনজিউমার ডিরেক্ট সেলিং প্রতিষ্ঠান।
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Sign in with your Member ID (e.g. WVDH100001), Email, or Mobile Number.
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Member ID / Email / Mobile
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold rounded disabled:opacity-50"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-500">Want to join as a distributor?</span>
              <button
                type="button"
                onClick={() => navigate('join')}
                className="font-semibold text-[#0B162C] hover:text-[#B91C1C]"
              >
                Free 5-Step Registration →
              </button>
            </div>
          </form>
        )}

        {mode === 'customer' && (
          <form onSubmit={handleCustomerRegister} className="space-y-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900">
                Ordinary Customer Account
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Shop WVDH consumer products directly without joining the distributor network.
              </p>
            </div>
            <input
              type="text"
              required
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
            />
            <input
              type="tel"
              required
              placeholder="10-digit Mobile Number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Password (min 8 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#0B162C] text-white text-sm font-semibold rounded"
            >
              <UserPlus className="w-4 h-4" />
              <span>Create Customer Account</span>
            </button>
          </form>
        )}

        {mode === 'recover' && (
          <div className="space-y-6">
            <form onSubmit={handleRequestReset} className="space-y-3">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#B91C1C]" />
                <h1 className="font-display text-xl font-bold text-slate-900">Password Recovery</h1>
              </div>
              <input
                type="email"
                required
                placeholder="Enter registered email address"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-[#0B162C] text-white text-xs font-semibold rounded"
              >
                Request Recovery Token
              </button>
              {resetMessage && (
                <p className="text-xs p-3 rounded bg-slate-50 border border-slate-200 font-mono-num break-all">
                  {resetMessage}
                </p>
              )}
            </form>

            <form onSubmit={handleConfirmReset} className="space-y-3 pt-4 border-t border-slate-200">
              <p className="text-xs font-semibold text-slate-700">Apply Recovery Token</p>
              <input
                type="text"
                required
                placeholder="Recovery Token"
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-num border border-slate-300 rounded"
              />
              <input
                type="password"
                required
                minLength={8}
                placeholder="New Password (min 8 chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-[#B91C1C] text-white text-xs font-semibold rounded"
              >
                Reset Password
              </button>
            </form>
          </div>
        )}

        {mode === 'bootstrap' && needsAdminSetup && (
          <form onSubmit={handleBootstrapAdmin} className="space-y-4">
            <div>
              <h1 className="font-display text-xl font-bold text-slate-900">
                Initialize Super Admin Account
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                One-time cryptographic setup. Automatically locks once the first Super Admin is created.
              </p>
            </div>
            <input
              type="text"
              required
              placeholder="Super Admin Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
            />
            <input
              type="email"
              required
              placeholder="Corporate Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
            />
            <input
              type="tel"
              required
              placeholder="10-digit Mobile Number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Strong Password (min 8 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
            />
            {envPasscodeRequired && (
              <input
                type="password"
                required
                placeholder="ADMIN_BOOTSTRAP_PASSCODE from server .env"
                value={bootstrapPasscode}
                onChange={(e) => setBootstrapPasscode(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
              />
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#B91C1C] text-white text-sm font-semibold rounded"
            >
              Claim Super Admin &amp; Open Control Panel
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
