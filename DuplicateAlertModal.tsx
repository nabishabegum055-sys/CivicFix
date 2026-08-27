import React from 'react';
import { Issue } from '../types';
import { AlertTriangle, ThumbsUp, ArrowRight, X, MapPin } from 'lucide-react';
import { issueApi } from '../services/api';
import { useToast } from '../context/ToastContext';

interface DuplicateAlertModalProps {
  duplicates: (Issue & { distanceMeters: number; isCategoryMatch: boolean })[];
  onProceed: () => void;
  onClose: () => void;
  onUpvotedExisting: () => void;
}

export function DuplicateAlertModal({
  duplicates,
  onProceed,
  onClose,
  onUpvotedExisting,
}: DuplicateAlertModalProps) {
  const toast = useToast();

  const handleUpvoteExisting = async (issueId: string) => {
    try {
      await issueApi.toggleUpvote(issueId);
      toast.success('You have successfully upvoted the existing complaint! Priority boosted.');
      onUpvotedExisting();
    } catch (err) {
      toast.error('Failed to upvote complaint.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-amber-200 overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="p-4 bg-amber-500 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/20 rounded-xl">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base leading-tight">Similar Issue Already Reported Nearby</h3>
              <p className="text-xs text-amber-100">
                Found {duplicates.length} active civic complaint(s) within 500 meters
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Duplicates List */}
        <div className="p-5 max-h-[360px] overflow-y-auto space-y-3">
          <p className="text-xs text-slate-600">
            To speed up municipal resolution and prevent duplicate paperwork, you can upvote an existing report instead of filing a new one:
          </p>

          {duplicates.map((dup) => (
            <div
              key={dup._id}
              className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100/80 transition-colors flex items-start gap-3"
            >
              {dup.images && dup.images[0] && (
                <img
                  src={dup.images[0]}
                  alt={dup.title}
                  className="w-16 h-16 rounded-lg object-cover flex-shrink-0 border border-slate-200"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {dup.category}
                  </span>
                  <span className="text-[10px] font-semibold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    ~{dup.distanceMeters}m away
                  </span>
                  <span className="text-[10px] font-bold text-slate-500">
                    {dup.status}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 mt-1 truncate">{dup.title}</h4>
                <p className="text-[11px] text-slate-500 truncate">{dup.address}</p>

                <div className="mt-2 flex items-center gap-2">
                  <button
                    onClick={() => handleUpvoteExisting(dup._id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95"
                  >
                    <ThumbsUp className="w-3 h-3" />
                    Upvote This Issue ({dup.upvotes?.length || 0})
                  </button>
                  <a
                    href={`/issues/${dup._id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline"
                  >
                    View details
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-200/60"
          >
            Cancel
          </button>
          <button
            onClick={onProceed}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-md transition-all active:scale-95"
          >
            <span>Continue With New Report</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
