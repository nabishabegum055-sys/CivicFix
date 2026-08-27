import React from 'react';
import { Issue, IssueHistory } from '../types';
import { CheckCircle2, Clock, ShieldCheck, UserCheck, Wrench, AlertCircle } from 'lucide-react';

interface TimelineProps {
  issue: Issue;
  histories?: IssueHistory[];
}

export function Timeline({ issue, histories = [] }: TimelineProps) {
  const steps = [
    { key: 'Reported', label: 'Reported', icon: Clock, desc: 'Citizen submitted report with photo & GPS coordinates' },
    { key: 'Verified', label: 'Verified', icon: ShieldCheck, desc: 'Municipal desk validated report & urgency level' },
    { key: 'Assigned', label: 'Assigned', icon: UserCheck, desc: `Dispatched to ${issue.assignedDepartment || 'Department'}` },
    { key: 'In Progress', label: 'In Progress', icon: Wrench, desc: 'Field crew deployed and on-site remediation active' },
    { key: 'Resolved', label: 'Resolved', icon: CheckCircle2, desc: 'Remediation completed with verified photographic proof' },
  ];

  const statusOrder = ['Reported', 'Verified', 'Assigned', 'In Progress', 'Resolved'];
  const currentIndex = statusOrder.indexOf(issue.status);

  if (issue.status === 'Rejected') {
    return (
      <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="text-sm font-bold text-rose-900">Complaint Rejected</h4>
          <p className="text-xs text-rose-700 mt-1">
            {issue.rejectionReason || 'This report was deemed outside municipal jurisdiction or duplicate.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Visual Stepper Bar */}
      <div className="relative flex items-center justify-between">
        <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 z-0"></div>
        <div
          className="absolute top-1/2 left-0 h-1 bg-emerald-500 -translate-y-1/2 z-0 transition-all duration-500"
          style={{
            width: `${Math.max(0, (Math.min(currentIndex, 4) / 4) * 100)}%`,
          }}
        ></div>

        {steps.map((step, idx) => {
          const isPassed = currentIndex >= idx;
          const isCurrent = currentIndex === idx;
          const Icon = step.icon;

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center group">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                  isPassed
                    ? 'bg-emerald-600 text-white ring-4 ring-emerald-100 shadow-md'
                    : 'bg-white border-2 border-slate-300 text-slate-400'
                } ${isCurrent ? 'ring-emerald-200 ring-8 scale-110' : ''}`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span
                className={`mt-2 text-[11px] font-bold whitespace-nowrap text-center ${
                  isPassed ? 'text-emerald-900' : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Timeline Event Log */}
      <div className="mt-8 border-t border-slate-100 pt-6">
        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">
          Audit Trail & Activity Log
        </h4>

        <div className="space-y-4">
          {histories.map((item, idx) => (
            <div key={item._id || idx} className="flex items-start gap-3 relative">
              {idx !== histories.length - 1 && (
                <div className="absolute top-7 left-3.5 bottom-0 w-0.5 bg-slate-200 -z-0"></div>
              )}
              <div className="w-7 h-7 rounded-full bg-emerald-50 border border-emerald-300 flex items-center justify-center text-emerald-700 flex-shrink-0 z-10">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="font-semibold text-xs text-slate-900">{item.action}</div>
                  <div className="text-[10px] font-medium text-slate-500">
                    {new Date(item.createdAt).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
                <div className="text-xs text-slate-600 mt-1">{item.notes}</div>
                <div className="text-[10px] text-slate-500 font-medium mt-1">
                  By: <span className="font-bold text-slate-700">{item.performerName}</span> (
                  <span className="capitalize">{item.performerRole}</span>)
                </div>

                {item.evidenceImages && item.evidenceImages.length > 0 && (
                  <div className="mt-2 flex gap-2">
                    {item.evidenceImages.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt="Evidence"
                        className="w-16 h-16 rounded-lg object-cover border border-slate-200"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
