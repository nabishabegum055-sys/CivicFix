import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../services/api';
import { Sidebar } from '../components/Sidebar';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Building2,
  TrendingUp,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        setLoading(true);
        const res = await adminApi.getAnalytics();
        setAnalytics(res.data);
      } catch (err) {
        console.warn('Error loading admin analytics');
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  if (loading || !analytics) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 font-semibold">Generating municipal intelligence data...</p>
      </div>
    );
  }

  const overview = analytics?.overview || analytics?.kpis || {};
  const categoryDistribution = analytics?.categoryDistribution || {};
  const statusDistribution = analytics?.statusDistribution || {};
  const recentIssues = analytics?.recentIssues || [];

  const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'];

  const pieData = Object.keys(categoryDistribution || {}).map((key) => ({
    name: key,
    value: categoryDistribution[key],
  }));

  const barData = Object.keys(statusDistribution || {}).map((key) => ({
    status: key,
    count: statusDistribution[key],
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <Sidebar />

        <div className="flex-1 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                <span>Municipal AI Intelligence Portal</span>
              </div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
                Admin Triage & Analytics
              </h1>
              <p className="text-xs text-slate-500">
                Citywide infrastructure health metrics, dispatch queues, and SLA adherence.
              </p>
            </div>

            <Link
              to="/admin/issues"
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
            >
              <Layers className="w-4 h-4" />
              <span>Manage All Complaints</span>
            </Link>
          </div>

          {/* KPI Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Total Reported</span>
                <ShieldAlert className="w-4 h-4 text-purple-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 mt-2">{overview.totalIssues ?? 0}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Across all wards</div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Pending Triage</span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-amber-600 mt-2">
                {overview.reportedCount ?? overview.newIssues ?? 0}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Awaiting verification</div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Active Field Work</span>
                <TrendingUp className="w-4 h-4 text-blue-500" />
              </div>
              <div className="text-2xl font-black text-blue-600 mt-2">
                {overview.inProgressCount ?? overview.inProgressIssues ?? 0}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Crews deployed on-site</div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Verified Resolved</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-black text-emerald-600 mt-2">
                {overview.resolvedCount ?? overview.resolvedIssues ?? 0}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Closed with proof</div>
            </div>
          </div>

          {/* Visual Analytics Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Status Breakdown Bar Chart */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
              <h3 className="font-extrabold text-sm text-slate-900">Complaints Status Pipeline</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Distribution Pie Chart */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
              <h3 className="font-extrabold text-sm text-slate-900">Issue Category Breakdown</h3>
              <div className="h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-[11px]">
                {pieData.map((d, idx) => (
                  <div key={d.name} className="flex items-center gap-1">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    ></span>
                    <span className="font-semibold text-slate-700">{d.name}</span>
                    <span className="text-slate-400">({d.value})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Pending Triage Queue */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Recent Incident Submissions</h3>
                <p className="text-xs text-slate-500">Live feed of incoming citizen reports awaiting municipal review</p>
              </div>
              <Link to="/admin/issues" className="text-xs font-bold text-purple-600 hover:text-purple-700">
                View Full Queue →
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {recentIssues.slice(0, 5).map((issue: any) => (
                <div key={issue._id} className="py-3.5 flex items-center justify-between gap-4">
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
                        <span className="text-[10px] font-bold px-2 py-0.2 rounded bg-purple-100 text-purple-800">
                          {issue.category}
                        </span>
                        <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.2 rounded">
                          {issue.priority}
                        </span>
                      </div>
                      <h4 className="font-bold text-xs text-slate-900 truncate mt-0.5">{issue.title}</h4>
                      <p className="text-[11px] text-slate-500 truncate">{issue.address}</p>
                    </div>
                  </div>

                  <Link
                    to={`/issues/${issue._id}`}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-purple-50 hover:text-purple-700 text-slate-700 rounded-xl text-xs font-bold transition-colors flex-shrink-0 flex items-center gap-1"
                  >
                    <span>Triage</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
