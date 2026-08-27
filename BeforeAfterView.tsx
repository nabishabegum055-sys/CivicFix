import React, { useState } from 'react';
import { Issue } from '../types';
import { CheckCircle2, ShieldCheck, Calendar, UserCheck } from 'lucide-react';

interface BeforeAfterViewProps {
  issue: Issue;
}

export function BeforeAfterView({ issue }: BeforeAfterViewProps) {
  const [viewMode, setViewMode] = useState<'sideBySide' | 'toggle'>('sideBySide');
  const [activeToggle, setActiveToggle] = useState<'before' | 'after'>('after');

  const beforeImage = issue.images && issue.images[0] ? issue.images[0] : 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80';
  const afterImage =
    issue.resolution?.resolutionImages && issue.resolution.resolutionImages[0]
      ? issue.resolution.resolutionImages[0]
      : 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      {/* Header */}
      <div className="p-4 bg-slate-900 text-white flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h3 className="font-bold text-sm">Verified Municipal Resolution Evidence</h3>
        </div>

        <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-lg border border-slate-700">
          <button
            onClick={() => setViewMode('sideBySide')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
              viewMode === 'sideBySide' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Side-by-Side
          </button>
          <button
            onClick={() => setViewMode('toggle')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
              viewMode === 'toggle' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Interactive Toggle
          </button>
        </div>
      </div>

      {/* Visual Photos Area */}
      <div className="p-4 bg-slate-950">
        {viewMode === 'sideBySide' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Before */}
            <div className="relative rounded-xl overflow-hidden group border border-slate-800 bg-slate-900">
              <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-lg bg-rose-600/90 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider">
                BEFORE (Citizen Report)
              </div>
              <img
                src={beforeImage}
                alt="Before Resolution"
                className="w-full h-64 object-cover"
              />
              <div className="p-2.5 bg-slate-900 text-[11px] text-slate-400">
                Reported on: {new Date(issue.createdAt).toLocaleDateString()}
              </div>
            </div>

            {/* After */}
            <div className="relative rounded-xl overflow-hidden group border border-emerald-900/50 bg-slate-900">
              <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-lg bg-emerald-600/90 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                AFTER (Verified Fix)
              </div>
              <img
                src={afterImage}
                alt="After Resolution"
                className="w-full h-64 object-cover"
              />
              <div className="p-2.5 bg-slate-900 text-[11px] text-emerald-400">
                Resolved on: {issue.resolution?.resolvedAt ? new Date(issue.resolution.resolvedAt).toLocaleDateString() : 'Recent'}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex justify-center gap-2">
              <button
                onClick={() => setActiveToggle('before')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeToggle === 'before'
                    ? 'bg-rose-600 text-white shadow-lg'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                View Before
              </button>
              <button
                onClick={() => setActiveToggle('after')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeToggle === 'after'
                    ? 'bg-emerald-600 text-white shadow-lg'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                View After (Resolved)
              </button>
            </div>

            <div className="relative rounded-xl overflow-hidden border border-slate-800 max-w-xl mx-auto">
              <img
                src={activeToggle === 'before' ? beforeImage : afterImage}
                alt="Resolution Proof"
                className="w-full h-72 object-cover transition-opacity duration-300"
              />
              <div
                className={`absolute top-3 left-3 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
                  activeToggle === 'before' ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
                }`}
              >
                {activeToggle === 'before' ? 'Citizen Initial Photo' : 'Officer Verified Fix'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Resolution Details Footnote */}
      <div className="p-4 bg-slate-50 border-t border-slate-200">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
          Officer Sign-Off Summary
        </h4>
        <p className="text-xs text-slate-700 leading-relaxed italic bg-white p-3 rounded-xl border border-slate-200">
          "{issue.resolution?.resolutionNotes || 'Remediation completed according to municipal safety specifications.'}"
        </p>

        <div className="mt-3 flex items-center justify-between flex-wrap gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-1.5 font-medium">
            <UserCheck className="w-4 h-4 text-emerald-600" />
            <span>Executing Department: <strong className="text-slate-800">{issue.resolution?.department || issue.assignedDepartment || 'Municipal Operations'}</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>Completed: {issue.resolution?.resolvedAt ? new Date(issue.resolution.resolvedAt).toLocaleDateString() : 'Verified'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
