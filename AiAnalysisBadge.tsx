import React from 'react';
import { Sparkles, ShieldAlert, CheckCircle2, AlertTriangle, Building2 } from 'lucide-react';

interface AiAnalysisBadgeProps {
  analysis: {
    suggestedCategory?: string;
    suggestedTitle?: string;
    severity?: 'Low' | 'Medium' | 'High' | 'Critical';
    priority?: 'Low' | 'Medium' | 'High' | 'Critical';
    suggestedDepartment?: string;
    summary?: string;
    safetyRisk?: boolean;
    confidence?: number;
  };
  onApplySuggestions?: () => void;
  isFormReview?: boolean;
}

export function AiAnalysisBadge({
  analysis,
  onApplySuggestions,
  isFormReview = false,
}: AiAnalysisBadgeProps) {
  const getSeverityBadge = (severity?: string) => {
    switch (severity) {
      case 'Critical':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'High':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Medium':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/90 via-teal-50/50 to-white p-4 sm:p-5 shadow-sm">
      {/* Top Banner */}
      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-600 text-white shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-emerald-950 uppercase tracking-wider">
              Gemini AI Civic Triage Analysis
            </h4>
            <p className="text-[11px] text-emerald-700">
              Confidence Score: <span className="font-bold">{analysis.confidence || 92}%</span>
            </p>
          </div>
        </div>

        {isFormReview && onApplySuggestions && (
          <button
            type="button"
            onClick={onApplySuggestions}
            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all active:scale-95"
          >
            Apply Suggestions to Form
          </button>
        )}
      </div>

      {/* Grid of Extracted Attributes */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-3">
        <div className="bg-white p-2.5 rounded-xl border border-emerald-100/80 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Suggested Category</div>
          <div className="text-xs font-bold text-slate-900 mt-0.5 truncate">
            {analysis.suggestedCategory || 'Other'}
          </div>
        </div>

        <div className="bg-white p-2.5 rounded-xl border border-emerald-100/80 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Hazard Severity</div>
          <span
            className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[11px] font-bold border ${getSeverityBadge(
              analysis.severity
            )}`}
          >
            {analysis.severity || 'Medium'}
          </span>
        </div>

        <div className="bg-white p-2.5 rounded-xl border border-emerald-100/80 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Public Safety Risk</div>
          <div className="flex items-center gap-1 mt-0.5">
            {analysis.safetyRisk ? (
              <span className="text-xs font-bold text-rose-600 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> High Risk
              </span>
            ) : (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Low Risk
              </span>
            )}
          </div>
        </div>

        <div className="bg-white p-2.5 rounded-xl border border-emerald-100/80 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Target Department</div>
          <div className="text-xs font-bold text-slate-800 mt-0.5 truncate flex items-center gap-1">
            <Building2 className="w-3 h-3 text-slate-400 flex-shrink-0" />
            <span>{analysis.suggestedDepartment || 'Road Maintenance'}</span>
          </div>
        </div>
      </div>

      {/* Municipal AI Summary */}
      {analysis.summary && (
        <div className="text-xs text-slate-700 bg-white/80 p-3 rounded-xl border border-emerald-100 leading-relaxed mt-2">
          <span className="font-bold text-emerald-900">AI Assessment: </span>
          {analysis.summary}
        </div>
      )}
    </div>
  );
}
