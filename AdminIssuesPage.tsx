import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { issueApi, adminApi } from '../services/api';
import { Issue, Department, User } from '../types';
import { Sidebar } from '../components/Sidebar';
import { useToast } from '../context/ToastContext';
import {
  ShieldAlert,
  CheckCircle2,
  UserCheck,
  Building2,
  XCircle,
  Clock,
  Filter,
  Eye,
  Sparkles,
  ArrowUpDown,
  Search,
} from 'lucide-react';

export function AdminIssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  // Filters
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  // Modals
  const [activeModal, setActiveModal] = useState<'verify' | 'assign' | 'reject' | 'resolve' | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);

  // Form states
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedOfficer, setSelectedOfficer] = useState('');
  const [priorityOverride, setPriorityOverride] = useState('High');
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [issuesRes, deptsRes, usersRes] = await Promise.all([
        issueApi.getIssues({ status: statusFilter !== 'All' ? statusFilter : undefined, limit: 100 }),
        adminApi.getDepartments(),
        adminApi.getUsers(),
      ]);

      setIssues(issuesRes.data.issues);
      setDepartments(deptsRes.data.departments || []);
      setUsers(usersRes.data.users || []);
    } catch (err) {
      toast.error('Failed to load administrative complaints list.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAssignModal = (issue: Issue) => {
    setSelectedIssue(issue);
    setSelectedDept(issue.assignedDepartment || departments[0]?.name || 'Road Infrastructure & Potholes Division');
    setSelectedOfficer('');
    setPriorityOverride(issue.priority);
    setAdminNotes(issue.adminNotes || '');
    setActiveModal('assign');
  };

  const handleExecuteAssign = async () => {
    if (!selectedIssue) return;
    try {
      await adminApi.assignIssue(selectedIssue._id, {
        department: selectedDept,
        officerId: selectedOfficer || undefined,
        priority: priorityOverride,
        adminNotes,
      });
      toast.success('Complaint successfully assigned to department!');
      setActiveModal(null);
      fetchData();
    } catch (err) {
      toast.error('Failed to assign complaint.');
    }
  };

  const handleExecuteVerify = async (issue: Issue) => {
    try {
      await adminApi.verifyIssue(issue._id, {
        priority: issue.priority,
        adminNotes: 'Verified by municipal desk.',
      });
      toast.success('Complaint verified.');
      fetchData();
    } catch (err) {
      toast.error('Verification failed.');
    }
  };

  const handleOpenRejectModal = (issue: Issue) => {
    setSelectedIssue(issue);
    setRejectionReason('');
    setActiveModal('reject');
  };

  const handleExecuteReject = async () => {
    if (!selectedIssue || !rejectionReason.trim()) {
      toast.error('Please enter a rejection reason.');
      return;
    }
    try {
      await adminApi.rejectIssue(selectedIssue._id, { rejectionReason });
      toast.success('Complaint marked rejected.');
      setActiveModal(null);
      fetchData();
    } catch (err) {
      toast.error('Failed to reject complaint.');
    }
  };

  const filteredIssues = issues.filter((i) => {
    const matchesSearch =
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.address.toLowerCase().includes(search.toLowerCase()) ||
      i.category.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const officers = users.filter((u) => u.role === 'officer');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <Sidebar />

        <div className="flex-1 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Municipal Complaints Management
              </h1>
              <p className="text-xs text-slate-500">
                Triage, verify, dispatch to field departments, and track SLA resolution times.
              </p>
            </div>
          </div>

          {/* Search & Filter Controls */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search complaints by keyword, address, category..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-bold text-slate-500">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
              >
                <option value="All">All Statuses</option>
                <option value="Reported">Reported (Pending Triage)</option>
                <option value="Verified">Verified</option>
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Complaints Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Complaint</th>
                    <th className="p-4">Category & Priority</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Department / Officer</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-400 font-semibold">
                        Loading complaints records...
                      </td>
                    </tr>
                  ) : filteredIssues.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-400">
                        No complaints match your criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredIssues.map((issue) => (
                      <tr key={issue._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-4 min-w-[220px]">
                          <div className="flex items-center gap-3">
                            <img
                              src={
                                issue.images && issue.images[0]
                                  ? issue.images[0]
                                  : 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80'
                              }
                              alt={issue.title}
                              className="w-10 h-10 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                            />
                            <div className="min-w-0">
                              <Link
                                to={`/issues/${issue._id}`}
                                className="font-bold text-xs text-slate-900 hover:text-purple-700 truncate block"
                              >
                                {issue.title}
                              </Link>
                              <div className="text-[11px] text-slate-400 truncate">{issue.address}</div>
                            </div>
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="space-y-1">
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800">
                              {issue.category}
                            </span>
                            <div>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                                  issue.priority === 'Critical'
                                    ? 'bg-rose-100 text-rose-800'
                                    : issue.priority === 'High'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {issue.priority} (Score {issue.priorityScore})
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="p-4">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                              issue.status === 'Resolved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : issue.status === 'In Progress'
                                ? 'bg-cyan-100 text-cyan-800'
                                : issue.status === 'Assigned'
                                ? 'bg-purple-100 text-purple-800'
                                : issue.status === 'Verified'
                                ? 'bg-blue-100 text-blue-800'
                                : issue.status === 'Rejected'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {issue.status}
                          </span>
                        </td>

                        <td className="p-4">
                          <div className="text-xs font-semibold text-slate-800">
                            {issue.assignedDepartment || (
                              <span className="text-slate-400 italic">Unassigned</span>
                            )}
                          </div>
                          {issue.assignedOfficerUser?.name && (
                            <div className="text-[11px] text-slate-500">
                              Officer: {issue.assignedOfficerUser.name}
                            </div>
                          )}
                        </td>

                        <td className="p-4 text-right space-x-1 whitespace-nowrap">
                          {issue.status === 'Reported' && (
                            <button
                              onClick={() => handleExecuteVerify(issue)}
                              className="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg font-bold text-[11px] transition-colors"
                            >
                              Verify
                            </button>
                          )}

                          <button
                            onClick={() => handleOpenAssignModal(issue)}
                            className="px-2.5 py-1 bg-purple-50 text-purple-700 hover:bg-purple-100 rounded-lg font-bold text-[11px] transition-colors"
                          >
                            Assign / Dispatch
                          </button>

                          {issue.status !== 'Rejected' && issue.status !== 'Resolved' && (
                            <button
                              onClick={() => handleOpenRejectModal(issue)}
                              className="px-2 py-1 text-rose-600 hover:bg-rose-50 rounded-lg font-bold text-[11px] transition-colors"
                            >
                              Reject
                            </button>
                          )}

                          <Link
                            to={`/issues/${issue._id}`}
                            className="px-2 py-1 text-slate-400 hover:text-slate-900 rounded-lg font-bold text-[11px]"
                          >
                            View →
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Assignment Modal */}
      {activeModal === 'assign' && selectedIssue && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in">
            <h3 className="font-extrabold text-base text-slate-900">
              Assign Municipal Department & Officer
            </h3>
            <p className="text-xs text-slate-500">
              Dispatches work order for: <strong className="text-slate-800">{selectedIssue.title}</strong>
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Department</label>
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                >
                  {departments.map((d) => (
                    <option key={d._id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Assigned Field Officer</label>
                <select
                  value={selectedOfficer}
                  onChange={(e) => setSelectedOfficer(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                >
                  <option value="">-- Auto-Dispatch Central Crew --</option>
                  {officers.map((o) => (
                    <option key={o._id} value={o._id}>
                      {o.name} ({o.department || 'Field Officer'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Priority Override</label>
                <select
                  value={priorityOverride}
                  onChange={(e) => setPriorityOverride(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                >
                  <option value="Critical">Critical (Immediate dispatch &lt; 12 hrs)</option>
                  <option value="High">High (&lt; 48 hrs)</option>
                  <option value="Medium">Medium (Scheduled maintenance)</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Admin Dispatch Notes</label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="e.g. Verified cavity. Ensure barrier cones deployed before filling."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setActiveModal(null)}
                className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteAssign}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold"
              >
                Confirm Dispatch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {activeModal === 'reject' && selectedIssue && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in">
            <h3 className="font-extrabold text-base text-rose-900">Reject Complaint</h3>
            <p className="text-xs text-slate-500">
              Provide a clear reason for rejecting this complaint. The reporting citizen will receive a notification.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reason for Rejection</label>
              <textarea
                rows={3}
                required
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Duplicate report of #RD-894 or private residential property outside city jurisdiction."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setActiveModal(null)}
                className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteReject}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold"
              >
                Reject Complaint
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
