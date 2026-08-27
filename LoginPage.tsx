import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, Mail, Lock, Sparkles, ArrowRight, UserCheck, ShieldCheck } from 'lucide-react';

export function LoginPage() {
  const { login, demoLoginAs, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setSubmitting(true);
    const success = await login(email, password);
    setSubmitting(false);

    if (success) {
      if (email.includes('admin')) navigate('/admin');
      else if (email.includes('officer')) navigate('/officer');
      else navigate(from);
    }
  };

  const handleDemoClick = async (role: 'citizen' | 'admin' | 'officer') => {
    await demoLoginAs(role);
    if (role === 'admin') navigate('/admin');
    else if (role === 'officer') navigate('/officer');
    else navigate('/dashboard');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white mx-auto shadow-md shadow-emerald-600/20">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Sign In to CivicFix AI</h2>
          <p className="text-xs text-slate-500">
            Access citizen reporting, officer tasking, or municipal triage.
          </p>
        </div>

        {/* Quick Demo Accounts for Hackathon Reviewers */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>1-Click Hackathon Demo Login</span>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleDemoClick('citizen')}
              className="p-2 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 text-center transition-all hover:border-emerald-300"
            >
              <div className="text-base">👤</div>
              <div className="text-[11px] font-bold text-slate-800">Citizen</div>
              <div className="text-[9px] text-slate-400">Aarav</div>
            </button>
            <button
              type="button"
              onClick={() => handleDemoClick('admin')}
              className="p-2 rounded-xl bg-white hover:bg-purple-50 border border-slate-200 text-center transition-all hover:border-purple-300"
            >
              <div className="text-base">🏛️</div>
              <div className="text-[11px] font-bold text-purple-900">Admin</div>
              <div className="text-[9px] text-slate-400">Sarah</div>
            </button>
            <button
              type="button"
              onClick={() => handleDemoClick('officer')}
              className="p-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 text-center transition-all hover:border-blue-300"
            >
              <div className="text-base">👷</div>
              <div className="text-[11px] font-bold text-blue-900">Officer</div>
              <div className="text-[9px] text-slate-400">Rajesh</div>
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="citizen@civicfix.org"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || isLoading}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md shadow-emerald-600/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {submitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-xs text-slate-500">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-emerald-600 hover:text-emerald-700 underline">
            Register as a Citizen
          </Link>
        </div>
      </div>
    </div>
  );
}
