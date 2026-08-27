import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { issueApi } from '../services/api';
import { Issue } from '../types';
import { Sidebar } from '../components/Sidebar';
import { ShieldAlert, PlusCircle, ArrowRight, MapPin, Sparkles, ThumbsUp } from 'lucide-react';

export function MyIssuesPage() {
  const { user } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [tab, setTab] = useState<'reported' | 'followed'>('reported');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadIssues() {
      try {
        setLoading(true);
        const res = await issueApi.getIssues({ limit: 100 });
        setIssues(res.data.issues);
      } catch (err) {
        console.warn('Error loading issues');
      } finally {
        setLoading(false);
      }
    }
    loadIssues();
  }, []);

  const reportedIssues = issues.filter(
    (i) => i.reportedBy === user?._id || (typeof i.reportedBy === 'object' && (i.reportedBy as any)?._id === user?._id)
  );

  const followedIssues = issues.filter((i) => i.followers?.includes(user?._id || ''));

  const currentList = tab === 'reported' ? reportedIssues : followedIssues;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <Sidebar />

        <div className="flex-1 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                My Reported Complaints
              </h1>
              <p className="text-xs text-slate-500">
                Track status changes, officer work orders, and resolution photos for your reports.
              </p>
            </div>
            <Link
              to="/report"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Report New Issue</span>
            </Link>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-slate-200 gap-6 text-xs font-bold">
            <button
              onClick={() => setTab('reported')}
              className={`pb-3 border-b-2 transition-colors ${
                tab === 'reported'
                  ? 'border-emerald-600 text-emerald-700 font-extrabold'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              Submitted by Me ({reportedIssues.length})
            </button>
            <button
              onClick={() => setTab('followed')}
              className={`pb-3 border-b-2 transition-colors ${
                tab === 'followed'
                  ? 'border-emerald-600 text-emerald-700 font-extrabold'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              Followed Updates ({followedIssues.length})
            </button>
          </div>

          {/* List */}
          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : currentList.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
              <ShieldAlert className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">No Complaints In This View</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {tab === 'reported'
                  ? "You haven't filed any civic complaints yet. Help improve your city today!"
                  : "You aren't following any issues yet. Click the bookmark icon on any issue to receive notifications."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {currentList.map((issue) => (
                <Link
                  key={issue._id}
                  to={`/issues/${issue._id}`}
                  className="p-4 bg-white rounded-2xl border border-slate-200 hover:border-emerald-300 hover:shadow-sm transition-all flex items-center justify-between gap-4 group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={
                        issue.images && issue.images[0]
                          ? issue.images[0]
                          : 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80'
                      }
                      alt={issue.title}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 flex-shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          {issue.category}
                        </span>
                        <span className="text-[10px] font-semibold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded">
                          {issue.priority}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Score {issue.priorityScore}
                        </span>
                      </div>
                      <h3 className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 truncate">
                        {issue.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{issue.address}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-right hidden sm:block">
                      <div className="text-xs font-bold text-slate-800">{issue.status}</div>
                      <div className="text-[10px] text-slate-400">
                        {new Date(issue.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-800" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
