import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Issue, Comment, IssueHistory } from '../types';
import { issueApi, adminApi, officerApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { MapView } from '../components/MapView';
import { Timeline } from '../components/Timeline';
import { BeforeAfterView } from '../components/BeforeAfterView';
import { AiAnalysisBadge } from '../components/AiAnalysisBadge';
import {
  ThumbsUp,
  Bookmark,
  MapPin,
  Clock,
  Sparkles,
  ShieldCheck,
  Building2,
  UserCheck,
  MessageSquare,
  Send,
  ArrowLeft,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
} from 'lucide-react';

export function IssueDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [issue, setIssue] = useState<Issue | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [histories, setHistories] = useState<IssueHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Admin/Officer action states
  const [actionModal, setActionModal] = useState<string | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolutionImage, setResolutionImage] = useState(
    'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80'
  );
  const [assignDept, setAssignDept] = useState('');

  useEffect(() => {
    if (id) fetchIssueDetails();
  }, [id]);

  const fetchIssueDetails = async () => {
    try {
      setLoading(true);
      const res = await issueApi.getIssueById(id!);
      setIssue(res.data.issue);
      setComments(res.data.comments || []);
      setHistories(res.data.histories || []);
    } catch (err: any) {
      toast.error('Failed to load issue details.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async () => {
    if (!isAuthenticated) {
      toast.info('Please log in to upvote.');
      return;
    }
    try {
      const res = await issueApi.toggleUpvote(issue!._id);
      setIssue((prev) =>
        prev
          ? {
              ...prev,
              priorityScore: res.data.priorityScore,
              upvotes: res.data.upvoted
                ? [...prev.upvotes, user!._id]
                : prev.upvotes.filter((uid) => uid !== user!._id),
            }
          : null
      );
      toast.success(res.data.upvoted ? 'Upvoted complaint!' : 'Upvote removed.');
    } catch (err) {
      toast.error('Error toggling upvote.');
    }
  };

  const handleFollow = async () => {
    if (!isAuthenticated) {
      toast.info('Please log in to follow notifications.');
      return;
    }
    try {
      const res = await issueApi.toggleFollow(issue!._id);
      setIssue((prev) =>
        prev
          ? {
              ...prev,
              followers: res.data.following
                ? [...prev.followers, user!._id]
                : prev.followers.filter((uid) => uid !== user!._id),
            }
          : null
      );
      toast.success(res.data.following ? 'Following updates for this issue!' : 'Unfollowed issue.');
    } catch (err) {
      toast.error('Error toggling follow.');
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    if (!isAuthenticated) {
      toast.info('Please log in to comment.');
      return;
    }

    try {
      setSubmittingComment(true);
      const res = await issueApi.addComment(issue!._id, commentText);
      setComments((prev) => [...prev, res.data.comment]);
      setCommentText('');
      toast.success('Comment posted.');
    } catch (err) {
      toast.error('Failed to post comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  // Quick Officer / Admin actions
  const handleOfficerStartWork = async () => {
    try {
      const res = await officerApi.startWork(issue!._id, 'Officer accepted work order & dispatched on site.');
      setIssue(res.data.issue);
      toast.success('Work order marked In Progress.');
      fetchIssueDetails();
    } catch (err) {
      toast.error('Failed to start work.');
    }
  };

  const handleOfficerResolve = async () => {
    if (!resolutionNotes.trim()) {
      toast.error('Please enter resolution notes.');
      return;
    }
    try {
      const res = await officerApi.resolveIssue(issue!._id, {
        resolutionNotes,
        resolutionImages: [resolutionImage],
      });
      setIssue(res.data.issue);
      setActionModal(null);
      toast.success('Issue marked Resolved! Before/after evidence generated.');
      fetchIssueDetails();
    } catch (err) {
      toast.error('Failed to resolve issue.');
    }
  };

  const handleAdminVerify = async () => {
    try {
      const res = await adminApi.verifyIssue(issue!._id, {
        priority: issue?.priority || 'High',
        adminNotes: 'Municipal desk verified complaint.',
      });
      setIssue(res.data.issue);
      toast.success('Complaint verified by Admin.');
      fetchIssueDetails();
    } catch (err) {
      toast.error('Verification failed.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 font-semibold">Loading complaint audit details...</p>
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Complaint Not Found</h2>
        <p className="text-xs text-slate-500">The requested issue ID could not be located in municipal records.</p>
        <Link to="/issues" className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold inline-block">
          Return to Explore
        </Link>
      </div>
    );
  }

  const hasUpvoted = user ? issue.upvotes?.includes(user._id) : false;
  const hasFollowed = user ? issue.followers?.includes(user._id) : false;

  const lat = issue.location?.coordinates?.[1] || 37.7749;
  const lng = issue.location?.coordinates?.[0] || -122.4194;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back Link */}
      <div className="flex items-center justify-between">
        <Link
          to="/issues"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Issues Feed</span>
        </Link>

        {/* Role-Specific Action Triggers */}
        {user?.role === 'admin' && (
          <div className="flex items-center gap-2">
            {issue.status === 'Reported' && (
              <button
                onClick={handleAdminVerify}
                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-xs"
              >
                Verify Report (Admin)
              </button>
            )}
            <Link
              to="/admin/issues"
              className="px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-xl"
            >
              Open in Admin Desk
            </Link>
          </div>
        )}

        {user?.role === 'officer' && (
          <div className="flex items-center gap-2">
            {issue.status === 'Assigned' && (
              <button
                onClick={handleOfficerStartWork}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Start Field Work</span>
              </button>
            )}
            {(issue.status === 'In Progress' || issue.status === 'Assigned') && (
              <button
                onClick={() => setActionModal('resolve')}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Submit Resolution Proof</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Issue Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800">
                {issue.category}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-slate-900 text-white">
                {issue.status}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-rose-100 text-rose-800">
                {issue.priority} Priority
              </span>
              <span className="text-xs font-mono text-slate-400">
                ID: {issue._id.slice(-6).toUpperCase()}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight leading-tight">
              {issue.title}
            </h1>

            <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap pt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <strong>{issue.address}</strong> ({issue.ward || 'Ward 3'})
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Reported {new Date(issue.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Upvote & Follow Action Buttons */}
          <div className="flex items-center gap-2 self-start">
            <button
              onClick={handleUpvote}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs shadow-xs transition-all active:scale-95 ${
                hasUpvoted
                  ? 'bg-emerald-600 text-white shadow-emerald-600/20'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <ThumbsUp className="w-4 h-4" />
              <span>{hasUpvoted ? 'Upvoted' : 'Upvote'}</span>
              <span className="ml-1 bg-white/20 px-1.5 py-0.5 rounded text-[10px]">
                {issue.upvotes?.length || 0}
              </span>
            </button>

            <button
              onClick={handleFollow}
              className={`p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                hasFollowed
                  ? 'bg-amber-50 text-amber-700 border-amber-300'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
              title="Follow issue status updates"
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Photos and Map Dual Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Photo Evidence */}
          <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 h-72">
            <img
              src={
                issue.images && issue.images[0]
                  ? issue.images[0]
                  : 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80'
              }
              alt={issue.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Pinpoint Location Map */}
          <div className="h-72">
            <MapView
              issues={[issue]}
              center={[lat, lng]}
              zoom={15}
              height="100%"
            />
          </div>
        </div>

        {/* Description Body */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Citizen Field Description
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed font-normal">
            {issue.description}
          </p>
        </div>

        {/* Assigned Department / Officer Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
            <Building2 className="w-5 h-5 text-purple-600" />
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Assigned Department</div>
              <div className="text-xs font-bold text-slate-900">
                {issue.assignedDepartment || 'Pending Assignment'}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
            <UserCheck className="w-5 h-5 text-blue-600" />
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Field Officer Dispatch</div>
              <div className="text-xs font-bold text-slate-900">
                {issue.assignedOfficerUser?.name || 'Central Municipal Crew'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Gemini AI Triage Badge */}
      {issue.aiAnalysis && (
        <AiAnalysisBadge analysis={issue.aiAnalysis} isFormReview={false} />
      )}

      {/* Verified Before/After Evidence if Resolved */}
      {issue.status === 'Resolved' && (
        <BeforeAfterView issue={issue} />
      )}

      {/* 5-Stage Visual Progress Timeline */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs">
        <h2 className="text-base font-extrabold text-slate-900 tracking-tight mb-6">
          Lifecycle Progression Timeline
        </h2>
        <Timeline issue={issue} histories={histories} />
      </div>

      {/* Community Comments Section */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs space-y-6">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-slate-700" />
          <h3 className="font-extrabold text-base text-slate-900">
            Community Comments ({comments.length})
          </h3>
        </div>

        {/* Comment Form */}
        <form onSubmit={handleAddComment} className="flex gap-3">
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder={
              isAuthenticated
                ? 'Add an update, note safety details, or verify status...'
                : 'Please log in to join community discussion...'
            }
            disabled={!isAuthenticated || submittingComment}
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!isAuthenticated || submittingComment || !commentText.trim()}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all disabled:opacity-50 flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Post</span>
          </button>
        </form>

        {/* Comments Feed */}
        <div className="space-y-3 pt-2">
          {comments.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No community comments posted yet.</p>
          ) : (
            comments.map((comment) => (
              <div
                key={comment._id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">{comment.userName}</span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                        comment.userRole === 'admin'
                          ? 'bg-purple-100 text-purple-800'
                          : comment.userRole === 'officer'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {comment.userRole}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {new Date(comment.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">{comment.content}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Officer Resolution Modal */}
      {actionModal === 'resolve' && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in">
            <h3 className="font-bold text-base text-slate-900">Submit Work Order Resolution Proof</h3>
            <p className="text-xs text-slate-500">
              Provide field remediation notes and verified after-photo to close this complaint.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Resolution Summary Notes</label>
              <textarea
                rows={3}
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="e.g. Filled cavity with hot-mix asphalt, compacted and restored lane clearance."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">After-Photo Proof (URL/Base64)</label>
              <input
                type="text"
                value={resolutionImage}
                onChange={(e) => setResolutionImage(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
              />
              <img src={resolutionImage} alt="After Preview" className="w-full h-32 object-cover rounded-xl mt-2 border" />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setActionModal(null)}
                className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleOfficerResolve}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
              >
                Confirm & Mark Resolved
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
