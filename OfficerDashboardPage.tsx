import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { officerApi } from '../services/api';
import { Issue } from '../types';
import { Sidebar } from '../components/Sidebar';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  Wrench,
  CheckCircle2,
  Clock,
  MapPin,
  Camera,
  ArrowRight,
  Sparkles,
  Upload,
} from 'lucide-react';

export function OfficerDashboardPage() {
  const { user } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolutionImage, setResolutionImage] = useState(
    'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80'
  );
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    fetchOfficerTasks();
  }, [filter]);

  const fetchOfficerTasks = async () => {
    try {
      setLoading(true);
      const res = await officerApi.getIssues({
        status: filter !== 'All' ? filter : undefined,
      });
      setIssues(res.data.issues || []);
    } catch (err) {
      toast.error('Failed to load officer task dispatch.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartWork = async (issueId: string) => {
    try {
      await officerApi.startWork(issueId, 'Officer accepted task and commenced field remediation.');
      toast.success('Task status updated to In Progress.');
      fetchOfficerTasks();
    } catch (err) {
      toast.error('Error starting work.');
    }
  };

  const handleOpenResolveModal = (issue: Issue) => {
    setSelectedIssue(issue);
    setResolutionNotes(`Completed remediation for ${issue.title} according to municipal safety code.`);
    setShowResolveModal(true);
  };

  const handleExecuteResolution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIssue || !resolutionNotes.trim()) return;

    try {
      setSubmitting(true);
      await officerApi.resolveIssue(selectedIssue._id, {
        resolutionNotes,
        resolutionImages: [resolutionImage],
      });

      toast.success('Resolution proof submitted! Citizen notified.');
      setShowResolveModal(false);
      fetchOfficerTasks();
    } catch (err) {
      toast.error('Error resolving task.');
    } finally {
      setSubmitting(false);
    }
  };

  const assignedCount = issues.filter((i) => i.status === 'Assigned').length;
  const inProgressCount = issues.filter((i) => i.status === 'In Progress').length;
  const resolvedCount = issues.filter((i) => i.status === 'Resolved').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <Sidebar />

        <div className="flex-1 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                <Wrench className="w-3.5 h-3.5 text-blue-600" />
                <span>Field Operations Command Desk</span>
              </div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
                Field Officer Work Orders
              </h1>
              <p className="text-xs text-slate-500">
                Department: <strong className="text-slate-800">{user?.department || 'Road Infrastructure & Potholes Division'}</strong>
              </p>
            </div>

            <Link
              to="/map"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
            >
              <MapPin className="w-4 h-4" />
              <span>View Field Map</span>
            </Link>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <div className="text-xs font-bold text-slate-500 uppercase">Assigned Tasks</div>
              <div className="text-2xl font-black text-purple-600 mt-1">{assignedCount}</div>
              <div className="text-[11px] text-slate-400">Awaiting field start</div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <div className="text-xs font-bold text-slate-500 uppercase">In Remediation</div>
              <div className="text-2xl font-black text-blue-600 mt-1">{inProgressCount}</div>
              <div className="text-[11px] text-slate-400">Crews deployed on-site</div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <div className="text-xs font-bold text-slate-500 uppercase">Completed Fixes</div>
              <div className="text-2xl font-black text-emerald-600 mt-1">{resolvedCount}</div>
              <div className="text-[11px] text-slate-400">With verified after-proof</div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex border-b border-slate-200 gap-6 text-xs font-bold">
            {['All', 'Assigned', 'In Progress', 'Resolved'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`pb-3 border-b-2 transition-colors ${
                  filter === tab
                    ? 'border-blue-600 text-blue-700 font-extrabold'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                {tab} Tasks
              </button>
            ))}
          </div>

          {/* Tasks List */}
          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : issues.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
              <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">No Dispatched Work Orders</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No active complaints are currently assigned under this status.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {issues.map((issue) => (
                <div
                  key={issue._id}
                  className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-4 hover:border-blue-200 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={
                          issue.images && issue.images[0]
                            ? issue.images[0]
                            : 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80'
                        }
                        alt={issue.title}
                        className="w-14 h-14 rounded-2xl object-cover border border-slate-200 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.2 rounded bg-blue-100 text-blue-800">
                            {issue.category}
                          </span>
                          <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.2 rounded">
                            {issue.priority} Priority
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            Score {issue.priorityScore}
                          </span>
                        </div>
                        <h3 className="font-bold text-sm text-slate-900 truncate mt-0.5">{issue.title}</h3>
                        <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{issue.address}</span>
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 self-start sm:self-center">
                      {issue.status === 'Assigned' && (
                        <button
                          onClick={() => handleStartWork(issue._id)}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                        >
                          <Wrench className="w-3.5 h-3.5" />
                          <span>Commence Work</span>
                        </button>
                      )}

                      {issue.status === 'In Progress' && (
                        <button
                          onClick={() => handleOpenResolveModal(issue)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <span>Submit Resolution Proof</span>
                        </button>
                      )}

                      {issue.status === 'Resolved' && (
                        <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Resolved</span>
                        </span>
                      )}

                      <Link
                        to={`/issues/${issue._id}`}
                        className="p-2 text-slate-400 hover:text-slate-800 rounded-xl hover:bg-slate-50"
                        title="View Full Issue"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>

                  {issue.adminNotes && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
                      <span className="font-bold text-slate-800">Dispatch Notes: </span>
                      {issue.adminNotes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Resolve Work Order Modal */}
      {showResolveModal && selectedIssue && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in">
            <div className="flex items-center gap-2 text-emerald-800">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h3 className="font-extrabold text-base">Submit Verified Resolution Evidence</h3>
            </div>
            <p className="text-xs text-slate-500">
              Completing work order for: <strong className="text-slate-800">{selectedIssue.title}</strong>
            </p>

            <form onSubmit={handleExecuteResolution} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Field Remediation Notes
                </label>
                <textarea
                  rows={3}
                  required
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Describe repairs made, materials used, and safety clearances..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  After-Resolution Photo Proof (URL/Base64)
                </label>
                <input
                  type="text"
                  required
                  value={resolutionImage}
                  onChange={(e) => setResolutionImage(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                />

                <div className="mt-2 relative rounded-xl overflow-hidden border border-slate-200 h-36 bg-slate-100">
                  <img
                    src={resolutionImage}
                    alt="Resolution Evidence Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">
                    Resolution Proof Preview
                  </div>
                </div>

                {/* Sample Photo Selectors */}
                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setResolutionImage(
                        'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80'
                      )
                    }
                    className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg hover:bg-slate-200"
                  >
                    Sample Clean Road
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setResolutionImage(
                        'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=800&q=80'
                      )
                    }
                    className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg hover:bg-slate-200"
                  >
                    Sample Cleared Drainage
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowResolveModal(false)}
                  className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Submitting...' : 'Sign Off & Mark Resolved'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
