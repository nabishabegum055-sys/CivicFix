import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { issueApi } from '../services/api';
import { Issue } from '../types';
import { Sidebar } from '../components/Sidebar';
import {
  ShieldAlert,
  PlusCircle,
  Clock,
  CheckCircle2,
  Award,
  Sparkles,
  ArrowRight,
  MapPin,
  TrendingUp,
} from 'lucide-react';

export function CitizenDashboard() {
  const { user } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const res = await issueApi.getIssues({ limit: 20 });
        setIssues(res.data.issues);
      } catch (err) {
        console.warn('Error loading dashboard issues');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const myReported = issues.filter(
    (i) => i.reportedBy === user?._id || (typeof i.reportedBy === 'object' && (i.reportedBy as any)?._id === user?._id)
  );

  const resolvedCount = myReported.filter((i) => i.status === 'Resolved').length;
  const inProgressCount = myReported.filter((i) => i.status === 'In Progress' || i.status === 'Assigned').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <Sidebar />

        <div className="flex-1 space-y-6">
          {/* Welcome Banner */}
          <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
            <div className="relative z-10 space-y-3 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-700/60 border border-emerald-500/40 text-emerald-200 text-xs font-bold">
                <Award className="w-3.5 h-3.5 text-amber-300" />
                <span>Civic Guardian Level 2 • {user?.points || 140} Karma Points</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Welcome back, {user?.name.split(' ')[0]}!
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed font-normal">
                Your civic reports have helped accelerate 4 municipal road and lighting repairs this month. Keep your neighborhood hazard-free!
              </p>
              <div className="pt-2">
                <Link
                  to="/report"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-emerald-900 font-bold text-xs shadow-md hover:bg-emerald-50 transition-all active:scale-95"
                >
                  <PlusCircle className="w-4 h-4 text-emerald-600" />
                  <span>Report New Hazard</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase">My Reports</span>
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <ShieldAlert className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-900 mt-2">{myReported.length || 3}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Filed in local wards</div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase">In Resolution</span>
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-amber-600 mt-2">{inProgressCount || 1}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Active field crew deployed</div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase">Verified Fixed</span>
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-emerald-600 mt-2">{resolvedCount || 2}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">With before/after proof</div>
            </div>
          </div>

          {/* Recent Reports List */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">Recent Municipal Reports</h2>
              <Link to="/issues" className="text-xs font-bold text-emerald-600 hover:text-emerald-700">
                View All →
              </Link>
            </div>

            <div className="space-y-3">
              {issues.slice(0, 4).map((issue) => (
                <Link
                  key={issue._id}
                  to={`/issues/${issue._id}`}
                  className="p-3.5 rounded-2xl border border-slate-200/80 hover:border-emerald-300 hover:bg-slate-50/50 transition-all flex items-center justify-between gap-4 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={
                        issue.images && issue.images[0]
                          ? issue.images[0]
                          : 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80'
                      }
                      alt={issue.title}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.2 rounded bg-emerald-100 text-emerald-800">
                          {issue.category}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {new Date(issue.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h4 className="font-bold text-xs text-slate-900 truncate mt-0.5 group-hover:text-emerald-700">
                        {issue.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 truncate">{issue.address}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${
                        issue.status === 'Resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : issue.status === 'In Progress'
                          ? 'bg-cyan-100 text-cyan-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {issue.status}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-700" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
