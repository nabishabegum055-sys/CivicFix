import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Issue } from '../types';
import { issueApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  Filter,
  ThumbsUp,
  MapPin,
  Clock,
  Sparkles,
  ArrowUpDown,
  Building2,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Eye,
} from 'lucide-react';

export function ExploreIssuesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [issues, setIssues] = useState<Issue[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [status, setStatus] = useState(searchParams.get('status') || 'All');
  const [priority, setPriority] = useState(searchParams.get('priority') || 'All');
  const [sortBy, setSortBy] = useState('priorityScore');

  useEffect(() => {
    fetchIssues();
  }, [category, status, priority, sortBy]);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const res = await issueApi.getIssues({
        search: search || undefined,
        category: category !== 'All' ? category : undefined,
        status: status !== 'All' ? status : undefined,
        priority: priority !== 'All' ? priority : undefined,
        sortBy,
        limit: 50,
      });

      setIssues(res.data.issues);
      setTotal(res.data.total);
    } catch (err) {
      toast.error('Failed to load issues feed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchIssues();
  };

  const handleUpvote = async (issueId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info('Please log in to upvote issues.');
      return;
    }
    try {
      const res = await issueApi.toggleUpvote(issueId);
      setIssues((prev) =>
        prev.map((item) =>
          item._id === issueId
            ? {
                ...item,
                priorityScore: res.data.priorityScore,
                upvotes: res.data.upvoted
                  ? [...item.upvotes, user!._id]
                  : item.upvotes.filter((id) => id !== user!._id),
              }
            : item
        )
      );
      toast.success(res.data.upvoted ? 'Issue upvoted!' : 'Upvote removed.');
    } catch (err) {
      toast.error('Error toggling upvote.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Resolved':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'In Progress':
        return 'bg-cyan-100 text-cyan-800 border-cyan-200';
      case 'Assigned':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Verified':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Rejected':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-amber-100 text-amber-800 border-amber-200';
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'Critical':
        return 'bg-rose-900 text-white font-bold';
      case 'High':
        return 'bg-rose-100 text-rose-800';
      case 'Medium':
        return 'bg-amber-100 text-amber-800';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const categoriesList = [
    'All',
    'Pothole',
    'Road Damage',
    'Garbage',
    'Water Leakage',
    'Drainage',
    'Broken Streetlight',
    'Electricity',
    'Fallen Tree',
    'Public Property Damage',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
            Explore Civic Issues
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time public incident catalog • Showing {issues.length} of {total} verified reports
          </p>
        </div>

        <Link
          to="/map"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold shadow-2xs transition-all self-start sm:self-auto"
        >
          <MapPin className="w-4 h-4 text-emerald-600" />
          <span>Switch to Map View</span>
        </Link>
      </div>

      {/* Search & Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, street landmark, or ward..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            Search
          </button>
        </form>

        {/* Category Horizontal Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categoriesList.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                category === cat
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200/80 text-slate-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Secondary Filter Dropdowns */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1 text-slate-500 font-semibold">
              <Filter className="w-3.5 h-3.5" />
              <span>Status:</span>
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 font-semibold focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Reported">Reported</option>
              <option value="Verified">Verified</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>

            <div className="flex items-center gap-1 text-slate-500 font-semibold ml-2">
              <span>Priority:</span>
            </div>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 font-semibold focus:outline-none"
            >
              <option value="All">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-slate-500 font-semibold">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sort By:</span>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 font-semibold focus:outline-none"
            >
              <option value="priorityScore">Priority Score (Highest)</option>
              <option value="upvotes">Most Upvoted</option>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Issues Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-500 font-semibold">Loading municipal complaints feed...</p>
        </div>
      ) : issues.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">No Matching Civic Issues</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search query, clearing category filters, or report a new issue in this area.
          </p>
          <button
            onClick={() => {
              setSearch('');
              setCategory('All');
              setStatus('All');
              setPriority('All');
            }}
            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {issues.map((issue) => {
            const hasUpvoted = user ? issue.upvotes?.includes(user._id) : false;

            return (
              <Link
                key={issue._id}
                to={`/issues/${issue._id}`}
                className="group bg-white rounded-2xl border border-slate-200/90 hover:border-emerald-300 shadow-2xs hover:shadow-md transition-all overflow-hidden flex flex-col"
              >
                {/* Photo Thumbnail */}
                <div className="relative h-44 bg-slate-100 overflow-hidden">
                  <img
                    src={
                      issue.images && issue.images[0]
                        ? issue.images[0]
                        : 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80'
                    }
                    alt={issue.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Priority & Status Badges */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${getPriorityBadge(
                        issue.priority
                      )}`}
                    >
                      {issue.priority}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold border backdrop-blur-md ${getStatusBadge(
                        issue.status
                      )}`}
                    >
                      {issue.status}
                    </span>
                  </div>

                  {/* AI Score Badge */}
                  <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-400" />
                    <span>Score {issue.priorityScore}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <span>{issue.category}</span>
                      <span>•</span>
                      <span className="text-slate-400">{issue.ward || 'Ward 3'}</span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-1 mt-0.5">
                      {issue.title}
                    </h3>

                    <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                      {issue.description}
                    </p>
                  </div>

                  {/* Address & Upvotes Footer */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1 text-slate-500 truncate max-w-[170px]">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span className="truncate text-[11px]">{issue.address}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleUpvote(issue._id, e)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all active:scale-90 ${
                          hasUpvoted
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800'
                        }`}
                      >
                        <ThumbsUp className="w-3 h-3" />
                        <span>{issue.upvotes?.length || 0}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
