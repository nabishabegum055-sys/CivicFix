import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Sidebar } from '../components/Sidebar';
import { Award, ShieldCheck, User, Mail, Phone, Building2, Save } from 'lucide-react';

export function ProfilePage() {
  const { user, updateUserProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [isSaving, setIsSaving] = useState(false);

  const badges = [
    { name: 'First Responder', icon: '🎖️', desc: 'Reported your first verified hazard' },
    { name: 'Pothole Patrol', icon: '🕳️', desc: 'Identified 3+ road surface defects' },
    { name: 'Community Upvoter', icon: '👍', desc: 'Contributed 5+ verification votes' },
    { name: 'Civic Guardian', icon: '🛡️', desc: 'Achieved 100+ civic karma points' },
  ];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await updateUserProfile({ name, phone });
    setIsSaving(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <Sidebar />

        <div className="flex-1 space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Citizen Profile</h1>
            <p className="text-xs text-slate-500">Manage account information, contact credentials, and view civic badges.</p>
          </div>

          {/* Karma Points Card */}
          <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-3xl p-6 text-white shadow-md flex items-center justify-between flex-wrap gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-amber-100 uppercase tracking-wider">Civic Karma Level</div>
              <div className="text-3xl font-black">{user?.points || 140} Points</div>
              <div className="text-xs text-amber-100">Top 5% of proactive neighborhood contributors</div>
            </div>
            <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-md">
              <Award className="w-10 h-10 text-white" />
            </div>
          </div>

          {/* Badges Earned */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">Community Badges</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {badges.map((b) => (
                <div key={b.name} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-1.5">
                  <div className="text-2xl">{b.icon}</div>
                  <div className="text-xs font-bold text-slate-900">{b.name}</div>
                  <div className="text-[11px] text-slate-500">{b.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Profile Form */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">Personal Information</h2>
            <form onSubmit={handleSave} className="space-y-4 max-w-lg">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Email Address (Read-only)</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full pl-10 pr-4 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Contact Phone</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
